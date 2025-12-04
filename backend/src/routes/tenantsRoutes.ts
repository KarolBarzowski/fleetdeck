import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { tenantsController } from '../controllers/tenantsController';

const router = express.Router();

router.get('/my', authMiddleware, tenantsController.getMyTenants);
router.post('/', authMiddleware, tenantsController.createTenant);
router.post('/invitations', authMiddleware, tenantsController.inviteUser);
router.get('/invitations', authMiddleware, tenantsController.getInvitations);
router.patch(
  '/invitations/:id/status',
  authMiddleware,
  tenantsController.updateInvitationStatusById
);
router.post('/invitations/:id/resend', authMiddleware, tenantsController.resendInvitation);
router.delete('/invitations/:id', authMiddleware, tenantsController.deleteInvitation);
router.post('/invitations/verify', tenantsController.verifyInvitationById);
router.post('/invitations/accept', authMiddleware, tenantsController.acceptInvitation);
router.get('/users', authMiddleware, tenantsController.getUsers);

export default router;
