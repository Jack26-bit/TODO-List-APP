import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import type { CreateTaskInput, TaskPriority, TaskStatus } from '../types/task';
import { fromDateTimeLocalValue } from '../utils/taskHelpers';
import { DatePicker } from './DatePicker';

interface TaskModalProps {
  open: boolean;
  categories: string[];
  defaultCategory?: string;
  defaultPriority?: TaskPriority;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTaskInput) => Promise<void>;
}

export function TaskModal({
  open,
  categories,
  defaultCategory = 'General',
  defaultPriority = 'Medium',
  submitting,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [customCategory, setCustomCategory] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(defaultPriority);
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [dueDateLocal, setDueDateLocal] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setCategory(defaultCategory || 'General');
      setCustomCategory('');
      setPriority(defaultPriority || 'Medium');
      setStatus('Pending');
      setDueDateLocal('');
      setError(null);
    }
  }, [open, defaultCategory, defaultPriority]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      return;
    }
    setError(null);

    const resolvedCategory =
      category === '__custom__' ? customCategory.trim() || 'General' : category;

    await onSubmit({
      title: trimmed,
      description: description.trim(),
      category: resolvedCategory,
      priority,
      status,
      due_date: fromDateTimeLocalValue(dueDateLocal),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-task-heading"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/35 dark:bg-black/65 backdrop-blur-[1px]"
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      <div className="animate-modal-in relative z-10 w-full max-w-lg rounded-t-xl sm:rounded-xl bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E8E8E5] dark:border-[#303030] flex items-center justify-between shrink-0">
          <div>
            <h2
              id="create-task-heading"
              className="text-base font-semibold text-[#191919] dark:text-[#F5F5F5]"
            >
              Create Task
            </h2>
            <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
              Add a new task to your workspace
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#777777] hover:text-[#191919] dark:text-[#929292] dark:hover:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#2B2B2B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="px-3.5 py-2.5 rounded-lg border border-[#C94A4A]/35 bg-[#C94A4A]/8 text-xs text-[#B53D3D] dark:text-[#F07575]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="new-task-title"
              className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
            >
              Task Title <span className="text-[#C94A4A] dark:text-[#F07575]">*</span>
            </label>
            <input
              id="new-task-title"
              type="text"
              autoFocus
              required
              maxLength={255}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finalize Q4 architecture review"
              className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] placeholder:text-[#777777] dark:placeholder:text-[#929292] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="new-task-description"
              className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="new-task-description"
              rows={3}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional context, acceptance criteria, or notes..."
              className="w-full p-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] placeholder:text-[#777777] dark:placeholder:text-[#929292] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="new-task-category"
                className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
              >
                Category
              </label>
              <select
                id="new-task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">+ Custom</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-task-priority"
                className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
              >
                Priority
              </label>
              <select
                id="new-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-task-status"
                className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
              >
                Status
              </label>
              <select
                id="new-task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {category === '__custom__' && (
            <div>
              <label
                htmlFor="new-task-custom-category"
                className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5] mb-1.5"
              >
                Custom Category Name
              </label>
              <input
                id="new-task-custom-category"
                type="text"
                maxLength={100}
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter category name"
                className="w-full h-10 px-3 text-sm rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
              />
            </div>
          )}

          <DatePicker
            id="new-task-due"
            label="Due Date"
            value={dueDateLocal}
            onChange={setDueDateLocal}
          />

          <div className="pt-4 border-t border-[#E8E8E5] dark:border-[#303030] flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E8E8E5] dark:border-[#303030] text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] hover:bg-[#F8F8F6] dark:hover:bg-[#282828] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#5555D9] hover:bg-[#4646C4] dark:bg-[#8585FF] dark:hover:bg-[#7272F5] disabled:opacity-50 text-white dark:text-[#141414] transition-all active:scale-[0.99]"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Create Task</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
