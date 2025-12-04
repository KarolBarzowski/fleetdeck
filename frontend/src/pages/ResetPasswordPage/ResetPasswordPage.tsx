import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppLoader from '@components/Loaders/AppLoader';
import { useSnackbar } from '@hooks/useSnackbar';
import { SubmitHandler, useForm } from 'react-hook-form';
import {
  useResetPasswordMutation,
  useVerifyForgotPasswordTokenMutation,
} from '@store/services/authService';
import { AppRoutes } from '@enums/routes';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@components/ui/form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import ResetPasswordErrorCard from './fragments/ResetPasswordErrorCard';

interface FormData {
  password: string;
  confirmPassword: string;
}

const formSchema = z.object({
  password: z.string({
    required_error: 'Hasło jest wymagane',
  }),
  confirmPassword: z.string({
    required_error: 'Potwierdzenie hasła jest wymagane',
  }),
});

const ResetPasswordPage = () => {
  const { token } = useParams();

  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const [hasVerified, setHasVerified] = useState(false);

  const [verifyToken, { isError, isLoading: isTokenLoading }] =
    useVerifyForgotPasswordTokenMutation();
  const [resetPassword, { isSuccess, isLoading: isResetLoading }] = useResetPasswordMutation();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (token && !hasVerified) {
      verifyToken({ token })
        .unwrap()
        .then(() => {
          setHasVerified(true);
        })
        .catch(() => setHasVerified(true));
    }
  }, [token, verifyToken, hasVerified, form]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const response = await resetPassword({
      password: data.password,
      token: token as string,
    });

    openSnackbar(
      response,
      'Hasło zostało zmienione. Możesz się zalogować',
      'Nie udało się zmienić hasła'
    );
  };

  if (isTokenLoading) return <AppLoader />;

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-6">
        {isError ? (
          <ResetPasswordErrorCard />
        ) : (
          <Card>
            <CardHeader className="text-center mb-4">
              <CardTitle className="text-xl">
                {isSuccess ? 'Hasło zostało zmienione' : 'Zresetuj hasło'}
              </CardTitle>
              <CardDescription>
                <p className="text-primary">
                  {isSuccess
                    ? 'Hasło zostało zmienione. Możesz się zalogować.'
                    : 'Wprowadź swoje nowe hasło, aby zresetować hasło do swojego konta.'}
                </p>
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSuccess ? (
                <Button
                  className="mx-auto text-center w-full"
                  onClick={() => navigate(AppRoutes.Login)}
                >
                  Zaloguj się
                </Button>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid gap-6">
                      <div className="grid gap-6">
                        <FormField
                          control={form.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex items-center">
                                <FormLabel>Hasło</FormLabel>
                              </div>
                              <FormControl>
                                <Input placeholder="" {...field} type="password" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="confirmPassword"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Potwierdź hasło</FormLabel>
                              <FormControl>
                                <Input placeholder="" {...field} type="password" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Button type="submit" className="w-full" isLoading={isResetLoading}>
                          Zmień hasło
                        </Button>
                      </div>
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
