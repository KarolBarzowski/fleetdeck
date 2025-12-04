import { IVehiclePopulated } from 'vehicles-types';
import {
  euroEmissionStandardLabels,
  fuelTypeLabels,
  statusLabels,
  transmissionTypeLabels,
  usageTypeLabels,
  vehicleOwnershipTypeLabels,
  vehicleTypeLabels,
} from '@utils/vehicles.utils';
import {
  FuelType,
  TransmissionType,
  UsageType,
  VehicleOwnershipType,
  VehicleStatus,
} from '@enums/vehicles';

const formatCSVValue = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) {
    return '';
  }
  const stringValue = String(value);
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
};

const formatFinancing = (financing: any): string => {
  if (!financing) return '';
  
  if ('leasingCompanyName' in financing && financing.leasingCompanyName) {
    return `Leasing (${financing.leasingCompanyName})`;
  }
  if ('bankName' in financing && financing.bankName) {
    return `Kredyt (${financing.bankName})`;
  }
  if ('purchaseDate' in financing && financing.purchaseDate) {
    return 'Zakup gotówkowy';
  }
  if ('rentalCompany' in financing && financing.rentalCompany) {
    return `Wynajem (${financing.rentalCompany})`;
  }
  if ('ownerDetails' in financing && financing.ownerDetails) {
    return 'Użytek prywatny';
  }
  return 'Inne';
};

const formatInsurance = (insurance: any): string => {
  if (!insurance) return '';
  return `${insurance.insurer || 'Nieznany'} (Polisa: ${insurance.policyNumber || 'Brak'})`;
};

export const exportVehiclesToCSV = (vehicles: IVehiclePopulated[]): void => {
  if (!vehicles || vehicles.length === 0) {
    alert('Brak pojazdów do eksportu');
    return;
  }

  const headers = [
    'Marka',
    'Model',
    'Numer rejestracyjny',
    'VIN',
    'Typ pojazdu',
    'Rok produkcji',
    'Przebieg (km)',
    'Status',
    'Lokalizacja',
    'Przypisany Kierowca',
    'Dział',
    'Rodzaj paliwa',
    'Skrzynia biegów',
    'Liczba miejsc',
    'Norma Euro',
    'Typ własności',
    'Typ użytkowania',
    'Finansowanie',
    'Ubezpieczenie',
    'Notatki',
  ];

  const rows = vehicles.map((vehicle) => {
    return [
      formatCSVValue(vehicle.make),
      formatCSVValue(vehicle.vehicleModel),
      formatCSVValue(vehicle.licensePlate),
      formatCSVValue(vehicle.vin),
      formatCSVValue(vehicleTypeLabels[vehicle.type]),
      formatCSVValue(vehicle.year),
      formatCSVValue(vehicle.mileage?.toLocaleString() || ''),
      formatCSVValue(statusLabels[vehicle.status as VehicleStatus]),
      formatCSVValue(vehicle.locationId?.name || ''),
      formatCSVValue(
        vehicle.assignedDriverId
          ? `${vehicle.assignedDriverId.firstName} ${vehicle.assignedDriverId.lastName}`
          : ''
      ),
      formatCSVValue(vehicle.departmentId?.name || ''),
      formatCSVValue(vehicle.fuelType ? fuelTypeLabels[vehicle.fuelType as FuelType] : ''),
      formatCSVValue(
        vehicle.transmission ? transmissionTypeLabels[vehicle.transmission as TransmissionType] : ''
      ),
      formatCSVValue(vehicle.seatingCapacity || ''),
      formatCSVValue(
        vehicle.euroEmissionStandard
          ? euroEmissionStandardLabels[vehicle.euroEmissionStandard]
          : ''
      ),
      formatCSVValue(vehicleOwnershipTypeLabels[vehicle.ownershipType as VehicleOwnershipType]),
      formatCSVValue(vehicle.usageType ? usageTypeLabels[vehicle.usageType as UsageType] : ''),
      formatCSVValue(formatFinancing(vehicle.financingDetails)),
      formatCSVValue(formatInsurance(vehicle.insuranceDetails)),
      formatCSVValue(
        [
          (vehicle.financingDetails as any)?.notes || '',
          vehicle.insuranceDetails?.notes || '',
        ]
          .filter(Boolean)
          .join('; ')
      ),
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  const date = new Date();
  const dateStr = date.toISOString().split('T')[0];
  const filename = `backup_samochodow_${dateStr}.csv`;
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

