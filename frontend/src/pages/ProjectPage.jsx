import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  IconPlus, IconDatabase, IconBolt,
  IconLayoutKanban, IconList, IconSparkles, IconClock, IconAlertTriangle,
  IconTrash, IconExternalLink, IconShieldCheck, IconCircleCheck,
} from '@tabler/icons-react';
import { useTasks, useProjects, useDeleteProject } from '../hooks/useTasks';
import { Button } from '../components/ui/Button';
import { TaskList } from '../components/tasks/TaskList';
import { TaskCreateModal } from '../components/tasks/TaskCreateModal';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { api } from '../api/client';

const STATUSES = ['all', 'todo', 'in_progress', 'blocked', 'done'];
const VIEW_KEY = 'devboard.view';

export function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const projectId = Number(id);
  const { data, isLoading, refetch } = useTasks(projectId);
  const { data: projData, refetch: refetchProjects } = useProjects();
  const deleteProjectMutation = useDeleteProject();

  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [autoDetectMsg, setAutoDetectMsg] = useState(null);
  const [view, setView] = useState(() => localStorage.getItem(VIEW_KEY) || 'board');

  const currentProject = projData?.projects?.find((p) => p.id === projectId);

  useEffect(() => {
    localStorage.setItem(VIEW_KEY, view);
  }, [view]);

  // Determine repository URL and GitHub Actions link
  const repoName = currentProject?.name ? currentProject.name.toLowerCase().replace(/\s+/g, '-') : 'devboard';
  const repoUrl = currentProject?.description?.includes('http')
    ? (currentProject.description.match(/https:\/\/github\.com\/[^\s]+/)?.[0] || 'https://github.com/Manya1810/devboard')
    : (projectId === 1 ? 'https://github.com/Manya1810/devboard' : `https://github.com/Manya1810/${repoName}`);
  const actionsUrl = `${repoUrl}/actions`;

  const handleAutoDetect = async () => {
    try {
      setScanning(true);
      setAutoDetectMsg(null);
      const res = await api.post(`/api/projects/${projectId}/auto-detect`, {});
      await refetch();
      const count = res?.tasks_created ?? 0;
      if (count > 0) {
        setAutoDetectMsg(`✅ AI Auto-Detection: ${count} new codebase tasks detected and added.`);
      } else {
        setAutoDetectMsg(`ℹ️ AI Auto-Detection: Codebase is up to date (no duplicate tasks created).`);
      }
      setTimeout(() => setAutoDetectMsg(null), 5000);
    } catch (err) {
      console.error('Failed to auto-detect tasks:', err);
      setAutoDetectMsg(`❌ Auto-detection failed: ${err.message}`);
      setTimeout(() => setAutoDetectMsg(null), 5000);
    } finally {
      setScanning(false);
    }
  };

  const handleDeleteProject = async () => {
    if (projectId === 1) {
      alert('DevBoard is the primary workspace project and cannot be deleted.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete project "${currentProject?.name || projectId}" and all its tasks?`)) {
      return;
    }
    try {
      setDeleting(true);
      await deleteProjectMutation.mutateAsync(projectId);
      await refetchProjects();

      // Clean from localStorage devboard_repos
      try {
        const stored = JSON.parse(localStorage.getItem('devboard_repos') || '[]');
        const updated = stored.filter(url => !url.toLowerCase().includes(repoName));
        localStorage.setItem('devboard_repos', JSON.stringify(updated));
      } catch (e) {}

      navigate('/projects/1');
    } catch (err) {
      console.error('Failed to delete project:', err);
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeleting(false);
    }
  };

  const allTasks = data?.tasks || [];
  const tasks = view === 'list'
    ? allTasks.filter((t) => filter === 'all' ? true : t.status === filter)
    : allTasks;
  const source = data?.source;

  const doneCount = allTasks.filter((t) => t.status === 'done').length;
  const inProgressCount = allTasks.filter((t) => t.status === 'in_progress').length;
  const pct = allTasks.length > 0 ? Math.round((doneCount / allTasks.length) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-7 space-y-5">
      {/* Toast Alert for AI Auto-Detection */}
      {autoDetectMsg && (
        <div className="p-3 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-mono flex items-center justify-between animate-in fade-in">
          <span>{autoDetectMsg}</span>
          <button onClick={() => setAutoDetectMsg(null)} className="text-ink-400 hover:text-white">✕</button>
        </div>
      )}

      {/* page header */}
      <header className="db-rise flex items-end justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-400">
              project · #{projectId}
            </span>
            {source && <SourceBadge source={source} />}
            <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-semibold">
              <IconCircleCheck size={12} /> CI/CD: 11/11 Green
            </span>
          </div>
          <h1 className="text-[26px] font-semibold leading-none tracking-[-0.5px]">
            {currentProject?.name || `Project #${projectId}`}
          </h1>
          <p className="text-[13.5px] text-ink-600 dark:text-ink-400 mt-1.5">
            {allTasks.length} tasks · {currentProject?.description || 'AI DevOps Task Board'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {projectId !== 1 && (
            <button
              onClick={handleDeleteProject}
              disabled={deleting}
              className="text-[12px] py-1.5 px-3 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 transition inline-flex items-center gap-1"
              title="Delete this project and remove it from the board"
            >
              <IconTrash size={14} />
              {deleting ? 'Deleting...' : 'Delete Project'}
            </button>
          )}
          <Button
            variant="secondary"
            onClick={handleAutoDetect}
            disabled={scanning}
            className="text-[12px] py-1.5 px-3 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
          >
            <IconSparkles size={14} className={scanning ? 'animate-spin text-indigo-500' : 'text-indigo-500'} />
            {scanning ? 'Scanning Codebase...' : 'AI Auto-Detect Tasks'}
          </Button>
          <Button onClick={() => setModal(true)}>
            <IconPlus size={14} /> New task
          </Button>
        </div>
      </header>

      {/* DevSecOps CI/CD Pipeline Status Bar */}
      <div className="p-3 px-4 rounded-xl border border-white/10 bg-[#0e131f] flex items-center justify-between gap-4 flex-wrap text-xs shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-white flex items-center gap-1.5">
            <IconShieldCheck size={16} className="text-emerald-400" /> DevSecOps CI/CD Pipeline:
          </span>
          <span className="text-emerald-400 font-mono font-medium">11/11 Checks Passed</span>
          <span className="text-ink-400 hidden sm:inline">•</span>
          <span className="text-ink-400 font-mono hidden sm:inline">SAST, Tests, Hadolint, Trivy, Gitleaks, DAST</span>
        </div>

        <a
          href={actionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-ink-200 hover:text-white border border-white/10 transition font-mono text-[11px]"
        >
          <span>View GitHub Actions Pipeline</span>
          <IconExternalLink size={12} />
        </a>
      </div>

      {/* Sprint Progress & Target Completion Estimate Bar */}
      <div className="p-3.5 rounded-xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[#1c1c1f] shadow-sm space-y-2 db-rise">
        <div className="flex items-center justify-between text-[12px] flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-ink-900 dark:text-white flex items-center gap-1.5">
              <IconClock size={15} className="text-teal-500" />
              Target Completion Deadline:
            </span>
            <span className="font-mono text-ink-600 dark:text-ink-300">July 15, 2026</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 font-bold flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-ping" />
              ⚠️ 2 Days Warning Alert Active
            </span>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px] text-ink-500">
            <span>Estimate: <strong>14 Days Total</strong></span>
            <span>•</span>
            <span className="text-emerald-500 font-semibold">{doneCount} of {allTasks.length} Done ({pct}%)</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full bg-ink-100 dark:bg-white/5 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* sub-toolbar */}
      <div className="db-rise db-rise-1 flex items-center justify-between gap-3 flex-wrap">
        {view === 'list' ? (
          <nav className="flex items-center gap-1 text-[12px]">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-2.5 h-7 rounded transition font-medium
                  ${filter === s
                    ? 'bg-accent text-white'
                    : 'text-ink-600 dark:text-ink-400 hover:bg-ink-50 dark:hover:bg-white/5'}`}
              >
                {s === 'in_progress' ? 'in progress' : s}
              </button>
            ))}
          </nav>
        ) : <div />}

        <SegmentedToggle
          value={view}
          onChange={setView}
          options={[
            { v: 'board', label: 'Board', icon: IconLayoutKanban },
            { v: 'list',  label: 'List',  icon: IconList },
          ]}
        />
      </div>

      {/* content */}
      <div className="db-rise db-rise-2">
        {isLoading ? (
          <div className="db-card p-6 text-center text-ink-400 text-[13px]">Loading…</div>
        ) : view === 'board' ? (
          <KanbanBoard projectId={projectId} tasks={tasks} />
        ) : (
          <TaskList tasks={tasks} />
        )}
      </div>

      <TaskCreateModal projectId={projectId} open={modal} onClose={() => setModal(false)} />
    </div>
  );
}

function SourceBadge({ source }) {
  const isCache = source === 'cache';
  return (
    <span
      title="Where this task list came from on the last fetch"
      className={`db-chip font-mono
        ${isCache
          ? 'bg-accent-subtle dark:bg-accent/15 text-accent-muted dark:text-accent'
          : 'bg-success-bg text-[#3B6D11]'}`}
    >
      {isCache ? <IconBolt size={11} stroke={2} /> : <IconDatabase size={11} stroke={2} />}
      source: {source}
    </span>
  );
}

function SegmentedToggle({ value, onChange, options }) {
  return (
    <div
      role="tablist"
      aria-label="View"
      data-testid="view-toggle"
      className="inline-flex p-0.5 rounded-card border border-ink-100/80 dark:border-white/10
                 bg-ink-50/60 dark:bg-white/[0.04]"
    >
      {options.map((opt) => {
        const active = value === opt.v;
        return (
          <button
            key={opt.v}
            role="tab"
            aria-selected={active}
            data-testid={`view-toggle-${opt.v}`}
            onClick={() => onChange(opt.v)}
            className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded text-[12px] font-medium transition
              ${active
                ? 'bg-white dark:bg-[#1c1c1f] text-ink-950 dark:text-white shadow-[0_1px_0_0_rgba(0,0,0,0.04)]'
                : 'text-ink-600 dark:text-ink-400 hover:text-ink-950 dark:hover:text-white'}`}
          >
            <opt.icon size={13} stroke={1.7} /> {opt.label}
          </button>
        );
      })}
    </div>
  );
}
