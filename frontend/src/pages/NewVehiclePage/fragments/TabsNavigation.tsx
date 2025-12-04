import { TabsList, TabsTrigger } from '@components/ui/tabs';
import { FileText, Info, ShieldCheck, UserCheck, Wrench } from 'lucide-react';
import { FormTab } from '../NewVehiclePage.utils';
import { Card, CardContent } from '@components/ui/card';

const TabsNavigation = () => {
  return (
    <Card className="h-full">
      <CardContent className="h-full">
        <TabsList className="flex flex-col gap-2 bg-transparent shadow-none p-0 h-full items-start">
          <TabsTrigger value={FormTab.BASIC}>
            <Info />
            Podstawowe dane
          </TabsTrigger>
          <TabsTrigger value={FormTab.ASSIGNMENT}>
            <UserCheck />
            Przypisanie
          </TabsTrigger>
          <TabsTrigger value={FormTab.LEASING}>
            <FileText />
            Własność
          </TabsTrigger>
          <TabsTrigger value={FormTab.INSURANCE}>
            <ShieldCheck />
            Ubezpieczenie
          </TabsTrigger>
          <TabsTrigger value={FormTab.SERVICE}>
            <Wrench />
            Serwis
          </TabsTrigger>
        </TabsList>
      </CardContent>
    </Card>
  );
};

export default TabsNavigation;
