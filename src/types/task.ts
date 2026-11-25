export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export type NavSection =
  | 'dashboard'
  | 'inbox'
  | 'today'
  | 'upcoming'
  | 'all'
  | 'completed'
  | 'categories'
  | 'settings';

export type ThemePreference = 'system' | 'light' | 'dark';

export type SortField = 'created_at' | 'due_date';
export type SortOrder = 'asc' | 'desc';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  category?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  due_date?: string | null;
}

export interface UpdateTaskInput {
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
}

export interface TaskFilters {
  search?: string;
  category?: string;
  priority?: TaskPriority | 'All';
  status?: TaskStatus | 'All';
  sortBy?: SortField;
  sortOrder?: SortOrder;
}

export interface DashboardMetrics {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  overdue: number;
  inbox: number;
  today: number;
  upcoming: number;
  completionPercentage: number;
}

export interface WeeklyDayStat {
  key: string;
  label: string;
  dateNumber: string;
  isToday: boolean;
  completedCount: number;
  scheduledCount: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
