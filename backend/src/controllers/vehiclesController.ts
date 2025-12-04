import { NextFunction, Request, Response } from 'express';
import {
  createVehicleWithPhotos,
  updateVehicleWithPhotos,
  vehiclesService,
  getDashboardData,
  getDashboardKPIs,
} from '../services/vehiclesService';
import { IUser } from '../models/User';
import { audit } from '../utils/auditLogger';

export async function createVehicle(req: Request, res: Response) {
  const raw = String((req.body as any).data || (req.body as any).payload || '{}');
  const parsed = JSON.parse(raw);
  const files = (req.files as Express.Multer.File[]) ?? [];

  const tenantId = String((req as any).user?.tenantId || parsed.tenantId || '');
  if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

  const keptCount = Array.isArray(parsed.keptPhotoIds) ? parsed.keptPhotoIds.length : 0;
  if (keptCount + files.length > 8) {
    return res.status(400).json({ message: 'Max 8 zdjęć.' });
  }

    const result = await createVehicleWithPhotos(parsed, files, tenantId);
    
    const vehicleName = `${result.make || ''} ${result.vehicleModel || ''}`.trim() || 'Pojazd';
  await audit.vehicle.created(req, result.id || result._id?.toString() || '', vehicleName);
  
  return res.status(201).json(result);
}

export async function updateVehicle(req: Request, res: Response) {
  const raw = String((req.body as any).data || (req.body as any).payload || '{}');
  const parsed = JSON.parse(raw);
  const files = (req.files as Express.Multer.File[]) ?? [];

  const tenantId = String((req as any).user?.tenantId || parsed.tenantId || '');
  if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

  const keptCount = Array.isArray(parsed.keptPhotoIds) ? parsed.keptPhotoIds.length : 0;
  if (keptCount + files.length > 8) {
    return res.status(400).json({ message: 'Max 8 zdjęć.' });
  }

  try {
    const oldVehicle = await vehiclesService.getVehicleById(tenantId, req.params.id);
    const result = await updateVehicleWithPhotos(req.params.id, parsed, files, tenantId);
    if (!result) return res.status(404).json({ message: 'Not found' });
    
    const vehicleName = `${result.make || ''} ${result.vehicleModel || ''}`.trim() || 'Pojazd';
    const vehicleId = result.id || (result as any)._id?.toString() || '';
    
    if (oldVehicle && result && oldVehicle.status !== result.status) {
      await audit.vehicle.statusChanged(req, vehicleId, vehicleName, oldVehicle.status, result.status);
    } else {
      const changes: Record<string, any> = {};
      if (oldVehicle && result) {
        if (oldVehicle.make !== result.make) changes.make = { from: oldVehicle.make, to: result.make };
        if (oldVehicle.vehicleModel !== result.vehicleModel) changes.vehicleModel = { from: oldVehicle.vehicleModel, to: result.vehicleModel };
      }
      await audit.vehicle.updated(req, vehicleId, vehicleName, Object.keys(changes).length > 0 ? changes : undefined);
    }
    
    return res.json(result);
  } catch (e: any) {
    if (e?.message === 'NOT_FOUND') return res.status(404).json({ message: 'Not found' });
    throw e;
  }
}

const getVehicles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;

    const vehicles = await vehiclesService.getVehicles(tenantId!, req.query);
    res.json(vehicles);
  } catch (error) {
    next(error);
  }
};

const deleteVehicle = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { vehicleId } = req.params;
    
    const vehicle = await vehiclesService.getVehicleById(tenantId!, vehicleId);
    if (!vehicle) {
      res
        .status(404)
        .json({ message: 'Vehicle not found or you do not have permission to delete it.' });
      return;
    }
    
    const vehicleName = `${(vehicle as any).make || ''} ${(vehicle as any).vehicleModel || ''}`.trim() || 'Pojazd';
    
    const deletedVehicle = await vehiclesService.deleteVehicle(tenantId!, vehicleId);
    
    await audit.vehicle.deleted(req, vehicleId, vehicleName);

    res.json({ message: 'Vehicle deleted successfully', deletedVehicle });
  } catch (error) {
    next(error);
  }
};

const getVehicleById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { vehicleId } = req.params;
    const vehicle = await vehiclesService.getVehicleById(tenantId!, vehicleId);

    if (!vehicle) {
      res
        .status(404)
        .json({ message: 'Vehicle not found or you do not have permission to view it.' });
      return;
    }

    res.json(vehicle);
  } catch (error) {
    next(error);
  }
};

const getAvailableVehicles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    let range: { startDate?: Date; endDate?: Date } | undefined;
    const { startDate, endDate, departmentId, locationId, name } = req.query as {
      startDate?: string;
      endDate?: string;
      departmentId?: string;
      locationId?: string;
      name?: string;
    };
    if (startDate && endDate) {
      const s = new Date(startDate);
      const e = new Date(endDate);
      if (!Number.isNaN(s.getTime()) && !Number.isNaN(e.getTime()) && s <= e) {
        range = { startDate: s, endDate: e };
      }
    }
    const vehicles = await vehiclesService.getAvailableVehicles(tenantId!, range, {
      departmentId: departmentId || undefined,
      locationId: locationId || undefined,
      name: name || undefined,
    });
    res.json(vehicles);
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const dashboardData = await getDashboardData(tenantId!);
    res.json(dashboardData);
  } catch (error) {
    next(error);
  }
};

const getKPIs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const kpis = await getDashboardKPIs(tenantId!);
    res.json(kpis);
  } catch (error) {
    next(error);
  }
};

const vehiclesController = {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleById,
  getAvailableVehicles,
  getDashboard,
  getKPIs,
};

export { vehiclesController };
