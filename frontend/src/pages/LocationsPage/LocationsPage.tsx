import PageTitle from '@components/PageTitle';
import LocationsCard from './fragments/LocationsCard';

const LocationsPage = () => {
  return (
    <div className="space-y-6">
      <PageTitle title="Lokalizacje" />
      <LocationsCard />
    </div>
  );
};

export default LocationsPage;
