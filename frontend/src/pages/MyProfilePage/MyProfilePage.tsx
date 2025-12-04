import AppLoader from '@components/Loaders/AppLoader';
import PageTitle from '@components/PageTitle';
import { useGetMyEmployeeQuery } from '@store/services/employeesService';
import { Card, CardContent } from '@components/ui/card';
import UserAvatar from '@components/UserAvatar/UserAvatar';
import { Button } from '@components/ui/button';
import { Pencil, Mail, Phone } from 'lucide-react';
import EmployeeEditDialog from '@components/EmployeeEditDialog/EmployeeEditDialog';
import { useState } from 'react';
import ReservationsCard from '@pages/EmployeeDetailsPage/fragments/ReservationsCard';

const MyProfilePage = () => {
  const { data, isLoading } = useGetMyEmployeeQuery();
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  if (isLoading) {
    return <AppLoader />;
  }

  if (!data) {
    return <div className="text-center">Nie znaleziono profilu</div>;
  }

  return (
    <>
      <div className="space-y-6">
        <PageTitle title="Mój profil" />
        
        <Card className="border-2 border-primary/20">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full blur-xl"></div>
                <div className="relative">
                  <div className="rounded-full p-1 bg-gradient-to-br from-primary/30 to-primary/10 border-2 border-primary/30">
                    <UserAvatar user={data} big />
                  </div>
                </div>
              </div>
              
              
              <div className="flex-1 text-center md:text-left space-y-3">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-2">
                    {data.firstName} {data.lastName}
                  </h2>
                  {data.emails?.[0]?.value && (
                    <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <p className="text-base">{data.emails[0].value}</p>
                    </div>
                  )}
                  {data.phoneNumbers?.[0]?.value && (
                    <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground mt-2">
                      <Phone className="h-4 w-4" />
                      <p className="text-base">{data.phoneNumbers[0].value}</p>
                    </div>
                  )}
                </div>
              </div>

              
              <Button 
                onClick={() => setEditDialogOpen(true)} 
                variant="outline"
                size="lg"
                className="shrink-0"
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edytuj profil
              </Button>
            </div>
          </CardContent>
        </Card>

        <ReservationsCard userId={data.userId} />
      </div>
      {data && <EmployeeEditDialog employee={data} open={editDialogOpen} onOpenChange={setEditDialogOpen} />}
    </>
  );
};

export default MyProfilePage;
