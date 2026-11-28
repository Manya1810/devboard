import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconX, IconKeyboard, IconSearch, IconArrowRight, IconArrowLeft, IconCommand } from '@tabler/icons-react';

export function ShortcutsModal({ open, onClose }) {
  const nav = useNavigate();

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleAction = (type) => {
    onClose();
    if (type === 'search') {
      const input = document.querySelector('input[data-testid="command-bar-input"]') || document.querySelector('header input');
      if (input) {
        input.focus();
        input.select();
      }
    } else if (type === 'presentation') {
      nav('/presentation');
    }
  };

  const shortcuts = [
    {
      key: 'Ctrl + K',
      desc: 'Focus global search & command bar',
      icon: IconSearch,
      action: () => handleAction('search'),
      tag: 'Click to open search',
    },
    {
      key: '?',
      desc: 'Open / toggle keyboard shortcuts cheatsheet',
      icon: IconKeyboard,
      action: () => {},
      tag: 'Global listener active',
    },
    {
      key: 'Esc',
      desc: 'Close open modal, dropdown or search bar',
      icon: IconCommand,
      action: () => onClose(),
      tag: 'Click to close',
    },
    {
      key: '→ / Space',
      desc: 'Next slide in Project Presentation',
      icon: IconArrowRight,
      action: () => handleAction('presentation'),
      tag: 'Click to open deck',
    },
    {
      key: '←',
      desc: 'Previous slide in Project Presentation',
      icon: IconArrowLeft,
      action: () => handleAction('presentation'),
      tag: 'Click to open deck',
    },
    {
      key: 'Alt + 1 / 2 / 3 / 4',
      desc: 'Quick jump: Dashboard / Analytics / AI / Slides',
      icon: IconKeyboard,
      action: () => handleAction('search'),
      tag: 'Direct route navigation',
    },
  ];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <IconKeyboard size={18} className="text-indigo-500" />
            <div>
              <h2 className="text-[17px] font-bold text-ink-950 dark:text-white leading-tight">Keyboard Shortcuts</h2>
              <span className="text-[11px] text-emerald-500 font-medium flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active & Functional
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-full hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 flex items-center justify-center transition"
          >
            <IconX size={16} />
          </button>
        </div>

        <div className="space-y-2 py-1">
          {shortcuts.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={s.action}
              className="w-full flex items-center justify-between p-2.5 rounded-lg bg-ink-50 dark:bg-white/5 hover:bg-indigo-50/60 dark:hover:bg-white/10 border border-ink-100 dark:border-white/5 transition-all group text-left cursor-pointer"
            >
              <div className="min-w-0 pr-2">
                <div className="text-[13px] text-ink-800 dark:text-ink-200 font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {s.desc}
                </div>
                <div className="text-[10px] text-ink-400 font-mono">
                  {s.tag}
                </div>
              </div>
              <kbd className="shrink-0 font-mono text-[11px] font-semibold px-2.5 py-1 rounded-md bg-white dark:bg-white/10 border border-ink-200 dark:border-white/15 text-ink-800 dark:text-white shadow-sm group-hover:border-indigo-400 transition-colors">
                {s.key}
              </kbd>
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-center text-ink-400 pt-2 border-t border-ink-100 dark:border-white/10">
          Press <kbd className="px-1.5 py-0.5 rounded border border-ink-200 dark:border-white/15 bg-ink-50 dark:bg-white/10 text-ink-700 dark:text-ink-300 font-semibold">Esc</kbd> anytime to dismiss
        </div>
      </div>
    </div>
  );
}
