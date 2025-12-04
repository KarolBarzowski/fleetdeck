import PageTitle from '@components/PageTitle';
import DepartmentsCard from './fragments/DepartmentsCard';

const DepartmentsPage = () => {
  return (
    <div className="space-y-6">
      <PageTitle title="Departamenty" />
      <DepartmentsCard />
    </div>
  );
};

export default DepartmentsPage;
