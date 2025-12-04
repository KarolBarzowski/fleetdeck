import PageTitle from '@components/PageTitle';
import InviteUserCard from './fragments/InviteUserCard';

const InvitationsPage = () => {
  return (
    <div className="space-y-6">
      <PageTitle title="Zaproszenia" />
      <InviteUserCard />
    </div>
  );
};

export default InvitationsPage;
