import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import {
  useAcceptInvitationMutation,
  useVerifyInvitationByIdMutation,
} from '@store/services/tenantsService';
import { Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import InvitationErrorCard from './fragments/InvitationErrorCard';
import { useGetMeQuery } from '@store/services/usersService';
import AppLoader from '@components/Loaders/AppLoader';
import { useSnackbar } from '@hooks/useSnackbar';
import { SubmitHandler, useForm } from 'react-hook-form';
import {
  useLoginUserMutation,
  useLogoutUserMutation,
  useRegisterUserMutation,
} from '@store/services/authService';
import { AppRoutes } from '@enums/routes';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';
import { useToggle } from 'usehooks-ts';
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
import UserAvatar from '@components/UserAvatar/UserAvatar';
import { useDispatch } from 'react-redux';
import { resetApiState, ServiceName } from '@store/resetStore';

interface FormData {
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

const getFormSchema = (isLogin: boolean) => {
  return z
    .object({
      email: z
        .string({
          required_error: 'Email jest wymagany',
        })
        .email({
          message: 'Nieprawidłowy adres email',
        }),
      password: z.string({
        required_error: 'Hasło jest wymagane',
      }),
      firstName: isLogin
        ? z.string().optional()
        : z.string({
            required_error: 'Imię jest wymagane',
          }),
      lastName: isLogin
        ? z.string().optional()
        : z.string({
            required_error: 'Nazwisko jest wymagane',
          }),
      confirmPassword: isLogin
        ? z.string().optional()
        : z.string({
            required_error: 'Potwierdzenie hasła jest wymagane',
          }),
    })
    .refine(
      (data) => {
        if (!isLogin && data.password !== data.confirmPassword) {
          return false;
        }
        return true;
      },
      {
        message: 'Hasła muszą być takie same',
        path: ['confirmPassword'],
      }
    );
};

const InvitationPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { openSnackbar } = useSnackbar();

  const [hasVerified, setHasVerified] = useState(false);
  const [isLogin, toggleIsLogin] = useToggle(true);

  const [loginUser, { isLoading: isLoginLoading }] = useLoginUserMutation();
  const [registerUser, { isLoading: isRegisterLoading }] = useRegisterUserMutation();
  const [logoutUser] = useLogoutUserMutation();
  const [acceptInvitation, { isLoading: isAcceptLoading }] = useAcceptInvitationMutation();
  const [verifyToken, { data, isError, isLoading: isTokenLoading }] =
    useVerifyInvitationByIdMutation();
  const { data: user } = useGetMeQuery(undefined, {
    skip: isError,
  });

  const form = useForm<FormData>({
    resolver: zodResolver(getFormSchema(isLogin)),
    defaultValues: {
      email: data?.email || '',
    },
  });

  useEffect(() => {
    if (token && !hasVerified) {
      verifyToken(token)
        .unwrap()
        .then((data) => {
          form.setValue('email', data?.email || '');
          setHasVerified(true);
        })
        .catch(() => setHasVerified(true));
    }
  }, [token, verifyToken, hasVerified, form]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const response = isLogin ? await loginUser(data) : await registerUser(data as any);

    openSnackbar(response, 'Zalogowano pomyślnie', 'Nie udało się zalogować');
  };

  const handleLogout = async () => {
    await logoutUser();

    resetApiState(dispatch, [ServiceName.TENANTS]);
  };

  const handleAcceptInvitation = async () => {
    const response = await acceptInvitation(token!);

    openSnackbar(response, 'Zaproszenie zaakceptowane', 'Nie udało się zaakceptować zaproszenia');

    resetApiState(dispatch);

    if (!('error' in response)) {
      navigate(AppRoutes.Home);
    }
  };

  const handleOutlookLogin = () => {
    window.location.href = `${process.env.VITE_API_URL}/auth/microsoft?invitationToken=${token}`;
  };

  if (isTokenLoading) return <AppLoader />;

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-6">
        {isError ? (
          <InvitationErrorCard />
        ) : (
          <Card>
            <CardHeader className="text-center mb-4">
              <div className="flex w-full justify-center">
                <Mail size={32} />
              </div>
              <CardTitle className="text-xl">Zaproszenie</CardTitle>
              <CardDescription>
                <p className="text-primary">
                  <span className="font-semibold">
                    {data?.invitedBy.firstName} {data?.invitedBy.lastName} ({data?.invitedBy.email})
                  </span>{' '}
                  zaprasza Cię do dołączenia do organizacji{' '}
                  <span className="font-semibold">{data?.tenantId?.name}</span>
                </p>
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!user ? (
                <>
                  <p className="mb-6 font-medium text-lg">
                    {isLogin ? 'Zaloguj' : 'Zarejestruj'} się, aby kontynuować
                  </p>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                      <div className="grid gap-6">
                        <div className="grid gap-6">
                          {!isLogin && (
                            <>
                              <FormField
                                control={form.control}
                                name="firstName"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Imię</FormLabel>
                                    <FormControl>
                                      <Input placeholder="" {...field} type="text" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name="lastName"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Nazwisko</FormLabel>
                                    <FormControl>
                                      <Input placeholder="" {...field} type="text" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </>
                          )}
                          <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                  <Input placeholder="" {...field} disabled type="email" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                              <FormItem>
                                <div className="flex items-center">
                                  <FormLabel>Hasło</FormLabel>
                                  {isLogin && (
                                    <Link
                                      to={AppRoutes.ForgotPassword}
                                      className="ml-auto text-sm underline-offset-4 hover:underline"
                                    >
                                      Zresetuj hasło
                                    </Link>
                                  )}
                                </div>
                                <FormControl>
                                  <Input placeholder="" {...field} type="password" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          {!isLogin && (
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
                          )}

                          <Button
                            type="submit"
                            className="w-full"
                            isLoading={isLoginLoading || isRegisterLoading}
                          >
                            {isLogin ? 'Zaloguj się' : 'Zarejestruj się'}
                          </Button>
                        </div>
                        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                          <span className="bg-card text-muted-foreground relative z-10 px-2">
                            Lub kontynuuj z
                          </span>
                        </div>
                        <div className="flex flex-col gap-4">
                          <Button
                            variant="outline"
                            className="w-full"
                            type="button"
                            onClick={handleOutlookLogin}
                            isLoading={isLoginLoading || isRegisterLoading}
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
                        <div className="text-center text-sm">
                          {isLogin ? 'Nie masz konta?' : 'Masz już konto?'}{' '}
                          <Button
                            type="button"
                            variant="link"
                            onClick={toggleIsLogin}
                            className="underline underline-offset-4 ps-0"
                          >
                            {isLogin ? 'Zarejestruj się' : 'Zaloguj się'}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </Form>
                </>
              ) : (
                <div className="flex flex-col space-y-6">
                  <div className="flex flex-col space-y-2">
                    <p className="text-sm text-muted-foreground">Zalogowano jako</p>
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm bg-sidebar-accent text-sidebar-accent-foreground rounded-md">
                      <UserAvatar user={user} />
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">
                          {user.firstName} {user.lastName}
                        </span>
                        <span className="truncate text-xs">{user.email}</span>
                      </div>
                      <Button type="button" size="sm" variant="destructive" onClick={handleLogout}>
                        Wyloguj
                      </Button>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={handleAcceptInvitation}
                    isLoading={isAcceptLoading}
                  >
                    Dołącz
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default InvitationPage;
