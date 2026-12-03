import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { FullScreenLoader } from '@/components/common/FullScreenLoader';
import { Button, Card, EmptyState } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types/api';

function ErrorScreen() {
  const { errorMessage, refreshProfile, signOut } = useAuth();
  return (
    <div className="bg-canvas flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <EmptyState
          icon={AlertCircle}
          title="We couldn’t load your account"
          description={errorMessage ?? 'The server could not be reached.'}
          action={
            <div className="flex gap-3">
              <Button onClick={() => void refreshProfile()}>Try again</Button>
              <Button variant="secondary" onClick={() => void signOut()}>
                Sign out
              </Button>
            </div>
          }
        />
      </Card>
    </div>
  );
}

/**
 * Protects app routes. Optionally restricts by role.
 * NOTE: this only controls what the UI shows. The API enforces permissions independently.
 */
export function ProtectedRoute({ allowedRoles }: { allowedRoles?: UserRole[] }) {
  const { status, profile } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'signed-out') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (status === 'error') return <ErrorScreen />;
  if (status === 'needs-onboarding') return <Navigate to="/onboarding" replace />;

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return (
      <Card className="mx-auto mt-16 max-w-md">
        <EmptyState icon={ShieldAlert} title="You don’t have access to this page" description="Ask a business admin if you need access." />
      </Card>
    );
  }
  return <Outlet />;
}

/** Login / register pages: bounce signed-in users onwards. */
export function PublicOnlyRoute() {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'ready') return <Navigate to="/dashboard" replace />;
  if (status === 'needs-onboarding') return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}

/** Onboarding page: only for signed-in users that still need a profile. */
export function OnboardingRoute() {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'signed-out') return <Navigate to="/login" replace />;
  if (status === 'error') return <ErrorScreen />;
  if (status === 'ready') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
