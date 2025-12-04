import { cn } from '@lib/utils';
import { Button } from '@components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Input } from '@components/ui/input';
import { AppRoutes } from '@enums/routes';
import { Link, useNavigate } from 'react-router';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useLoginUserMutation } from '@store/services/authService';
import { useSnackbar } from '@hooks/useSnackbar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

interface LoginFormData {
  email: string;
  password: string;
}

export function LoginForm({ className, ...props }: React.ComponentProps<'div'>) {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const form = useForm<LoginFormData>();
  const [showPassword, setShowPassword] = useState(false);

  const [loginUser, { isLoading }] = useLoginUserMutation();

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    const response = await loginUser(data);

    openSnackbar(response, 'Zalogowano pomyślnie', 'Nie udało się zalogować');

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
          <CardTitle className="text-xl">Witaj ponownie</CardTitle>
          <CardDescription>Zaloguj się na swoje konto</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <div className="grid grid-cols-12 gap-4">
                <FormField
                  control={form.control}
                  name="email"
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
                  render={({ field }) => (
                    <FormItem className="col-span-12">
                      <div className="flex items-center justify-between">
                        <FormLabel required>Hasło</FormLabel>
                        <Link to={AppRoutes.ForgotPassword} className="text-sm hover:underline">
                          Zapomniałeś hasła?
                        </Link>
                      </div>
                      <FormControl>
                        <Input
                          placeholder=""
                          type={showPassword ? 'text' : 'password'}
                          endAdornment={
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="cursor-pointer hover:text-foreground transition-colors"
                              aria-label={showPassword ? 'Ukryj hasło' : 'Pokaż hasło'}
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full col-span-12" isLoading={isLoading}>
                  Zaloguj się
                </Button>

                <div className="col-span-12 after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                  <span className="bg-card text-muted-foreground relative z-10 px-2">
                    Lub kontynuuj z
                  </span>
                </div>

                <div className="flex flex-col gap-4 col-span-12">
                  <Button
                    variant="outline"
                    className="w-full"
                    type="button"
                    onClick={handleOutlookLogin}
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
                    Zaloguj się przez Outlook
                  </Button>
                </div>

                <div className="text-center text-sm col-span-12">
                  Nie masz konta?{' '}
                  <Link to={AppRoutes.Register} className="underline underline-offset-4">
                    Zarejestruj się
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
