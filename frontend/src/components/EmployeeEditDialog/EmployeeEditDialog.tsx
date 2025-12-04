import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@components/ui/dialog';
import { Button } from '@components/ui/button';
import { Label } from '@components/ui/label';
import { Input } from '@components/ui/input';
import { IEmployee } from 'employees-types';
import { useUpdateEmployeeByIdMutation } from '@store/services/employeesService';
import { useSnackbar } from '@hooks/useSnackbar';

interface EmployeeEditDialogProps {
  employee: IEmployee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EmployeeEditDialog({ employee, open, onOpenChange }: EmployeeEditDialogProps) {
  const [firstName, setFirstName] = useState(employee.firstName);
  const [lastName, setLastName] = useState(employee.lastName);
  const [email, setEmail] = useState(employee.emails[0]?.value || '');
  const [phone, setPhone] = useState(employee.phoneNumbers[0]?.value || '');
  const [updateEmployee, { isLoading }] = useUpdateEmployeeByIdMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  useEffect(() => {
    if (employee) {
      setFirstName(employee.firstName);
      setLastName(employee.lastName);
      setEmail(employee.emails[0]?.value || '');
      setPhone(employee.phoneNumbers[0]?.value || '');
    }
  }, [employee]);

  const validatePhone = (phoneNumber: string): boolean => {
    const phoneRegex = /^\+48\s?[0-9]{3}\s?[0-9]{3}\s?[0-9]{3}$/;
    return phoneRegex.test(phoneNumber);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      openErrorSnackbar('Podaj prawidłowy adres email');
      return;
    }

    if (phone && !validatePhone(phone)) {
      openErrorSnackbar('Podaj prawidłowy numer telefonu w formacie +48 XXX XXX XXX');
      return;
    }

    try {
      await updateEmployee({
        id: employee.id,
        data: {
          firstName,
          lastName,
          emails: [{ value: email }],
          phoneNumbers: [{ value: phone }],
        },
      }).unwrap();

      openSuccessSnackbar('Profil został zaktualizowany');
      onOpenChange(false);
    } catch (error) {
      openErrorSnackbar('Nie udało się zaktualizować profilu');
      console.error('Error updating employee:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edytuj profil</DialogTitle>
          <DialogDescription>Zaktualizuj swoje dane osobowe.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="firstName">Imię</Label>
              <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lastName">Nazwisko</Label>
              <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Telefon</Label>
              <Input 
                id="phone" 
                type="tel" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+48 XXX XXX XXX"
              />
              <p className="text-xs text-muted-foreground">Format: +48 XXX XXX XXX</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Anuluj
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Zapisywanie...' : 'Zapisz'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

