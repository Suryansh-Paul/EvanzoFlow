import { useAsync } from './useAsync';
import { jobService } from '../services/jobService';
import { applicationService } from '../services/applicationService';

// All applications across the employer's own jobs (the API lists applications per job).
export function useEmployerApplications(company, enabled = true) {
  return useAsync(
    async () => {
      if (!company) return [];
      const jobs = await jobService.listForCompany(company.id);
      const lists = await Promise.all(jobs.map((j) => applicationService.byJob(j.id).catch(() => [])));
      return lists.flat();
    },
    [company?.id],
    { enabled: enabled && Boolean(company) },
  );
}
