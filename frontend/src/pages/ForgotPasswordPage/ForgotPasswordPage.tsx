import { Button } from '@components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@components/ui/form';
import { Input } from '@components/ui/input';
import { AppRoutes } from '@enums/routes';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from '@hooks/useSnackbar';
import { useForgotPasswordMutation } from '@store/services/authService';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';

interface FormData {
  email: string;
}

const formSchema = z.object({
  email: z
    .string({
      required_error: 'Email jest wymagany',
    })
    .email({
      message: 'Nieprawidłowy adres email',
    }),
});

const ForgotPasswordPage = () => {
  const { openSnackbar } = useSnackbar();

  const [forgotPassword, { isLoading, isSuccess }] = useForgotPasswordMutation();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const response = await forgotPassword(data);
    openSnackbar(response, 'Zresetowno hasło', 'Nie udało się zresetować hasła');
  };

  return (
    <>
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-xl">
                {isSuccess ? 'Wysłano link resetujący' : 'Resetuj hasło'}
              </CardTitle>
              <CardDescription>
                <p>
                  {isSuccess
                    ? 'Sprawdź swoją skrzynkę pocztową, aby dokończyć resetowanie hasła.'
                    : 'Wprowadź swój adres email, aby zresetować hasło. Otrzymasz wiadomość z linkiem do resetowania hasła.'}
                </p>
              </CardDescription>
            </CardHeader>
            {!isSuccess && (
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid gap-6">
                      <div className="grid gap-6">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="" {...field} type="email" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="w-full" isLoading={isLoading}>
                          Zresetuj hasło
                        </Button>
                      </div>
                    </div>
                  </form>
                </Form>
                <div className="text-center text-sm mt-6">
                  Masz już konto?{' '}
                  <Link to={AppRoutes.Login} className="underline underline-offset-4 ps-0">
                    Zaloguj się
                  </Link>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </>
  );
};

export default ForgotPasswordPage;
