import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { IconX, IconFolderPlus, IconSparkles, IconLayersLinked } from '@tabler/icons-react';
import { Button } from '../ui/Button';
import { api } from '../../api/client';

export function ProjectCreateModal({ open, onClose }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [autoDetect, setAutoDetect] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const queryClient = useQueryClient();
  const nav = useNavigate();

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a project name');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const newProj = await api.post('/api/projects', {
        name: name.trim(),
        description: description.trim() || 'AI-Powered DevOps Project',
        auto_detect: autoDetect,
      });

      await queryClient.invalidateQueries(['projects']);
      onClose();
      setName('');
      setDescription('');
      if (newProj?.id) {
        nav(`/projects/${newProj.id}`);
      }
    } catch (err) {
      setError(err?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const applyTemplate = (tmplName, tmplDesc) => {
    setName(tmplName);
    setDescription(tmplDesc);
    setAutoDetect(true);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <IconFolderPlus size={18} />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-ink-950 dark:text-white leading-tight">Create New Project</h2>
              <span className="text-[11px] text-ink-500">Add project with automated codebase task detection</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-full hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 flex items-center justify-center transition"
          >
            <IconX size={16} />
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[12px]">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4 text-[13px]">
          {/* Quick presets */}
          <div>
            <label className="text-[11px] font-mono text-ink-400 block mb-1.5 uppercase tracking-wider">
              1-Click Project Templates
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyTemplate('Kubernetes Microservices', 'Containerized pods, ingress routing, and HPA autoscaling')}
                className="text-[11px] px-2 py-1 rounded-md bg-ink-50 dark:bg-white/5 hover:bg-indigo-50 dark:hover:bg-white/10 border border-ink-100 dark:border-white/5 text-ink-700 dark:text-ink-200"
              >
                🚀 Kubernetes Pods
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('Cloud Security & DAST', 'OWASP ZAP baseline scans, Trivy CVE triage, and secrets detection')}
                className="text-[11px] px-2 py-1 rounded-md bg-ink-50 dark:bg-white/5 hover:bg-indigo-50 dark:hover:bg-white/10 border border-ink-100 dark:border-white/5 text-ink-700 dark:text-ink-200"
              >
                🛡️ Security & DAST
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('Observability & Telemetry', 'Prometheus metrics exporter, Grafana dashboards, and Go vitals')}
                className="text-[11px] px-2 py-1 rounded-md bg-ink-50 dark:bg-white/5 hover:bg-indigo-50 dark:hover:bg-white/10 border border-ink-100 dark:border-white/5 text-ink-700 dark:text-ink-200"
              >
                📊 Observability
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-ink-700 dark:text-ink-200">
              Project Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Kubernetes Cluster Deployment"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5 text-ink-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-ink-700 dark:text-ink-200">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Project goals, infrastructure scope or release notes"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5 text-ink-900 dark:text-white outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {/* AI Auto-detect Feature */}
          <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-teal-500/10 border border-indigo-500/20 space-y-1.5">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoDetect}
                onChange={(e) => setAutoDetect(e.target.checked)}
                className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
              />
              <div className="min-w-0">
                <div className="font-semibold text-ink-900 dark:text-white flex items-center gap-1.5 text-[12px]">
                  <IconSparkles size={14} className="text-indigo-500" />
                  Auto-Detect Tasks from Codebase & CI/CD
                </div>
                <div className="text-[11px] text-ink-500 dark:text-ink-400 leading-relaxed mt-0.5">
                  Automatically inspects code, workflows, and logs to generate <strong>Done</strong>, <strong>In Progress</strong>, <strong>Blocked</strong> (e.g. OOM/CVE alerts), and <strong>To-Do</strong> tasks!
                </div>
              </div>
            </label>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-ink-100 dark:border-white/10">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={loading}
              className="text-[12px]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !name.trim()}
              className="text-[12px] bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {loading ? 'Creating & Scanning...' : 'Create Project'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
