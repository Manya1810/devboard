import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconSearch, IconCornerDownLeft, IconFolder, IconCommand, IconCheck,
} from '@tabler/icons-react';
import { StatusBadge } from '../ui/Badge';
import { api } from '../../api/client';
import { useProjects } from '../../hooks/useTasks';

const WORKSPACE_COMMANDS = [
  { id: 'cmd-dashboard',    title: 'Go to Dashboard',         subtitle: 'Multi-project overview & velocity', path: '/' },
  { id: 'cmd-analytics',    title: 'Open Data Analytics',     subtitle: 'Live stream, testing graphs & vitals', path: '/analytics' },
  { id: 'cmd-copilot',      title: 'Launch AI Copilot',       subtitle: 'Log RCA, IaC generator & risk audit', path: '/ai-copilot' },
  { id: 'cmd-presentation', title: 'Open Presentation Deck',  subtitle: '11-slide final year project deck', path: '/presentation' },
];

/**
 * Command-bar style global search across all tasks, projects, and commands.
 *
 * - Cmd/Ctrl+K focuses it from anywhere
 * - Debounced 150ms -> hits /api/search (all projects) + filters projects & commands
 * - Arrow keys + Enter navigate directly to the matching project/task/command
 * - Esc closes
 */
export function CommandBar() {
  const inputRef = useRef(null);
  const wrapRef  = useRef(null);
  const nav = useNavigate();

  const { data: projData } = useProjects();
  const projects = projData?.projects || [];

  const [query, setQuery]     = useState('');
  const [taskResults, setTaskResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen]       = useState(false);
  const [cursor, setCursor]   = useState(0);
  const [isMac]               = useState(() => /Mac|iPhone|iPad/.test(navigator.platform));

  const projectMap = useMemo(() => {
    return projects.reduce((acc, p) => {
      acc[p.id] = p.name;
      return acc;
    }, {});
  }, [projects]);

  // Cmd/Ctrl+K focus.
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Debounced cross-project task search.
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setTaskResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { results: r } = await api.get(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
        );
        setTaskResults(r || []);
        setCursor(0);
        setOpen(true);
      } catch {
        setTaskResults([]);
      } finally {
        setLoading(false);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  // Filter projects & workspace commands locally.
  const combinedItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];

    const matchedProjects = projects
      .filter((p) =>
        p.name?.toLowerCase().includes(trimmed) ||
        p.description?.toLowerCase().includes(trimmed)
      )
      .map((p) => ({
        kind: 'project',
        key: `proj-${p.id}`,
        id: p.id,
        title: p.name,
        subtitle: `${p.total_tasks ?? 0} tasks · ${p.completion_pct ?? 0}% done`,
        path: `/projects/${p.id}`,
      }));

    const matchedTasks = taskResults.map((t) => ({
      kind: 'task',
      key: `task-${t.id}`,
      id: t.id,
      projectId: t.project_id,
      projectName: projectMap[t.project_id] || `Project #${t.project_id}`,
      title: t.title,
      status: t.status,
      path: `/projects/${t.project_id}?task=${t.id}`,
    }));

    const matchedCommands = WORKSPACE_COMMANDS
      .filter((c) =>
        c.title.toLowerCase().includes(trimmed) ||
        c.subtitle.toLowerCase().includes(trimmed)
      )
      .map((c) => ({
        kind: 'command',
        key: c.id,
        title: c.title,
        subtitle: c.subtitle,
        path: c.path,
      }));

    return [...matchedProjects, ...matchedTasks, ...matchedCommands];
  }, [query, projects, taskResults, projectMap]);

  // Outside click closes.
  useEffect(() => {
    function onClick(e) {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function selectItem(item) {
    if (!item) return;
    setOpen(false);
    setQuery('');
    nav(item.path);
  }

  function handleKey(e) {
    if (e.key === 'Escape') {
      if (open) {
        setOpen(false);
      } else {
        setQuery('');
      }
      return;
    }
    if (!combinedItems.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setCursor((c) => (c + 1) % combinedItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setCursor((c) => (c - 1 + combinedItems.length) % combinedItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      selectItem(combinedItems[cursor] || combinedItems[0]);
    }
  }

  return (
    <div ref={wrapRef} className="relative w-full max-w-[440px]">
      <div
        className="group flex items-center gap-2 h-9 px-3 rounded-card transition
          border border-ink-100 dark:border-white/10
          bg-ink-50/70 dark:bg-white/[0.04]
          hover:bg-ink-50 dark:hover:bg-white/[0.06]
          focus-within:bg-white dark:focus-within:bg-[#1c1c1f]
          focus-within:border-accent/60 focus-within:shadow-focus"
      >
        <IconSearch size={14} stroke={1.7} className="text-ink-400 shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim()) setOpen(true);
          }}
          onFocus={() => query.trim() && setOpen(true)}
          onKeyDown={handleKey}
          placeholder="Search tasks, projects, or commands…"
          className="flex-1 bg-transparent outline-none text-[13px] placeholder-ink-400
            text-ink-950 dark:text-white"
        />
        <span className="font-mono text-[10px] text-ink-400 px-1.5 h-[18px] inline-flex items-center
          rounded border border-ink-100 dark:border-white/10
          bg-white dark:bg-white/[0.06]
          group-focus-within:opacity-0 transition">
          {isMac ? '⌘K' : 'Ctrl K'}
        </span>
      </div>

      {open && query.trim().length > 0 && (
        <div
          data-testid="search-results"
          className="absolute left-0 right-0 top-full mt-2 z-50
            bg-white dark:bg-[#1c1c1f] border border-ink-200/80 dark:border-white/15
            rounded-card overflow-hidden
            shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]"
        >
          {loading && combinedItems.length === 0 ? (
            <div className="px-3 py-4 text-[12px] text-ink-400 font-mono">
              Searching across all projects…
            </div>
          ) : combinedItems.length === 0 ? (
            <div className="px-3 py-4 text-[12px] text-ink-400">
              No tasks, projects, or commands found for "<span className="font-mono text-ink-600 dark:text-ink-200">{query}</span>"
            </div>
          ) : (
            <>
              <div className="px-3 pt-2.5 pb-1 text-[10px] uppercase tracking-wide font-medium text-ink-400 flex items-center justify-between">
                <span>Search Results · {combinedItems.length}</span>
                <span className="font-mono">All Projects</span>
              </div>
              <ul className="max-h-72 overflow-y-auto divide-y divide-ink-100/50 dark:divide-white/5">
                {combinedItems.map((item, idx) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => selectItem(item)}
                      className={`w-full text-left px-3 py-2.5 flex items-center gap-2.5 transition
                        ${idx === cursor
                          ? 'bg-accent-subtle dark:bg-accent/15'
                          : 'hover:bg-ink-50 dark:hover:bg-white/5'}`}
                    >
                      {item.kind === 'project' && (
                        <>
                          <IconFolder size={15} className="text-indigo-500 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] font-medium truncate text-ink-900 dark:text-white">{item.title}</div>
                            <div className="text-[11px] text-ink-400 truncate">{item.subtitle}</div>
                          </div>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400 shrink-0">
                            Project
                          </span>
                        </>
                      )}

                      {item.kind === 'task' && (
                        <>
                          <IconCheck size={14} className="text-emerald-500 shrink-0" />
                          <span className="font-mono text-[11px] text-ink-400 w-8 shrink-0">#{item.id}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] truncate text-ink-900 dark:text-white">{item.title}</div>
                            <div className="text-[10px] font-mono text-ink-400 truncate">{item.projectName}</div>
                          </div>
                          <StatusBadge status={item.status} />
                        </>
                      )}

                      {item.kind === 'command' && (
                        <>
                          <IconCommand size={14} className="text-amber-500 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] font-medium truncate text-ink-900 dark:text-white">{item.title}</div>
                            <div className="text-[11px] text-ink-400 truncate">{item.subtitle}</div>
                          </div>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 shrink-0">
                            Page
                          </span>
                        </>
                      )}

                      {idx === cursor && (
                        <IconCornerDownLeft size={12} stroke={1.7} className="text-ink-400 shrink-0" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="px-3 py-2 border-t border-ink-100 dark:border-white/10
                flex items-center gap-3 text-[10px] text-ink-400 bg-ink-50/50 dark:bg-white/[0.02]">
                <span className="inline-flex items-center gap-1">
                  <kbd className="font-mono px-1 rounded border border-ink-100 dark:border-white/10">↑↓</kbd> navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="font-mono px-1 rounded border border-ink-100 dark:border-white/10">↵</kbd> open
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="font-mono px-1 rounded border border-ink-100 dark:border-white/10">esc</kbd> close
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
