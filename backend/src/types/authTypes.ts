export interface IRegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export enum Roles {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  USER = 'USER',
}
