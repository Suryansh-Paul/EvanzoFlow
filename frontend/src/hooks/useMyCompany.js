import { useAsync } from './useAsync';
import { companyService } from '../services/companyService';
import { useAuth } from '../context/AuthContext';

// Employer's own company (null when none exists yet).
export function useMyCompany() {
  const { isEmployer, profile } = useAuth();
  return useAsync(() => companyService.mine(profile.id), [isEmployer, profile?.id], { enabled: isEmployer && Boolean(profile?.id) });
}
