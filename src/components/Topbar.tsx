import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  ChevronRight,
  Maximize2,
  Menu,
  Minimize2,
  Plus,
} from 'lucide-react';
import type { NavSection, Task } from '../types/task';
import { formatDueDate, isTaskDueToday, isTaskOverdue } from '../utils/taskHelpers';
import { SearchBar } from './SearchBar';

interface TopbarProps {
  activeSection: NavSection;
  sectionTitle: string;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onOpenMobileMenu: () => void;
  onOpenCreate: () => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onNavigate: (section: NavSection) => void;
}

const SECTION_PARENT: Record<NavSection, string> = {
  dashboard: 'Workspace',
  inbox: 'Workspace',
  today: 'Schedule',
  upcoming: 'Schedule',
  all: 'Schedule',
  completed: 'Schedule',
  categories: 'Organize',
  settings: 'Organize',
};

export function Topbar({
  activeSection,
  sectionTitle,
  focusMode,
  onToggleFocusMode,
  onOpenMobileMenu,
  onOpenCreate,
  searchValue,
  onSearchChange,
  searchInputRef,
  tasks,
  onSelectTask,
  onNavigate,
}: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const attentionTasks = tasks
    .filter((t) => t.status !== 'Completed' && (isTaskOverdue(t) || isTaskDueToday(t)))
    .sort((a, b) => {
      const aOver = isTaskOverdue(a) ? 0 : 1;
      const bOver = isTaskOverdue(b) ? 0 : 1;
      if (aOver !== bOver) return aOver - bOver;
      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      return 0;
    });

  const quickSearchMatches = searchValue.trim()
    ? tasks
        .filter((t) => {
          const q = searchValue.trim().toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            (t.description || '').toLowerCase().includes(q) ||
            (t.category || '').toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  const isListView =
    activeSection === 'all' ||
    activeSection === 'today' ||
    activeSection === 'upcoming' ||
    activeSection === 'completed' ||
    activeSection === 'inbox';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#F8F8F6]/90 dark:bg-[#141414]/90 backdrop-blur-md border-b border-[#E8E8E5] dark:border-[#303030] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2.5 min-w-0">
        {!focusMode && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-2 rounded-lg text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] hover:bg-[#E8E8E5]/60 dark:hover:bg-[#202020] transition-colors"
          >
            <Menu className="w-4.5 h-4.5" />
          </button>
        )}

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 text-sm">
          {!focusMode && (
            <>
              <span className="hidden sm:inline text-[#777777] dark:text-[#929292] whitespace-nowrap">
                {SECTION_PARENT[activeSection]}
              </span>
              <ChevronRight
                className="hidden sm:inline w-3.5 h-3.5 text-[#777777]/70 dark:text-[#929292]/70 shrink-0"
                aria-hidden="true"
              />
            </>
          )}
          <h1 className="text-sm sm:text-[15px] font-semibold tracking-tight text-[#191919] dark:text-[#F5F5F5] truncate whitespace-nowrap">
            {sectionTitle}
          </h1>
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!focusMode && (
          <div ref={searchWrapRef} className="relative hidden md:block w-56 lg:w-64">
            <SearchBar
              ref={searchInputRef}
              value={searchValue}
              onChange={(val) => {
                onSearchChange(val);
                setSearchFocused(true);
              }}
              onFocus={() => setSearchFocused(true)}
              placeholder="Search tasks..."
              shortcutHint="⌘K"
              compact
            />

            {searchFocused && !isListView && searchValue.trim().length > 0 && (
              <div className="animate-dropdown-in absolute right-0 mt-1.5 w-80 rounded-lg bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] shadow-xl overflow-hidden z-40">
                <div className="px-3 py-2 border-b border-[#E8E8E5] dark:border-[#303030] flex items-center justify-between text-[11px] text-[#777777] dark:text-[#929292]">
                  <span>Quick results</span>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('all');
                      setSearchFocused(false);
                    }}
                    className="font-medium text-[#5555D9] dark:text-[#8585FF] hover:underline"
                  >
                    View all matches
                  </button>
                </div>
                {quickSearchMatches.length === 0 ? (
                  <div className="px-3 py-5 text-center text-xs text-[#777777] dark:text-[#929292]">
                    No tasks matching &ldquo;{searchValue.trim()}&rdquo;
                  </div>
                ) : (
                  <div className="divide-y divide-[#E8E8E5]/70 dark:divide-[#303030]/70 max-h-64 overflow-y-auto">
                    {quickSearchMatches.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          onSelectTask(task);
                          setSearchFocused(false);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-[#F8F8F6] dark:hover:bg-[#282828] transition-colors flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#191919] dark:text-[#F5F5F5] truncate">
                            {task.title}
                          </div>
                          <div className="text-[11px] text-[#777777] dark:text-[#929292] truncate">
                            {task.category || 'General'} · {task.status}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-[#777777] dark:text-[#929292] shrink-0">
                          {formatDueDate(task.due_date)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!focusMode && (
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={`Due and overdue reminders (${attentionTasks.length})`}
              aria-expanded={notifOpen}
              className="relative h-9 w-9 flex items-center justify-center rounded-lg border border-[#E8E8E5] dark:border-[#303030] bg-white dark:bg-[#202020] text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#282828] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF]"
            >
              <Bell className="w-4 h-4" />
              {attentionTasks.length > 0 && (
                <span className="sr-only">{attentionTasks.length} tasks need attention</span>
              )}
              {attentionTasks.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C94A4A] dark:bg-[#F07575] text-white dark:text-[#141414] text-[10px] font-mono font-semibold tabular-nums flex items-center justify-center">
                  {attentionTasks.length > 9 ? '9+' : attentionTasks.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="animate-dropdown-in absolute right-0 mt-1.5 w-80 rounded-lg bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] shadow-xl overflow-hidden z-40">
                <div className="px-3.5 py-2.5 border-b border-[#E8E8E5] dark:border-[#303030] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#191919] dark:text-[#F5F5F5]">
                    Schedule Alerts
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#777777] dark:text-[#929292]">
                    {attentionTasks.length} active
                  </span>
                </div>

                {attentionTasks.length === 0 ? (
                  <div className="px-4 py-7 text-center">
                    <p className="text-xs font-medium text-[#191919] dark:text-[#F5F5F5]">
                      All caught up
                    </p>
                    <p className="text-[11px] text-[#777777] dark:text-[#929292] mt-0.5">
                      No overdue or due-today tasks right now.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E8E8E5]/70 dark:divide-[#303030]/70 max-h-72 overflow-y-auto">
                    {attentionTasks.slice(0, 8).map((task) => {
                      const overdue = isTaskOverdue(task);
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => {
                            onSelectTask(task);
                            setNotifOpen(false);
                          }}
                          className="w-full px-3.5 py-2.5 text-left hover:bg-[#F8F8F6] dark:hover:bg-[#282828] transition-colors flex items-start gap-2.5"
                        >
                          {overdue ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-[#C94A4A] dark:text-[#F07575] mt-0.5 shrink-0" />
                          ) : (
                            <Calendar className="w-3.5 h-3.5 text-[#5555D9] dark:text-[#8585FF] mt-0.5 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-[#191919] dark:text-[#F5F5F5] truncate">
                              {task.title}
                            </div>
                            <div
                              className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                                overdue
                                  ? 'text-[#C94A4A] dark:text-[#F07575]'
                                  : 'text-[#777777] dark:text-[#929292]'
                              }`}
                            >
                              {overdue ? `Overdue · ${formatDueDate(task.due_date)}` : formatDueDate(task.due_date)}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onToggleFocusMode}
          aria-pressed={focusMode}
          aria-label={focusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
          className={`h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] ${
            focusMode
              ? 'bg-[#5555D9]/10 dark:bg-[#8585FF]/15 text-[#5555D9] dark:text-[#8585FF] border-[#5555D9]/35 dark:border-[#8585FF]/40'
              : 'bg-white dark:bg-[#202020] text-[#191919] dark:text-[#F5F5F5] border-[#E8E8E5] dark:border-[#303030] hover:bg-[#F1F1EE] dark:hover:bg-[#282828]'
          }`}
        >
          {focusMode ? (
            <Minimize2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="hidden sm:inline">{focusMode ? 'Exit Focus' : 'Focus Mode'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCreate}
          className="h-9 inline-flex items-center gap-1.5 px-3.5 text-xs font-medium rounded-lg bg-[#5555D9] hover:bg-[#4646C4] dark:bg-[#8585FF] dark:hover:bg-[#7272F5] text-white dark:text-[#141414] transition-all active:scale-[0.99] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#141414]"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span>Create Task</span>
        </button>
      </div>
    </header>
  );
}
