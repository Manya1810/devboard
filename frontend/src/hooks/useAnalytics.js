import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';

export function useAnalyticsMetrics(projectId, refetchInterval = false) {
  return useQuery({
    queryKey: ['analytics-metrics', projectId],
    queryFn: () => {
      const q = projectId && projectId !== 'all' ? `?project_id=${projectId}` : '';
      return api.get(`/api/analytics/metrics${q}`);
    },
    refetchInterval: refetchInterval ? refetchInterval : false,
  });
}
