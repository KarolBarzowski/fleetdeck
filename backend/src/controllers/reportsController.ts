import { NextFunction, Request, Response } from 'express';
import { reportsService } from '../services/reportsService';
import { IUser } from '../models/User';
import { ReportStatus } from '../models/Report';
import { audit } from '../utils/auditLogger';
import Vehicle from '../models/Vehicle';
import { createNotification } from '../services/notificationsService';
import { NotificationType, NotificationPriority } from '../models/Notification';

const createReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId, id: userId } = req.user as IUser;
    const files = (req.files as Express.Multer.File[]) ?? [];
    const report = await reportsService.createReport(tenantId!, userId, req.body, files);
    
    const vehicle = await Vehicle.findById(report.vehicleId);
    const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
    const reportType = (report as any).type || 'Nieznany';
    
    await audit.report.created(req, report.id || (report as any)._id?.toString() || '', vehicleName, reportType);
    
    res.status(201).json(report);
  } catch (error) {
    next(error);
  }
};

const listReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { status, vehicleId } = req.query as { status?: ReportStatus; vehicleId?: string };
    const reports = await reportsService.listReports(tenantId!, { status, vehicleId });
    res.json(reports);
  } catch (error) {
    next(error);
  }
};

const getReportById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const report = await reportsService.getReportById(tenantId!, req.params.id);
    if (!report) return res.status(404).json({ message: 'Not found' });
    res.json(report);
  } catch (error) {
    next(error);
  }
};

const updateReportStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { status } = req.body as { status: ReportStatus };
    if (!status) return res.status(400).json({ message: 'status required' });
    
    const oldReport = await reportsService.getReportById(tenantId!, req.params.id);
    const updated = await reportsService.updateReportStatus(tenantId!, req.params.id, status);
    if (!updated) return res.status(404).json({ message: 'Not found' });
    
    const vehicle = await Vehicle.findById(updated.vehicleId);
    const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
    const oldStatus = (oldReport as any)?.status || 'Nieznany';
    const newStatus = status;
    
    await audit.report.statusChanged(req, req.params.id, vehicleName, oldStatus, newStatus);
    
    try {
      const reportCreatorId = (updated as any).createdBy?.id || (updated as any).createdBy;
      if (reportCreatorId && typeof reportCreatorId === 'string') {
        const statusLabels: Record<ReportStatus, string> = {
          OPEN: 'Otwarte',
          IN_PROGRESS: 'W toku',
          RESOLVED: 'Rozwiązane',
          REJECTED: 'Odrzucone',
        };
        
        await createNotification({
          tenantId: tenantId!,
          userId: reportCreatorId,
          type: NotificationType.REPORT_STATUS_CHANGED,
          priority: newStatus === ReportStatus.RESOLVED ? NotificationPriority.HIGH : NotificationPriority.MEDIUM,
          title: 'Zmiana statusu zgłoszenia',
          message: `Status zgłoszenia dla pojazdu ${vehicleName} został zmieniony na: ${statusLabels[newStatus] || newStatus}`,
          metadata: {
            reportId: req.params.id,
            vehicleId: updated.vehicleId.toString(),
            oldStatus,
            newStatus,
          },
        });
      }
    } catch (error) {
      console.error('Error creating report status notification:', error);
    }
    
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const reportsController = {
  createReport,
  listReports,
  getReportById,
  updateReportStatus,
};


