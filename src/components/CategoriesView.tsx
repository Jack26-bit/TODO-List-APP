import { Check, Folder, Plus } from 'lucide-react';
import type { Task } from '../types/task';
import { formatDueDate, isTaskOverdue } from '../utils/taskHelpers';
import { EmptyState } from './EmptyState';
import { PriorityBadge } from './PriorityBadge';

interface CategoriesViewProps {
  tasks: Task[];
  loading: boolean;
  busyTaskIds: Set<string>;
  onSelectTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onCreateInCategory: (category: string) => void;
}

export function CategoriesView({
  tasks,
  loading,
  busyTaskIds,
  onSelectTask,
  onToggleComplete,
  onCreateInCategory,
}: CategoriesViewProps) {
  const grouped = new Map<string, Task[]>();
  for (const task of tasks) {
    const key = task.category?.trim() || 'General';
    const existing = grouped.get(key) || [];
    existing.push(task);
    grouped.set(key, existing);
  }

  const categoryEntries = Array.from(grouped.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-44 rounded-lg border border-[#E8E8E5] dark:border-[#303030] bg-white dark:bg-[#202020] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (categoryEntries.length === 0) {
    return (
      <EmptyState
        icon={Folder}
        title="No categories yet"
        description="Create your first task and assign a category to organize your projects and routines."
        actionLabel="Create Task"
        onAction={() => onCreateInCategory('Work')}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {categoryEntries.map(([categoryName, categoryTasks]) => {
        const completedCount = categoryTasks.filter((t) => t.status === 'Completed').length;
        const pct = Math.round((completedCount / categoryTasks.length) * 100);

        return (
          <section
            key={categoryName}
            className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#E8E8E5] dark:border-[#303030] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5] truncate">
                  {categoryName}
                </h3>
                <p className="text-xs font-mono tabular-nums text-[#777777] dark:text-[#929292] mt-0.5">
                  {completedCount}/{categoryTasks.length} completed · {pct}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCreateInCategory(categoryName)}
                aria-label={`Add task in ${categoryName}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E8E8E5] dark:border-[#303030] bg-[#F8F8F6] dark:bg-[#1B1B1B] text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#282828] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            <div className="divide-y divide-[#E8E8E5]/70 dark:divide-[#303030]/70 flex-1">
              {categoryTasks.map((task) => {
                const isDone = task.status === 'Completed';
                const overdue = isTaskOverdue(task);
                const busy = busyTaskIds.has(task.id);
                return (
                  <div
                    key={task.id}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F8F8F6] dark:hover:bg-[#262626]/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onToggleComplete(task)}
                        aria-label={`Toggle "${task.title}" completion`}
                        className={`w-[17px] h-[17px] rounded-[5px] border flex items-center justify-center shrink-0 transition-all duration-150 ${
                          isDone
                            ? 'bg-[#5555D9] border-[#5555D9] dark:bg-[#8585FF] dark:border-[#8585FF] text-white dark:text-[#141414]'
                            : 'border-[#D0D0CB] dark:border-[#444444] bg-white dark:bg-[#1B1B1B] hover:border-[#5555D9] dark:hover:border-[#8585FF]'
                        }`}
                      >
                        {isDone && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className={`text-sm truncate text-left flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] rounded ${
                          isDone
                            ? 'line-through text-[#777777] dark:text-[#929292]'
                            : 'text-[#191919] dark:text-[#F5F5F5]'
                        }`}
                      >
                        {task.title}
                      </button>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="hidden sm:inline-flex">
                        <PriorityBadge priority={task.priority} compact />
                      </span>
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          overdue
                            ? 'text-[#C94A4A] dark:text-[#F07575] font-medium'
                            : 'text-[#777777] dark:text-[#929292]'
                        }`}
                      >
                        {formatDueDate(task.due_date)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
