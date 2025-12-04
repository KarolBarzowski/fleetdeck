import express from 'express';
import { authController } from '../controllers/authController';
import passport from '../configs/passport';

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.post('/renewToken', authController.renewToken);
router.post('/forgotPassword', authController.forgotPassword);
router.post('/forgotPassword/verify', authController.verifyForgotPasswordToken);
router.post('/resetPassword', authController.resetPassword);
router.get('/microsoft', authController.microsoftLogin);
router.get(
  '/microsoft/callback',
  passport.authenticate('microsoft', { failureRedirect: '/logowanie' }),
  authController.microsoftCallback
);

export default router;
