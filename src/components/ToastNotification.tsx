import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/task';

interface ToastNotificationProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastNotification({ toasts, onDismiss }: ToastNotificationProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const iconTone =
          toast.type === 'success'
            ? 'text-[#2E7D5B] dark:text-[#5EC295]'
            : toast.type === 'error'
              ? 'text-[#C94A4A] dark:text-[#F07575]'
              : 'text-[#5555D9] dark:text-[#8585FF]';

        return (
          <div
            key={toast.id}
            className="animate-toast-in pointer-events-auto flex items-start gap-3 p-3.5 rounded-lg bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] shadow-lg"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconTone}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#191919] dark:text-[#F5F5F5]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 text-[#777777] hover:text-[#191919] dark:text-[#929292] dark:hover:text-[#F5F5F5] rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
