import { NextFunction, Response, Request } from 'express';
import { usersService } from '../services/usersService';
import { IUser } from '../models/User';

const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user as IUser;

    const user = await usersService.getUserById(id.toString());

    res.json(user);
  } catch (error) {
    next(error);
  }
};

const selectTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as IUser;

    res.json(await usersService.selectTenant(user.id, req.params.id));
  } catch (error) {
    next(error);
  }
};

const usersController = { selectTenant, getMe };

export { usersController };
