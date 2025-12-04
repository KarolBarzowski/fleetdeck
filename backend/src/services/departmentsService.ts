import { IDepartment, Department } from '../models/Department';

const getDepartments = async (tenantId: string) => {
  const departments = await Department.find({ tenantId });

  return departments;
};

const createDepartment = async (tenantId: string, departmentData: Pick<IDepartment, 'name'>) => {
  const department = new Department({
    ...departmentData,
    tenantId,
  });

  await department.save();
  return department;
};

const editDepartment = async (
  tenantId: string,
  departmentId: string,
  departmentData: Pick<IDepartment, 'name'>
) => {
  const department = await Department.findOneAndUpdate(
    { tenantId, _id: departmentId },
    { ...departmentData },
    { new: true }
  );
  if (!department) {
    throw new Error('Department not found');
  }
  return department;
};

const deleteDepartment = async (tenantId: string, departmentId: string) => {
  const department = await Department.findOneAndDelete({ tenantId, _id: departmentId });
  if (!department) {
    throw new Error('Department not found');
  }
  return department;
};

const getDepartmentById = async (tenantId: string, departmentId: string) => {
  const department = await Department.findOne({ tenantId, _id: departmentId });
  if (!department) {
    throw new Error('Department not found');
  }
  return department;
};

const departmentsService = {
  getDepartments,
  createDepartment,
  getDepartmentById,
  editDepartment,
  deleteDepartment,
};

export { departmentsService };
