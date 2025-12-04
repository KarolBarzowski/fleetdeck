import { Card, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Unlink } from 'lucide-react';

const InvitationErrorCard = () => {
  return (
    <Card>
      <CardHeader className="text-center">
        <div className="flex w-full justify-center mb-4">
          <Unlink size={32} />
        </div>
        <CardTitle className="text-xl">
          Link jest nieprawidłowy, wygasły lub został już wykorzystany.
        </CardTitle>
        <CardDescription>
          Prosimy o skontaktowanie się z osobą, która wysłała zaproszenie, aby otrzymać nowe.
        </CardDescription>
      </CardHeader>
    </Card>
  );
};

export default InvitationErrorCard;
