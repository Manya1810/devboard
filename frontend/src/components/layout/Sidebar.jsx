import { useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  IconLayoutDashboard, IconCheck, IconChartBar, IconBell,
  IconSettings, IconChevronRight, IconFolder, IconSparkles,
  IconPresentation, IconBrandGithub, IconExternalLink, IconPlus,
} from '@tabler/icons-react';
import { Logo } from '../ui/Logo';
import { useProjects } from '../../hooks/useTasks';
import { NotificationsModal } from '../modals/NotificationsModal';
import { SettingsModal } from '../modals/SettingsModal';
import { ProjectCreateModal } from '../modals/ProjectCreateModal';

const NAV = [
  { to: '/',             label: 'Dashboard',    icon: IconLayoutDashboard },
  { to: '/projects/1',   label: 'Tasks',        icon: IconCheck },
  { to: '/analytics',    label: 'Analytics',    icon: IconChartBar, liveBadge: true },
  { to: '/ai-copilot',   label: 'AI Copilot',   icon: IconSparkles, aiBadge: true },
  { to: '/presentation', label: 'Presentation', icon: IconPresentation },
];

export function Sidebar() {
  const { data } = useProjects();
  const projects = data?.projects || [];
  const syncedAt = useMemo(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), [data]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);
  // Dynamic Connected Repositories synced with active projects (supports ANY GitHub owner/repo)
  const connectedRepos = useMemo(() => {
    return projects.map((p) => {
      const ghMatch = p.description?.match(/https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/);
      if (ghMatch) {
        const owner = ghMatch[1];
        const repo = ghMatch[2].replace(/\.git$/, '');
        return {
          id: p.id,
          name: `${owner}/${repo}`,
          url: `https://github.com/${owner}/${repo}`,
        };
      }
      const slug = p.name.toLowerCase().replace(/\s+/g, '-');
      return {
        id: p.id,
        name: p.id === 1 ? 'Manya1810/devboard' : `Manya1810/${slug}`,
        url: p.id === 1 ? 'https://github.com/Manya1810/devboard' : `https://github.com/Manya1810/${slug}`,
      };
    });
  }, [projects]);

  return (
    <>
      <aside className="w-[228px] shrink-0 border-r border-ink-100 dark:border-white/10
                        bg-white dark:bg-[#1c1c1f] flex flex-col">
        <div className="h-14 flex items-center px-4 border-b border-ink-100 dark:border-white/10">
          <Logo compact />
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-5 text-[13px]">
          <Section label="Workspace">
            {NAV.map((item) => <SidebarItem key={item.to} {...item} />)}
          </Section>

          <Section
            label="Projects"
            count={projects.length}
            action={
              <button
                type="button"
                title="Create new project"
                onClick={() => setShowCreateProject(true)}
                className="h-4 w-4 rounded hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 hover:text-ink-700 dark:hover:text-white flex items-center justify-center transition"
              >
                <IconPlus size={12} stroke={2} />
              </button>
            }
          >
            {projects.map((p) => (
              <SidebarItem
                key={p.id}
                to={`/projects/${p.id}`}
                icon={IconFolder}
                label={p.name}
                compact
              />
            ))}
            <button
              type="button"
              onClick={() => setShowCreateProject(true)}
              className="w-full h-7 px-3 flex items-center gap-2 rounded text-[12px] text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition text-left mt-1 font-medium"
            >
              <IconPlus size={13} stroke={2} />
              <span>New Project</span>
            </button>
          </Section>

          <Section label="Tools & Quick Links">
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              className="w-full h-8 px-3 flex items-center gap-2 rounded text-ink-900 dark:text-ink-100 hover:bg-ink-50 dark:hover:bg-white/5 transition text-left"
            >
              <IconBell size={15} stroke={1.6} className="text-amber-500" />
              <span className="text-[13px] flex-1">Notifications</span>
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                Deadlines
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-full h-8 px-3 flex items-center gap-2 rounded text-ink-900 dark:text-ink-100 hover:bg-ink-50 dark:hover:bg-white/5 transition text-left"
            >
              <IconSettings size={15} stroke={1.6} className="text-indigo-500" />
              <span className="text-[13px] flex-1">Settings</span>
            </button>

            {/* Dynamic Connected GitHub Repositories */}
            {connectedRepos.map((repo) => (
              <a
                key={repo.id}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open ${repo.url} in new tab`}
                className="w-full h-8 px-3 flex items-center gap-2 rounded text-ink-900 dark:text-ink-100 hover:bg-ink-50 dark:hover:bg-white/5 transition text-left group"
              >
                <IconBrandGithub size={15} stroke={1.6} className="text-ink-500 group-hover:text-indigo-500 transition-colors shrink-0" />
                <span className="text-[12px] font-mono flex-1 truncate text-ink-700 dark:text-ink-300">
                  {repo.name}
                </span>
                <IconExternalLink size={12} className="text-ink-400 shrink-0" />
              </a>
            ))}
          </Section>
        </nav>

        <div className="px-3 py-2.5 border-t border-ink-100 dark:border-white/10
          flex items-center justify-between text-[10px] font-mono text-ink-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            synced {syncedAt}
          </span>
          <span>v1.0.0</span>
        </div>
      </aside>

      <NotificationsModal open={showNotifications} onClose={() => setShowNotifications(false)} />
      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
      <ProjectCreateModal open={showCreateProject} onClose={() => setShowCreateProject(false)} />
    </>
  );
}

function Section({ label, count, action, children }) {
  return (
    <div className="space-y-0.5">
      <div className="px-3 mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.08em] font-medium text-ink-400">
            {label}
          </span>
          {typeof count === 'number' && (
            <span className="font-mono text-[10px] text-ink-400">{count}</span>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function SidebarItem({ to, label, icon: Icon, accent, compact, aiBadge, liveBadge }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `relative group h-8 px-3 flex items-center gap-2 rounded transition
        ${isActive
          ? 'bg-accent-subtle dark:bg-accent/15 text-accent-strong dark:text-white font-medium'
          : 'text-ink-950 dark:text-ink-100 hover:bg-ink-50 dark:hover:bg-white/5'}`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden
              className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-accent"
            />
          )}
          <Icon
            size={15}
            stroke={1.6}
            className={isActive ? 'text-accent dark:text-accent' : (accent || aiBadge ? 'text-violet-500' : '')}
          />
          <span className={`flex-1 min-w-0 truncate ${compact ? 'text-[12.5px]' : ''}`}>
            {label}
          </span>
          {aiBadge && (
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-sm">
              NEW
            </span>
          )}
          {liveBadge && (
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </span>
          )}
          {isActive && (
            <IconChevronRight size={12} stroke={2} className="text-accent opacity-70" />
          )}
        </>
      )}
    </NavLink>
  );
}
