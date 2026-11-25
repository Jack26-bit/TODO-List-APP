import { useEffect, useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import type { Task, TaskPriority, TaskStatus, UpdateTaskInput } from '../types/task';
import {
  formatTimestamp,
  fromDateTimeLocalValue,
  isTaskOverdue,
  toDateTimeLocalValue,
} from '../utils/taskHelpers';
import { DatePicker } from './DatePicker';

interface TaskDrawerProps {
  task: Task | null;
  categories: string[];
  saving: boolean;
  onClose: () => void;
  onSave: (id: string, payload: UpdateTaskInput) => Promise<void>;
  onQuickStatus: (id: string, status: TaskStatus) => Promise<void>;
  onRequestDelete: (task: Task) => void;
}

export function TaskDrawer({
  task,
  categories,
  saving,
  onClose,
  onSave,
  onQuickStatus,
  onRequestDelete,
}: TaskDrawerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [customCategory, setCustomCategory] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [dueDateLocal, setDueDateLocal] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setCategory(task.category || 'General');
      setCustomCategory('');
      setPriority(task.priority);
      setStatus(task.status);
      setDueDateLocal(toDateTimeLocalValue(task.due_date));
      setValidationError(null);
    }
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const overdue = isTaskOverdue(task);
  const effectiveCategory =
    category === '__custom__' ? customCategory.trim() || 'General' : category;

  const isDirty =
    title.trim() !== task.title ||
    description.trim() !== (task.description || '').trim() ||
    effectiveCategory !== (task.category || 'General') ||
    priority !== task.priority ||
    status !== task.status ||
    dueDateLocal !== toDateTimeLocalValue(task.due_date);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Task title cannot be empty.');
      return;
    }
    setValidationError(null);

    await onSave(task.id, {
      title: trimmedTitle,
      description: description.trim(),
      category: effectiveCategory,
      priority,
      status,
      due_date: fromDateTimeLocalValue(dueDateLocal),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-task-title"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/35 dark:bg-black/65 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-drawer-in relative z-10 w-full max-w-lg bg-white dark:bg-[#202020] border-l border-[#E8E8E5] dark:border-[#303030] h-full flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E8E8E5] dark:border-[#303030] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="drawer-task-title"
              className="text-base font-semibold text-[#191919] dark:text-[#F5F5F5] truncate"
            >
              Task Details
            </h2>
            <p className="text-[11px] font-mono text-[#777777] dark:text-[#929292] truncate mt-0.5">
              {task.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="p-2 rounded-lg text-[#777777] hover:text-[#191919] dark:text-[#929292] dark:hover:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#2B2B2B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div>
            <span className="block text-xs font-medium text-[#777777] dark:text-[#929292] mb-2">
              Status
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F1F1EE] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030]">
              {(['Pending', 'In Progress', 'Completed'] as const).map((option) => {
                const active = status === option;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setStatus(option);
                      void onQuickStatus(task.id, option);
                    }}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#282828] text-[#5555D9] dark:text-[#8585FF] shadow-2xs'
                        : 'text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {overdue && (
            <div className="px-3.5 py-2.5 rounded-lg border border-[#C94A4A]/35 bg-[#C94A4A]/8 text-xs text-[#B53D3D] dark:text-[#F07575]">
              This task is past its scheduled due date. Update the due date or mark it completed.
            </div>
          )}

          {validationError && (
            <div className="px-3.5 py-2.5 rounded-lg border border-[#C94A4A]/35 bg-[#C94A4A]/8 text-xs text-[#B53D3D] dark:text-[#F07575]">
              {validationError}
            </div>
          )}

          <div>
            <label
              htmlFor="drawer-title-input"
              className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
            >
              Title
            </label>
            <input
              id="drawer-title-input"
              type="text"
              required
              maxLength={255}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="drawer-desc-input"
              className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="drawer-desc-input"
              rows={4}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, scope, or acceptance criteria..."
              className="w-full p-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] placeholder:text-[#777777] dark:placeholder:text-[#929292] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="drawer-category-select"
                className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
              >
                Category
              </label>
              <select
                id="drawer-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">+ Custom category</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="drawer-priority-select"
                className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
              >
                Priority
              </label>
              <select
                id="drawer-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          {category === '__custom__' && (
            <div>
              <label
                htmlFor="drawer-custom-cat"
                className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
              >
                Custom Category Name
              </label>
              <input
                id="drawer-custom-cat"
                type="text"
                maxLength={100}
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g. Q4 Launch"
                className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
              />
            </div>
          )}

          <DatePicker
            id="drawer-due-input"
            label="Due Date"
            value={dueDateLocal}
            onChange={setDueDateLocal}
          />

          <div className="pt-4 border-t border-[#E8E8E5] dark:border-[#303030] space-y-2 text-xs text-[#777777] dark:text-[#929292]">
            <div className="flex items-center justify-between">
              <span>Created</span>
              <span className="font-mono tabular-nums">{formatTimestamp(task.created_at)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Last updated</span>
              <span className="font-mono tabular-nums">{formatTimestamp(task.updated_at)}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8E8E5] dark:border-[#303030] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => onRequestDelete(task)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#C94A4A] dark:text-[#F07575] hover:bg-[#C94A4A]/8 dark:hover:bg-[#F07575]/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs sm:text-sm font-medium text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] rounded-lg border border-[#E8E8E5] dark:border-[#303030] transition-colors whitespace-nowrap shrink-0"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving || !isDirty}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#5555D9] hover:bg-[#4646C4] dark:bg-[#8585FF] dark:hover:bg-[#7272F5] disabled:opacity-45 disabled:cursor-not-allowed text-white dark:text-[#141414] transition-colors whitespace-nowrap shrink-0"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
