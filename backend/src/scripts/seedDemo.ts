import dotenv from 'dotenv';
dotenv.config();
import mongoose, { Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { faker } from '@faker-js/faker';

import { User } from '../models/User';
import { Tenant } from '../models/Tenant';
import { Employee } from '../models/Employee';
import { Department } from '../models/Department';
import { Location } from '../models/Location';
import Vehicle from '../models/Vehicle';
import { Reservation, ReservationStatus } from '../models/Reservation';
import { Roles } from '../types/authTypes';
import {
  VehicleOwnershipType,
  UsageType,
  VehicleStatus,
  FuelType,
  TransmissionType,
  VehicleType,
} from '../types/vehiclesTypes';
import Insurance, { InsuranceType } from '../models/Insurance';
import Repair, { RepairStatus, RepairType } from '../models/Repair';
import { Report, ReportStatus, ReportType } from '../models/Report';
import DocumentModel, { DocumentCategory, DocumentEntityType } from '../models/Document';
import { CarSharing, CarSharingStatus } from '../models/CarSharing';
import { Notification, NotificationType, NotificationPriority } from '../models/Notification';
import { createAuditLog } from '../services/auditLogService';
import { AuditAction, AuditLog, AuditResourceType } from '../models/AuditLog';

type CreatedRefs = {
  tenantId: Types.ObjectId;
  users: Record<string, Types.ObjectId>;
  employees: Record<string, Types.ObjectId>;
  departments: Record<string, Types.ObjectId>;
  locations: Record<string, Types.ObjectId>;
  vehicles: Record<string, Types.ObjectId>;
};

function getMongoUri(): string {
  const password = encodeURIComponent(process.env.MONGODB_PASSWORD || '');
  const isDev = process.env.NODE_ENV === 'development';
  return isDev
    ? 'mongodb://127.0.0.1:27017/vehicle_management_db'
    : `mongodb+srv://admin:${password}@cluster0.gisgbzb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
}

async function upsertUser(email: string, firstName: string, lastName: string, password: string) {
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { firstName, lastName, password: hashed } },
    { new: true, upsert: true }
  );
  return user!;
}

async function upsertEmployee(
  userId: Types.ObjectId,
  tenantId: Types.ObjectId,
  firstName: string,
  lastName: string,
  roles: Roles[]
) {
  const userIdObj = userId instanceof Types.ObjectId ? userId : new Types.ObjectId(String(userId));
  const tenantIdObj =
    tenantId instanceof Types.ObjectId ? tenantId : new Types.ObjectId(String(tenantId));
  const employee = await Employee.findOneAndUpdate(
    { userId: userIdObj, tenantId: tenantIdObj },
    {
      $setOnInsert: {
        userId: userIdObj,
        tenantId: tenantIdObj,
        firstName,
        lastName,
        emails: [{ value: await User.findById(userIdObj).then((u) => u?.email || '') }],
        phoneNumbers: [],
      },
      $set: { roles },
    },
    { new: true, upsert: true }
  );
  return employee!;
}

async function upsertDepartment(tenantId: Types.ObjectId, name: string) {
  const tenantIdObj =
    tenantId instanceof Types.ObjectId ? tenantId : new Types.ObjectId(String(tenantId));
  const doc = await Department.findOneAndUpdate(
    { tenantId: tenantIdObj, name },
    { $setOnInsert: { name }, $set: { tenantId: tenantIdObj } },
    { new: true, upsert: true }
  );
  return doc!;
}

async function upsertLocation(
  tenantId: Types.ObjectId,
  data: { name: string; address?: string; city?: string; postalCode?: string; country?: string }
) {
  const tenantIdObj =
    tenantId instanceof Types.ObjectId ? tenantId : new Types.ObjectId(String(tenantId));
  const doc = await Location.findOneAndUpdate(
    { tenantId: tenantIdObj, name: data.name },
    { $set: { ...data, tenantId: tenantIdObj } },
    { new: true, upsert: true }
  );
  return doc!;
}

function padVin(num: number): string {
  const base = `DEMO${num.toString().padStart(13, '0')}`;
  return base.slice(0, 17);
}

async function upsertVehicle(
  tenantId: Types.ObjectId,
  data: {
    vin: string;
    make: string;
    model: string;
    licensePlate: string;
    type: VehicleType;
    status: VehicleStatus;
    usageType: UsageType;
    ownershipType: VehicleOwnershipType;
    seatingCapacity: number;
    year: number;
    fuelType?: FuelType;
    transmission?: TransmissionType;
    locationId?: Types.ObjectId | null;
    departmentId?: Types.ObjectId | null;
    assignedDriverId?: Types.ObjectId | null;
    insuranceEndDateDaysFromNow?: number;
    maintenanceNextDaysFromNow?: number;
  }
) {
  const tenantIdObj =
    tenantId instanceof Types.ObjectId ? tenantId : new Types.ObjectId(String(tenantId));

  const existing = await Vehicle.findOne({ tenantId: tenantIdObj, vin: data.vin });
  const nextMaintenanceDate = data.maintenanceNextDaysFromNow
    ? new Date(Date.now() + data.maintenanceNextDaysFromNow * 24 * 60 * 60 * 1000)
    : null;
  const insuranceEndDate = data.insuranceEndDateDaysFromNow
    ? new Date(Date.now() + data.insuranceEndDateDaysFromNow * 24 * 60 * 60 * 1000)
    : null;

  if (existing) {
    existing.set({
      tenantId: tenantIdObj,
      make: data.make,
      vehicleModel: data.model,
      licensePlate: data.licensePlate,
      type: data.type,
      status: data.status,
      usageType: data.usageType,
      ownershipType: data.ownershipType,
      seatingCapacity: data.seatingCapacity,
      year: data.year,
      fuelType: data.fuelType,
      transmission: data.transmission,
      locationId: data.locationId
        ? data.locationId instanceof Types.ObjectId
          ? data.locationId
          : new Types.ObjectId(String(data.locationId))
        : null,
      departmentId: data.departmentId
        ? data.departmentId instanceof Types.ObjectId
          ? data.departmentId
          : new Types.ObjectId(String(data.departmentId))
        : null,
      assignedDriverId: data.assignedDriverId
        ? data.assignedDriverId instanceof Types.ObjectId
          ? data.assignedDriverId
          : new Types.ObjectId(String(data.assignedDriverId))
        : null,
      insuranceDetails: insuranceEndDate ? { endDate: insuranceEndDate } : undefined,
    });
    if (nextMaintenanceDate) {
      const records = Array.isArray((existing as any).maintenanceRecords)
        ? (existing as any).maintenanceRecords
        : [];
      if (records.length === 0) {
        (existing as any).maintenanceRecords = [
          { name: 'Przegląd okresowy', type: 'Inspection', nextMaintenanceDate },
        ];
      } else {
        records[0].nextMaintenanceDate = nextMaintenanceDate;
      }
    }
    await existing.save();
    return existing;
  }

  const locationIdObj = data.locationId
    ? data.locationId instanceof Types.ObjectId
      ? data.locationId
      : new Types.ObjectId(String(data.locationId))
    : null;
  const departmentIdObj = data.departmentId
    ? data.departmentId instanceof Types.ObjectId
      ? data.departmentId
      : new Types.ObjectId(String(data.departmentId))
    : null;
  const assignedDriverIdObj = data.assignedDriverId
    ? data.assignedDriverId instanceof Types.ObjectId
      ? data.assignedDriverId
      : new Types.ObjectId(String(data.assignedDriverId))
    : null;

  const created = await Vehicle.create({
    tenantId: tenantIdObj,
    vin: data.vin,
    make: data.make,
    vehicleModel: data.model,
    licensePlate: data.licensePlate,
    type: data.type,
    status: data.status,
    usageType: data.usageType,
    ownershipType: data.ownershipType,
    seatingCapacity: data.seatingCapacity,
    year: data.year,
    fuelType: data.fuelType,
    transmission: data.transmission,
    locationId: locationIdObj,
    departmentId: departmentIdObj,
    assignedDriverId: assignedDriverIdObj,
    insuranceDetails: insuranceEndDate ? { endDate: insuranceEndDate } : undefined,
    maintenanceRecords: nextMaintenanceDate
      ? [{ name: 'Przegląd okresowy', type: 'Inspection', nextMaintenanceDate }]
      : [],
    photos: [],
  });
  return created;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOne<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

async function upsertEmployeeWithoutUser(
  tenantId: Types.ObjectId,
  index: number,
  roles: Roles[] = [Roles.USER]
) {
  faker.seed(index);
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const emailValue = faker.internet.email({ firstName, lastName }).toLowerCase();

  let user = await User.findOne({ email: emailValue });
  if (!user) {
    const hashedPassword = await bcrypt.hash('demo123', 10);
    user = await User.create({
      email: emailValue,
      firstName,
      lastName,
      password: hashedPassword,
      tenantId: tenantId.toString(),
    });
  } else {
    if (!user.tenantId) {
      user.tenantId = tenantId.toString();
      await user.save();
    }
  }

  const tenantIdObj =
    tenantId instanceof Types.ObjectId ? tenantId : new Types.ObjectId(String(tenantId));
  const userIdObj =
    user._id instanceof Types.ObjectId ? user._id : new Types.ObjectId(String(user._id));
  const employee = await Employee.findOneAndUpdate(
    { tenantId: tenantIdObj, userId: userIdObj },
    {
      $setOnInsert: {
        userId: userIdObj,
        tenantId: tenantIdObj,
        firstName,
        lastName,
        emails: [{ value: emailValue }],
        phoneNumbers: [],
      },
      $set: { roles },
    },
    { new: true, upsert: true }
  );
  return employee!;
}

async function generateMoreEmployees(
  tenantId: Types.ObjectId,
  currentCount: number,
  targetTotal: number,
  indexOffset: number = 0
): Promise<Types.ObjectId[]> {
  const createdIds: Types.ObjectId[] = [];
  const toCreate = Math.max(0, targetTotal - currentCount);
  for (let i = 1; i <= toCreate; i++) {
    const idx = indexOffset + i;
    const roles = idx % 10 === 0 ? [Roles.ADMIN] : [Roles.USER];
    const emp = await upsertEmployeeWithoutUser(tenantId, idx, roles);
    createdIds.push(emp._id as Types.ObjectId);
  }
  return createdIds;
}

async function generateVehicles(
  tenantId: Types.ObjectId,
  startIndex: number,
  count: number,
  opts: {
    departments: Types.ObjectId[];
    locations: Types.ObjectId[];
    employees: Types.ObjectId[];
  }
): Promise<Types.ObjectId[]> {
  const out: Types.ObjectId[] = [];

  const makes = [
    { make: 'Toyota', models: ['Corolla', 'Yaris', 'Camry'] },
    { make: 'Skoda', models: ['Octavia', 'Superb', 'Fabia'] },
    { make: 'VW', models: ['Golf', 'Passat', 'Polo'] },
    { make: 'Ford', models: ['Focus', 'Mondeo', 'Fiesta'] },
    { make: 'Tesla', models: ['Model 3', 'Model Y'] },
    { make: 'Hyundai', models: ['i30', 'Tucson'] },
  ];

  const types = [VehicleType.Passenger, VehicleType.Van, VehicleType.Other];
  const statuses = [VehicleStatus.Active, VehicleStatus.Maintenance, VehicleStatus.Inactive];
  const usages = [UsageType.SHARED, UsageType.ASSIGNED];
  const ownerships = [
    VehicleOwnershipType.LEASE,
    VehicleOwnershipType.LONG_TERM_RENTAL,
    VehicleOwnershipType.CASH_PURCHASE,
  ];
  const fuels = [FuelType.PETROL, FuelType.DIESEL, FuelType.ELECTRIC, FuelType.HYBRID];
  const transmissions = [TransmissionType.MANUAL, TransmissionType.AUTOMATIC];

  for (let i = 0; i < count; i++) {
    const idx = startIndex + i;
    const mk = pickOne(makes);
    const model = pickOne(mk.models);

    const licensePlate = `WX-DEMO-${idx.toString().padStart(3, '0')}`;
    const vin = padVin(idx);
    const type = pickOne(types);
    const status = pickOne(statuses);
    const usageType = pickOne(usages);
    const ownershipType = pickOne(ownerships);
    const fuelType = pickOne(fuels);
    const transmission = pickOne(transmissions);
    const year = randomInt(2017, 2024);
    const seatingCapacity = type === VehicleType.Van ? randomInt(2, 9) : randomInt(4, 5);
    const locationId = pickOne(opts.locations);
    const departmentId = pickOne(opts.departments);
    const assignedDriverId =
      Math.random() < 0.5 && opts.employees.length > 0 ? pickOne(opts.employees) : null;

    const insuranceEndDateDaysFromNow = Math.random() < 0.3 ? randomInt(10, 55) : undefined;
    const maintenanceNextDaysFromNow = Math.random() < 0.25 ? randomInt(3, 30) : undefined;

    const doc = await upsertVehicle(tenantId, {
      vin,
      make: mk.make,
      model,
      licensePlate,
      type,
      status,
      usageType,
      ownershipType,
      seatingCapacity,
      year,
      fuelType,
      transmission,
      locationId,
      departmentId,
      assignedDriverId,
      insuranceEndDateDaysFromNow,
      maintenanceNextDaysFromNow,
    });
    out.push(doc._id as Types.ObjectId);
  }
  return out;
}

function publicBaseUrl(): string {
  const bucket = process.env.S3_BUCKET;
  const region = process.env.AWS_REGION;
  return bucket && region ? `https://${bucket}.s3.${region}.amazonaws.com` : 'https://example.com';
}

async function seedInsurances(
  tenantId: Types.ObjectId,
  vehicleIds: Types.ObjectId[],
  target: number = 30
): Promise<void> {
  const existing = await Insurance.countDocuments({ tenantId });
  const toCreate = Math.max(0, target - existing);
  const insurers = ['PZU', 'Allianz', 'Ergo Hestia', 'Warta', 'Generali', 'AXA', 'Compensa'];
  const types = [InsuranceType.OC, InsuranceType.AC, InsuranceType.CASCO, InsuranceType.FULL];
  for (let i = 0; i < toCreate; i++) {
    faker.seed(i);
    const vehicleIdRaw = vehicleIds[i % vehicleIds.length];
    const vehicleId =
      vehicleIdRaw instanceof Types.ObjectId
        ? vehicleIdRaw
        : new Types.ObjectId(String(vehicleIdRaw));

    const start = new Date(Date.now() - randomInt(10, 90) * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + randomInt(120, 365) * 24 * 60 * 60 * 1000);
    await Insurance.create({
      tenantId: new Types.ObjectId(tenantId),
      vehicleId,
      insurer: insurers[i % insurers.length],
      policyNumber: faker.string.alphanumeric({ length: 12, casing: 'upper' }),
      insuranceType: types[i % types.length],
      startDate: start,
      endDate: end,
      premiumAmount: randomInt(1000, 4000),
      notes: faker.lorem.sentence(),
    });
  }
}

async function seedRepairs(
  tenantId: Types.ObjectId,
  vehicleIds: Types.ObjectId[],
  target: number = 40
): Promise<void> {
  const existing = await Repair.countDocuments({ tenantId });
  const toCreate = Math.max(0, target - existing);
  const types = [
    RepairType.MAINTENANCE,
    RepairType.REPAIR,
    RepairType.INSPECTION,
    RepairType.OTHER,
  ];
  const statuses = [RepairStatus.PENDING, RepairStatus.IN_PROGRESS, RepairStatus.COMPLETED];
  const repairTitles = [
    'Wymiana oleju i filtra',
    'Naprawa układu hamulcowego',
    'Przegląd techniczny',
    'Wymiana opon',
    'Naprawa klimatyzacji',
    'Wymiana paska rozrządu',
    'Naprawa układu wydechowego',
    'Wymiana świec zapłonowych',
  ];
  for (let i = 0; i < toCreate; i++) {
    faker.seed(i);
    const vehicleIdRaw = vehicleIds[(i * 3 + 7) % vehicleIds.length];
    const vehicleId =
      vehicleIdRaw instanceof Types.ObjectId
        ? vehicleIdRaw
        : new Types.ObjectId(String(vehicleIdRaw));
    const status = statuses[i % statuses.length];
    const repairDate = new Date(Date.now() - randomInt(1, 60) * 24 * 60 * 60 * 1000);
    const completionDate =
      status === RepairStatus.COMPLETED
        ? new Date(repairDate.getTime() + randomInt(1, 7) * 24 * 60 * 60 * 1000)
        : undefined;
    await Repair.create({
      tenantId: new Types.ObjectId(tenantId),
      vehicleId,
      title: repairTitles[i % repairTitles.length] || faker.lorem.words(3),
      description: faker.lorem.paragraph(),
      type: types[i % types.length],
      status,
      cost: randomInt(100, 3000),
      mileage: randomInt(10000, 200000),
      repairDate,
      completionDate,
      workshopName: faker.company.name(),
      contactInfo: faker.phone.number(),
      notes: faker.lorem.sentence(),
    });
  }
}

async function seedReports(
  tenantId: Types.ObjectId,
  vehicleIds: Types.ObjectId[],
  userIds: Types.ObjectId[],
  target: number = 20
): Promise<void> {
  const existing = await Report.countDocuments({ tenantId });
  const toCreate = Math.max(0, target - existing);
  const types = [ReportType.DAMAGE, ReportType.TECHNICAL, ReportType.SERVICE];
  const statuses = [ReportStatus.OPEN, ReportStatus.IN_PROGRESS, ReportStatus.RESOLVED];
  const reportDescriptions = [
    'Uszkodzenie zderzaka przedniego',
    'Problem z silnikiem - dźwięki stukania',
    'Awaria klimatyzacji',
    'Pęknięta szyba przednia',
    'Problem z hamulcami',
    'Wyciek oleju',
    'Uszkodzenie lakieru',
    'Problem z elektryką',
  ];
  for (let i = 0; i < toCreate; i++) {
    faker.seed(i);
    const vehicleIdRaw = vehicleIds[(i * 5 + 13) % vehicleIds.length];
    const vehicleId =
      vehicleIdRaw instanceof Types.ObjectId
        ? vehicleIdRaw
        : new Types.ObjectId(String(vehicleIdRaw));
    const createdByRaw = userIds[i % userIds.length];
    const createdBy =
      createdByRaw instanceof Types.ObjectId
        ? createdByRaw
        : new Types.ObjectId(String(createdByRaw));
    const status = statuses[i % statuses.length];
    await Report.create({
      tenantId: new Types.ObjectId(tenantId),
      vehicleId,
      createdBy,
      type: types[i % types.length],
      description: reportDescriptions[i % reportDescriptions.length] || faker.lorem.paragraph(),
      status,
      photos: [],
    } as any);
  }
}

async function seedDocuments(
  tenantId: Types.ObjectId,
  vehicleIds: Types.ObjectId[],
  repairIds: Types.ObjectId[],
  insuranceIds: Types.ObjectId[],
  userId: Types.ObjectId,
  target: number = 20
): Promise<void> {
  const existing = await DocumentModel.countDocuments({ tenantId });
  const toCreate = Math.max(0, target - existing);
  const baseUrl = publicBaseUrl();
  const categories = [
    DocumentCategory.INVOICE,
    DocumentCategory.SERVICE_RECORD,
    DocumentCategory.INSURANCE_POLICY,
    DocumentCategory.REPAIR_DOCUMENTATION,
  ];
  const entityTypes = [
    DocumentEntityType.VEHICLE,
    DocumentEntityType.REPAIR,
    DocumentEntityType.INSURANCE,
  ];
  const documentTitles = [
    'Faktura za naprawę',
    'Protokół przeglądu technicznego',
    'Polisa ubezpieczeniowa',
    'Dokumentacja naprawy',
    'Rachunek za części',
    'Kopia rejestracji',
    'Umowa serwisowa',
    'Raport z diagnostyki',
  ];
  for (let i = 0; i < toCreate; i++) {
    faker.seed(i);
    const eType = entityTypes[i % entityTypes.length];
    let entityIdRaw: Types.ObjectId | string = vehicleIds[i % vehicleIds.length];
    if (eType === DocumentEntityType.REPAIR && repairIds.length) {
      entityIdRaw = repairIds[i % repairIds.length];
    } else if (eType === DocumentEntityType.INSURANCE && insuranceIds.length) {
      entityIdRaw = insuranceIds[i % insuranceIds.length];
    }
    const entityId =
      entityIdRaw instanceof Types.ObjectId ? entityIdRaw : new Types.ObjectId(String(entityIdRaw));
    const uploadedBy =
      userId instanceof Types.ObjectId ? userId : new Types.ObjectId(String(userId));
    const id = randomUUID();
    const key = `tenants/${tenantId.toString()}/documents/${id}.pdf`;
    const url = `${baseUrl}/${key}`;
    await DocumentModel.create({
      tenantId: new Types.ObjectId(tenantId),
      entityType: eType,
      entityId,
      category: categories[i % categories.length],
      title: documentTitles[i % documentTitles.length] || faker.lorem.words(3),
      description: faker.lorem.sentence(),
      documentDate: faker.date.past(),
      file: {
        id,
        key,
        url,
        fileName: faker.system.fileName({ extensionCount: 1 }),
        fileSize: randomInt(10_000, 500_000),
        mimeType: 'application/pdf',
        uploadedAt: new Date(),
      },
      uploadedBy,
      tags: [faker.lorem.word()],
      isArchived: false,
    });
  }
}

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function toTimeStr(d: Date): string {
  return d.toTimeString().slice(0, 5);
}

async function seedCarSharings(
  tenantId: Types.ObjectId,
  reservations: Array<{
    _id: Types.ObjectId;
    startDate: Date;
    endDate: Date;
    userId: Types.ObjectId;
  }>,
  target: number = 5
): Promise<void> {
  const existing = await CarSharing.countDocuments({ tenantId });
  const toCreate = Math.max(0, target - existing);
  for (let i = 0; i < toCreate; i++) {
    if (!reservations.length) break;
    faker.seed(i);
    const res = reservations[(i * 3 + 1) % reservations.length];
    const dep = new Date(res.startDate.getTime() + randomInt(0, 12) * 60 * 60 * 1000);
    const ret = new Date(
      Math.min(res.endDate.getTime(), dep.getTime() + randomInt(1, 8) * 60 * 60 * 1000)
    );
    const reservationId =
      res._id instanceof Types.ObjectId ? res._id : new Types.ObjectId(String(res._id));
    const driverId =
      res.userId instanceof Types.ObjectId ? res.userId : new Types.ObjectId(String(res.userId));
    await CarSharing.create({
      tenantId: new Types.ObjectId(tenantId),
      reservationId,
      driverId,
      departureLocation: faker.location.streetAddress(),
      departureDate: toDateStr(dep),
      departureTime: toTimeStr(dep),
      returnLocation: faker.location.streetAddress(),
      returnDate: toDateStr(ret),
      returnTime: toTimeStr(ret),
      availableSeats: randomInt(1, 4),
      passengers: [],
      status: CarSharingStatus.ACTIVE,
    });
  }
}

async function seedNotifications(
  tenantId: Types.ObjectId,
  userIds: Types.ObjectId[],
  target: number = 20
): Promise<void> {
  const existing = await Notification.countDocuments({ tenantId });
  const toCreate = Math.max(0, target - existing);
  const types = [
    NotificationType.MAINTENANCE_DUE_SOON,
    NotificationType.INSURANCE_EXPIRING_SOON,
    NotificationType.RESERVATION_CREATED,
    NotificationType.RESERVATION_APPROVED,
    NotificationType.REPORT_STATUS_CHANGED,
  ];
  const priorities = [
    NotificationPriority.LOW,
    NotificationPriority.MEDIUM,
    NotificationPriority.HIGH,
  ];
  for (let i = 0; i < toCreate; i++) {
    faker.seed(i);
    const userIdRaw = userIds[i % userIds.length];
    const userId =
      userIdRaw instanceof Types.ObjectId ? userIdRaw : new Types.ObjectId(String(userIdRaw));
    await Notification.create({
      tenantId: new Types.ObjectId(tenantId),
      userId,
      type: types[i % types.length],
      priority: priorities[i % priorities.length],
      title: faker.lorem.sentence({ min: 3, max: 6 }),
      message: faker.lorem.paragraph(),
      read: faker.datatype.boolean(),
      metadata: {},
    });
  }
}

async function seedAuditLogs(
  tenantId: Types.ObjectId,
  userId: Types.ObjectId,
  vehicleIds: Types.ObjectId[],
  target: number = 20
): Promise<void> {
  const existing = await AuditLog.countDocuments({ tenantId });
  const toCreate = Math.max(0, target - existing);
  const actions = [
    AuditAction.VEHICLE_CREATED,
    AuditAction.VEHICLE_UPDATED,
    AuditAction.RESERVATION_CREATED,
    AuditAction.REPORT_CREATED,
    AuditAction.EMPLOYEE_UPDATED,
  ];
  for (let i = 0; i < toCreate; i++) {
    faker.seed(i);
    const vehicleIdRaw = vehicleIds[i % vehicleIds.length];
    const vehicleId =
      vehicleIdRaw instanceof Types.ObjectId
        ? vehicleIdRaw
        : new Types.ObjectId(String(vehicleIdRaw));
    const userIdObj =
      userId instanceof Types.ObjectId ? userId : new Types.ObjectId(String(userId));
    const tenantIdObj =
      tenantId instanceof Types.ObjectId ? tenantId : new Types.ObjectId(String(tenantId));
    await createAuditLog({
      userId: userIdObj,
      tenantId: tenantIdObj,
      action: actions[i % actions.length],
      resourceType: AuditResourceType.VEHICLE,
      resourceId: vehicleId,
      description: faker.lorem.sentence(),
      metadata: { seed: true },
      ipAddress: faker.internet.ip(),
      userAgent: faker.internet.userAgent(),
    });
  }
}

async function createReservationIfMissing(
  tenantId: Types.ObjectId,
  vehicleId: Types.ObjectId,
  userId: Types.ObjectId,
  startDate: Date,
  endDate: Date,
  purpose?: string
) {
  const tenantIdObj =
    tenantId instanceof Types.ObjectId ? tenantId : new Types.ObjectId(String(tenantId));
  const vehicleIdObj =
    vehicleId instanceof Types.ObjectId ? vehicleId : new Types.ObjectId(String(vehicleId));
  const userIdObj = userId instanceof Types.ObjectId ? userId : new Types.ObjectId(String(userId));

  const existing = await Reservation.findOne({
    tenantId: tenantIdObj,
    vehicleId: vehicleIdObj,
    userId: userIdObj,
    startDate,
    endDate,
  });
  if (existing) return existing;
  const res = await Reservation.create({
    tenantId: tenantIdObj,
    vehicleId: vehicleIdObj,
    userId: userIdObj,
    startDate,
    endDate,
    purpose,
    status: ReservationStatus.CONFIRMED,
  });
  return res;
}

async function seedTenant(
  tenantName: string,
  tenantIndex: number
): Promise<{ tenantId: Types.ObjectId; users: Record<string, Types.ObjectId> }> {
  let tenant = await Tenant.findOne({ name: tenantName });
  if (!tenant) {
    tenant = await Tenant.create({ name: tenantName, ownerId: new Types.ObjectId() });
  }

  const tenantId = tenant._id as Types.ObjectId;

  const owner = await upsertUser('owner@demo.local', 'Olivia', 'Owner', 'demo123');
  const admin = await upsertUser('admin@demo.local', 'Adam', 'Admin', 'demo123');
  const user1 = await upsertUser('user1@demo.local', 'Uma', 'User', 'demo123');
  const user2 = await upsertUser('user2@demo.local', 'Urbain', 'User', 'demo123');

  await User.updateMany(
    { _id: { $in: [owner._id, admin._id, user1._id, user2._id] } },
    { $set: { tenantId: tenantId.toString() } }
  );

  const ownerIdObj =
    owner._id instanceof Types.ObjectId ? owner._id : new Types.ObjectId(String(owner._id));
  if (!tenant.ownerId || tenant.ownerId.toString() !== ownerIdObj.toString()) {
    tenant.ownerId = owner._id as any;
    await tenant.save();
  }

  const empOwner = await upsertEmployee(owner._id as Types.ObjectId, tenantId, 'Olivia', 'Owner', [
    Roles.OWNER,
  ]);
  const empAdmin = await upsertEmployee(admin._id as Types.ObjectId, tenantId, 'Adam', 'Admin', [
    Roles.ADMIN,
  ]);
  const empUser1 = await upsertEmployee(user1._id as Types.ObjectId, tenantId, 'Uma', 'User', [
    Roles.USER,
  ]);
  const empUser2 = await upsertEmployee(user2._id as Types.ObjectId, tenantId, 'Urbain', 'User', [
    Roles.USER,
  ]);

  const users: Record<string, Types.ObjectId> = {
    owner: owner._id as Types.ObjectId,
    admin: admin._id as Types.ObjectId,
    user1: user1._id as Types.ObjectId,
    user2: user2._id as Types.ObjectId,
  };

  const depOps = await upsertDepartment(tenantId, 'Operations');
  const depSales = await upsertDepartment(tenantId, 'Sales');

  const locWaw = await upsertLocation(tenantId, {
    name: 'Warsaw HQ',
    address: 'Nowogrodzka 12',
    city: 'Warsaw',
    postalCode: '00-511',
    country: 'PL',
  });
  const locKrk = await upsertLocation(tenantId, {
    name: 'Krakow Office',
    address: 'Szewska 5',
    city: 'Krakow',
    postalCode: '31-009',
    country: 'PL',
  });

  const existingEmployeesCount = await Employee.countDocuments({ tenantId });
  const targetEmployees = 30;
  const employeeIndexOffset = tenantIndex * 1000;
  const addedEmpIds = await generateMoreEmployees(
    tenantId,
    existingEmployeesCount,
    targetEmployees,
    employeeIndexOffset
  );

  const allEmployees = await Employee.find({ tenantId }).select('_id').lean();
  const employeeIds = allEmployees.map((e: any) => {
    const id = e._id;
    return id instanceof Types.ObjectId ? id : new Types.ObjectId(String(id));
  });

  const targetVehicles = 100;
  const vehicleCountBefore = await Vehicle.countDocuments({ tenantId });
  const toAddVehicles = Math.max(0, targetVehicles - vehicleCountBefore);

  if (toAddVehicles > 0) {
    const vinOffset = tenantIndex * 1000;
    await generateVehicles(tenantId, vinOffset + 1, toAddVehicles, {
      departments: [depOps._id as Types.ObjectId, depSales._id as Types.ObjectId],
      locations: [locWaw._id as Types.ObjectId, locKrk._id as Types.ObjectId],
      employees: employeeIds,
    });
    const vehicleCountAfter = await Vehicle.countDocuments({ tenantId });
    console.log(
      `  Created ${
        vehicleCountAfter - vehicleCountBefore
      } additional vehicles (total: ${vehicleCountAfter})`
    );
  }

  const allVehicles = await Vehicle.find({ tenantId }).select('_id').lean();
  const allVehicleIds = allVehicles.map((v: any) => {
    const id = v._id;
    return id instanceof Types.ObjectId ? id : new Types.ObjectId(String(id));
  });

  await seedInsurances(tenantId, allVehicleIds, 30);
  await seedRepairs(tenantId, allVehicleIds, 40);

  const repairDocs = await Repair.find({ tenantId }).select('_id').lean();
  const insuranceDocs = await Insurance.find({ tenantId }).select('_id').lean();
  const repairIds = repairDocs.map((r: any) => {
    const id = r._id;
    return id instanceof Types.ObjectId ? id : new Types.ObjectId(String(id));
  });
  const insuranceIds = insuranceDocs.map((r: any) => {
    const id = r._id;
    return id instanceof Types.ObjectId ? id : new Types.ObjectId(String(id));
  });

  const seedUserIds = [users.owner, users.admin, users.user1, users.user2];
  await seedReports(tenantId, allVehicleIds, seedUserIds, 20);
  await seedDocuments(tenantId, allVehicleIds, repairIds, insuranceIds, users.admin, 20);

  const now = new Date();
  const day = 24 * 60 * 60 * 1000;
  const extraReservations = 14;
  for (let i = 0; i < extraReservations; i++) {
    const veh = allVehicleIds[(i * 7 + 11) % allVehicleIds.length];
    const user = seedUserIds[i % seedUserIds.length];
    const startIn = randomInt(1, 20);
    const lengthDays = randomInt(1, 3);
    const start = new Date(now.getTime() + startIn * day);
    const end = new Date(start.getTime() + lengthDays * day);
    await createReservationIfMissing(tenantId, veh, user, start, end, 'Demo reservation');
  }

  const reservationsAll = await Reservation.find({ tenantId })
    .select('_id startDate endDate userId')
    .lean();
  const mappedReservations = reservationsAll.map((r: any) => {
    const reservationId =
      r._id instanceof Types.ObjectId ? r._id : new Types.ObjectId(String(r._id));
    const userIdRaw = typeof r.userId === 'object' && r.userId?._id ? r.userId._id : r.userId;
    const userId =
      userIdRaw instanceof Types.ObjectId ? userIdRaw : new Types.ObjectId(String(userIdRaw));
    return {
      _id: reservationId,
      startDate: new Date(r.startDate),
      endDate: new Date(r.endDate),
      userId,
    };
  });
  await seedCarSharings(tenantId, mappedReservations, 5);
  await seedNotifications(tenantId, seedUserIds, 20);
  await seedAuditLogs(tenantId, users.admin, allVehicleIds, 20);

  const finalVehicleCount = await Vehicle.countDocuments({ tenantId });
  console.log(`  ✓ ${tenantName}: ${finalVehicleCount} vehicles, ${targetEmployees} employees`);

  return { tenantId, users };
}

async function seed(reset: boolean): Promise<CreatedRefs> {
  const TENANT_NAMES = ['Karol tenant', 'Grzegorz tenant', 'Bartosz tenant', 'Albert tenant'];

  if (reset) {
    for (const tenantName of TENANT_NAMES) {
      const existingTenant = await Tenant.findOne({ name: tenantName });
      if (existingTenant) {
        const tenantIdToDelete = existingTenant._id as Types.ObjectId;
        await Vehicle.deleteMany({ tenantId: tenantIdToDelete });
        await Reservation.deleteMany({ tenantId: tenantIdToDelete });
        await Insurance.deleteMany({ tenantId: tenantIdToDelete });
        await Repair.deleteMany({ tenantId: tenantIdToDelete });
        await Report.deleteMany({ tenantId: tenantIdToDelete });
        await DocumentModel.deleteMany({ tenantId: tenantIdToDelete });
        await CarSharing.deleteMany({ tenantId: tenantIdToDelete });
        await Notification.deleteMany({ tenantId: tenantIdToDelete });
        await Employee.deleteMany({ tenantId: tenantIdToDelete });
        await Department.deleteMany({ tenantId: tenantIdToDelete });
        await Location.deleteMany({ tenantId: tenantIdToDelete });
        await AuditLog.deleteMany({ tenantId: tenantIdToDelete });
      }
    }
    await Tenant.deleteMany({ name: { $in: TENANT_NAMES } });
    await Vehicle.deleteMany({ vin: { $regex: /^DEMO/ } });
  }

  console.log('\n🌱 Seeding 4 tenants...\n');
  const tenants: Array<{
    tenantId: Types.ObjectId;
    users: Record<string, Types.ObjectId>;
    name: string;
  }> = [];

  for (let i = 0; i < TENANT_NAMES.length; i++) {
    const tenantName = TENANT_NAMES[i];
    const result = await seedTenant(tenantName, i);
    tenants.push({
      tenantId: result.tenantId,
      users: result.users,
      name: tenantName,
    });
  }

  return {
    tenantId: tenants[0].tenantId,
    users: tenants[0].users,
    employees: {},
    departments: {},
    locations: {},
    vehicles: {},
  };
}

async function main() {
  const reset = process.argv.includes('--reset');
  const force = process.argv.includes('--force');
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction && !force) {
    console.error('⚠️  WARNING: You are trying to seed PRODUCTION database!');
    console.error('This will create demo data in your production environment.');
    console.error('');
    console.error('If you really want to proceed, run with --force flag:');
    console.error('  NODE_ENV=production yarn seed:demo:prod --force');
    console.error('');
    process.exit(1);
  }

  if (isProduction) {
    console.warn('⚠️  PRODUCTION MODE - Seeding production database...');
    console.warn('Press Ctrl+C within 5 seconds to cancel...');
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  const uri = getMongoUri();
  await mongoose.connect(uri);
  try {
    const refs = await seed(reset);
    console.log('\n✅ All tenants seeded successfully!\n');

    const tenantNames = ['Karol tenant', 'Grzegorz tenant', 'Bartosz tenant', 'Albert tenant'];
    const tenants = await Tenant.find({ name: { $in: tenantNames } }).lean();

    console.log('📋 Login credentials for all tenants:');
    console.log('═'.repeat(70));

    for (let i = 0; i < tenants.length; i++) {
      const tenant = tenants[i];
      const tenantId = tenant._id.toString();

      const mainUsers = await User.find({
        tenantId,
        email: {
          $in: ['owner@demo.local', 'admin@demo.local', 'user1@demo.local', 'user2@demo.local'],
        },
      })
        .select('email firstName lastName')
        .lean();

      console.log(`\n${i + 1}. ${tenant.name}`);
      console.log(`   Tenant ID: ${tenantId}`);
      console.log(`   Owner: owner@demo.local (always owner)`);
      console.log(`   Main users:`);

      mainUsers.forEach((user: any) => {
        const role =
          user.email === 'owner@demo.local'
            ? 'OWNER'
            : user.email === 'admin@demo.local'
            ? 'ADMIN'
            : 'USER';
        console.log(`     - ${user.firstName} ${user.lastName} (${role})`);
        console.log(`       Email: ${user.email}`);
        console.log(`       Password: demo123`);
      });
    }
    console.log('\n' + '═'.repeat(70));
  } catch (e) {
    console.error('Seeding failed:', e);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
