import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ShortcutsModal } from '../modals/ShortcutsModal';

export function AppShell() {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    function handleKeyDown(e) {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea' || document.activeElement?.isContentEditable;

      // '?' key opens shortcuts cheatsheet when not in an active input field
      if (e.key === '?' && !isInput) {
        e.preventDefault();
        setShowShortcuts((prev) => !prev);
        return;
      }

      // 'Escape' closes modal
      if (e.key === 'Escape') {
        setShowShortcuts(false);
        return;
      }

      // Quick jumps: Alt + 1..4
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === '1') { e.preventDefault(); nav('/'); }
        else if (e.key === '2') { e.preventDefault(); nav('/analytics'); }
        else if (e.key === '3') { e.preventDefault(); nav('/ai-copilot'); }
        else if (e.key === '4') { e.preventDefault(); nav('/presentation'); }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nav]);

  return (
    <div className="h-full flex bg-ink-50 dark:bg-[#18181b]">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 relative">
        <Topbar />
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>

      <ShortcutsModal open={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  );
}
