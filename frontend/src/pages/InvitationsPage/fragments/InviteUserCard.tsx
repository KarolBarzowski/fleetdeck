import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from '@hooks/useSnackbar';
import { useGetInvitationsQuery, useInviteUserMutation } from '@store/services/tenantsService';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { IInvitation } from 'tenants-types';
import InvitationsCard from './InvitationsCard';
import { Separator } from '@components/ui/separator';
import { Send } from 'lucide-react';

const formSchema = (invitations: IInvitation[]) =>
  z.object({
    email: z
      .string()
      .email({ message: 'Niepoprawny adres e-mail' })
      .refine((email) => !invitations.some((i) => i.email === email), {
        message: 'Email został już zaproszony',
      }),
  });

type FormValues = z.infer<ReturnType<typeof formSchema>>;

const InviteUserCard: React.FC = () => {
  const { openSnackbar } = useSnackbar();

  const { data: invitations = [] } = useGetInvitationsQuery();
  const [inviteUser, { isLoading }] = useInviteUserMutation();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema(invitations)),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: FormValues) {
    const response = await inviteUser({ ...values });

    openSnackbar(response, 'Wysłano zaproszenie', 'Coś poszło nie tak');

    if (response.data) {
      form.reset();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Zaproś użytkowników</CardTitle>
        <CardDescription>
          Dodaj nowego członka, zaproszenie zostanie wysłane na podany adres e-mail.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex w-full space-x-2">
              <div className="flex flex-col flex-1">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormControl>
                        <Input placeholder="jan.kowalski@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" isLoading={isLoading} icon={<Send />}>
                Wyślij
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
      <Separator />
      <InvitationsCard />
    </Card>
  );
};

export default InviteUserCard;
