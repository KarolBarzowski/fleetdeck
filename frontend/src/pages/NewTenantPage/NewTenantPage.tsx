import PageTitle from '@components/PageTitle';
import NewTenantForm from './fragments/NewTenantForm';

const NewTenantPage = () => {
  return (
    <div className="space-y-6">
      <PageTitle title="Nowa organizacja" />
      <NewTenantForm />
    </div>
  );
};

export default NewTenantPage;
