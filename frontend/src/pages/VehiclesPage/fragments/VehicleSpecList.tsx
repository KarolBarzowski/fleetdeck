import * as React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@components/ui/accordion';
import { Card, CardContent } from '@components/ui/card';
import { Separator } from '@components/ui/separator';
import { cn } from '@lib/utils';
import { formatDate } from '@utils/date.utils';
import { formatNumberToCurrency } from '@utils/numbers.utils';
import {
  euroEmissionStandardLabels,
  fuelTypeLabels,
  statusLabels,
  transmissionTypeLabels,
  usageTypeLabels,
  vehicleOwnershipTypeLabels,
  vehicleTypeLabels,
} from '@utils/vehicles.utils';
import type { VehicleWithAvailability } from 'reservations-types';
import { VehicleOwnershipType, VehicleStatus } from '@enums/vehicles';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';

type V = VehicleWithAvailability;

const renderDetailRow = (
  label: string,
  value: React.ReactNode | string | number | boolean | null | undefined,
  fullWidth: boolean = false
) => (
  <div className={cn({ 'col-span-full': fullWidth })}>
    <p className="text-sm font-medium">{label}</p>
    <p className="text-sm text-muted-foreground">
      {value === null || value === undefined || value === '' ? <>&mdash;</> : <>{value}</>}
    </p>
  </div>
);

type ShowSections = {
  tech?: boolean;
  own?: boolean;
  assign?: boolean;
  fin?: boolean;
  ins?: boolean;
  maint?: boolean;
};

type HideTechFields = {
  year?: boolean;
  fuelType?: boolean;
  transmission?: boolean;
  seatingCapacity?: boolean;
  mileage?: boolean;
};

export default function VehicleSpecsList({
  vehicle,
  show,
  hideTechFields,
}: {
  vehicle: V;
  show?: ShowSections;
  hideTechFields?: HideTechFields;
}) {
  const fin = vehicle.financingDetails;
  const ins = vehicle.insuranceDetails;
  const maint = vehicle.maintenanceRecords ?? [];

  const visible = {
    tech: true,
    own: true,
    assign: true,
    fin: true,
    ins: true,
    maint: true,
    ...(show || {}),
  } as Required<ShowSections>;

  const defaultOpen = ['tech', 'own', 'assign'].filter((k) => (visible as any)[k]);

  return (
    <Card className="py-0">
      <CardContent className="p-0">
        <Accordion type="multiple" defaultValue={defaultOpen as any} className="divide-y py-0">
          {visible.tech && (
          <AccordionItem value="tech" className="border-0">
            <AccordionTrigger className="px-4 py-3">Szczegóły techniczne</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderDetailRow('Typ pojazdu', vehicleTypeLabels[vehicle.type])}
                {!hideTechFields?.year && renderDetailRow('Rok produkcji', vehicle.year)}
                {!hideTechFields?.fuelType && renderDetailRow(
                  'Rodzaj paliwa',
                  vehicle.fuelType ? fuelTypeLabels[vehicle.fuelType] : '—'
                )}
                {!hideTechFields?.transmission && renderDetailRow(
                  'Skrzynia biegów',
                  vehicle.transmission ? transmissionTypeLabels[vehicle.transmission] : '—'
                )}
                {renderDetailRow(
                  'Norma Euro',
                  vehicle.euroEmissionStandard
                    ? euroEmissionStandardLabels[vehicle.euroEmissionStandard]
                    : '—'
                )}
                {!hideTechFields?.seatingCapacity && renderDetailRow('Liczba miejsc', vehicle.seatingCapacity)}
                {renderDetailRow('Numer rejestracyjny', vehicle.licensePlate)}
                {renderDetailRow('VIN', vehicle.vin)}
                {!hideTechFields?.mileage && renderDetailRow(
                  'Przebieg',
                  typeof vehicle.mileage === 'number'
                    ? `${vehicle.mileage.toLocaleString()} km`
                    : '—'
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
          )}

          {visible.own && (
          <AccordionItem value="own" className="border-0">
            <AccordionTrigger className="px-4 py-3">Własność i użycie</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderDetailRow(
                  'Typ własności',
                  vehicleOwnershipTypeLabels[vehicle.ownershipType]
                )}
                {renderDetailRow('Typ użytkowania', usageTypeLabels[vehicle.usageType])}
                {renderDetailRow('Status', statusLabels[vehicle.status])}
              </div>
            </AccordionContent>
          </AccordionItem>
          )}

          {visible.assign && (
          <AccordionItem value="assign" className="border-0">
            <AccordionTrigger className="px-4 py-3">Przypisanie i lokalizacja</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderDetailRow(
                  'Kierowca',
                  vehicle.assignedDriverId ? (
                    <Link
                      to={AppRoutes.EmployeeDetails.replace(':id', vehicle.assignedDriverId.id)}
                      className="underline"
                    >
                      {vehicle.assignedDriverId.firstName} {vehicle.assignedDriverId.lastName}
                    </Link>
                  ) : (
                    '—'
                  )
                )}
                {renderDetailRow(
                  'Departament',
                  vehicle.departmentId ? vehicle.departmentId.name : '—'
                )}
                {renderDetailRow(
                  'Lokalizacja',
                  vehicle.locationId
                    ? `${vehicle.locationId.name}${
                        vehicle.locationId.city ? `, ${vehicle.locationId.city}` : ''
                      }`
                    : '—',
                  true
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
          )}

          {visible.fin && (
          <AccordionItem value="fin" className="border-0">
            <AccordionTrigger className="px-4 py-3">Finansowanie</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              {!fin ? (
                <p className="text-sm text-muted-foreground italic">Brak danych finansowych.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vehicle.ownershipType === VehicleOwnershipType.LEASE && (
                    <>
                      {renderDetailRow(
                        'Typ własności',
                        vehicleOwnershipTypeLabels[vehicle.ownershipType],
                        true
                      )}
                      {renderDetailRow('Nazwa firmy leasingowej', (fin as any).leasingCompanyName)}
                      {renderDetailRow('Numer umowy', (fin as any).contractNumber)}
                      {renderDetailRow('Data rozpoczęcia', formatDate((fin as any).startDate))}
                      {renderDetailRow('Data zakończenia', formatDate((fin as any).endDate))}
                      {renderDetailRow(
                        'Wartość wykupu',
                        formatNumberToCurrency((fin as any).buyoutValue)
                      )}
                      {renderDetailRow(
                        'Rata miesięczna',
                        formatNumberToCurrency((fin as any).monthlyInstallment)
                      )}
                      {renderDetailRow('Limit przebiegu', (fin as any).mileageLimit)}
                      {renderDetailRow('Notatki', (fin as any).notes, true)}
                    </>
                  )}

                  {vehicle.ownershipType === VehicleOwnershipType.LONG_TERM_RENTAL && (
                    <>
                      {renderDetailRow(
                        'Typ własności',
                        vehicleOwnershipTypeLabels[vehicle.ownershipType],
                        true
                      )}
                      {renderDetailRow('Firma wynajmująca', (fin as any).rentalCompany)}
                      {renderDetailRow('Numer umowy', (fin as any).contractNumber)}
                      {renderDetailRow(
                        'Data rozpoczęcia',
                        formatDate((fin as any).rentalPeriodStart)
                      )}
                      {renderDetailRow(
                        'Data zakończenia',
                        formatDate((fin as any).rentalPeriodEnd)
                      )}
                      {renderDetailRow('Limit przebiegu', (fin as any).mileageLimit)}
                      {renderDetailRow(
                        'Koszty serwisu w cenie',
                        (fin as any).serviceCostsIncluded ? 'Tak' : 'Nie'
                      )}
                      {renderDetailRow('Notatki', (fin as any).notes, true)}
                    </>
                  )}

                  {vehicle.ownershipType === VehicleOwnershipType.CASH_PURCHASE && (
                    <>
                      {renderDetailRow(
                        'Typ własności',
                        vehicleOwnershipTypeLabels[vehicle.ownershipType],
                        true
                      )}
                      {renderDetailRow('Data zakupu', formatDate((fin as any).purchaseDate))}
                      {renderDetailRow(
                        'Wartość zakupu',
                        formatNumberToCurrency((fin as any).purchaseValue)
                      )}
                      {renderDetailRow('Źródło finansowania', (fin as any).financingSource)}
                      {renderDetailRow('Notatki', (fin as any).notes, true)}
                    </>
                  )}

                  {vehicle.ownershipType === VehicleOwnershipType.LOAN && (
                    <>
                      {renderDetailRow(
                        'Typ własności',
                        vehicleOwnershipTypeLabels[vehicle.ownershipType],
                        true
                      )}
                      {renderDetailRow('Nazwa banku', (fin as any).bankName)}
                      {renderDetailRow('Numer umowy', (fin as any).contractNumber)}
                      {renderDetailRow('Data rozpoczęcia', formatDate((fin as any).startDate))}
                      {renderDetailRow('Liczba rat', (fin as any).numberOfInstallments)}
                      {renderDetailRow(
                        'Rata miesięczna',
                        formatNumberToCurrency((fin as any).monthlyInstallment)
                      )}
                      {renderDetailRow(
                        'Kwota kredytu',
                        formatNumberToCurrency((fin as any).creditAmount)
                      )}
                      {renderDetailRow('Notatki', (fin as any).notes, true)}
                    </>
                  )}

                  {vehicle.ownershipType === VehicleOwnershipType.PRIVATE_USE && (
                    <>
                      {renderDetailRow(
                        'Typ własności',
                        vehicleOwnershipTypeLabels[vehicle.ownershipType],
                        true
                      )}
                      {renderDetailRow('Szczegóły właściciela', (fin as any).ownerDetails)}
                      {renderDetailRow('Data rozpoczęcia', formatDate((fin as any).startDate))}
                      {renderDetailRow('Notatki', (fin as any).notes, true)}
                    </>
                  )}

                  {vehicle.ownershipType === VehicleOwnershipType.OTHER && (
                    <>
                      {renderDetailRow(
                        'Typ własności',
                        vehicleOwnershipTypeLabels[vehicle.ownershipType],
                        true
                      )}
                      {renderDetailRow('Notatki', (fin as any).notes, true)}
                    </>
                  )}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
          )}

          {visible.ins && (
          <AccordionItem value="ins" className="border-0">
            <AccordionTrigger className="px-4 py-3">Ubezpieczenie</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              {!ins ? (
                <p className="text-sm text-muted-foreground italic">Brak danych o ubezpieczeniu.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderDetailRow('Ubezpieczyciel', ins.insurer)}
                  {renderDetailRow('Numer polisy', ins.policyNumber)}
                  {renderDetailRow('Typ ubezpieczenia', ins.insuranceType)}
                  {renderDetailRow('Od', formatDate(ins.startDate))}
                  {renderDetailRow('Do', formatDate(ins.endDate))}
                  {renderDetailRow('Składka', formatNumberToCurrency(ins.premiumAmount))}
                  {renderDetailRow('Notatki', ins.notes, true)}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
          )}

          {visible.maint && (
          <AccordionItem value="maint" className="border-0">
            <AccordionTrigger className="px-4 py-3">Serwis</AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              {maint.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">Brak wpisów serwisowych.</p>
              ) : (
                <div className="space-y-3">
                  {maint.slice(0, 3).map((m) => (
                    <div key={m.id} className="rounded-md border p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(m.date)}</p>
                      </div>
                      <Separator className="my-2" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {renderDetailRow('Rodzaj', m.type)}
                        {renderDetailRow(
                          'Koszt',
                          typeof m.cost === 'number' ? formatNumberToCurrency(m.cost) : '—'
                        )}
                        {renderDetailRow(
                          'Przebieg',
                          typeof m.mileage === 'number' ? `${m.mileage.toLocaleString()} km` : '—'
                        )}
                        {renderDetailRow('Następny serwis', formatDate(m.nextMaintenanceDate))}
                        {renderDetailRow('Opis', m.description, true)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}
