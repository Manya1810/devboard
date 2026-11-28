import { useEffect } from 'react';
import { IconX, IconExternalLink, IconBrandGithub, IconMail, IconCode, IconUsers } from '@tabler/icons-react';
import { Button } from '../ui/Button';

export function ProfileModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl overflow-hidden">
        {/* Header Banner */}
        <div className="h-24 bg-gradient-to-r from-teal-500 via-indigo-600 to-violet-600 relative p-4 flex items-start justify-end">
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition"
          >
            <IconX size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 pt-0 relative">
          {/* Avatar */}
          <div className="-mt-12 mb-3 flex items-end justify-between">
            <div className="h-20 w-20 rounded-2xl bg-white dark:bg-[#1c1c1f] p-1 shadow-lg">
              <div className="w-full h-full rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
                M
              </div>
            </div>
            <a
              href="https://github.com/Manya1810"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-ink-100 dark:bg-white/10 hover:bg-ink-200 dark:hover:bg-white/15 text-ink-800 dark:text-white transition"
            >
              <IconBrandGithub size={15} />
              GitHub Profile
              <IconExternalLink size={12} />
            </a>
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-[20px] font-bold text-ink-950 dark:text-white">Manya</h2>
              <p className="text-[13px] text-ink-500 dark:text-ink-400">
                Lead Developer & Cloud DevSecOps Engineer
              </p>
            </div>

            <div className="p-3 rounded-xl bg-ink-50 dark:bg-white/5 border border-ink-100 dark:border-white/5 space-y-2 text-[13px]">
              <div className="flex items-center gap-2 text-ink-600 dark:text-ink-300">
                <IconMail size={15} className="text-teal-500 shrink-0" />
                <span className="font-mono text-[12px]">manya.23cse@bmu.edu.in</span>
              </div>
              <div className="flex items-center gap-2 text-ink-600 dark:text-ink-300">
                <IconCode size={15} className="text-indigo-500 shrink-0" />
                <span>DevBoard — AI-Powered DevOps Task Board</span>
              </div>
              <div className="flex items-center gap-2 text-ink-600 dark:text-ink-300">
                <IconUsers size={15} className="text-violet-500 shrink-0" />
                <span>Project Team: Manya, Rohit, Neeraz</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-[12px] font-mono text-ink-400 border-t border-ink-100 dark:border-white/10">
              <span className="flex items-center gap-1.5 text-emerald-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Active Session
              </span>
              <span>Final Year Project • 2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
