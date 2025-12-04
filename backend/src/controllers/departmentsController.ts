import { NextFunction, Response, Request } from 'express';
import { IUser } from '../models/User';
import { departmentsService } from '../services/departmentsService';

const getDepartments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const departments = await departmentsService.getDepartments(tenantId!);

    res.json(departments);
  } catch (error) {
    next(error);
  }
};

const createDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const department = await departmentsService.createDepartment(tenantId!, req.body);
    res.status(201).json(department);
  } catch (error) {
    next(error);
  }
};

const editDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { departmentId } = req.params;
    const department = await departmentsService.editDepartment(tenantId!, departmentId, req.body);
    res.json(department);
  } catch (error) {
    next(error);
  }
};

const deleteDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { departmentId } = req.params;
    const department = await departmentsService.deleteDepartment(tenantId!, departmentId);
    res.json(department);
  } catch (error) {
    next(error);
  }
};

const getDepartmentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { departmentId } = req.params;
    const department = await departmentsService.getDepartmentById(tenantId!, departmentId);
    res.json(department);
  } catch (error) {
    next(error);
  }
};

const departmentsController = {
  getDepartments,
  createDepartment,
  editDepartment,
  deleteDepartment,
  getDepartmentById,
};

export { departmentsController };
