import type { TaskPriority } from '../types/task';

interface PriorityBadgeProps {
  priority: TaskPriority;
  compact?: boolean;
}

const PRIORITY_STYLES: Record<
  TaskPriority,
  { bar: string; text: string; label: string }
> = {
  High: {
    bar: 'bg-[#C94A4A] dark:bg-[#F07575]',
    text: 'text-[#B53D3D] dark:text-[#F07575]',
    label: 'High',
  },
  Medium: {
    bar: 'bg-[#B7791F] dark:bg-[#E5A94E]',
    text: 'text-[#9A6315] dark:text-[#E5A94E]',
    label: 'Medium',
  },
  Low: {
    bar: 'bg-[#2E7D5B] dark:bg-[#5EC295]',
    text: 'text-[#25694B] dark:text-[#5EC295]',
    label: 'Low',
  },
};

export function PriorityBadge({ priority, compact = false }: PriorityBadgeProps) {
  const style = PRIORITY_STYLES[priority];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${style.text}`}>
      <span
        aria-hidden="true"
        className="inline-flex items-end gap-[1.5px] h-3 shrink-0"
      >
        <span className={`w-[2.5px] h-1.5 rounded-[1px] ${style.bar}`} />
        <span
          className={`w-[2.5px] h-2 rounded-[1px] ${
            priority === 'Low' ? 'bg-[#E8E8E5] dark:bg-[#303030]' : style.bar
          }`}
        />
        <span
          className={`w-[2.5px] h-2.5 rounded-[1px] ${
            priority === 'High' ? style.bar : 'bg-[#E8E8E5] dark:bg-[#303030]'
          }`}
        />
      </span>
      <span>{compact ? style.label : `${style.label}`}</span>
    </span>
  );
}
