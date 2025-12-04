declare module 'tenants-types' {
  import { InvitationStatus } from '@enums/tenants';
  import { Roles } from '@enums/roles';

  interface ITenant {
    id: string;
    name: string;
    ownerId: string;
    users: {
      userId: string;
      role: Roles;
    }[];
  }

  interface IInvitation {
    id: string;
    tenantId: {
      id: string;
      name: string;
    };
    email: string;
    invitedAt: string;
    invitedBy: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    status: InvitationStatus;
    resolvedAt?: string;
    expiresAt?: string;
  }
}
