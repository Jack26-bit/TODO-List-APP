import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CircleDot,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Task, TaskStatus } from '../types/task';
import { formatDueDate, isTaskOverdue } from '../utils/taskHelpers';
import { CategoryBadge } from './CategoryBadge';
import { PriorityBadge } from './PriorityBadge';

interface TaskItemProps {
  task: Task;
  isBusy: boolean;
  isSelected?: boolean;
  onSelect: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onRequestDelete: (task: Task) => void;
}

export function TaskItem({
  task,
  isBusy,
  isSelected = false,
  onSelect,
  onToggleComplete,
  onChangeStatus,
  onRequestDelete,
}: TaskItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isCompleted = task.status === 'Completed';
  const overdue = isTaskOverdue(task);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const statusOptions: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];

  return (
    <div
      className={`group relative flex items-start sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 transition-colors duration-150 ${
        isSelected
          ? 'bg-[#5555D9]/5 dark:bg-[#8585FF]/8'
          : 'hover:bg-[#F8F8F6] dark:hover:bg-[#262626]/70'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onToggleComplete(task)}
          aria-label={
            isCompleted ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`
          }
          className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] active:scale-90 ${
            isCompleted
              ? 'bg-[#5555D9] border-[#5555D9] dark:bg-[#8585FF] dark:border-[#8585FF] text-white dark:text-[#141414]'
              : 'border-[#D0D0CB] dark:border-[#444444] bg-white dark:bg-[#1B1B1B] hover:border-[#5555D9] dark:hover:border-[#8585FF]'
          } ${isBusy ? 'opacity-50 cursor-wait' : 'cursor-pointer'}`}
        >
          <Check
            className={`w-3 h-3 stroke-[2.5] transition-transform duration-150 ${
              isCompleted ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelect(task)}
          className="min-w-0 flex-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] rounded"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`text-sm font-medium truncate transition-colors duration-150 ${
                isCompleted
                  ? 'line-through text-[#777777] dark:text-[#929292]'
                  : 'text-[#191919] dark:text-[#F5F5F5]'
              }`}
            >
              {task.title}
            </span>
            {task.status === 'In Progress' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5555D9] dark:text-[#8585FF] whitespace-nowrap shrink-0">
                <CircleDot className="w-3 h-3" />
                <span>In Progress</span>
              </span>
            )}
          </div>

          {task.description && (
            <p
              className={`text-xs truncate mt-0.5 max-w-2xl ${
                isCompleted
                  ? 'text-[#777777]/80 dark:text-[#929292]/80'
                  : 'text-[#777777] dark:text-[#929292]'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1.5">
            <PriorityBadge priority={task.priority} />
            <span aria-hidden="true" className="text-xs text-[#D0D0CB] dark:text-[#444444]">
              ·
            </span>
            <CategoryBadge category={task.category} />
            <span aria-hidden="true" className="text-xs text-[#D0D0CB] dark:text-[#444444]">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-mono tabular-nums ${
                overdue
                  ? 'text-[#C94A4A] dark:text-[#F07575] font-medium'
                  : 'text-[#777777] dark:text-[#929292]'
              }`}
            >
              {overdue ? (
                <AlertTriangle className="w-3 h-3 shrink-0" />
              ) : (
                <Calendar className="w-3 h-3 shrink-0" />
              )}
              <span>
                {overdue ? `Overdue · ${formatDueDate(task.due_date)}` : formatDueDate(task.due_date)}
              </span>
            </span>
          </div>
        </button>
      </div>

      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`More actions for "${task.title}"`}
          className={`p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] hover:bg-[#E8E8E5]/60 dark:hover:bg-[#303030] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] ${
            menuOpen ? 'bg-[#E8E8E5]/70 dark:bg-[#303030] text-[#191919] dark:text-[#F5F5F5]' : ''
          }`}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="animate-dropdown-in absolute right-0 mt-1 w-48 rounded-lg bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] shadow-xl py-1 z-30"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onSelect(task);
              }}
              className="w-full px-3 py-1.5 text-left text-xs text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#2A2A2A] flex items-center gap-2 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5 text-[#777777] dark:text-[#929292]" />
              <span>Edit details</span>
            </button>

            <div className="my-1 border-t border-[#E8E8E5] dark:border-[#303030]" />

            <div className="px-3 py-1 text-[11px] font-medium text-[#777777] dark:text-[#929292]">
              Set status
            </div>
            {statusOptions.map((opt) => {
              const active = task.status === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    if (!active) onChangeStatus(task, opt);
                  }}
                  className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between transition-colors ${
                    active
                      ? 'text-[#5555D9] dark:text-[#8585FF] font-medium bg-[#5555D9]/6 dark:bg-[#8585FF]/10'
                      : 'text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#2A2A2A]'
                  }`}
                >
                  <span>{opt}</span>
                  {active && <Check className="w-3 h-3" />}
                </button>
              );
            })}

            <div className="my-1 border-t border-[#E8E8E5] dark:border-[#303030]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onRequestDelete(task);
              }}
              className="w-full px-3 py-1.5 text-left text-xs text-[#C94A4A] dark:text-[#F07575] hover:bg-[#C94A4A]/8 dark:hover:bg-[#F07575]/10 flex items-center gap-2 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete task</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
