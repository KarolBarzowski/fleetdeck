import { NextFunction, Request, Response } from 'express';
import { authService } from '../services/authService';
import { User } from '../models/User';
import passport from '../configs/passport';
import jwt from 'jsonwebtoken';
import { AuthenticateOptions } from 'passport';
import { emailsService } from '../services/emails/emailsService';

const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.register(req.body);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.login(req.body);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService.logout();
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const renewToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ message: 'Refresh token is required' });
      return;
    }

    const newTokens = await authService.renewToken(refreshToken);
    res.json(newTokens);
  } catch (error) {
    next(error);
  }
};

const microsoftLogin = (req: Request, res: Response, next: NextFunction) => {
  const { invitationToken } = req.query;

  const authOptions = {
    prompt: 'select_account',
  } as AuthenticateOptions;

  if (invitationToken) {
    authOptions.state = invitationToken as string;
  }

  passport.authenticate('microsoft', authOptions)(req, res, next);
};

const microsoftCallback = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = req.user as any;
    const invitationToken = req.query.state as string;

    const email = profile._json.mail || profile._json.userPrincipalName;
    const firstName = profile._json.givenName;
    const lastName = profile._json.surname;
    const microsoftId = profile.id;

    let user = await User.findOne({ email });

    if (user) {
      if (!user.microsoftId) {
        user.microsoftId = microsoftId;
        await user.save();
      }
    } else {
      user = new User({
        email,
        firstName,
        lastName,
        microsoftId,
      });
      await user.save();
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign({ userId: user.id }, process.env.JWT_REFRESH_SECRET as string, {
      expiresIn: '7d',
    });

    const redirectUrl = new URL(`${process.env.FRONTEND_URL}/oauth/callback`);
    redirectUrl.searchParams.append('accessToken', accessToken);
    redirectUrl.searchParams.append('refreshToken', refreshToken);

    if (invitationToken) {
      redirectUrl.searchParams.append('invitationToken', invitationToken);
    }

    res.redirect(redirectUrl.toString());
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ message: 'Email jest wymagany' });
      return;
    }
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: 'Nie znaleziono takiego konta' });
      return;
    }

    const token = await authService.generatePasswordResetToken(user.id);
    await emailsService.sendPasswordResetEmail(user.email, token);

    res.status(200).json({ message: 'Wiadomość wysłana na podany email' });
  } catch (error) {
    next(error);
  }
};

const verifyForgotPasswordToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.body;

    try {
      jwt.verify(token, process.env.JWT_RESET_PASSWORD_SECRET as string);
    } catch (error) {
      res.status(400).json({ message: 'Nieprawidłowy token' });
      return;
    }

    res.status(200).send();
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      res.status(400).json({ message: 'Token i hasło są wymagane' });
      return;
    }

    try {
      await authService.resetPassword(token, password);
    } catch (error) {
      res.status(400).json({ message: 'Nieprawidłowy token lub hasło' });
      return;
    }

    res.status(200).json({ message: 'Hasło zostało zresetowane' });
  } catch (error) {
    next(error);
  }
};

const authController = {
  register,
  login,
  logout,
  renewToken,
  microsoftLogin,
  microsoftCallback,
  forgotPassword,
  verifyForgotPasswordToken,
  resetPassword,
};

export { authController };
