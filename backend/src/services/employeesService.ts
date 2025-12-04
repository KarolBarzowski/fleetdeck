import { Employee, IEmployee } from '../models/Employee';
import { IUser } from '../models/User';

const createEmployee = async (user: IUser, employeeData: Partial<IEmployee> = {}) => {
  const employee = new Employee({
    userId: user.id,
    tenantId: user.tenantId,
    firstName: user.firstName,
    lastName: user.lastName,
    emails: [
      {
        value: user.email,
      },
    ],
    ...employeeData,
  });
  await employee.save();

  return employee;
};

const getEmployees = async (tenantId: string) => {
  const employees = await Employee.find({ tenantId });

  return employees;
};

const getEmployeeById = async (userId: string, tenantId: string) => {
  const employee = await Employee.findOne({ _id: userId, tenantId });
  if (!employee) {
    throw new Error('Employee not found');
  }
  return employee;
};

const updateEmployee = async (employeeId: string, tenantId: string, updateData: Partial<IEmployee>) => {
  const employee = await Employee.findOneAndUpdate(
    { _id: employeeId, tenantId },
    { $set: updateData },
    { new: true }
  );

  if (!employee) {
    throw new Error('Employee not found');
  }

  return employee;
};

const deleteEmployeeById = async (userId: string, tenantId: string) => {
  const employee = await Employee.findOneAndDelete({ userId, tenantId });

  return employee;
};

const employeesService = { createEmployee, getEmployees, deleteEmployeeById, getEmployeeById, updateEmployee };

export { employeesService };
