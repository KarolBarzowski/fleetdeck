import { useGetMeQuery } from '@store/services/usersService';

export const useUserProfile = () => {
  const { data, isLoading, isError } = useGetMeQuery();

  return { profile: data!, isLoading, isError };
};
