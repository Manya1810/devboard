import { IconX, IconKeyboard } from '@tabler/icons-react';

export function ShortcutsModal({ open, onClose }) {
  if (!open) return null;

  const shortcuts = [
    { key: '⌘ / Ctrl + K', desc: 'Focus global search & command bar' },
    { key: '?', desc: 'Open keyboard shortcuts cheatsheet' },
    { key: 'Esc', desc: 'Close open modal, dropdown or search bar' },
    { key: '→ / Space', desc: 'Next slide in Project Presentation' },
    { key: '←', desc: 'Previous slide in Project Presentation' },
    { key: 'Tab', desc: 'Navigate interactive focus elements' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <IconKeyboard size={18} className="text-indigo-500" />
            <h2 className="text-[17px] font-bold text-ink-950 dark:text-white">Keyboard Shortcuts</h2>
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
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded-lg bg-ink-50 dark:bg-white/5 border border-ink-100 dark:border-white/5 text-[13px]"
            >
              <span className="text-ink-700 dark:text-ink-200">{s.desc}</span>
              <kbd className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-white/10 border border-ink-200 dark:border-white/15 text-ink-800 dark:text-white shadow-sm">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="text-[11px] font-mono text-center text-ink-400 pt-2 border-t border-ink-100 dark:border-white/10">
          Press <kbd className="px-1 border rounded bg-ink-50 dark:bg-white/5">Esc</kbd> anytime to dismiss
        </div>
      </div>
    </div>
  );
}
