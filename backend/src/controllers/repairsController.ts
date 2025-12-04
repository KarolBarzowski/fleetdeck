import { Request, Response, NextFunction } from 'express';
import { repairsService } from '../services/repairsService';
import { IUser } from '../models/User';

export const repairsController = {
  getRepairs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await repairsService.getAll(tenantId, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  getRepairById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const repair = await repairsService.getById(req.params.id, tenantId);
      if (!repair) return res.status(404).json({ message: 'Repair not found' });
      res.json(repair);
    } catch (error) {
      next(error);
    }
  },

  createRepair: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await repairsService.create(req.body, tenantId);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  updateRepair: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await repairsService.update(req.params.id, req.body, tenantId);
      if (!result) return res.status(404).json({ message: 'Repair not found' });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  deleteRepair: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await repairsService.delete(req.params.id, tenantId);
      if (!result) return res.status(404).json({ message: 'Repair not found' });
      res.json({ message: 'Repair deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  updateRepairStatus: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await repairsService.updateStatus(req.params.id, req.body.status, tenantId);
      if (!result) return res.status(404).json({ message: 'Repair not found' });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  getRepairsByVehicle: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await repairsService.getByVehicle(req.params.vehicleId, tenantId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

