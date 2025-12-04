import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { formatDate } from '@utils/date.utils';
import { formatNumberToCurrency } from '@utils/numbers.utils';
import { IVehiclePopulated } from 'vehicles-types';

interface Props {
  data: IVehiclePopulated;
}

const renderDetailRow = (label: string, value: string | number | null | undefined) => (
  <div className="">
    <p className="text-sm font-medium">{label}</p>
    <p className="text-sm text-muted-foreground">
      {value === null || value === undefined || value === '' ? <>&mdash;</> : String(value)}
    </p>
  </div>
);

const InsuranceTab = ({ data }: Props) => {
  const insurance = data.insuranceDetails;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Szczegóły Ubezpieczenia</CardTitle>
        <CardDescription>Informacje o polisie ubezpieczeniowej pojazdu.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {insurance ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderDetailRow('Ubezpieczyciel', insurance.insurer)}
            {renderDetailRow('Numer polisy', insurance.policyNumber)}
            {renderDetailRow('Data rozpoczęcia', formatDate(insurance.startDate))}
            {renderDetailRow('Data zakończenia', formatDate(insurance.endDate))}
            {renderDetailRow('Typ ubezpieczenia', insurance.insuranceType)}
            {renderDetailRow('Składka', formatNumberToCurrency(insurance.premiumAmount))}
            {renderDetailRow('Notatki', insurance.notes)}
          </div>
        ) : (
          <p className="text-muted-foreground italic">Brak szczegółów ubezpieczenia.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default InsuranceTab;
