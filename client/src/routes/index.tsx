import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { OnboardingPage } from '@/pages/auth/OnboardingPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { CommunicationPage } from '@/pages/communication/CommunicationPage';
import { CustomerDetailPage } from '@/pages/customers/CustomerDetailPage';
import { CustomerFormPage } from '@/pages/customers/CustomerFormPage';
import { CustomersListPage } from '@/pages/customers/CustomersListPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { BookingsPage } from '@/pages/bookings/BookingsPage';
import { JobCardsPage } from '@/pages/job-cards/JobCardsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { NotificationsPage } from '@/pages/notifications/NotificationsPage';
import { PaymentsPage } from '@/pages/payments/PaymentsPage';
import { ProfilePage } from '@/pages/profile/ProfilePage';
import { ReportsPage } from '@/pages/reports/ReportsPage';
import { ReviewsPage } from '@/pages/reviews/ReviewsPage';
import { ServiceRequestsPage } from '@/pages/service-requests/ServiceRequestsPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import { SupportPage } from '@/pages/support/SupportPage';
import { TechFinderPage } from '@/pages/tech-finder/TechFinderPage';
import { TechPartnersPage } from '@/pages/tech-partners/TechPartnersPage';
import { TrackingPage } from '@/pages/tracking/TrackingPage';
import { OnboardingRoute, ProtectedRoute, PublicOnlyRoute } from './guards';

/**
 * Today every signed-in user is a business admin. When the TECH PARTNER and Customer
 * experiences are built, add separate route groups with their own layouts, e.g.
 *   <Route element={<ProtectedRoute allowedRoles={['tech_partner']} />}> ... </Route>
 * They share this backend but keep separate UIs (TEKZO Customer / TECH PARTNER / Admin).
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route element={<OnboardingRoute />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Customers: fully functional reference module (admin only) */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/customers" element={<CustomersListPage />} />
            <Route path="/customers/new" element={<CustomerFormPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/customers/:id/edit" element={<CustomerFormPage />} />
          </Route>

          {/* Placeholder modules */}
          <Route path="/tech-finder" element={<TechFinderPage />} />
          <Route path="/tech-partners" element={<TechPartnersPage />} />
          <Route path="/service-requests" element={<ServiceRequestsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/job-cards" element={<JobCardsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/communication" element={<CommunicationPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
