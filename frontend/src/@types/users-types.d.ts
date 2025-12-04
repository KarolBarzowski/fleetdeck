declare module 'users-types' {
  interface IUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    tenantId: string | null;
    microsoftId?: string;
  }
}
