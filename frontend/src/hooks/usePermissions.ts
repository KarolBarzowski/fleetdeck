import rules, { RBACActions } from '@auth/RBAC/rbac-rules';
import { useGetMyEmployeeQuery } from '@store/services/employeesService';

export function usePermissions() {
  const { data } = useGetMyEmployeeQuery();

  const hasPermission = (permission: RBACActions) =>
    data?.roles?.some((role) => rules[role]?.includes(permission));

  return { hasPermission };
}
