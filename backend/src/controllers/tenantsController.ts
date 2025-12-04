import { NextFunction, Response, Request } from 'express';
import { IUser } from '../models/User';
import { tenantsService } from '../services/tenantsService';
import { usersService } from '../services/usersService';
import { Invitation, InvitationStatus } from '../models/Invitation';
import { emailsService } from '../services/emails/emailsService';
import jwt from 'jsonwebtoken';
import { employeesService } from '../services/employeesService';
import { Roles } from '../types/authTypes';

const getMyTenants = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user as IUser;

    const tenants = await tenantsService.getTenantsByUserId(id);

    res.status(200).json(tenants);
  } catch (error) {
    next(error);
  }
};

const createTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as IUser;
    const { name } = req.body;

    const tenant = await tenantsService.createTenant({ name, userId: user.id });
    await usersService.selectTenant(user.id, tenant.id);

    await employeesService.createEmployee(user, {
      roles: [Roles.OWNER],
      userId: user.id,
      tenantId: tenant.id,
    });

    res.status(201).json(tenant.id);
  } catch (error) {
    next(error);
  }
};

const inviteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, tenantId } = req.user as IUser;
    const { email } = req.body;

    const existingInvitation = await Invitation.findOne({
      tenantId,
      email,
    });

    if (existingInvitation) {
      res.status(400).json({ message: 'Email został już zaproszony.' });
      return;
    }

    const invitation = await tenantsService.inviteUser(tenantId!, email, id);

    await emailsService.sendInvitationEmail(invitation, req.user as IUser);

    res.status(201).json(invitation.id);
  } catch (error) {
    next(error);
  }
};

const getInvitations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const invitations = await tenantsService.getInvitationsByTenantId(tenantId!);
    res.status(200).json(invitations);
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const users = await usersService.getUsersByTenantId(tenantId!);
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

const updateInvitationStatusById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { tenantId } = req.user as IUser;

    const invitation = await tenantsService.updateInvitationStatusById(id, tenantId!, status);

    res.status(200).json(invitation.id);
  } catch (error) {
    next(error);
  }
};

const resendInvitation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { tenantId } = req.user as IUser;

    const invitation = await Invitation.findOne({ _id: id, tenantId });
    if (!invitation) {
      res.status(404).json({ message: 'Nie znaleziono zaproszenia' });
      return;
    }

    await emailsService.sendInvitationEmail(invitation, req.user as IUser);

    res.status(200).json(invitation.id);
  } catch (error) {
    next(error);
  }
};

const deleteInvitation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { tenantId } = req.user as IUser;

    await tenantsService.deleteInvitationById(id, tenantId!);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const verifyInvitationById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.body;
    const invitation = await Invitation.findOne({ token })
      .populate('invitedBy', 'firstName lastName email id')
      .populate('tenantId', 'name id')
      .exec();

    try {
      jwt.verify(token, process.env.JWT_SECRET as string);
    } catch (error) {
      res.status(400).json({ message: 'Nieprawidłowy token zaproszenia' });
      return;
    }

    if (!invitation) {
      res.status(404).json({ message: 'Nie znaleziono zaproszenia' });
      return;
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      res.status(400).json({ message: 'Zaproszenie zostało już wykorzystane' });
      return;
    }

    res.status(200).send(invitation);
  } catch (error) {
    next(error);
  }
};

const acceptInvitation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.body;
    const user = req.user as IUser;
    const invitation = await Invitation.findOne({ token });

    if (!invitation) {
      res.status(404).json({ message: 'Nie znaleziono zaproszenia' });
      return;
    }

    await tenantsService.updateInvitationStatusById(
      invitation.id,
      invitation.tenantId,
      InvitationStatus.ACCEPTED
    );

    await employeesService.createEmployee(user, {
      roles: [Roles.USER],
      userId: user.id,
      tenantId: invitation.tenantId,
    });
    await usersService.selectTenant(user.id, invitation.tenantId);

    res.status(200).json({ message: 'Zaproszenie zaakceptowane' });
  } catch (error) {
    next(error);
  }
};

const tenantsController = {
  getMyTenants,
  createTenant,
  inviteUser,
  getInvitations,
  getUsers,
  updateInvitationStatusById,
  resendInvitation,
  deleteInvitation,
  verifyInvitationById,
  acceptInvitation,
};

export { tenantsController };
