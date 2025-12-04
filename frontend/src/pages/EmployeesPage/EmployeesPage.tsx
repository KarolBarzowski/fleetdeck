import PageTitle from '@components/PageTitle';
import EmployeesCard from '@pages/EmployeesPage/fragments/EmployeesCard';

const EmployeesPage = () => {
  return (
    <div className="space-y-6">
      <PageTitle title="Pracownicy" />
      <EmployeesCard />
    </div>
  );
};

export default EmployeesPage;
