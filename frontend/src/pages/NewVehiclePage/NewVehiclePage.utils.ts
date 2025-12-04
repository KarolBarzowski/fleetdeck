import {
  EuroEmissionStandard,
  FuelType,
  MaintenanceType,
  TransmissionType,
  UsageType,
  VehicleOwnershipType,
  VehicleStatus,
  VehicleType,
} from '@enums/vehicles';
import { IVehicle } from 'vehicles-types';
import { z } from 'zod';

export enum FormTab {
  BASIC = 'basic',
  ASSIGNMENT = 'assignment',
  LEASING = 'leasing',
  INSURANCE = 'insurance',
  SERVICE = 'service',
}

const leaseSchema = z.object({
  leasingCompanyName: z.string().optional(),
  contractNumber: z.string().optional(),
  startDate: z.date().nullable().optional(),
  endDate: z.date().nullable().optional(),
  buyoutValue: z
    .number()
    .optional()
    .refine((val) => val === undefined || val >= 0, 'Wartość wykupu musi być nieujemna'),
  monthlyInstallment: z
    .number()
    .optional()
    .refine((val) => val === undefined || val > 0, 'Miesięczna rata musi być większa od 0'),
  mileageLimit: z.number().optional(),
  notes: z.string().optional(),
});

const longTermRentalSchema = z.object({
  rentalCompany: z.string().optional(),
  contractNumber: z.string().optional(),
  rentalPeriodStart: z.date().nullable().optional(),
  rentalPeriodEnd: z.date().nullable().optional(),
  mileageLimit: z
    .number()
    .optional()
    .refine((val) => val === undefined || val >= 0, 'Limit kilometrów musi być nieujemny'),
  serviceCostsIncluded: z.boolean().optional(),
  notes: z.string().optional(),
});

const cashPurchaseSchema = z.object({
  purchaseDate: z.date().nullable().optional(),
  purchaseValue: z
    .number()
    .optional()
    .refine((val) => val === undefined || val > 0, 'Wartość zakupu musi być większa od 0'),
  financingSource: z.string().optional(),
  notes: z.string().optional(),
});

const loanSchema = z.object({
  bankName: z.string().optional(),
  contractNumber: z.string().optional(),
  startDate: z.date().nullable().optional(),
  numberOfInstallments: z
    .number()
    .optional()
    .refine((val) => val === undefined || val > 0, 'Liczba rat musi być większa od 0'),
  monthlyInstallment: z
    .number()
    .optional()
    .refine((val) => val === undefined || val > 0, 'Miesięczna rata musi być większa od 0'),
  creditAmount: z
    .number()
    .optional()
    .refine((val) => val === undefined || val > 0, 'Kwota kredytu musi być większa od 0'),
  notes: z.string().optional(),
});

const privateUseSchema = z.object({
  ownerDetails: z.string().optional(),
  startDate: z.date().nullable().optional(),
  notes: z.string().optional(),
});

const otherSchema = z.object({
  notes: z.string().optional(),
});

const insuranceSchema = z.object({
  insurer: z.string().optional(),
  policyNumber: z.string().optional(),
  startDate: z.date().nullable().optional(),
  endDate: z.date().nullable().optional(),
  insuranceType: z.string().optional(),
  premiumAmount: z
    .number()
    .optional()
    .refine((val) => val === undefined || val >= 0, 'Kwota składki musi być nieujemna'),
  notes: z.string().optional(),
});

const maintenanceRecordSchema = z.object({
  name: z.string({
    required_error: 'Nazwa jest wymagana',
  }),
  type: z.nativeEnum(MaintenanceType, {
    required_error: 'Typ jest wymagany',
  }),
  description: z.string().optional(),
  date: z.date().nullable().optional(),
  nextMaintenanceDate: z.date().nullable().optional(),
  cost: z
    .number()
    .optional()
    .refine((val) => val === undefined || val >= 0, 'Koszt musi być nieujemny'),
  mileage: z
    .number()
    .optional()
    .refine((val) => val === undefined || val >= 0, 'Przebieg musi być nieujemny'),
});

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export const filesSchema = z
  .array(z.instanceof(File))
  .refine((arr) => arr.every((f) => ALLOWED.includes(f.type)), 'Niedozwolony typ pliku')
  .refine((arr) => arr.every((f) => f.size <= MAX_SIZE), 'Plik jest zbyt duży (max 5MB)');

export const formSchema = z
  .object({
    vin: z
      .string({
        required_error: 'VIN jest wymagany',
      })
      .min(17, 'VIN musi mieć 17 znaków'),
    make: z
      .string({
        required_error: 'Marka jest wymagana',
      })
      .min(1, 'Marka jest wymagana'),
    vehicleModel: z
      .string({
        required_error: 'Model jest wymagany',
      })
      .min(1, 'Model jest wymagany'),
    year: z
      .number({
        required_error: 'Rok produkcji jest wymagany',
      })
      .min(1900, 'Rok produkcji musi być większy lub równy 1900')
      .max(
        new Date().getFullYear(),
        `Rok produkcji musi być mniejszy lub równy ${new Date().getFullYear()}`
      ),
    type: z.nativeEnum(VehicleType, {
      required_error: 'Typ pojazdu jest wymagany',
    }),
    status: z.nativeEnum(VehicleStatus, {
      required_error: 'Status jest wymagany',
    }),
    fuelType: z.nativeEnum(FuelType).optional(),
    euroEmissionStandard: z.nativeEnum(EuroEmissionStandard).optional(),
    transmission: z.any().optional(),
    seatingCapacity: z
      .number({
        required_error: 'Liczba miejsc jest wymagana',
      })
      .min(1, 'Liczba miejsc musi być większa lub równa 1'),
    licensePlate: z.string({
      required_error: 'Numer rejestracyjny jest wymagany',
    }),
    mileage: z.number().optional(),
    locationId: z.string().nullable().optional(),
    assignedDriverId: z.string().nullable().optional(),
    departmentId: z.string().nullable().optional(),
    ownershipType: z.nativeEnum(VehicleOwnershipType, {
      required_error: 'Forma własności jest wymagana',
    }),
    financingDetails: z.any().optional(),
    usageType: z.nativeEnum(UsageType, {
      required_error: 'Typ użytkowania jest wymagany',
    }),
    insuranceDetails: insuranceSchema.optional(),
    maintenanceRecords: z.array(maintenanceRecordSchema).optional(),
    newPhotos: filesSchema.optional(),
    keptPhotoIds: z.array(z.string()).optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (
      (data.usageType === UsageType.ASSIGNED || data.usageType === UsageType.PRIVATE) &&
      !data.assignedDriverId
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Kierowca musi być przypisany dla tego typu użytkowania.',
        path: ['assignedDriverId'],
      });
    }
  });

export type VehicleFormValues = z.input<typeof formSchema>;

export const defaultVehicleFormValues: Partial<VehicleFormValues> = {
  status: VehicleStatus.Active,
  type: VehicleType.Passenger,
  vin: '',
  make: '',
  vehicleModel: '',
  year: undefined,
  fuelType: undefined,
  euroEmissionStandard: undefined,
  transmission: undefined,
  seatingCapacity: undefined,
  licensePlate: '',
  mileage: undefined,
  locationId: null,
  assignedDriverId: null,
  departmentId: null,
  ownershipType: VehicleOwnershipType.LEASE,
  usageType: UsageType.SHARED,

  financingDetails: {
    leasingCompanyName: '',
    contractNumber: '',
    startDate: null,
    endDate: null,
    buyoutValue: undefined,
    monthlyInstallment: undefined,
    mileageLimit: undefined,
    notes: '',

    rentalCompany: '',
    rentalPeriodStart: null,
    rentalPeriodEnd: null,
    serviceCostsIncluded: false,

    purchaseDate: null,
    purchaseValue: undefined,
    financingSource: '',

    bankName: '',
    numberOfInstallments: undefined,
    creditAmount: undefined,

    ownerDetails: '',
  },

  insuranceDetails: {
    insurer: '',
    policyNumber: '',
    startDate: null,
    endDate: null,
    insuranceType: '',
    premiumAmount: undefined,
    notes: '',
  },

  maintenanceRecords: [],

  newPhotos: [],
  keptPhotoIds: [],
};
