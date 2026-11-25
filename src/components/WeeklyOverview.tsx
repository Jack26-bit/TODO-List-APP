import type { Task } from '../types/task';
import { computeWeeklyOverview } from '../utils/taskHelpers';

interface WeeklyOverviewProps {
  tasks: Task[];
  loading?: boolean;
}

export function WeeklyOverview({ tasks, loading = false }: WeeklyOverviewProps) {
  const days = computeWeeklyOverview(tasks);
  const maxActivity = Math.max(
    1,
    ...days.map((d) => Math.max(d.completedCount, d.scheduledCount))
  );
  const weeklyCompletedTotal = days.reduce((sum, d) => sum + d.completedCount, 0);

  return (
    <section
      aria-label="Weekly overview"
      className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] p-5"
    >
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
            Weekly Overview
          </h2>
          <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
            Daily completions across this week
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#777777] dark:text-[#929292]">
          {weeklyCompletedTotal} done
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-5 rounded bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {days.map((day) => {
            const pct =
              day.completedCount > 0
                ? Math.max(12, Math.round((day.completedCount / maxActivity) * 100))
                : 0;

            return (
              <div key={day.key} className="grid grid-cols-[54px_1fr_36px] items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs tabular-nums">
                  <span
                    className={`w-7 ${
                      day.isToday
                        ? 'font-semibold text-[#5555D9] dark:text-[#8585FF]'
                        : 'text-[#777777] dark:text-[#929292]'
                    }`}
                  >
                    {day.label}
                  </span>
                  <span
                    className={`font-mono text-[11px] ${
                      day.isToday
                        ? 'font-semibold text-[#191919] dark:text-[#F5F5F5]'
                        : 'text-[#777777]/80 dark:text-[#929292]/80'
                    }`}
                  >
                    {day.dateNumber}
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[#F1F1EE] dark:bg-[#2A2A2A] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ease-out ${
                      day.isToday
                        ? 'bg-[#5555D9] dark:bg-[#8585FF]'
                        : 'bg-[#191919]/70 dark:bg-[#F5F5F5]/70'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <span className="text-right font-mono text-xs tabular-nums text-[#777777] dark:text-[#929292]">
                  {day.completedCount}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
