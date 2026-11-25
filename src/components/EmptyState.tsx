import { Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}: EmptyStateProps) {
  return (
    <div className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] px-6 py-14 text-center flex flex-col items-center justify-center">
      <div className="w-10 h-10 rounded-lg border border-[#E8E8E5] dark:border-[#303030] bg-[#F8F8F6] dark:bg-[#1B1B1B] flex items-center justify-center text-[#777777] dark:text-[#929292] mb-3.5">
        <Icon className="w-4.5 h-4.5 stroke-[1.75]" />
      </div>
      <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#777777] dark:text-[#929292] mt-1 max-w-sm leading-relaxed">
        {description}
      </p>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-5 flex items-center gap-2.5 flex-wrap justify-center">
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#E8E8E5] dark:border-[#303030] bg-[#F8F8F6] dark:bg-[#1B1B1B] text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#282828] transition-colors whitespace-nowrap shrink-0"
            >
              {secondaryLabel}
            </button>
          )}
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#5555D9] hover:bg-[#4646C4] dark:bg-[#8585FF] dark:hover:bg-[#7272F5] text-white dark:text-[#141414] transition-colors whitespace-nowrap shrink-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#202020]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{actionLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
