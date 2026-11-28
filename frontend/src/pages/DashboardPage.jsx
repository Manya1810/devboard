import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconArrowRight, IconCircleCheck, IconAlertCircle, IconClock, IconCheck,
  IconActivity, IconSparkles, IconBrandGithub, IconFolder, IconLayoutKanban,
} from '@tabler/icons-react';
import { useProjects, useTasks } from '../hooks/useTasks';
import { useAIBoardSummary } from '../hooks/useAi';
import { Button } from '../components/ui/Button';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';

export function DashboardPage() {
  const { data: projData } = useProjects();
  const projects = projData?.projects || [];
  const [selectedFilter, setSelectedFilter] = useState('all');

  const { data: taskData } = useTasks(selectedFilter === 'all' ? undefined : selectedFilter);
  const tasks = taskData?.tasks || [];
  const { data: aiSummary } = useAIBoardSummary(projects[0]?.id || 1);

  // Overall workspace stats across all projects
  const totalTasks = projects.reduce((sum, p) => sum + (p.total_tasks || 0), 0);
  const totalDone = projects.reduce((sum, p) => sum + (p.done_tasks || 0), 0);
  const totalInProgress = projects.reduce((sum, p) => sum + (p.in_progress_tasks || 0), 0);
  const totalBlocked = projects.reduce((sum, p) => sum + (p.blocked_tasks || 0), 0);
  const totalTodo = projects.reduce((sum, p) => sum + (p.todo_tasks || 0), 0);
  const workspacePct = totalTasks ? Math.round((totalDone / totalTasks) * 100) : 0;

  // Selected project (if not 'all')
  const activeProject = selectedFilter === 'all' 
    ? null 
    : projects.find((p) => String(p.id) === String(selectedFilter));

  const displayDone = activeProject ? (activeProject.done_tasks || 0) : totalDone;
  const displayTotal = activeProject ? (activeProject.total_tasks || 0) : totalTasks;
  const displayPct = activeProject ? (activeProject.completion_pct || 0) : workspacePct;
  const displayInProgress = activeProject ? (activeProject.in_progress_tasks || 0) : totalInProgress;
  const displayBlocked = activeProject ? (activeProject.blocked_tasks || 0) : totalBlocked;
  const displayTodo = activeProject ? (activeProject.todo_tasks || 0) : totalTodo;
  const displayName = activeProject ? activeProject.name : `Workspace (${projects.length} Projects)`;

  return (
    <div className="relative max-w-6xl mx-auto px-6 py-8 space-y-7">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 db-rise">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-400">
              Workspace Overview • Multi-Project Engine
            </span>
          </div>
          <h1 className="text-[30px] font-semibold leading-none tracking-[-0.6px]">Good to see you, Manya.</h1>
          <p className="text-[14px] text-ink-600 dark:text-ink-400 mt-2">
            DevBoard AI DevOps Workspace • DevSecOps Intelligence Engine
          </p>
        </div>

        {activeProject ? (
          <Link to={`/projects/${activeProject.id}`}>
            <Button variant="secondary" className="flex items-center gap-1.5">
              <IconLayoutKanban size={14} /> Open {activeProject.name} Board <IconArrowRight size={14} />
            </Button>
          </Link>
        ) : projects[0] ? (
          <Link to={`/projects/${projects[0].id}`}>
            <Button variant="secondary" className="flex items-center gap-1.5">
              <IconLayoutKanban size={14} /> View Primary Board <IconArrowRight size={14} />
            </Button>
          </Link>
        ) : null}
      </header>

      {/* Project Switcher Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 db-rise">
        <span className="text-[11px] font-mono uppercase tracking-wider text-ink-400 shrink-0 mr-1">
          Filter View:
        </span>
        <button
          onClick={() => setSelectedFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition flex items-center gap-1.5 shrink-0 ${
            selectedFilter === 'all'
              ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900 shadow-sm'
              : 'bg-ink-100/70 hover:bg-ink-200 dark:bg-white/10 dark:hover:bg-white/15 text-ink-600 dark:text-ink-300'
          }`}
        >
          <IconFolder size={13} />
          All Projects ({projects.length})
        </button>
        {projects.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedFilter(String(p.id))}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition flex items-center gap-1.5 shrink-0 ${
              selectedFilter === String(p.id)
                ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900 shadow-sm'
                : 'bg-ink-100/70 hover:bg-ink-200 dark:bg-white/10 dark:hover:bg-white/15 text-ink-600 dark:text-ink-300'
            }`}
          >
            <span>{p.name}</span>
            <span className="text-[10px] opacity-75 font-mono">
              ({p.total_tasks > 0 ? `${p.completion_pct}%` : '0%'})
            </span>
          </button>
        ))}
      </div>

      {/* Hero progress strip + chip stats */}
      <section className="db-rise db-rise-1 grid gap-3 lg:grid-cols-[2fr_3fr]">
        <HeroProgress 
          done={displayDone} 
          total={displayTotal} 
          pct={displayPct} 
          projectName={displayName} 
        />
        <div className="grid grid-cols-3 gap-3">
          <ChipStat label="In progress" value={displayInProgress} icon={IconClock} tone="accent" />
          <ChipStat label="Blocked" value={displayBlocked} icon={IconAlertCircle} tone="danger" />
          <ChipStat label="To do" value={displayTodo} icon={IconCheck} tone="neutral" />
        </div>
      </section>

      {/* ALL PROJECTS DEDICATED CARDS GRID */}
      <section className="db-rise db-rise-2 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IconFolder size={16} className="text-accent" />
            <h2 className="text-[15px] font-semibold text-ink-900 dark:text-white">
              All Connected Projects & Repositories
            </h2>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-ink-100 dark:bg-white/10 text-ink-600 dark:text-ink-300">
              {projects.length} Active
            </span>
          </div>
          <span className="text-[12px] text-ink-500">Live CI/CD & Task Observability</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          {projects.map((p) => {
            const githubMatch = p.description?.match(/https:\/\/github\.com\/[^\s)]+/);
            const githubUrl = githubMatch ? githubMatch[0] : null;

            return (
              <div
                key={p.id}
                className="db-card rounded-xl p-5 border border-ink-100/80 dark:border-white/10 bg-white dark:bg-[#1c1c1f] flex flex-col justify-between hover:border-accent/40 transition-all shadow-sm group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-ink-400">#{p.id}</span>
                        <h3 className="text-[16px] font-semibold text-ink-900 dark:text-white group-hover:text-accent transition">
                          {p.name}
                        </h3>
                      </div>
                      <p className="text-[12px] text-ink-500 line-clamp-1 mt-0.5">
                        {p.description || 'No description provided'}
                      </p>
                    </div>

                    <span className="db-chip bg-success-bg text-[#3B6D11] text-[11px] font-semibold">
                      {p.total_tasks > 0 ? `${p.completion_pct}% Done` : '0%'}
                    </span>
                  </div>

                  {githubUrl && (
                    <div className="mb-4">
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-600 dark:text-ink-400 hover:text-accent dark:hover:text-accent transition bg-ink-50 dark:bg-white/5 px-2.5 py-1 rounded-md"
                      >
                        <IconBrandGithub size={13} />
                        <span className="truncate max-w-[240px]">
                          {githubUrl.replace('https://github.com/', '')}
                        </span>
                      </a>
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div className="space-y-1.5 my-3">
                    <div className="flex justify-between text-[11px] text-ink-500">
                      <span>Tasks Velocity</span>
                      <span className="font-mono font-medium">
                        {p.done_tasks || 0} / {p.total_tasks || 0}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-ink-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all"
                        style={{ width: `${p.completion_pct || 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Status Breakdown Pills */}
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-ink-100 dark:border-white/10 text-center">
                    <div className="p-1.5 rounded bg-ink-50 dark:bg-white/5">
                      <div className="text-[10px] text-ink-400 uppercase font-mono">To Do</div>
                      <div className="text-[13px] font-bold text-ink-700 dark:text-ink-300">{p.todo_tasks || 0}</div>
                    </div>
                    <div className="p-1.5 rounded bg-accent/10">
                      <div className="text-[10px] text-accent uppercase font-mono">Active</div>
                      <div className="text-[13px] font-bold text-accent">{p.in_progress_tasks || 0}</div>
                    </div>
                    <div className="p-1.5 rounded bg-rose-500/10">
                      <div className="text-[10px] text-rose-500 uppercase font-mono">Blocked</div>
                      <div className="text-[13px] font-bold text-rose-500">{p.blocked_tasks || 0}</div>
                    </div>
                    <div className="p-1.5 rounded bg-emerald-500/10">
                      <div className="text-[10px] text-emerald-600 uppercase font-mono">Done</div>
                      <div className="text-[13px] font-bold text-emerald-600">{p.done_tasks || 0}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-ink-100/60 dark:border-white/5 flex items-center justify-between">
                  <span className="text-[11px] text-ink-400 font-mono">
                    {p.total_tasks} {p.total_tasks === 1 ? 'task' : 'tasks'} recorded
                  </span>
                  <Link to={`/projects/${p.id}`}>
                    <Button variant="secondary" className="text-[12px] py-1 px-3">
                      Open Board <IconArrowRight size={13} />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI SRE Intelligence Banner */}
      {aiSummary && (
        <section className="db-rise db-rise-2 rounded-xl border border-violet-500/25 bg-gradient-to-r from-violet-500/10 via-purple-500/5 to-transparent dark:from-violet-950/30 dark:via-purple-950/10 dark:to-transparent p-5 backdrop-blur-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-violet-500 text-white shadow-sm">
                  <IconSparkles size={14} />
                </span>
                <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-violet-700 dark:text-violet-300">
                  AI SRE Telemetry • Health Status: {aiSummary.health_status}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase ${
                    aiSummary.health_status === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                      : aiSummary.health_status === 'AT_RISK'
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  Risk {aiSummary.risk_score}/100
                </span>
              </div>
              <p className="text-[13px] text-ink-700 dark:text-ink-300 leading-relaxed">
                {aiSummary.executive_summary}
              </p>
            </div>

            <Link to="/ai-copilot" className="shrink-0">
              <Button variant="primary" className="bg-violet-600 hover:bg-violet-700 text-white text-[12px] shadow-sm">
                Launch AI Copilot <IconArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* Bottom Section: Recent Tasks Across Workspace */}
      <section className="db-rise db-rise-2">
        <RecentTasksPanel 
          tasks={tasks} 
          projects={projects}
          filterName={selectedFilter === 'all' ? 'All Projects' : displayName}
        />
      </section>
    </div>
  );
}

function HeroProgress({ done, total, pct, projectName }) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-ink-100/80 dark:border-white/10
      bg-white dark:bg-[#1c1c1f] p-5">
      <div
        aria-hidden
        className="absolute -top-12 -right-10 h-44 w-44 rounded-full
                   bg-[radial-gradient(closest-side,rgba(127,119,221,0.18),transparent_70%)]"
      />
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] font-medium text-ink-400">
        <IconActivity size={12} stroke={2} /> Project Velocity
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <span className="text-[44px] font-semibold leading-none tracking-[-1px]">{done}</span>
        <span className="text-[20px] text-ink-400 font-medium">/ {total}</span>
        <span className="ml-2 db-chip bg-success-bg text-[#3B6D11]">
          <IconCircleCheck size={11} stroke={2} /> {pct}%
        </span>
      </div>
      <p className="mt-1 text-[13px] text-ink-600 dark:text-ink-400">
        tasks completed in <span className="font-semibold text-ink-900 dark:text-white">{projectName}</span>
      </p>

      {/* progress bar */}
      <div className="mt-4 h-1.5 w-full rounded-full bg-ink-100 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full bg-accent transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ChipStat({ label, value, icon: Icon, tone }) {
  const tones = {
    accent: { bg: 'bg-accent-subtle dark:bg-accent/15', fg: 'text-accent-muted dark:text-accent' },
    danger: { bg: 'bg-danger-bg', fg: 'text-[#A32D2D]' },
    neutral: { bg: 'bg-ink-50 dark:bg-white/10', fg: 'text-ink-600 dark:text-ink-400' },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <div className="db-card rounded-lg p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className={`h-7 w-7 rounded inline-flex items-center justify-center ${t.bg} ${t.fg}`}>
          <Icon size={14} stroke={1.7} />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-400">
          {label}
        </span>
      </div>
      <div className="text-[28px] font-semibold leading-none tracking-[-0.4px]">{value}</div>
    </div>
  );
}

function RecentTasksPanel({ tasks, projects, filterName, className = '' }) {
  const projectMap = (projects || []).reduce((acc, p) => {
    acc[p.id] = p.name;
    return acc;
  }, {});

  return (
    <div className={`db-card rounded-lg overflow-hidden ${className}`}>
      <header className="px-4 py-3 flex items-center justify-between border-b border-ink-100 dark:border-white/10">
        <h2 className="text-[13px] font-medium">Recent tasks ({filterName})</h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-400">
          {tasks.length} total
        </span>
      </header>
      <ul className="divide-y divide-ink-100 dark:divide-white/10">
        {tasks.slice(0, 8).map((t) => (
          <li key={t.id} className="px-4 py-3 flex items-center gap-3 hover:bg-ink-50 dark:hover:bg-white/5 transition">
            <span className="font-mono text-[11px] text-ink-400 w-8">#{t.id}</span>
            <div className="flex-1 min-w-0 flex items-center gap-2">
              <span className="text-[13px] truncate">{t.title}</span>
              {projectMap[t.project_id] && (
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-ink-100 dark:bg-white/10 text-ink-500 shrink-0">
                  {projectMap[t.project_id]}
                </span>
              )}
            </div>
            <PriorityBadge priority={t.priority} />
            <StatusBadge status={t.status} />
          </li>
        ))}
        {!tasks.length && (
          <li className="px-4 py-8 text-center text-ink-400 text-[12px]">No tasks found.</li>
        )}
      </ul>
    </div>
  );
}
