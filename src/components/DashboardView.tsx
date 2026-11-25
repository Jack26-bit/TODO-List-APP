import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { DashboardMetrics, NavSection, Task, TaskStatus } from '../types/task';
import {
  formatEditorialDate,
  getTimeGreeting,
  isTaskDueToday,
  isTaskOverdue,
} from '../utils/taskHelpers';
import { DashboardStats } from './DashboardStats';
import { EmptyState } from './EmptyState';
import { TaskItem } from './TaskItem';
import { WeeklyOverview } from './WeeklyOverview';

interface DashboardViewProps {
  tasks: Task[];
  metrics: DashboardMetrics;
  loading: boolean;
  busyTaskIds: Set<string>;
  selectedTaskId: string | null;
  focusMode?: boolean;
  onSelectTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onRequestDelete: (task: Task) => void;
  onNavigate: (section: NavSection) => void;
  onOpenCreate: () => void;
}

export function DashboardView({
  tasks,
  metrics,
  loading,
  busyTaskIds,
  selectedTaskId,
  focusMode = false,
  onSelectTask,
  onToggleComplete,
  onChangeStatus,
  onRequestDelete,
  onNavigate,
  onOpenCreate,
}: DashboardViewProps) {
  const now = new Date();
  const greeting = getTimeGreeting(now);
  const formattedDate = formatEditorialDate(now);

  const priorityTasks = tasks
    .filter((task) => task.status !== 'Completed')
    .sort((a, b) => {
      const aUrgent = isTaskOverdue(a) ? 0 : isTaskDueToday(a) ? 1 : a.priority === 'High' ? 2 : 3;
      const bUrgent = isTaskOverdue(b) ? 0 : isTaskDueToday(b) ? 1 : b.priority === 'High' ? 2 : 3;
      if (aUrgent !== bUrgent) return aUrgent - bUrgent;
      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      if (a.due_date) return -1;
      if (b.due_date) return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    })
    .slice(0, 8);

  const categoryMap = new Map<string, { total: number; completed: number }>();
  for (const task of tasks) {
    const cat = task.category || 'General';
    const current = categoryMap.get(cat) || { total: 0, completed: 0 };
    current.total += 1;
    if (task.status === 'Completed') current.completed += 1;
    categoryMap.set(cat, current);
  }
  const categoryStats = Array.from(categoryMap.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5);

  return (
    <div className="space-y-7">
      {!focusMode && (
        <section aria-label="Dashboard greeting" className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#191919] dark:text-[#F5F5F5] text-balance">
              {greeting}
            </h2>
            <p className="text-sm text-[#777777] dark:text-[#929292] mt-1">
              Here&apos;s what&apos;s happening with your tasks today.
            </p>
          </div>
          <div className="text-xs sm:text-sm font-medium text-[#777777] dark:text-[#929292] tabular-nums whitespace-nowrap">
            {formattedDate}
          </div>
        </section>
      )}

      {!focusMode && <DashboardStats metrics={metrics} loading={loading} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label="Task overview"
          className={`${
            focusMode ? 'lg:col-span-12' : 'lg:col-span-8'
          } border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020]`}
        >
          <div className="px-5 py-4 border-b border-[#E8E8E5] dark:border-[#303030] flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
                {focusMode ? 'Focus Queue' : 'Task Overview'}
              </h3>
              <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
                Prioritized active work ordered by urgency and due date
              </p>
            </div>
            {!focusMode && (
              <button
                type="button"
                onClick={() => onNavigate('all')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5555D9] dark:text-[#8585FF] hover:underline whitespace-nowrap shrink-0"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="divide-y divide-[#E8E8E5]/70 dark:divide-[#303030]/70">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-3.5">
                  <div className="w-[18px] h-[18px] rounded-[5px] bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-2/3 rounded bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse" />
                    <div className="h-3 w-1/3 rounded bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : priorityTasks.length === 0 ? (
            <div className="p-2">
              <EmptyState
                icon={CheckCircle2}
                title="Your focus queue is clear"
                description="All active tasks are completed. Create a new task whenever you are ready."
                actionLabel="Create Task"
                onAction={onOpenCreate}
              />
            </div>
          ) : (
            <div className="divide-y divide-[#E8E8E5]/80 dark:divide-[#303030]/80">
              {priorityTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  isBusy={busyTaskIds.has(task.id)}
                  isSelected={selectedTaskId === task.id}
                  onSelect={onSelectTask}
                  onToggleComplete={onToggleComplete}
                  onChangeStatus={onChangeStatus}
                  onRequestDelete={onRequestDelete}
                />
              ))}
            </div>
          )}
        </section>

        {!focusMode && (
          <div className="lg:col-span-4 space-y-6">
            <WeeklyOverview tasks={tasks} loading={loading} />

            <section
              aria-label="Category progress"
              className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
                  Categories
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('categories')}
                  className="text-xs font-medium text-[#5555D9] dark:text-[#8585FF] hover:underline whitespace-nowrap"
                >
                  Explore
                </button>
              </div>

              {categoryStats.length === 0 ? (
                <p className="text-xs text-[#777777] dark:text-[#929292] py-3">
                  Category progress will appear once tasks are created.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {categoryStats.map(([name, stats]) => {
                    const pct = Math.round((stats.completed / stats.total) * 100);
                    return (
                      <div key={name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-medium text-[#191919] dark:text-[#F5F5F5] truncate">
                            {name}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-[#777777] dark:text-[#929292] shrink-0">
                            {stats.completed}/{stats.total} · {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#F1F1EE] dark:bg-[#2A2A2A] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#5555D9] dark:bg-[#8585FF] transition-[width] duration-300 ease-out"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
