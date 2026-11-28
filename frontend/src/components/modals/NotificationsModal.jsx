import { useState, useEffect } from 'react';
import {
  IconX, IconBell, IconCircleCheck, IconFlame, IconShieldCheck,
  IconActivity, IconAlertTriangle, IconGitBranch
} from '@tabler/icons-react';

export function NotificationsModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const [notifications, setNotifications] = useState([
    {
      id: 0,
      title: '⚠️ 2-Day Milestone Warning: Sprint Deadline Approaching',
      desc: 'Target completion date is July 15, 2026 (2 days away). Review active in-progress tasks to prevent delivery delay.',
      time: 'Just now',
      icon: IconAlertTriangle,
      color: 'text-amber-500',
      unread: true,
      urgent: true,
    },
    {
      id: 1,
      title: 'DevSecOps Pipeline Auto-Attached to Repositories',
      desc: '11-stage CI/CD security workflows automatically linked to all connected GitHub repositories.',
      time: '5m ago',
      icon: IconGitBranch,
      color: 'text-indigo-500',
      unread: true,
    },
    {
      id: 2,
      title: 'Trivy CVE Container Scan Verified',
      desc: 'Base container images passed vulnerability scan threshold (0 critical vulnerabilities).',
      time: '18m ago',
      icon: IconShieldCheck,
      color: 'text-emerald-500',
      unread: true,
    },
    {
      id: 3,
      title: 'PostgreSQL Database Snapshot',
      desc: 'Automated daily pg_dump backup created with 7-day retention policy.',
      time: '1h ago',
      icon: IconCircleCheck,
      color: 'text-teal-500',
      unread: false,
    },
    {
      id: 4,
      title: 'AI Telemetry Audit Completed',
      desc: 'Sprint health risk score evaluated at 10/100 (Optimal).',
      time: '2h ago',
      icon: IconFlame,
      color: 'text-violet-500',
      unread: false,
    },
  ]);

  if (!open) return null;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <IconBell size={18} className="text-teal-500" />
            <h2 className="text-[17px] font-bold text-ink-950 dark:text-white">DevOps Notifications</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={markAllRead}
              className="text-[11px] font-medium text-teal-600 dark:text-teal-400 hover:underline"
            >
              Mark all read
            </button>
            <button
              onClick={onClose}
              className="h-7 w-7 rounded-full hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 flex items-center justify-center transition"
            >
              <IconX size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {notifications.map((n) => {
            const Icon = n.icon;
            return (
              <div
                key={n.id}
                className={`p-3 rounded-xl border transition flex items-start gap-3 ${
                  n.unread
                    ? 'bg-teal-500/5 dark:bg-teal-500/10 border-teal-500/20'
                    : 'bg-ink-50/50 dark:bg-white/5 border-ink-100 dark:border-white/5'
                }`}
              >
                <div className={`p-2 rounded-lg bg-white dark:bg-white/10 shadow-sm shrink-0 ${n.color}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <h4 className="text-[13px] font-semibold text-ink-900 dark:text-white truncate">
                      {n.title}
                    </h4>
                    <span className="font-mono text-[10px] text-ink-400 shrink-0">{n.time}</span>
                  </div>
                  <p className="text-[12px] text-ink-600 dark:text-ink-300 leading-relaxed">
                    {n.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 text-[11px] font-mono text-center text-ink-400 border-t border-ink-100 dark:border-white/10">
          Connected to Live DevSecOps Event Stream
        </div>
      </div>
    </div>
  );
}
