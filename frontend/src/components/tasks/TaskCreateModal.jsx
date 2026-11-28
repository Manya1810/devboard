import { useState } from 'react';
import { IconX, IconCalendar, IconClock } from '@tabler/icons-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useCreateTask } from '../../hooks/useTasks';

export function TaskCreateModal({ projectId, open, onClose }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('todo');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [timeEstimate, setTimeEstimate] = useState('');
  const create = useCreateTask(projectId);

  if (!open) return null;

  async function submit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    let finalDesc = description.trim();
    if (timeEstimate.trim()) {
      finalDesc = finalDesc ? `${finalDesc} (Estimate: ${timeEstimate.trim()})` : `Estimate: ${timeEstimate.trim()}`;
    }

    await create.mutateAsync({
      title,
      priority,
      status,
      description: finalDesc,
      due_date: dueDate || null,
    });

    setTitle('');
    setDescription('');
    setDueDate('');
    setTimeEstimate('');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="db-card w-full max-w-lg p-6 rounded-xl border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
          <h2 className="text-[17px] font-semibold text-white">Create New Task</h2>
          <button onClick={onClose} className="text-ink-400 hover:text-white transition">
            <IconX size={18} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input
            label="Task Title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Implement user authentication or fix memory leak"
            autoFocus
            required
          />

          <Input
            label="Description & Context"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed instructions or acceptance criteria"
          />

          {/* Due Date & Time Estimate */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[12px] font-medium text-ink-600 dark:text-ink-400">
                Deadline (Due Date)
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="db-input text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block mb-1 text-[12px] font-medium text-ink-600 dark:text-ink-400">
                Time Estimate (Manual)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={timeEstimate}
                  onChange={(e) => setTimeEstimate(e.target.value)}
                  placeholder="e.g. 2 days, 4 hours"
                  className="db-input text-xs"
                />
              </div>
            </div>
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block mb-1 text-[12px] font-medium text-ink-600 dark:text-ink-400">Stage / Status</span>
              <select className="db-input text-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="blocked">Blocked</option>
                <option value="done">Done</option>
              </select>
            </label>
            <label className="block">
              <span className="block mb-1 text-[12px] font-medium text-ink-600 dark:text-ink-400">Priority Level</span>
              <select className="db-input text-xs" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
          </div>

          {create.error && (
            <p className="text-[12px] text-danger">{create.error.message}</p>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? 'Creating…' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
