import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/brand/Logo';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import Atmosphere from '../components/particles/Atmosphere';

export function BootScreen({ error, onRetry, onLogout }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Atmosphere intensity="auth" />
      <div className="relative z-10 flex flex-col items-center">
        <Logo />
        {error ? (
          <>
            <span className="mt-10 flex h-11 w-11 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10 text-red-300"><AlertTriangle size={18} /></span>
            <p className="mt-4 max-w-sm text-sm text-fg-2" role="alert">{error}</p>
            <div className="mt-6 flex gap-2">
              <Button variant="primary" onClick={onRetry}>Try again</Button>
              <Button variant="ghost" onClick={onLogout}>Sign out</Button>
            </div>
          </>
        ) : (
          <Spinner className="mt-10" label="Restoring your session" />
        )}
      </div>
    </div>
  );
}

// Restores the session before any route renders.
export function BootGate({ children }) {
  const { status, bootError, retryBoot, logout, isAuthenticated, profile } = useAuth();
  if (isAuthenticated && !profile) {
    if (status === 'error') return <BootScreen error={bootError} onRetry={retryBoot} onLogout={logout} />;
    if (status === 'loading') return <BootScreen />;
  }
  return children;
}

export function homeFor(profile) {
  return profile && !profile.onboarded ? '/onboarding' : '/dashboard';
}

// Landing page for visitors; signed-in users go straight to their workspace.
export function LandingGate({ children }) {
  const { isAuthenticated, profile } = useAuth();
  if (isAuthenticated && profile) return <Navigate to={homeFor(profile)} replace />;
  return children;
}

export function PublicOnly() {
  const { isAuthenticated, profile } = useAuth();
  if (isAuthenticated && profile) return <Navigate to={homeFor(profile)} replace />;
  return <Outlet />;
}

export function RequireAuth() {
  const { isAuthenticated, profile } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (!profile) return <BootScreen />;
  if (!profile.onboarded && location.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}

// UI-level convenience only: the Spring backend enforces roles with @PreAuthorize.
export function RequireRole({ role }) {
  const { profile } = useAuth();
  if (profile?.role !== role) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
