import AppLoader from '@components/Loaders/AppLoader';
import { LocalStorageKeys } from '@enums/localStorage';
import { AppRoutes } from '@enums/routes';
import { storeToken } from '@store/services/authService';
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const OAuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const accessToken = searchParams.get(LocalStorageKeys.ACCESS_TOKEN);
  const refreshToken = searchParams.get(LocalStorageKeys.REFRESH_TOKEN);
  const invitationToken = searchParams.get('invitationToken');

  useEffect(() => {
    if (accessToken && refreshToken) {
      storeToken(accessToken, refreshToken);

      if (invitationToken) {
        navigate(`${AppRoutes.InvitationLink}?token=${invitationToken}`);
        return;
      }

      navigate(AppRoutes.Home);
    } else {
      navigate(AppRoutes.Login);
    }
  }, [accessToken, refreshToken, navigate, invitationToken]);

  return <AppLoader />;
};

export default OAuthCallback;
