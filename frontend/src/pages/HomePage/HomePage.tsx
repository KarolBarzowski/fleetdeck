import PageTitle from '@components/PageTitle';
import ReservationStatistics from '@components/ReservationStatistics/ReservationStatistics';
import MyCarSharings from '@components/MyCarSharings/MyCarSharings';
import { QuickActionsUser } from '@components/QuickActions/QuickActions';
import FavoriteVehicles from '@components/FavoriteVehicles/FavoriteVehicles';
import RecentlyUsedVehicles from '@components/RecentlyUsedVehicles/RecentlyUsedVehicles';
import { usePermissions } from '@hooks/usePermissions';
import { RBACActions } from '@auth/RBAC/rbac-rules';

const HomePage = () => {
  const { hasPermission } = usePermissions();

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6 px-2 sm:px-0">
      <PageTitle title="Podsumowanie" />
      <QuickActionsUser />
      {hasPermission(RBACActions.VEHICLES_PAGE) && <ReservationStatistics />}
      <FavoriteVehicles />
      <RecentlyUsedVehicles />
      <MyCarSharings />
    </div>
  );
};

export default HomePage;
