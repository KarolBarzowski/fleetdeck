declare module 'employees-types' {
  import { Roles } from '@enums/roles';

  interface IEmployee {
    id: string;
    userId: string;
    tenantId: string | string;
    firstName: string;
    lastName: string;
    emails: Array<{ name?: string; value: string }>;
    phoneNumbers: Array<{ name?: string; value: string }>;
    roles: Roles[];
  }
}
