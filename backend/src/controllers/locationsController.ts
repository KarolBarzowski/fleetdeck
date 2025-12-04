import { NextFunction, Response, Request } from 'express';
import { IUser } from '../models/User';
import { locationsService } from '../services/locationsService';

const getLocations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const locations = await locationsService.getLocations(tenantId!);

    res.json(locations);
  } catch (error) {
    next(error);
  }
};

const createLocation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const location = await locationsService.createLocation(tenantId!, req.body);
    res.status(201).json(location);
  } catch (error) {
    next(error);
  }
};

const editLocation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { locationId } = req.params;
    const location = await locationsService.editLocation(tenantId!, locationId, req.body);
    res.json(location);
  } catch (error) {
    next(error);
  }
};

const deleteLocation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { locationId } = req.params;
    const location = await locationsService.deleteLocation(tenantId!, locationId);
    res.json(location);
  } catch (error) {
    next(error);
  }
};

const getLocationById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { locationId } = req.params;
    const location = await locationsService.getLocationById(tenantId!, locationId);
    res.json(location);
  } catch (error) {
    next(error);
  }
};

const locationsController = {
  getLocations,
  createLocation,
  editLocation,
  deleteLocation,
  getLocationById,
};

export { locationsController };
