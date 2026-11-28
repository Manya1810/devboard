import { useState, useEffect } from 'react';
import {
  IconX, IconBell, IconAlertTriangle, IconClock, IconCircleCheck
} from '@tabler/icons-react';
import { api } from '../../api/client';

export function NotificationsModal({ open, onClose }) {
  const [loading, setLoading] = useState(false);
  const [tasksDueThisWeek, setTasksDueThisWeek] = useState([]);

  useEffect(() => {
    if (!open) return;

    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Fetch tasks across projects and filter ONLY those with deadline within this week
  useEffect(() => {
    if (!open) return;

    async function loadTasks() {
      try {
        setLoading(true);
        // Get all projects first
        const projRes = await api.get('/api/projects');
        const projects = projRes?.projects || [];

        const allDue = [];
        const now = new Date();
        const oneWeekLater = new Date();
        oneWeekLater.setDate(now.getDate() + 7);

        for (const p of projects) {
          try {
            const taskRes = await api.get(`/api/tasks?project_id=${p.id}`);
            const tasks = taskRes?.tasks || [];
            for (const t of tasks) {
              if (t.status !== 'done' && t.due_date) {
                const dueDate = new Date(t.due_date);
                // Check if due date is within this week (between now - 1 day and now + 7 days)
                const diffTime = dueDate.getTime() - now.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays >= -1 && diffDays <= 7) {
                  allDue.push({
                    id: t.id,
                    title: t.title,
                    projectName: p.name,
                    dueDate: new Date(t.due_date).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    }),
                    daysLeft: diffDays <= 0 ? 'Due today' : `${diffDays} days left`,
                    priority: t.priority || 'medium',
                    status: t.status,
                  });
                }
              }
            }
          } catch (e) {
            // Ignore single project fetch error
          }
        }
        setTasksDueThisWeek(allDue);
      } catch (err) {
        console.error('Failed to load deadline notifications:', err);
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <IconBell size={18} className="text-amber-500" />
            <h2 className="text-[17px] font-bold text-ink-950 dark:text-white">Deadlines This Week</h2>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-full hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 flex items-center justify-center transition"
          >
            <IconX size={16} />
          </button>
        </div>

        {/* Notifications List - ONLY tasks whose deadline is this week */}
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {loading ? (
            <div className="p-6 text-center text-xs text-ink-400 font-mono">
              Checking task deadlines for this week...
            </div>
          ) : tasksDueThisWeek.length > 0 ? (
            tasksDueThisWeek.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-xl border border-amber-500/25 bg-amber-500/5 hover:border-amber-500/40 transition space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IconAlertTriangle size={15} className="text-amber-500 shrink-0" />
                    <span className="font-semibold text-xs text-ink-900 dark:text-white leading-tight">
                      #{t.id} {t.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 font-bold shrink-0">
                    {t.daysLeft}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-ink-500 dark:text-ink-400 font-mono pt-1">
                  <span className="flex items-center gap-1">
                    <IconClock size={12} /> Due: {t.dueDate}
                  </span>
                  <span className="uppercase text-[10px] font-semibold text-ink-400">
                    {t.projectName} • {t.priority}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center space-y-2">
              <div className="h-10 w-10 mx-auto rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <IconCircleCheck size={22} />
              </div>
              <h3 className="text-xs font-semibold text-ink-800 dark:text-ink-200">
                No task deadlines due this week
              </h3>
              <p className="text-[11px] text-ink-500 dark:text-ink-400 leading-relaxed max-w-xs mx-auto">
                Only tasks with due dates falling in the current 7-day window will trigger deadline notifications.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-ink-100 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-ink-400">
          <span>Filter: Due in next 7 days</span>
          <button
            onClick={onClose}
            className="text-indigo-500 hover:underline"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
