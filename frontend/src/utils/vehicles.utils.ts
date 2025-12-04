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
import { VehicleWithAvailability } from 'reservations-types';

export const statusStyles: Record<VehicleStatus, string> = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  maintenance: 'bg-yellow-100 text-yellow-800',
  decommissioned: 'bg-red-100 text-red-800',
};

export const statusLabels: Record<VehicleStatus, string> = {
  active: 'Aktywny',
  inactive: 'Nieaktywny',
  maintenance: 'W serwisie',
  decommissioned: 'Wycofany z użytku',
};

export const vehicleTypeLabels: Record<VehicleType, string> = {
  bus: 'Autobus',
  motorcycle: 'Motocykl',
  other: 'Inny',
  passenger: 'Osobowy',
  truck: 'Ciężarowy',
  van: 'Furgon',
  trailer: 'Przyczepa',
};

export const fuelTypeLabels: Record<FuelType, string> = {
  cng: 'CNG',
  diesel: 'Diesel',
  electric: 'Elektryczny',
  petrol: 'Benzyna',
  hybrid: 'Hybryda',
  hydrogen: 'Wodór',
  lpg: 'LPG',
  other: 'Inny',
  pluginHybrid: 'Hybryda Plug-in',
};

export const euroEmissionStandardLabels: Record<EuroEmissionStandard, string> = {
  euro1: 'Euro 1',
  euro2: 'Euro 2',
  euro3: 'Euro 3',
  euro4: 'Euro 4',
  euro5: 'Euro 5',
  euro6: 'Euro 6',
  euro6d: 'Euro 6d',
  other: 'Inny',
};

export const transmissionTypeLabels: Record<TransmissionType, string> = {
  automatic: 'Automatyczna',
  manual: 'Manualna',
  other: 'Inna',
};

export const vehicleOwnershipTypeLabels: Record<VehicleOwnershipType, string> = {
  [VehicleOwnershipType.LEASE]: 'Leasing',
  [VehicleOwnershipType.LONG_TERM_RENTAL]: 'Wynajem Długoterminowy',
  [VehicleOwnershipType.CASH_PURCHASE]: 'Zakup Gotówkowy',
  [VehicleOwnershipType.LOAN]: 'Kredyt',
  [VehicleOwnershipType.PRIVATE_USE]: 'Użytkowanie Prywatne',
  [VehicleOwnershipType.OTHER]: 'Inna',
};

export const maintenanceRecordTypeLabels: Record<MaintenanceType, string> = {
  [MaintenanceType.REPAIR]: 'Naprawa',
  [MaintenanceType.INSPECTION]: 'Przegląd',
  [MaintenanceType.TIRE_CHANGE]: 'Zmiana Opon',
  [MaintenanceType.OIL_CHANGE]: 'Wymiana Oleju',
  [MaintenanceType.PART_REPLACEMENT]: 'Wymiana Części',
  [MaintenanceType.OTHER]: 'Inne',
};

export const usageTypeLabels: Record<UsageType, string> = {
  [UsageType.ASSIGNED]: 'Przypisane',
  [UsageType.PRIVATE]: 'Prywatne',
  [UsageType.SHARED]: 'Kluczykowe',
};

export type AvailabilityStatus = 'available' | 'busy' | 'in-service';

export const availabilityLabels: Record<AvailabilityStatus, string> = {
  available: 'Dostępny',
  busy: 'Zajęty',
  'in-service': 'W serwisie',
};

export const availabilityStyles: Record<AvailabilityStatus, string> = {
  available: 'bg-emerald-600 text-white',
  busy: 'bg-amber-500 text-black',
  'in-service': 'bg-rose-600 text-white',
};

export const formatBusyUntil = (iso?: string | null): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  const full = d.toLocaleString('pl-PL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `do ${full}`;
};

export const isVehicleReservable = (v: VehicleWithAvailability): boolean =>
  v.availability.status === 'available' && v.usageType === UsageType.SHARED;

export const getReserveDisabledReason = (v: VehicleWithAvailability): string | undefined => {
  if (isVehicleReservable(v)) return undefined;

  if (v.availability.status === 'busy') {
    return `Pojazd zajęty ${formatBusyUntil(v.availability.busyUntil) ?? ''}`;
  }
  if (v.availability.status === 'in-service') {
    return 'Pojazd w serwisie';
  }
  if (v.usageType !== UsageType.SHARED) {
    return 'Pojazd nie jest współdzielony';
  }
  return 'Rezerwacja niedostępna';
};

export const reservability = (v: VehicleWithAvailability) => {
  const isReservable = isVehicleReservable(v);
  return {
    isReservable,
    disabledReason: isReservable ? undefined : getReserveDisabledReason(v),
  };
};
