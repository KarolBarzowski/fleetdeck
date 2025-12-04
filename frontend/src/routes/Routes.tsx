import ProtectedRoute from '@auth/ProtectedRoute/ProtectedRoute';
import OAuthCallback from '@components/OAuthCallback/OAuthCallback';
import { AppRoutes } from '@enums/routes';
import HomePage from '@pages/HomePage/HomePage';
import InvitationPage from '@pages/InvitationPage/InvitationPage';
import LoginPage from '@pages/LoginPage/LoginPage';
import NewTenantPage from '@pages/NewTenantPage/NewTenantPage';
import RegisterPage from '@pages/RegisterPage/RegisterPage';
import ForgotPasswordPage from '@pages/ForgotPasswordPage/ForgotPasswordPage';
import TenantSettingsPage from '@pages/TenantSettingsPage/TenantSettingsPage';
import InvitationsPage from '@pages/InvitationsPage/InvitationsPage';
import AppLayout from '@providers/AppLayout/AppLayout';
import { createRoutesFromElements, Route } from 'react-router';
import ResetPasswordPage from '@pages/ResetPasswordPage/ResetPasswordPage';
import { usePermissions } from '@hooks/usePermissions';
import { RBACActions } from '@auth/RBAC/rbac-rules';
import NotFoundPage from '@pages/NotFoundPage/NotFoundPage';
import VehiclesManagementPage from '@pages/VehiclesManagementPage/VehiclesManagementPage';
import NewVehiclePage from '@pages/NewVehiclePage/NewVehiclePage';
import VehicleDetailsPage from '@pages/VehicleDetailsPage/VehicleDetailsPage';
import EmployeeDetailsPage from '@pages/EmployeeDetailsPage/EmployeeDetailsPage';
import EmployeesPage from '@pages/EmployeesPage/EmployeesPage';
import DepartmentsPage from '@pages/DepartmentsPage/DepartmentsPage';
import MyProfilePage from '@pages/MyProfilePage/MyProfilePage';
import ReservationsPage from '@pages/ReservationsPage/ReservationsPage';
import ReservationsManagementPage from '@pages/ReservationsManagementPage/ReservationsManagementPage';
import CalendarPage from '@pages/CalendarPage/CalendarPage';
import MyReportsPage from '@pages/MyReportsPage/MyReportsPage';
import ReportsManagementPage from '@pages/ReportsManagementPage/ReportsManagementPage';
import AdminDashboardPage from '@pages/AdminDashboardPage/AdminDashboardPage';
import InsurancesManagementPage from '@pages/InsurancesManagementPage/InsurancesManagementPage';
import RepairsManagementPage from '@pages/RepairsManagementPage/RepairsManagementPage';
import CarSharingPage from '@pages/CarSharingPage/CarSharingPage';
import AuditLogPage from '@pages/AuditLogPage/AuditLogPage';
import LocationsPage from '@pages/LocationsPage/LocationsPage';
import LocationDetailsPage from '@pages/LocationDetailsPage/LocationDetailsPage';
import DepartmentDetailsPage from '@pages/DepartmentDetailsPage/DepartmentDetailsPage';

const ApplicationRoutes = () => {
  const { hasPermission } = usePermissions();

  return createRoutesFromElements(
    <>
      <Route path={AppRoutes.Login} element={<LoginPage />} />
      <Route path={AppRoutes.Register} element={<RegisterPage />} />
      <Route path={AppRoutes.OAuthCallback} element={<OAuthCallback />} />
      <Route path={AppRoutes.InvitationLink} element={<InvitationPage />} />
      <Route path={AppRoutes.ForgotPassword} element={<ForgotPasswordPage />} />
      <Route path={AppRoutes.ResetPassword} element={<ResetPasswordPage />} />
      <Route path={AppRoutes.Home} element={<ProtectedRoute element={<AppLayout />} />}>
        <Route index element={<HomePage />} />
        <Route path={AppRoutes.NewTenant} element={<NewTenantPage />} />
        <Route path={AppRoutes.Employees} element={<EmployeesPage />} />
        <Route path={AppRoutes.Departments} element={<DepartmentsPage />} />
        <Route path={AppRoutes.MyProfile} element={<MyProfilePage />} />
        <Route path={AppRoutes.Reservations} element={<ReservationsPage />} />
        <Route path={AppRoutes.Calendar} element={<CalendarPage />} />
        <Route path={AppRoutes.MyReports} element={<MyReportsPage />} />
        <Route path={AppRoutes.CarSharing} element={<CarSharingPage />} />
        <Route path={AppRoutes.Locations} element={<LocationsPage />} />
        <Route path={AppRoutes.LocationDetails} element={<LocationDetailsPage />} />
        <Route path={AppRoutes.DepartmentDetails} element={<DepartmentDetailsPage />} />
        <Route path={AppRoutes.EmployeeDetails} element={<EmployeeDetailsPage />} />
        {hasPermission(RBACActions.VEHICLES_PAGE) && (
          <>
            <Route path={AppRoutes.AdminDashboard} element={<AdminDashboardPage />} />
            <Route path={AppRoutes.NewVehicle} element={<NewVehiclePage />} />
            <Route path={AppRoutes.EditVehicle} element={<NewVehiclePage />} />
            <Route path={AppRoutes.VehiclesManagement} element={<VehiclesManagementPage />} />
            <Route path={AppRoutes.VehicleDetails} element={<VehicleDetailsPage />} />
            <Route
              path={AppRoutes.ReservationsManagement}
              element={<ReservationsManagementPage />}
            />
            <Route path={AppRoutes.ReportsManagement} element={<ReportsManagementPage />} />
            <Route path={AppRoutes.InsurancesManagement} element={<InsurancesManagementPage />} />
            <Route path={AppRoutes.RepairsManagement} element={<RepairsManagementPage />} />
            <Route path={AppRoutes.AuditLog} element={<AuditLogPage />} />
          </>
        )}
        {hasPermission(RBACActions.TENANT_SETTINGS_PAGE) && (
          <Route path={AppRoutes.TenantSettings} element={<TenantSettingsPage />} />
        )}
        {hasPermission(RBACActions.INVITATIONS_PAGE) && (
          <Route path={AppRoutes.Invitations} element={<InvitationsPage />} />
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </>
  );
};

export default ApplicationRoutes;
