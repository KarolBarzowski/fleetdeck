import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { VehicleOwnershipType } from '@enums/vehicles';
import { cn } from '@lib/utils';
import { formatDate } from '@utils/date.utils';
import { formatNumberToCurrency } from '@utils/numbers.utils';
import { vehicleOwnershipTypeLabels } from '@utils/vehicles.utils';
import {
  ICashPurchaseDetails,
  ICreditDetails,
  ILeaseDetails,
  ILongTermRentalDetails,
  IOtherDetails,
  IPrivateUseDetails,
  IVehiclePopulated,
} from 'vehicles-types';

interface Props {
  data: IVehiclePopulated;
}

const FinancingTab = ({ data }: Props) => {
  const renderDetailRow = (
    label: string,
    value: string | number | boolean | null | undefined | React.ReactNode,
    fullWidth: boolean = false
  ) => (
    <div
      className={cn({
        'col-span-full': fullWidth,
      })}
    >
      <p className="text-sm font-medium">{label}</p>
      <p className="text-sm text-muted-foreground">
        {value === null || value === undefined || value === '' ? <>&mdash;</> : String(value)}
      </p>
    </div>
  );

  const renderDetails = () => {
    if (!data.financingDetails)
      return <p className="text-muted-foreground italic">Brak danych finansowych.</p>;

    switch (data.ownershipType) {
      case VehicleOwnershipType.LEASE: {
        const lease = data.financingDetails as ILeaseDetails;
        return (
          <>
            {renderDetailRow('Typ własności', vehicleOwnershipTypeLabels[data.ownershipType], true)}
            {renderDetailRow('Nazwa firmy leasingowej', lease.leasingCompanyName)}
            {renderDetailRow('Numer umowy', lease.contractNumber)}
            {renderDetailRow('Data rozpoczęcia', formatDate(lease.startDate))}
            {renderDetailRow('Data zakończenia', formatDate(lease.endDate))}
            {renderDetailRow('Wartość wykupu', formatNumberToCurrency(lease.buyoutValue))}
            {renderDetailRow('Rata miesięczna', formatNumberToCurrency(lease.monthlyInstallment))}
            {renderDetailRow('Limit przebiegu', lease.mileageLimit)}
            {renderDetailRow('Notatki', lease.notes, true)}
          </>
        );
      }

      case VehicleOwnershipType.LONG_TERM_RENTAL: {
        const rental = data.financingDetails as ILongTermRentalDetails;
        return (
          <>
            {renderDetailRow('Typ własności', vehicleOwnershipTypeLabels[data.ownershipType], true)}
            {renderDetailRow('Firma wynajmująca', rental.rentalCompany)}
            {renderDetailRow('Numer umowy', rental.contractNumber)}
            {renderDetailRow('Data rozpoczęcia', formatDate(rental.rentalPeriodStart))}
            {renderDetailRow('Data zakończenia', formatDate(rental.rentalPeriodEnd))}
            {renderDetailRow('Limit przebiegu', rental.mileageLimit)}
            {renderDetailRow('Koszty serwisu w cenie', rental.serviceCostsIncluded ? 'Tak' : 'Nie')}
            {renderDetailRow('Notatki', rental.notes, true)}
          </>
        );
      }

      case VehicleOwnershipType.CASH_PURCHASE: {
        const cash = data.financingDetails as ICashPurchaseDetails;
        return (
          <>
            {renderDetailRow('Typ własności', vehicleOwnershipTypeLabels[data.ownershipType], true)}
            {renderDetailRow('Data zakupu', formatDate(cash.purchaseDate))}
            {renderDetailRow('Wartość zakupu', formatNumberToCurrency(cash.purchaseValue))}
            {renderDetailRow('Źródło finansowania', cash.financingSource)}
            {renderDetailRow('Notatki', cash.notes, true)}
          </>
        );
      }

      case VehicleOwnershipType.LOAN: {
        const credit = data.financingDetails as ICreditDetails;
        return (
          <>
            {renderDetailRow('Typ własności', vehicleOwnershipTypeLabels[data.ownershipType], true)}
            {renderDetailRow('Nazwa banku', credit.bankName)}
            {renderDetailRow('Numer umowy', credit.contractNumber)}
            {renderDetailRow('Data rozpoczęcia', formatDate(credit.startDate))}
            {renderDetailRow('Liczba rat', credit.numberOfInstallments)}
            {renderDetailRow('Rata miesięczna', formatNumberToCurrency(credit.monthlyInstallment))}
            {renderDetailRow('Kwota kredytu', formatNumberToCurrency(credit.creditAmount))}
            {renderDetailRow('Notatki', credit.notes, true)}
          </>
        );
      }

      case VehicleOwnershipType.PRIVATE_USE: {
        const privateUse = data.financingDetails as IPrivateUseDetails;
        return (
          <>
            {renderDetailRow('Typ własności', vehicleOwnershipTypeLabels[data.ownershipType], true)}
            {renderDetailRow('Szczegóły właściciela', privateUse.ownerDetails)}
            {renderDetailRow('Data rozpoczęcia', formatDate(privateUse.startDate))}
            {renderDetailRow('Notatki', privateUse.notes, true)}
          </>
        );
      }

      case VehicleOwnershipType.OTHER: {
        const other = data.financingDetails as IOtherDetails;
        return (
          <>
            {renderDetailRow('Typ własności', vehicleOwnershipTypeLabels[data.ownershipType], true)}
            {renderDetailRow('Notatki', other.notes, true)}
          </>
        );
      }

      default:
        return <p className="text-muted-foreground italic">Nieznany typ własności.</p>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dane Finansowe</CardTitle>
        <CardDescription>Szczegóły dotyczące własności i finansowania pojazdu.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4`}>{renderDetails()}</div>
      </CardContent>
    </Card>
  );
};

export default FinancingTab;
