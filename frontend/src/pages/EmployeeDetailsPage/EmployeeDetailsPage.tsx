import AppLoader from '@components/Loaders/AppLoader';
import PageTitle from '@components/PageTitle';
import { useParams } from 'react-router';
import { useGetEmployeeByIdQuery } from '@store/services/employeesService';
import { getEmployeeFullName } from '@utils/employee.utils';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import UserAvatar from '@components/UserAvatar/UserAvatar';
import { Separator } from '@components/ui/separator';
import DetailInfo from '@components/DetailInfo/DetailInfo';
import ReservationsCard from './fragments/ReservationsCard';

const EmployeeDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useGetEmployeeByIdQuery(id!);

  if (isLoading) {
    return <AppLoader />;
  }

  if (!data) {
    return <div className="text-center">Nie znaleziono pracownika</div>;
  }

  return (
    <div className="space-y-6">
      <PageTitle title={getEmployeeFullName(data)} />
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-full lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Podstawowe Informacje</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 px-2 py-1.5 text-left text-sm h-auto w-full mt-1">
                <UserAvatar user={data} big />
                <div className="grid flex-1 text-left">
                  <span className="truncate font-medium text-xl">
                    {data.firstName} {data.lastName}
                  </span>
                </div>
              </div>
            </CardContent>
            <Separator />
            <CardHeader>
              <CardTitle>Dane kontaktowe</CardTitle>
            </CardHeader>
            <CardContent>
              {data.emails.map((email, index) => (
                <DetailInfo key={index} label={email.name || 'Email'} value={email.value} />
              ))}
              {data.phoneNumbers.map((phone, index) => (
                <DetailInfo key={index} label={phone.name || 'Telefon'} value={phone.value} />
              ))}
            </CardContent>
          </Card>
        </div>
        <div className="col-span-full lg:col-span-8">
          <ReservationsCard userId={data.userId} />
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetailsPage;
