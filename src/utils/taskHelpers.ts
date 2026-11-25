import type { DashboardMetrics, Task, WeeklyDayStat } from '../types/task';

export const DEFAULT_CATEGORIES = [
  'General',
  'Work',
  'Engineering',
  'Personal',
  'Operations',
  'Finance',
  'Design',
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function endOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (!task.due_date || task.status === 'Completed') {
    return false;
  }
  const due = new Date(task.due_date);
  return due.getTime() < now.getTime();
}

export function isTaskDueToday(task: Task, now: Date = new Date()): boolean {
  if (!task.due_date) {
    return false;
  }
  const due = new Date(task.due_date);
  const start = startOfDay(now);
  const end = endOfDay(now);
  return due >= start && due <= end;
}

export function isTaskUpcoming(task: Task, now: Date = new Date()): boolean {
  if (!task.due_date || task.status === 'Completed') {
    return false;
  }
  const due = new Date(task.due_date);
  const endToday = endOfDay(now);
  return due > endToday;
}

export function isTaskInbox(task: Task): boolean {
  return task.status !== 'Completed' && !task.due_date;
}

export function computeMetrics(tasks: Task[] = [], now: Date = new Date()): DashboardMetrics {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const total = safeTasks.length;
  let completed = 0;
  let pending = 0;
  let inProgress = 0;
  let overdue = 0;
  let inbox = 0;
  let today = 0;
  let upcoming = 0;

  for (const task of safeTasks) {
    if (task.status === 'Completed') {
      completed += 1;
    } else if (task.status === 'In Progress') {
      inProgress += 1;
    } else {
      pending += 1;
    }

    if (isTaskInbox(task)) {
      inbox += 1;
    }
    if (isTaskOverdue(task, now)) {
      overdue += 1;
    }
    if (isTaskDueToday(task, now)) {
      today += 1;
    }
    if (isTaskUpcoming(task, now)) {
      upcoming += 1;
    }
  }

  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    pending: pending + inProgress,
    inProgress,
    overdue,
    inbox,
    today,
    upcoming,
    completionPercentage,
  };
}

export function computeWeeklyOverview(
  tasks: Task[] = [],
  now: Date = new Date()
): WeeklyDayStat[] {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const todayStart = startOfDay(now);
  // Monday-based week (Mon = 0 ... Sun = 6)
  const jsDay = todayStart.getDay();
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(todayStart);
  monday.setDate(todayStart.getDate() + diffToMonday);

  const days: WeeklyDayStat[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + i);

    let completedCount = 0;
    let scheduledCount = 0;

    for (const task of safeTasks) {
      if (task.status === 'Completed' && task.updated_at) {
        const updatedDate = new Date(task.updated_at);
        if (!Number.isNaN(updatedDate.getTime()) && isSameDay(updatedDate, dayDate)) {
          completedCount += 1;
        }
      }
      if (task.due_date) {
        const dueDate = new Date(task.due_date);
        if (!Number.isNaN(dueDate.getTime()) && isSameDay(dueDate, dayDate)) {
          scheduledCount += 1;
        }
      }
    }

    days.push({
      key: `${dayDate.getFullYear()}-${dayDate.getMonth() + 1}-${dayDate.getDate()}`,
      label: dayDate.toLocaleDateString([], { weekday: 'short' }),
      dateNumber: String(dayDate.getDate()),
      isToday: isSameDay(dayDate, todayStart),
      completedCount,
      scheduledCount,
    });
  }

  return days;
}

export function extractCategories(tasks: Task[] = []): string[] {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const set = new Set<string>(DEFAULT_CATEGORIES);
  for (const task of safeTasks) {
    if (task.category && task.category.trim()) {
      set.add(task.category.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getTimeGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatEditorialDate(now: Date = new Date()): string {
  return now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDueDate(isoString: string | null): string {
  if (!isoString) return 'No due date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  const now = new Date();
  const todayStart = startOfDay(now);
  const dueStart = startOfDay(date);
  const diffDays = Math.round((dueStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));

  const timeText = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const hasSpecificTime = date.getHours() !== 0 || date.getMinutes() !== 0;

  if (diffDays === 0) {
    return hasSpecificTime ? `Today, ${timeText}` : 'Today';
  }
  if (diffDays === 1) {
    return hasSpecificTime ? `Tomorrow, ${timeText}` : 'Tomorrow';
  }
  if (diffDays === -1) {
    return hasSpecificTime ? `Yesterday, ${timeText}` : 'Yesterday';
  }

  const formattedDate = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });

  return hasSpecificTime ? `${formattedDate}, ${timeText}` : formattedDate;
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toDateTimeLocalValue(isoString: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function fromDateTimeLocalValue(localValue: string): string | null {
  if (!localValue || !localValue.trim()) return null;
  const parsed = new Date(localValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}
