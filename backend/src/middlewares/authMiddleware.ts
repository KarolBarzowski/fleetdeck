import { Request, Response, NextFunction } from 'express';
import { IUser } from '../models/User';
import passport from '../configs/passport';

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  passport.authenticate('jwt', (err: any, user: IUser | false) => {
    if (err) {
      return res.status(500).json({ message: 'Internal server error' });
    }

    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    req.user = user;
    next();
  })(req, res, next);
}
