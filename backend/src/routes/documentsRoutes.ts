import { Router } from 'express';
import { documentsController } from '../controllers/documentsController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { uploadSingleDocument } from '../middlewares/uploadDocuments';

const router = Router();

router.use(authMiddleware);

router.get('/', documentsController.getDocuments);

router.get('/expiring', documentsController.getExpiringSoon);

router.get('/:id', documentsController.getDocumentById);

router.post('/', uploadSingleDocument, documentsController.createDocument);

router.patch('/:id', documentsController.updateDocument);

router.patch('/:id/archive', documentsController.archiveDocument);

router.delete('/:id', documentsController.deleteDocument);

export default router;

