import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@components/ui/dialog';
import { Button } from '@components/ui/button';
import { Label } from '@components/ui/label';
import { Input } from '@components/ui/input';
import { Checkbox } from '@components/ui/checkbox';
import { IEmployee } from 'employees-types';
import { useUpdateEmployeeByIdMutation } from '@store/services/employeesService';
import { useSnackbar } from '@hooks/useSnackbar';
import { Roles } from '@enums/roles';
import { getRoleLabel } from '@utils/roles.utils';

interface EmployeeAdminEditDialogProps {
  employee: IEmployee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EmployeeAdminEditDialog({
  employee,
  open,
  onOpenChange,
}: EmployeeAdminEditDialogProps) {
  const [firstName, setFirstName] = useState(employee.firstName);
  const [lastName, setLastName] = useState(employee.lastName);
  const [email, setEmail] = useState(employee.emails[0]?.value || '');
  const [phone, setPhone] = useState(employee.phoneNumbers[0]?.value || '');
  const [selectedRoles, setSelectedRoles] = useState<Roles[]>(employee.roles || []);
  const [updateEmployee, { isLoading }] = useUpdateEmployeeByIdMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  useEffect(() => {
    if (employee) {
      setFirstName(employee.firstName);
      setLastName(employee.lastName);
      setEmail(employee.emails[0]?.value || '');
      setPhone(employee.phoneNumbers[0]?.value || '');
      setSelectedRoles(employee.roles || []);
    }
  }, [employee]);

  const validatePhone = (phoneNumber: string): boolean => {
    if (!phoneNumber) return true;
    const phoneRegex = /^\+48\s?[0-9]{3}\s?[0-9]{3}\s?[0-9]{3}$/;
    return phoneRegex.test(phoneNumber);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isRoleReadOnly = (role: Roles) => role === Roles.OWNER;

  const handleRoleToggle = (role: Roles) => {
    if (isRoleReadOnly(role)) return;
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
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
      const ownerPresentOriginally = (employee.roles || []).includes(Roles.OWNER);
      const rolesToSave = ownerPresentOriginally
        ? Array.from(new Set([...selectedRoles, Roles.OWNER]))
        : selectedRoles.filter((r) => r !== Roles.OWNER);

      await updateEmployee({
        id: employee.id,
        data: {
          firstName,
          lastName,
          emails: [{ value: email }],
          phoneNumbers: [{ value: phone }],
          roles: rolesToSave,
        },
      }).unwrap();

      openSuccessSnackbar('Dane pracownika zostały zaktualizowane');
      onOpenChange(false);
    } catch (error) {
      openErrorSnackbar('Nie udało się zaktualizować danych pracownika');
      console.error('Error updating employee:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edytuj dane pracownika</DialogTitle>
          <DialogDescription>Zaktualizuj dane osobowe i role pracownika.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="firstName">Imię</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lastName">Nazwisko</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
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
            <div className="grid gap-2">
              <Label>Role</Label>
              <div className="space-y-2">
                {Object.values(Roles).map((role) => (
                  <div key={role} className="flex items-center space-x-2">
                    <Checkbox
                      id={`role-${role}`}
                      checked={selectedRoles.includes(role)}
                      onCheckedChange={() => handleRoleToggle(role)}
                      disabled={isRoleReadOnly(role)}
                    />
                    <label
                      htmlFor={`role-${role}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {getRoleLabel(role)}
                    </label>
                  </div>
                ))}
              </div>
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
