import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';

export function useAIBoardSummary(projectId = 1) {
  return useQuery({
    queryKey: ['ai-board-summary', projectId],
    queryFn: () => api.get(`/api/ai/board-summary?project_id=${projectId}`),
    refetchInterval: 30000,
  });
}

export function useAIAnalyzeLog() {
  return useMutation({
    mutationFn: (body) => api.post('/api/ai/analyze-log', body),
  });
}

export function useAIGenerateTask(projectId = 1) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body) => api.post('/api/ai/generate-task', { project_id: projectId, ...body }),
    onSuccess: (_data, variables) => {
      const targetId = variables?.project_id || projectId;
      qc.invalidateQueries({ queryKey: ['tasks', targetId] });
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['ai-board-summary', targetId] });
    },
  });
}

export function useAIChat() {
  return useMutation({
    mutationFn: (body) => api.post('/api/ai/chat', body),
  });
}
