import { Request, Response, NextFunction } from 'express';
import { insurancesService } from '../services/insurancesService';
import { IUser } from '../models/User';

export const insurancesController = {
  getInsurances: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await insurancesService.getAll(tenantId, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  getInsuranceById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const insurance = await insurancesService.getById(req.params.id, tenantId);
      if (!insurance) return res.status(404).json({ message: 'Insurance not found' });
      res.json(insurance);
    } catch (error) {
      next(error);
    }
  },

  createInsurance: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await insurancesService.create(req.body, tenantId);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  updateInsurance: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await insurancesService.update(req.params.id, req.body, tenantId);
      if (!result) return res.status(404).json({ message: 'Insurance not found' });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  deleteInsurance: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await insurancesService.delete(req.params.id, tenantId);
      if (!result) return res.status(404).json({ message: 'Insurance not found' });
      res.json({ message: 'Insurance deleted successfully' });
    } catch (error) {
      next(error);
    }
  },

  getExpiringSoon: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const days = parseInt(req.query.days as string) || 30;
      const result = await insurancesService.getExpiringSoon(tenantId, days);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

