import { Inbox } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Task, TaskStatus } from '../types/task';
import { EmptyState } from './EmptyState';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  busyTaskIds: Set<string>;
  selectedTaskId: string | null;
  onSelectTask: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onRequestDelete: (task: Task) => void;
  onOpenCreate: () => void;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyDescription?: string;
  secondaryEmptyActionLabel?: string;
  onSecondaryEmptyAction?: () => void;
}

export function TaskList({
  tasks,
  loading,
  busyTaskIds,
  selectedTaskId,
  onSelectTask,
  onToggleComplete,
  onChangeStatus,
  onRequestDelete,
  onOpenCreate,
  emptyIcon = Inbox,
  emptyTitle = 'No tasks match this view',
  emptyDescription = 'Create a new task or adjust your search and filter criteria to see items here.',
  secondaryEmptyActionLabel,
  onSecondaryEmptyAction,
}: TaskListProps) {
  if (loading) {
    return (
      <div
        aria-label="Loading tasks"
        className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] divide-y divide-[#E8E8E5]/70 dark:divide-[#303030]/70 overflow-hidden"
      >
        {[0, 1, 2, 3, 4].map((idx) => (
          <div key={idx} className="px-5 py-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 flex-1 min-w-0">
              <div className="w-[18px] h-[18px] mt-0.5 rounded-[5px] bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse shrink-0" />
              <div className="space-y-2 flex-1 max-w-lg">
                <div className="h-4 w-3/4 rounded bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse" />
                <div className="h-3 w-1/2 rounded bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse" />
              </div>
            </div>
            <div className="h-4 w-16 rounded bg-[#F1F1EE] dark:bg-[#2A2A2A] animate-pulse shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel="Create Task"
        onAction={onOpenCreate}
        secondaryLabel={secondaryEmptyActionLabel}
        onSecondaryAction={onSecondaryEmptyAction}
      />
    );
  }

  return (
    <div className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] divide-y divide-[#E8E8E5]/80 dark:divide-[#303030]/80">
      {tasks.map((task) => (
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
  );
}
