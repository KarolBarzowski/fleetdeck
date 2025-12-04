import { Roles } from '@enums/roles';

export enum RBACActions {
  VEHICLES_PAGE = 'VEHICLES_PAGE',
  INVITATIONS_PAGE = 'USERS_PAGE',
  TENANT_SETTINGS_PAGE = 'TENANT_SETTINGS_PAGE',
  EDIT_EMPLOYEE = 'EDIT_EMPLOYEE',
}

export const rules: Record<Roles, RBACActions[]> = {
  [Roles.OWNER]: [
    RBACActions.INVITATIONS_PAGE,
    RBACActions.TENANT_SETTINGS_PAGE,
    RBACActions.VEHICLES_PAGE,
    RBACActions.EDIT_EMPLOYEE,
  ],
  [Roles.ADMIN]: [
    RBACActions.INVITATIONS_PAGE,
    RBACActions.TENANT_SETTINGS_PAGE,
    RBACActions.VEHICLES_PAGE,
    RBACActions.EDIT_EMPLOYEE,
  ],
  [Roles.USER]: [],
};

export default rules;
