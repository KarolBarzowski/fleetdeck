import { IEmployee } from 'employees-types';

export const getEmployeeFullName = (employee?: IEmployee) => {
  if (!employee) return '';

  return `${employee.firstName} ${employee.lastName}`;
};
