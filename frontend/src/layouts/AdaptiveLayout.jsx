import { useAuth } from '../context/AuthContext';
import AppLayout from './AppLayout';
import PublicLayout from './PublicLayout';

// Shared routes (jobs, companies): sidebar workspace when signed in, public shell otherwise.
export default function AdaptiveLayout() {
  const { isAuthenticated, profile } = useAuth();
  return isAuthenticated && profile ? <AppLayout /> : <PublicLayout />;
}
