import { toast } from 'sonner';

export const useSnackbar = () => {
  const openSuccessSnackbar = (message: string) => {
    toast.success(message, {
      position: 'bottom-center',
      style: {
        backgroundColor: 'var(--color-green-500)',
      },
    });
  };

  const openErrorSnackbar = (message: string) => {
    toast.error(message, {
      position: 'bottom-center',
      style: {
        backgroundColor: 'var(--color-red-500)',
      },
    });
  };

  const openSnackbar = (
    response:
      | {
          data: unknown;
          error?: undefined;
        }
      | {
          data?: undefined;
          error: unknown;
        },
    successMessage: string,
    errorFallbackMessage: string
  ) => {
    if ('error' in response) {
      const error = response.error as { data: { message: string } };
      const errorMessage = error.data?.message || errorFallbackMessage;
      openErrorSnackbar(errorMessage);
    } else {
      openSuccessSnackbar(successMessage);
    }
  };

  return { openSnackbar, openSuccessSnackbar, openErrorSnackbar };
};
