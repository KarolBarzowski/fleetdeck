import { Request, Response, NextFunction } from 'express';
import { documentsService } from '../services/documentsService';
import { IUser } from '../models/User';

export const documentsController = {
  getDocuments: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await documentsService.getAll(tenantId, req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  getDocumentById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const document = await documentsService.getById(req.params.id, tenantId);
      if (!document) return res.status(404).json({ message: 'Document not found' });
      res.json(document);
    } catch (error) {
      next(error);
    }
  },

  createDocument: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      const userId = String((req as any).user?.id || '');
      if (!tenantId || !userId) {
        return res.status(400).json({ message: 'tenantId or userId missing' });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ message: 'Document file is required' });
      }

      const result = await documentsService.create(req.body, file, tenantId, userId);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  updateDocument: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const result = await documentsService.update(req.params.id, req.body, tenantId);
      if (!result) return res.status(404).json({ message: 'Document not found' });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  deleteDocument: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      await documentsService.delete(req.params.id, tenantId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },

  archiveDocument: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const { isArchived } = req.body;
      const result = await documentsService.archive(req.params.id, tenantId, isArchived);
      if (!result) return res.status(404).json({ message: 'Document not found' });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  getExpiringSoon: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String((req as any).user?.tenantId || '');
      if (!tenantId) return res.status(400).json({ message: 'tenantId missing' });

      const days = parseInt(req.query.days as string) || 30;
      const documents = await documentsService.getExpiringSoon(tenantId, days);
      res.json(documents);
    } catch (error) {
      next(error);
    }
  },
};

