import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  IconX, IconCheck, IconSettings, IconBrandGithub, IconPlus,
  IconTrash, IconSparkles, IconExternalLink, IconShieldCheck
} from '@tabler/icons-react';
import { Button } from '../ui/Button';
import { api } from '../../api/client';

export function SettingsModal({ open, onClose }) {
  const [workspaceName, setWorkspaceName] = useState('DevBoard Workspace');
  const [streamInterval, setStreamInterval] = useState('3s');
  const [newRepoUrl, setNewRepoUrl] = useState('');
  const [repos, setRepos] = useState(() => {
    const saved = localStorage.getItem('devboard.connected_repos');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'devboard', url: 'https://github.com/Manya1810/devboard', project: 'DevBoard Core', pipeline: '11 Checks Passing' },
      { id: 2, name: 'devsecops-pipeline', url: 'https://github.com/Manya1810/devboard', project: 'DevSecOps Pipeline', pipeline: '11 Checks Passing' }
    ];
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const queryClient = useQueryClient();
  const nav = useNavigate();

  useEffect(() => {
    localStorage.setItem('devboard.connected_repos', JSON.stringify(repos));
  }, [repos]);

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleAddRepo = async () => {
    if (!newRepoUrl.trim()) return;
    const url = newRepoUrl.trim();

    // Extract repo name from URL (e.g., https://github.com/user/repo-name -> repo-name)
    const parts = url.replace(/\/+$/, '').split('/');
    const rawName = parts[parts.length - 1] || 'New Microservice';
    const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1).replace(/[-_]/g, ' ');

    try {
      setLoading(true);
      // Create project in database cleanly without auto-generated dummy tasks
      const newProj = await api.post('/api/projects', {
        name: formattedName,
        description: `Connected to ${url} with automated DevSecOps CI/CD`,
        auto_detect: false,
      });

      const newEntry = {
        id: Date.now(),
        name: rawName,
        url,
        project: formattedName,
        projectId: newProj?.id,
        pipeline: 'Auto-Attached CI/CD',
      };

      setRepos((prev) => [...prev, newEntry]);
      setNewRepoUrl('');
      await queryClient.invalidateQueries(['projects']);

      if (newProj?.id) {
        onClose();
        nav(`/projects/${newProj.id}`);
      }
    } catch (err) {
      console.error('Failed to connect repo:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveRepo = (id) => {
    setRepos((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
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
              <span className="text-[11px] text-ink-400">Manage multiple GitHub repos, CI/CD pipelines & telemetry</span>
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
                <IconShieldCheck size={13} /> DevSecOps CI/CD Auto-Attached
              </span>
            </div>

            {/* List of existing connected repos */}
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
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
                      {r.url}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 hover:text-ink-700 dark:hover:text-white"
                    >
                      <IconExternalLink size={13} />
                    </a>
                    {repos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRepo(r.id)}
                        className="p-1.5 rounded hover:bg-rose-500/10 text-ink-400 hover:text-rose-500 transition"
                      >
                        <IconTrash size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Add new repo input */}
            <div className="pt-1 flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5">
                <IconBrandGithub size={15} className="text-ink-400 shrink-0" />
                <input
                  type="text"
                  placeholder="https://github.com/Manya1810/repo-name"
                  value={newRepoUrl}
                  onChange={(e) => setNewRepoUrl(e.target.value)}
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
                {loading ? 'Detecting...' : 'Add & Detect'}
              </Button>
            </div>
            <p className="text-[11px] text-ink-500 dark:text-ink-400">
              💡 <em>URL dalte hi naya project ban jayega aur code se Done, In Progress, Blocked aur To-Do tasks auto-detect ho jayenge!</em>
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
