import { Roles } from '@enums/roles';

export const getRoleLabel = (role: Roles) => {
  switch (role) {
    case Roles.OWNER:
      return 'Właściciel';
    case Roles.ADMIN:
      return 'Administrator';
    case Roles.USER:
      return 'Użytkownik';
    default:
      return role;
  }
};
