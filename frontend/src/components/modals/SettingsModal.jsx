import { useState, useEffect } from 'react';
import { IconX, IconCheck, IconSettings, IconBrandGithub } from '@tabler/icons-react';
import { Button } from '../ui/Button';

export function SettingsModal({ open, onClose }) {
  const [workspaceName, setWorkspaceName] = useState('DevBoard Workspace');
  const [streamInterval, setStreamInterval] = useState('3s');
  const [repoUrl, setRepoUrl] = useState('https://github.com/Manya1810/devboard');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 900);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1c1c1f] rounded-2xl border border-ink-100 dark:border-white/10 shadow-2xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-ink-100 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <IconSettings size={18} className="text-teal-500" />
            <h2 className="text-[17px] font-bold text-ink-950 dark:text-white">Workspace Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-full hover:bg-ink-100 dark:hover:bg-white/10 text-ink-400 flex items-center justify-center transition"
          >
            <IconX size={16} />
          </button>
        </div>

        <div className="space-y-4 text-[13px]">
          <div className="space-y-1">
            <label className="font-medium text-ink-700 dark:text-ink-200">Workspace Name</label>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5 text-ink-900 dark:text-white outline-none focus:border-teal-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-ink-700 dark:text-ink-200">GitHub Repository URL</label>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5">
              <IconBrandGithub size={16} className="text-ink-400 shrink-0" />
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="w-full bg-transparent text-ink-900 dark:text-white outline-none font-mono text-[12px]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-ink-700 dark:text-ink-200">Live Telemetry Polling Rate</label>
            <select
              value={streamInterval}
              onChange={(e) => setStreamInterval(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/5 text-ink-900 dark:text-white outline-none"
            >
              <option value="3s" className="dark:bg-[#1c1c1f]">3 Seconds (High Frequency Live)</option>
              <option value="5s" className="dark:bg-[#1c1c1f]">5 Seconds (Standard Stream)</option>
              <option value="10s" className="dark:bg-[#1c1c1f]">10 Seconds (Low Bandwidth)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-ink-100 dark:border-white/10">
          <Button variant="secondary" onClick={onClose} className="text-[12px]">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            className="text-[12px] bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5"
          >
            {saved ? <IconCheck size={14} /> : null}
            {saved ? 'Saved!' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
