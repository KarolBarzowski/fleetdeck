import { NextFunction, Response, Request } from 'express';
import { IUser } from '../models/User';
import { employeesService } from '../services/employeesService';
import { usersService } from '../services/usersService';
import { Employee } from '../models/Employee';

const getEmployees = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const employees = await employeesService.getEmployees(tenantId!);

    res.json(employees);
  } catch (error) {
    next(error);
  }
};

const deleteEmployeeById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { tenantId } = req.user as IUser;

    await employeesService.deleteEmployeeById(id, tenantId!);
    await usersService.selectTenant(id, null);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const getMyEmployee = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, tenantId } = req.user as IUser;

    const employee = await Employee.findOne({ userId: id, tenantId });
    if (!employee) {
      res.status(404).json({ message: 'Nie znaleziono' });
      return;
    }
    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
};

const getEmployeeById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { tenantId } = req.user as IUser;

    const employee = await employeesService.getEmployeeById(id, tenantId!);
    if (!employee) {
      res.status(404).json({ message: 'Nie znaleziono' });
      return;
    }

    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
};

const updateEmployee = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { tenantId } = req.user as IUser;
    const updateData = req.body;

    const employee = await employeesService.updateEmployee(id, tenantId!, updateData);
    
    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
};

const employeesController = { getEmployees, deleteEmployeeById, getMyEmployee, getEmployeeById, updateEmployee };

export { employeesController };
