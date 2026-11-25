import type { DashboardMetrics } from '../types/task';

interface DashboardStatsProps {
  metrics: DashboardMetrics;
  loading?: boolean;
}

export function DashboardStats({ metrics, loading = false }: DashboardStatsProps) {
  const items = [
    {
      label: 'Total Tasks',
      value: metrics.total,
      supporting: `${metrics.pending} active in workspace`,
      tone: 'text-[#191919] dark:text-[#F5F5F5]',
    },
    {
      label: 'Completed',
      value: metrics.completed,
      supporting: `${metrics.completionPercentage}% completion rate`,
      tone: 'text-[#191919] dark:text-[#F5F5F5]',
    },
    {
      label: 'In Progress',
      value: metrics.inProgress,
      supporting: `${metrics.today} scheduled for today`,
      tone: 'text-[#5555D9] dark:text-[#8585FF]',
    },
    {
      label: 'Overdue',
      value: metrics.overdue,
      supporting: metrics.overdue > 0 ? 'Requires attention' : 'All on schedule',
      tone:
        metrics.overdue > 0
          ? 'text-[#C94A4A] dark:text-[#F07575]'
          : 'text-[#191919] dark:text-[#F5F5F5]',
    },
  ];

  return (
    <section
      aria-label="Workspace statistics"
      className="grid grid-cols-2 lg:grid-cols-4 border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] divide-y lg:divide-y-0 sm:divide-x divide-[#E8E8E5] dark:divide-[#303030] overflow-hidden"
    >
      {items.map((item, idx) => (
        <div
          key={item.label}
          className={`px-5 py-4 sm:py-5 flex flex-col justify-between gap-2.5 ${
            idx === 1 ? 'border-l sm:border-l-0 border-[#E8E8E5] dark:border-[#303030]' : ''
          }`}
        >
          <span className="text-xs font-medium text-[#777777] dark:text-[#929292]">
            {item.label}
          </span>

          {loading ? (
            <div className="h-9 w-16 rounded bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse" />
          ) : (
            <span
              className={`font-display text-3xl sm:text-[34px] leading-none font-semibold tracking-tight tabular-nums ${item.tone}`}
            >
              {item.value}
            </span>
          )}

          <span className="text-xs text-[#777777] dark:text-[#929292] tabular-nums">
            {item.supporting}
          </span>
        </div>
      ))}
    </section>
  );
}
