import Modal from '@components/Modal/Modal';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@components/ui/form';
import { Input } from '@components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSnackbar } from '@hooks/useSnackbar';
import { useCreateLocationMutation } from '@store/services/locationsService';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const formSchema = z.object({
  name: z.string({
    required_error: 'Nazwa lokalizacji jest wymagana',
  }),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
});

const LocationFormModal = ({
  isOpen,
  toggleOpen,
  handleSelect,
}: {
  isOpen: boolean;
  toggleOpen: () => void;
  handleSelect: (location: string) => void;
}) => {
  const { openSnackbar } = useSnackbar();

  const [createLocation, { isLoading }] = useCreateLocationMutation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const response = await createLocation(data);

    openSnackbar(
      response,
      'Lokalizacja została dodana pomyślnie',
      'Nie udało się dodać lokalizacji'
    );

    if (response.error) {
      return;
    }

    if (response.data) {
      handleSelect(response.data?.id);
    }

    toggleOpen();
    form.reset();
  };

  return (
    <Modal
      title="Dodaj lokalizację"
      onConfirm={form.handleSubmit(onSubmit)}
      isOpen={isOpen}
      toggleOpen={toggleOpen}
      isLoading={isLoading}
      actionText="Zapisz"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-12 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="col-span-12">
                  <FormLabel required>Nazwa</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="col-span-12">
                  <FormLabel>Adres</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="postalCode"
              render={({ field }) => (
                <FormItem className="col-span-12 lg:col-span-6">
                  <FormLabel>Kod pocztowy</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="00-000"
                      {...field}
                      maxLength={6}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, '');
                        if (value.length > 2) {
                          value = value.slice(0, 2) + '-' + value.slice(2, 5);
                        }
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem className="col-span-12 lg:col-span-6">
                  <FormLabel>Miasto</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </form>
      </Form>
    </Modal>
  );
};

export default LocationFormModal;
