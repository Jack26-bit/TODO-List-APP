import { useEffect } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import type { Task } from '../types/task';

interface ConfirmDeleteDialogProps {
  task: Task | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: (task: Task) => Promise<void>;
}

export function ConfirmDeleteDialog({
  task,
  deleting,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, deleting, onCancel]);

  if (!task) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-[1px]"
        onClick={() => !deleting && onCancel()}
        aria-hidden="true"
      />

      <div className="animate-modal-in relative z-10 w-full max-w-md rounded-xl bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] shadow-2xl p-6">
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-[#C94A4A]/10 border border-[#C94A4A]/25 flex items-center justify-center text-[#C94A4A] dark:text-[#F07575] shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3
              id="delete-dialog-title"
              className="text-base font-semibold text-[#191919] dark:text-[#F5F5F5]"
            >
              Delete task
            </h3>
            <p
              id="delete-dialog-desc"
              className="text-sm text-[#777777] dark:text-[#929292] mt-1 leading-relaxed"
            >
              Are you sure you want to permanently delete{' '}
              <span className="font-medium text-[#191919] dark:text-[#F5F5F5]">
                &ldquo;{task.title}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E8E8E5] dark:border-[#303030] text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] hover:bg-[#F8F8F6] dark:hover:bg-[#282828] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void onConfirm(task)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#C94A4A] hover:bg-[#B53D3D] disabled:opacity-50 text-white transition-colors"
          >
            {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Delete Task</span>
          </button>
        </div>
      </div>
    </div>
  );
}
