import { cn } from '@lib/utils';
import { Button } from '@components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Input } from '@components/ui/input';
import { AppRoutes } from '@enums/routes';
import { Link, useNavigate } from 'react-router-dom';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useRegisterUserMutation } from '@store/services/authService';
import { useSnackbar } from '@hooks/useSnackbar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';

interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export function RegisterForm({ className, ...props }: React.ComponentProps<'div'>) {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const form = useForm<RegisterFormData>();
  const passwordValue = form.watch('password');

  const [registerUser, { isLoading }] = useRegisterUserMutation();

  const onSubmit: SubmitHandler<RegisterFormData> = async ({
    email,
    firstName,
    lastName,
    password,
  }) => {
    const response = await registerUser({
      firstName,
      lastName,
      email,
      password,
    });

    openSnackbar(response, 'Zarejestrowano pomyślnie', 'Nie udało się zarejestrować');

    if (!('error' in response)) {
      navigate(AppRoutes.Home);
    }
  };

  const handleOutlookLogin = () => {
    window.location.href = `${process.env.VITE_API_URL}/auth/microsoft`;
  };

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Rejestracja</CardTitle>
          <CardDescription>Utwórz nowe konto</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <div className="grid grid-cols-12 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem className="col-span-12">
                      <FormLabel required>Imię</FormLabel>
                      <FormControl>
                        <Input placeholder="Jan" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem className="col-span-12">
                      <FormLabel required>Nazwisko</FormLabel>
                      <FormControl>
                        <Input placeholder="Kowalski" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  rules={{
                    required: 'Email jest wymagany',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Nieprawidłowy format email',
                    },
                  }}
                  render={({ field }) => (
                    <FormItem className="col-span-12">
                      <FormLabel required>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="jan.kowalski@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  rules={{
                    required: 'Hasło jest wymagane',
                    minLength: {
                      value: 8,
                      message: 'Hasło musi mieć co najmniej 8 znaków',
                    },
                  }}
                  render={({ field }) => (
                    <FormItem className="col-span-12">
                      <FormLabel required>Hasło</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  rules={{
                    required: 'Potwierdzenie hasła jest wymagane',
                    validate: (value) => value === passwordValue || 'Hasła muszą być takie same',
                  }}
                  render={({ field }) => (
                    <FormItem className="col-span-12">
                      <FormLabel required>Potwierdź hasło</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full col-span-12" isLoading={isLoading}>
                  Zarejestruj się
                </Button>

                <div className="col-span-12 relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                  <span className="bg-card text-muted-foreground relative z-10 px-2">
                    Lub kontynuuj z
                  </span>
                </div>

                <div className="flex flex-col gap-4 col-span-12">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleOutlookLogin}
                    type="button"
                    isLoading={isLoading}
                  >
                    <svg
                      className="mr-2 h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 448 512"
                    >
                      <path
                        d="M0 32h214.6v214.6H0V32zm233.4 0H448v214.6H233.4V32zM0 265.4h214.6V480H0V265.4zm233.4 0H448V480H233.4V265.4z"
                        fill="currentColor"
                      />
                    </svg>
                    Zarejestruj się przez Outlook
                  </Button>
                </div>

                <div className="text-center text-sm col-span-12">
                  Masz już konto?{' '}
                  <Link to={AppRoutes.Login} className="underline underline-offset-4">
                    Zaloguj się
                  </Link>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
