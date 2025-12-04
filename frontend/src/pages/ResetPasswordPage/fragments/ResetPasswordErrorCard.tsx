import { Card, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Unlink } from 'lucide-react';

const ResetPasswordErrorCard = () => {
  return (
    <Card>
      <CardHeader className="text-center">
        <div className="flex w-full justify-center mb-4">
          <Unlink size={32} />
        </div>
        <CardTitle className="text-xl">Link jest nieprawidłowy</CardTitle>
        <CardDescription>
          Link do resetowania hasła jest nieprawidłowy lub został już wykorzystany. Spróbuj
          ponownie.
        </CardDescription>
      </CardHeader>
    </Card>
  );
};

export default ResetPasswordErrorCard;
