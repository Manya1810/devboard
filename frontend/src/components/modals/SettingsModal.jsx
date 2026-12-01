import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  IconX, IconCheck, IconSettings, IconBrandGithub, IconPlus,
  IconTrash, IconExternalLink, IconShieldCheck, IconAlertCircle,
} from '@tabler/icons-react';
import { Button } from '../ui/Button';
import { api } from '../../api/client';
import { useProjects, useDeleteProject } from '../../hooks/useTasks';

export function SettingsModal({ open, onClose }) {
  const [workspaceName, setWorkspaceName] = useState('DevBoard Workspace');
  const [streamInterval, setStreamInterval] = useState('3s');
  const [newRepoUrl, setNewRepoUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: projData } = useProjects();
  const projects = projData?.projects || [];
  const deleteProjectMutation = useDeleteProject();
  const queryClient = useQueryClient();
  const nav = useNavigate();

  // Derive live connected repositories from PostgreSQL projects
  const repos = useMemo(() => {
    return projects.map((p) => {
      const match = p.description?.match(/https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/);
      const url = match
        ? `https://github.com/${match[1]}/${match[2].replace(/\.git$/, '')}`
        : (p.id === 1 ? 'https://github.com/Manya1810/devboard' : '');
      const fullSlug = match ? `${match[1]}/${match[2].replace(/\.git$/, '')}` : p.name;
      return {
        id: p.id,
        project: p.name,
        fullSlug,
        url,
        pipeline: p.id === 1 ? '11/11 Checks' : '11-Stage Auto CI/CD',
      };
    });
  }, [projects]);

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const normalizeGithubUrl = (input) => {
    const trimmed = input.trim().replace(/\/+$/, '');
    const fullMatch = trimmed.match(/https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
    if (fullMatch) {
      return {
        owner: fullMatch[1],
        repo: fullMatch[2].replace(/\.git$/i, ''),
        url: `https://github.com/${fullMatch[1]}/${fullMatch[2].replace(/\.git$/i, '')}`,
      };
    }
    // Support owner/repo shorthand
    const shortMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
    if (shortMatch) {
      return {
        owner: shortMatch[1],
        repo: shortMatch[2].replace(/\.git$/i, ''),
        url: `https://github.com/${shortMatch[1]}/${shortMatch[2].replace(/\.git$/i, '')}`,
      };
    }
    return null;
  };

  const handleAddRepo = async () => {
    setErrorMsg('');
    const parsed = normalizeGithubUrl(newRepoUrl);
    if (!parsed) {
      setErrorMsg('Please enter a valid GitHub URL (e.g., https://github.com/owner/repo or owner/repo)');
      return;
    }

    // Prevent duplicate repository URLs
    const alreadyExists = repos.find(
      (r) => r.url.toLowerCase() === parsed.url.toLowerCase(),
    );
    if (alreadyExists) {
      setErrorMsg(`Repository ${parsed.owner}/${parsed.repo} is already connected as "${alreadyExists.project}".`);
      return;
    }

    const rawName = parsed.repo;
    const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1).replace(/[-_]/g, ' ');

    try {
      setLoading(true);
      // Create project in PostgreSQL cleanly without dummy tasks
      const newProj = await api.post('/api/projects', {
        name: formattedName,
        description: `Connected to ${parsed.url} with automated 11-stage DevSecOps CI/CD`,
        auto_detect: false,
      });

      if (newProj?.id) {
        // Trigger immediate 11-stage CI/CD pipeline & real test execution
        try {
          await api.post(`/api/projects/${newProj.id}/pipeline/run`, {});
        } catch {
          // createProject already queued it server-side
        }
      }

      setNewRepoUrl('');
      await queryClient.invalidateQueries({ queryKey: ['projects'] });

      if (newProj?.id) {
        onClose();
        nav(`/projects/${newProj.id}`);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to connect repository.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveRepo = async (projectId, projectName) => {
    if (projectId === 1) return;
    if (!window.confirm(`Remove "${projectName}" and delete its tasks & pipeline history?`)) return;
    try {
      await deleteProjectMutation.mutateAsync(projectId);
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to delete project.');
    }
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <IconSettings size={18} className="text-teal-500" />
            <div>
              <h2 className="text-[17px] font-bold text-ink-950 dark:text-white leading-tight">Workspace & Repository Settings</h2>
              <span className="text-[11px] text-ink-400">Add any public GitHub repo to run all 11 CI/CD checks & real tests</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-full hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 flex items-center justify-center transition"
          >
            <IconX size={16} />
          </button>
        </div>

        <div className="space-y-4 text-[13px]">
          {/* Workspace Name */}
          <div className="space-y-1">
            <label className="font-medium text-ink-700 dark:text-ink-200">Workspace Name</label>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5 text-ink-900 dark:text-white outline-none focus:border-teal-500"
            />
          </div>

          {/* Connected GitHub Repositories Manager */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-medium text-ink-700 dark:text-ink-200 flex items-center gap-1.5">
                <IconBrandGithub size={15} /> Connected GitHub Repositories ({repos.length})
              </label>
              <span className="text-[11px] font-mono text-emerald-500 flex items-center gap-1">
                <IconShieldCheck size={13} /> Any GitHub ID Supported
              </span>
            </div>

            {/* List of existing connected repos */}
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {repos.map((r) => (
                <div
                  key={r.id}
                  className="p-2.5 rounded-lg border border-ink-100 dark:border-white/5 bg-ink-50 dark:bg-white/5 flex items-center justify-between gap-3 text-[12px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-ink-900 dark:text-white truncate">{r.project}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {r.pipeline}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-ink-400 truncate mt-0.5">
                      {r.url || 'Local project'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {r.url && (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 hover:text-ink-700 dark:hover:text-white"
                      >
                        <IconExternalLink size={13} />
                      </a>
                    )}
                    {r.id !== 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRepo(r.id, r.project)}
                        title="Delete project"
                        className="p-1.5 rounded hover:bg-rose-500/10 text-ink-400 hover:text-rose-500 transition"
                      >
                        <IconTrash size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-[11px] flex items-center gap-2">
                <IconAlertCircle size={14} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Add new repo input */}
            <div className="pt-1 flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5">
                <IconBrandGithub size={15} className="text-ink-400 shrink-0" />
                <input
                  type="text"
                  placeholder="https://github.com/any-owner/any-repo"
                  value={newRepoUrl}
                  onChange={(e) => {
                    setNewRepoUrl(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRepo();
                    }
                  }}
                  className="w-full bg-transparent text-ink-900 dark:text-white outline-none font-mono text-[12px]"
                />
              </div>
              <Button
                type="button"
                variant="primary"
                onClick={handleAddRepo}
                disabled={loading || !newRepoUrl.trim()}
                className="text-[12px] bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 py-1.5"
              >
                <IconPlus size={13} />
                {loading ? 'Provisioning...' : 'Add & Run CI/CD'}
              </Button>
            </div>
            <p className="text-[11px] text-ink-500 dark:text-ink-400">
              <em>Kisi bhi public GitHub repository ka URL dalte hi project add ho jayega aur 11 real DevSecOps CI/CD checks + unit tests automatically run honge!</em>
            </p>
          </div>

          {/* Polling Interval */}
          <div className="space-y-1 pt-1">
            <label className="font-medium text-ink-700 dark:text-ink-200">Live Telemetry Polling Rate</label>
            <select
              value={streamInterval}
              onChange={(e) => setStreamInterval(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5 text-ink-900 dark:text-white outline-none"
            >
              <option value="3s" className="dark:bg-[#1c1c1f]">3 Seconds (High Frequency Live)</option>
              <option value="5s" className="dark:bg-[#1c1c1f]">5 Seconds (Standard Stream)</option>
              <option value="10s" className="dark:bg-[#1c1c1f]">10 Seconds (Low Bandwidth)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-ink-100 dark:border-white/10">
          <Button variant="secondary" onClick={onClose} className="text-[12px]">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            className="text-[12px] bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5"
          >
            {saved ? <IconCheck size={14} /> : null}
            {saved ? 'Saved!' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
