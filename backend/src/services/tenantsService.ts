import { LRUCache } from 'lru-cache';
import { Tenant } from '../models/Tenant';
import { IInvitation, Invitation, InvitationStatus } from '../models/Invitation';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { Employee } from '../models/Employee';

const getTenantsByUserId = async (userId: string) => {
  const cacheKey = `tenants_${userId}`;

  const employeeRecords = await Employee.find({ userId }).select('tenantId');
  const tenantIds = employeeRecords.map((record) => record.tenantId);

  if (!tenantIds.length) {
    return [];
  }

  const tenants = await Tenant.find({ _id: { $in: tenantIds } });

  return tenants;
};

const createTenant = async (tenantData: { name: string; userId: string }) => {
  const { name, userId } = tenantData;

  const tenant = new Tenant({
    name,
    ownerId: userId,
  });

  await tenant.save();

  return tenant;
};

const inviteUser = async (tenantId: string, email: string, invitedBy: string) => {
  const token = jwt.sign({ email: email }, process.env.JWT_SECRET as string);

  const invitation = new Invitation({
    tenantId,
    email,
    invitedBy,
    token,
  });
  await invitation.save();

  return invitation;
};

const getInvitationsByTenantId = async (tenantId: string) => {
  const invitations = await Invitation.find({ tenantId });
  return invitations;
};

const updateInvitationStatusById = async (
  invitationId: string,
  tenantId: string | Types.ObjectId,
  status: InvitationStatus
) => {
  const updateData: Partial<IInvitation> = { status };

  if (status !== InvitationStatus.PENDING) {
    updateData.resolvedAt = new Date();
  } else {
    updateData.resolvedAt = undefined;
  }

  const invitation = await Invitation.findOneAndUpdate(
    { _id: invitationId, tenantId },
    updateData,
    { new: true }
  );

  if (!invitation) {
    throw new Error('Invitation not found');
  }

  return invitation;
};

const deleteInvitationById = async (invitationId: string, tenantId: string) => {
  await Invitation.findOneAndDelete({ _id: invitationId, tenantId });
};

const tenantsService = {
  getTenantsByUserId,
  createTenant,
  inviteUser,
  getInvitationsByTenantId,
  updateInvitationStatusById,
  deleteInvitationById,
};

export { tenantsService };
