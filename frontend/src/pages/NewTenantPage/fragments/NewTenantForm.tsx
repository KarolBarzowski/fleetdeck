import { Button } from '@components/ui/button';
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
import { resetApiState, ServiceName } from '@store/resetStore';
import { useCreateTenantMutation } from '@store/services/tenantsService';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { z } from 'zod';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'Nazwa musi być dłuższa niż 2 litery.',
  }),
});

const NewTenantForm = () => {
  const { openSnackbar } = useSnackbar();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [createTenant, { isLoading }] = useCreateTenantMutation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const response = await createTenant(values);

    openSnackbar(response, 'Organizacja została stworzona', 'Coś poszło nie tak');

    if ('error' in response) return;

    await resetApiState(dispatch, [ServiceName.AUTH]);
    navigate(AppRoutes.Home);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nazwa organizacji</FormLabel>
              <FormControl>
                <Input placeholder="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" isLoading={isLoading}>
          Stwórz
        </Button>
      </form>
    </Form>
  );
};

export default NewTenantForm;
