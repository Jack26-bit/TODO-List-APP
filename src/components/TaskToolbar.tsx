import { ArrowDownUp, Folder, Flag, ListFilter, RotateCcw } from 'lucide-react';
import type { SortField, SortOrder, TaskPriority, TaskStatus } from '../types/task';
import { FilterDropdown } from './FilterDropdown';
import { SearchBar } from './SearchBar';

interface TaskToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  categories: string[];
  priority: TaskPriority | 'All';
  onPriorityChange: (value: TaskPriority | 'All') => void;
  status: TaskStatus | 'All';
  onStatusChange: (value: TaskStatus | 'All') => void;
  sortBy: SortField;
  sortOrder: SortOrder;
  onSortChange: (field: SortField, order: SortOrder) => void;
  hideStatusFilter?: boolean;
  onResetFilters: () => void;
}

export function TaskToolbar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  categories,
  priority,
  onPriorityChange,
  status,
  onStatusChange,
  sortBy,
  sortOrder,
  onSortChange,
  hideStatusFilter = false,
  onResetFilters,
}: TaskToolbarProps) {
  const hasActiveFilters =
    search.trim().length > 0 ||
    category !== 'All' ||
    priority !== 'All' ||
    (!hideStatusFilter && status !== 'All');

  const sortValue = `${sortBy}:${sortOrder}`;

  const handleSortSelect = (value: string) => {
    const [field, order] = value.split(':') as [SortField, SortOrder];
    onSortChange(field, order);
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <SearchBar
        value={search}
        onChange={onSearchChange}
        placeholder="Filter by title, description, or category..."
        shortcutHint=""
        compact
        className="w-full lg:max-w-xs xl:max-w-sm"
      />

      <div className="flex flex-wrap items-center gap-2">
        <FilterDropdown
          label="Filter by category"
          icon={Folder}
          value={category}
          onChange={onCategoryChange}
          options={[
            { value: 'All', label: 'All Categories' },
            ...categories.map((cat) => ({ value: cat, label: cat })),
          ]}
        />

        <FilterDropdown
          label="Filter by priority"
          icon={Flag}
          value={priority}
          onChange={(val) => onPriorityChange(val as TaskPriority | 'All')}
          options={[
            { value: 'All', label: 'All Priorities' },
            { value: 'High', label: 'High Priority' },
            { value: 'Medium', label: 'Medium Priority' },
            { value: 'Low', label: 'Low Priority' },
          ]}
        />

        {!hideStatusFilter && (
          <FilterDropdown
            label="Filter by status"
            icon={ListFilter}
            value={status}
            onChange={(val) => onStatusChange(val as TaskStatus | 'All')}
            options={[
              { value: 'All', label: 'All Statuses' },
              { value: 'Pending', label: 'Pending' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Completed', label: 'Completed' },
            ]}
          />
        )}

        <FilterDropdown
          label="Sort tasks"
          icon={ArrowDownUp}
          value={sortValue}
          onChange={handleSortSelect}
          options={[
            { value: 'created_at:desc', label: 'Newest First' },
            { value: 'created_at:asc', label: 'Oldest First' },
            { value: 'due_date:asc', label: 'Due: Earliest' },
            { value: 'due_date:desc', label: 'Due: Latest' },
          ]}
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] rounded-lg border border-[#E8E8E5] dark:border-[#303030] bg-white dark:bg-[#202020] hover:bg-[#F1F1EE] dark:hover:bg-[#282828] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
