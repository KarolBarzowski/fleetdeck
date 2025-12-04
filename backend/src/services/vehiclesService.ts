import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import Vehicle, { IVehicle } from '../models/Vehicle';
import { s3, S3_BUCKET, s3PublicUrl } from '../configs/s3';
import { Types } from 'mongoose';
import { Reservation, ReservationStatus } from '../models/Reservation';
import { UsageType } from '../types/vehiclesTypes';
import { Employee } from '../models/Employee';

type PhotoDoc = {
  id: string;
  key: string;
  url: string;
  thumbKey?: string;
  thumbUrl?: string;
  order: number;
};

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

function getExt(file: Express.Multer.File) {
  const fromMime = EXT_BY_MIME[file.mimetype];
  if (fromMime) return fromMime;
  const fromName = file.originalname.split('.').pop();
  return fromName || 'jpg';
}

async function uploadOneToS3(buffer: Buffer, contentType: string, key: string) {
  await s3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );
  return s3PublicUrl(key);
}

export async function uploadNewPhotosToS3(
  files: Express.Multer.File[],
  tenantPrefix: string
): Promise<PhotoDoc[]> {
  const out: PhotoDoc[] = [];
  let order = 0;

  for (const f of files) {
    const id = randomUUID();
    const ext = getExt(f);
    const base = `${tenantPrefix}/vehicles/${id}`;

    const key = `${base}.${ext}`;
    const url = await uploadOneToS3(f.buffer, f.mimetype, key);

    const thumbKey = `${base}_thumb.webp`;
    const thumbBuffer = await sharp(f.buffer)
      .resize({ width: 800 })
      .webp({ quality: 82 })
      .toBuffer();
    const thumbUrl = await uploadOneToS3(thumbBuffer, 'image/webp', thumbKey);

    out.push({ id, key, url, thumbKey, thumbUrl, order: order++ });
  }
  return out;
}

export async function deletePhotosFromS3(photos: PhotoDoc[]) {
  for (const p of photos) {
    try {
      await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: p.key }));
      if (p.thumbKey)
        await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: p.thumbKey }));
    } catch {}
  }
}

export async function createVehicleWithPhotos(
  data: any,
  files: Express.Multer.File[],
  tenantId: string
) {
  const tenantPrefix = `tenants/${tenantId}`;
  const newPhotos = await uploadNewPhotosToS3(files, tenantPrefix);
  newPhotos.forEach((p, i) => (p.order = i));

  const doc = await Vehicle.create({ ...data, tenantId, photos: newPhotos });
  return doc.toObject();
}

export async function updateVehicleWithPhotos(
  id: string,
  data: any,
  files: Express.Multer.File[],
  tenantId: string
) {
  const vehicle = await Vehicle.findById(id);
  if (!vehicle) throw new Error('NOT_FOUND');

  const keptIds: string[] = Array.isArray(data.keptPhotoIds) ? data.keptPhotoIds : [];

  const toDelete = (vehicle.photos as PhotoDoc[]).filter((p) => !keptIds.includes(p.id));
  await deletePhotosFromS3(toDelete);

  const kept = (vehicle.photos as PhotoDoc[]).filter((p) => keptIds.includes(p.id));
  kept.sort((a, b) => a.order - b.order);

  const tenantPrefix = `tenants/${tenantId}`;
  const uploaded = await uploadNewPhotosToS3(files, tenantPrefix);

  const photos: PhotoDoc[] = [...kept, ...uploaded].map((p, i) => ({ ...p, order: i }));
  delete (data as any).keptPhotoIds;

  const updated = await Vehicle.findByIdAndUpdate(id, { ...data, tenantId, photos }, { new: true });
  return updated?.toObject();
}

interface GetVehiclesQuery {}

const getVehicles = async (tenantId: string, _query: GetVehiclesQuery) => {
  const vehicles = await Vehicle.find({ tenantId })
    .populate('locationId')
    .populate('assignedDriverId')
    .populate('departmentId');

  return vehicles;
};

const createVehicle = async (tenantId: string, vehicleData: IVehicle) => {
  const newVehicle = new Vehicle({
    ...vehicleData,
    tenantId: new Types.ObjectId(tenantId),
  });

  await newVehicle.save();
  return newVehicle;
};

const getVehicleById = async (tenantId: string, vehicleId: string) => {
  const vehicle = await Vehicle.findOne({
    _id: vehicleId,
    tenantId,
  })
    .populate('locationId')
    .populate('assignedDriverId')
    .populate('departmentId');

  return vehicle;
};

const editVehicle = async (tenantId: string, vehicleId: string, updateData: Partial<IVehicle>) => {
  const vehicle = await Vehicle.findOneAndUpdate(
    { _id: vehicleId, tenantId },
    { $set: updateData },
    { new: true }
  )
    .populate('locationId')
    .populate('assignedDriverId')
    .populate('departmentId');

  return vehicle;
};

const deleteVehicle = async (tenantId: string, vehicleId: string) => {
  const vehicle = await Vehicle.findOneAndDelete({
    _id: vehicleId,
    tenantId,
  });
  return vehicle;
};

const getAvailableVehicles = async (
  tenantId: string,
  range?: { startDate?: Date; endDate?: Date },
  filters?: { departmentId?: string; locationId?: string; name?: string }
) => {
  const findQuery: any = {
    tenantId,
    usageType: { $ne: UsageType.PRIVATE },
  };

  if (filters?.departmentId) findQuery.departmentId = new Types.ObjectId(filters.departmentId);
  if (filters?.locationId) findQuery.locationId = new Types.ObjectId(filters.locationId);
  if (filters?.name) {
    const re = new RegExp(filters.name, 'i');
    findQuery.$or = [{ make: re }, { vehicleModel: re }, { licensePlate: re }];
  }

  const vehicles = await Vehicle.find(findQuery)
    .populate('locationId')
    .populate('assignedDriverId')
    .lean();

  const now = new Date();
  const hasRange = !!(range?.startDate && range?.endDate);

  const vehiclesWithAvailability = await Promise.all(
    vehicles.map(async (vehicle) => {
      let activeReservation;
      if (hasRange) {
        const startDate = range!.startDate!;
        const endDate = range!.endDate!;
        activeReservation = await Reservation.findOne({
          vehicleId: vehicle._id,
          status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING] },
          $or: [
            { startDate: { $lt: endDate, $gte: startDate } },
            { endDate: { $gt: startDate, $lte: endDate } },
            { startDate: { $lte: startDate }, endDate: { $gte: endDate } },
          ],
        }).populate('userId', 'firstName lastName');
      } else {
        activeReservation = await Reservation.findOne({
          vehicleId: vehicle._id,
          status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING] },
          startDate: { $lte: now },
          endDate: { $gte: now },
        }).populate('userId', 'firstName lastName');
      }

      let availability: { status: string; busyUntil?: Date; busyByName?: string; busyById?: string } = {
        status: 'available',
      };
      if (activeReservation) {
        let busyById: string | undefined;
        try {
          const userPop: any = (activeReservation as any)?.userId;
          let userId: string | undefined;
          if (userPop) {
            if (typeof userPop === 'object') {
              userId = userPop._id?.toString?.() ?? userPop.id;
            } else if (typeof userPop === 'string') {
              userId = userPop;
            }
          }
          if (userId) {
            const employee = await Employee.findOne({ tenantId, userId });
            if (employee) busyById = (employee as any)._id?.toString() || employee.id;
          }
        } catch {}
        availability = {
          status: 'busy',
          busyUntil: activeReservation.endDate,
          busyByName: (activeReservation as any)?.userId
            ? `${(activeReservation as any).userId.firstName} ${(activeReservation as any).userId.lastName}`
            : undefined,
          busyById,
        };
      } else if (vehicle.status !== 'active') {
        availability = { status: 'in-service' };
      }

      return { ...vehicle, id: vehicle._id.toString(), availability };
    })
  );

  return vehiclesWithAvailability;
};

const getDashboardData = async (tenantId: string) => {
  const now = new Date();
  const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const upcomingMaintenanceVehicles = await Vehicle.find({
    tenantId,
    'maintenanceRecords.nextMaintenanceDate': {
      $gte: now,
      $lte: daysFromNow(30),
    },
  })
    .select('_id make vehicleModel licensePlate maintenanceRecords')
    .lean();

  const upcomingMaintenance = upcomingMaintenanceVehicles
    .flatMap((vehicle) =>
      (vehicle.maintenanceRecords || [])
        .filter((record) => {
          if (!record.nextMaintenanceDate) return false;
          const nextDate = new Date(record.nextMaintenanceDate);
          return nextDate >= now && nextDate <= daysFromNow(30);
        })
        .map((record) => ({
          vehicleId: vehicle._id.toString(),
          vehicleName: `${vehicle.make} ${vehicle.vehicleModel}`,
          licensePlate: vehicle.licensePlate,
          maintenanceName: record.name,
          maintenanceType: record.type,
          nextMaintenanceDate: record.nextMaintenanceDate as Date,
        }))
    )
    .sort((a, b) => new Date(a.nextMaintenanceDate).getTime() - new Date(b.nextMaintenanceDate).getTime())
    .slice(0, 10);

  const expiringInsuranceVehicles = await Vehicle.find({
    tenantId,
    'insuranceDetails.endDate': {
      $gte: now,
      $lte: daysFromNow(60),
    },
  })
    .select('_id make vehicleModel licensePlate insuranceDetails')
    .lean();

  const expiringInsurance = expiringInsuranceVehicles.map((vehicle) => ({
    vehicleId: vehicle._id.toString(),
    vehicleName: `${vehicle.make} ${vehicle.vehicleModel}`,
    licensePlate: vehicle.licensePlate,
    insurer: vehicle.insuranceDetails?.insurer,
    policyNumber: vehicle.insuranceDetails?.policyNumber,
    endDate: vehicle.insuranceDetails?.endDate,
  }));

  return {
    upcomingMaintenance,
    expiringInsurance,
  };
};

const getDashboardKPIs = async (tenantId: string) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  
  const vehicles = await Vehicle.find({ tenantId }).lean();
  const totalVehicles = vehicles.length;
  const activeVehicles = vehicles.filter(v => v.status === 'active').length;
  const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;
  const inactiveVehicles = vehicles.filter(v => v.status === 'inactive').length;
  
  const availabilityRate = totalVehicles > 0 
    ? Math.round((activeVehicles / totalVehicles) * 100) 
    : 0;
  
  const { Reservation, ReservationStatus } = await import('../models/Reservation');
  
  const monthReservations = await Reservation.find({
    tenantId,
    startDate: { $gte: startOfMonth },
    status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.COMPLETED] },
  }).lean();
  
  const yearReservations = await Reservation.find({
    tenantId,
    startDate: { $gte: startOfYear },
    status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.COMPLETED] },
  }).lean();
  
  const totalDaysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const totalVehicleDaysInMonth = activeVehicles * totalDaysInMonth;
  
  let utilizedDays = 0;
  monthReservations.forEach((reservation: any) => {
    const days = Math.ceil(
      (new Date(reservation.endDate).getTime() - new Date(reservation.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    utilizedDays += days;
  });
  
  const utilizationRate = totalVehicleDaysInMonth > 0
    ? Math.round((utilizedDays / totalVehicleDaysInMonth) * 100)
    : 0;
  
  const vehiclesUsedThisMonth = new Set(
    monthReservations.map((r: any) => r.vehicleId.toString())
  ).size;
  
  const vehicleUsageRate = activeVehicles > 0
    ? Math.round((vehiclesUsedThisMonth / activeVehicles) * 100)
    : 0;
  
  const Repair = (await import('../models/Repair')).default;
  
  const monthRepairs = await Repair.find({
    tenantId,
    repairDate: { $gte: startOfMonth },
  }).lean();
  
  const yearRepairs = await Repair.find({
    tenantId,
    repairDate: { $gte: startOfYear },
  }).lean();
  
  let monthServiceCosts = monthRepairs.reduce((sum: number, repair: any) => {
    return sum + (repair.cost || 0);
  }, 0);
  
  vehicles.forEach((vehicle: any) => {
    if (vehicle.maintenanceRecords && Array.isArray(vehicle.maintenanceRecords)) {
      vehicle.maintenanceRecords.forEach((record: any) => {
        if (record.date) {
          const recordDate = new Date(record.date);
          if (recordDate >= startOfMonth) {
            monthServiceCosts += record.cost || 0;
          }
        }
      });
    }
  });
  
  const yearServiceCosts = yearRepairs.reduce((sum: number, repair: any) => {
    return sum + (repair.cost || 0);
  }, 0);
  
  const monthInsuranceCosts = vehicles.reduce((sum: number, vehicle: any) => {
    if (vehicle.insuranceDetails?.premiumAmount) {
      return sum + (vehicle.insuranceDetails.premiumAmount / 12);
    }
    return sum;
  }, 0);
  
  const yearInsuranceCosts = vehicles.reduce((sum: number, vehicle: any) => {
    if (vehicle.insuranceDetails?.premiumAmount) {
      return sum + vehicle.insuranceDetails.premiumAmount;
    }
    return sum;
  }, 0);
  
  const totalMonthlyCosts = monthServiceCosts + monthInsuranceCosts;
  const totalYearlyCosts = yearServiceCosts + yearInsuranceCosts;
  
  const costPerVehicleMonthly = activeVehicles > 0
    ? Math.round(totalMonthlyCosts / activeVehicles)
    : 0;
  
  const totalReservationsThisMonth = monthReservations.length;
  const totalReservationsThisYear = yearReservations.length;
  const avgReservationsPerVehicle = activeVehicles > 0
    ? (totalReservationsThisMonth / activeVehicles).toFixed(1)
    : '0.0';
  
  return {
    fleetUtilization: {
      utilizationRate,
      vehicleUsageRate,
      utilizedDays,
      totalVehicleDays: totalVehicleDaysInMonth,
      vehiclesUsed: vehiclesUsedThisMonth,
      totalReservationsThisMonth,
      avgReservationsPerVehicle,
    },
    costs: {
      monthly: {
        service: monthServiceCosts,
        insurance: monthInsuranceCosts,
        total: totalMonthlyCosts,
      },
      yearly: {
        service: yearServiceCosts,
        insurance: yearInsuranceCosts,
        total: totalYearlyCosts,
      },
      costPerVehicleMonthly,
    },
    availability: {
      totalVehicles,
      activeVehicles,
      maintenanceVehicles,
      inactiveVehicles,
      availabilityRate,
    },
  };
};

export const vehiclesService = {
  getVehicles,
  createVehicle,
  getVehicleById,
  editVehicle,
  deleteVehicle,
  getAvailableVehicles,
  createVehicleWithPhotos,
  updateVehicleWithPhotos,
};

export { getDashboardData, getDashboardKPIs };
