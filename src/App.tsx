import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarRange,
  CheckCircle2,
  Inbox,
  Layers,
  RefreshCw,
  SearchX,
  Sun,
} from 'lucide-react';
import { CategoriesView } from './components/CategoriesView';
import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TaskDrawer } from './components/TaskDrawer';
import { TaskList } from './components/TaskList';
import { TaskModal } from './components/TaskModal';
import { TaskToolbar } from './components/TaskToolbar';
import { ToastNotification } from './components/ToastNotification';
import { Topbar } from './components/Topbar';
import {
  ApiClientError,
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskStatus,
} from './services/taskService';
import type {
  CreateTaskInput,
  NavSection,
  SortField,
  SortOrder,
  Task,
  TaskPriority,
  TaskStatus,
  ThemePreference,
  ToastMessage,
  UpdateTaskInput,
} from './types/task';
import {
  computeMetrics,
  extractCategories,
  isTaskDueToday,
  isTaskInbox,
  isTaskUpcoming,
} from './utils/taskHelpers';

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Workspace overview, prioritized active tasks, and weekly cadence.',
  },
  inbox: {
    title: 'Inbox',
    subtitle: 'Unscheduled tasks waiting to be triaged and assigned a due date.',
  },
  today: {
    title: 'Today',
    subtitle: 'Tasks scheduled for completion today.',
  },
  upcoming: {
    title: 'Upcoming',
    subtitle: 'Active tasks scheduled beyond today.',
  },
  all: {
    title: 'All Tasks',
    subtitle: 'Complete workspace backlog synced with PostgreSQL.',
  },
  completed: {
    title: 'Completed',
    subtitle: 'Finished tasks archived for reference.',
  },
  categories: {
    title: 'Categories',
    subtitle: 'Browse and organize tasks grouped by category.',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage appearance, task creation defaults, and keyboard shortcuts.',
  },
};

export default function App() {
  const [themePreference, setThemePreference] = useState<ThemePreference>('system');
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  // User workspace defaults
  const [defaultCategory, setDefaultCategory] = useState('General');
  const [defaultPriority, setDefaultPriority] = useState<TaskPriority>('Medium');

  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(false);
  const [apiError, setApiError] = useState<{ code: string; message: string } | null>(null);

  // Filter & Sort state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Interactive modals, drawer & mutations
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [drawerSaving, setDrawerSaving] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [modalInitialCategory, setModalInitialCategory] = useState('General');
  const [creatingTask, setCreatingTask] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState(false);
  const [busyTaskIds, setBusyTaskIds] = useState<Set<string>>(new Set());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Theme synchronization with system preference + manual override
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        themePreference === 'dark' ||
        (themePreference === 'system' && mediaQuery.matches);
      document.documentElement.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [themePreference]);

  // Global keyboard shortcuts: Cmd/Ctrl+K for search, N for new task
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (focusMode) {
          setFocusMode(false);
        }
        window.requestAnimationFrame(() => {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        });
        return;
      }

      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (
        !isTypingTarget &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'n' &&
        !createModalOpen &&
        !selectedTask &&
        !deleteCandidate
      ) {
        event.preventDefault();
        setModalInitialCategory(defaultCategory);
        setCreateModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusMode, createModalOpen, selectedTask, deleteCandidate, defaultCategory]);

  // Debounce search input before sending query params to Express
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchWorkspaceData = useCallback(
    async (isInitial = false, retryCount = 0) => {
      if (isInitial) {
        setLoading(true);
      } else {
        setListLoading(true);
      }

      try {
        const effectiveStatus = activeSection === 'completed' ? 'Completed' : statusFilter;
        const hasQueryFilters =
          debouncedSearch.trim().length > 0 ||
          categoryFilter !== 'All' ||
          priorityFilter !== 'All' ||
          effectiveStatus !== 'All' ||
          sortBy !== 'created_at' ||
          sortOrder !== 'desc';

        const globalPromise = getTasks({ sortBy: 'created_at', sortOrder: 'desc' });
        const filteredPromise = hasQueryFilters
          ? getTasks({
              search: debouncedSearch,
              category: categoryFilter,
              priority: priorityFilter,
              status: effectiveStatus,
              sortBy,
              sortOrder,
            })
          : null;

        const globalData = await globalPromise;
        const viewData = filteredPromise ? await filteredPromise : globalData;

        setAllTasks(Array.isArray(globalData) ? globalData : []);
        setFilteredTasks(Array.isArray(viewData) ? viewData : []);
        setApiError(null);
      } catch (error) {
        if (
          error instanceof ApiClientError &&
          (error.code === 'TRANSIENT_HTML_RESPONSE' || error.code === 'INVALID_RESPONSE') &&
          retryCount < 1
        ) {
          window.setTimeout(() => {
            void fetchWorkspaceData(isInitial, retryCount + 1);
          }, 600);
          return;
        }
        if (error instanceof ApiClientError) {
          setApiError({ code: error.code, message: error.message });
        } else {
          setApiError({
            code: 'NETWORK_ERROR',
            message: 'Unable to load tasks from the server.',
          });
        }
      } finally {
        setLoading(false);
        setListLoading(false);
      }
    },
    [activeSection, debouncedSearch, categoryFilter, priorityFilter, statusFilter, sortBy, sortOrder]
  );

  useEffect(() => {
    void fetchWorkspaceData(true);
  }, [fetchWorkspaceData]);

  const metrics = useMemo(() => computeMetrics(allTasks), [allTasks]);
  const categories = useMemo(() => extractCategories(allTasks), [allTasks]);

  const displayedTasks = useMemo(() => {
    switch (activeSection) {
      case 'inbox':
        return filteredTasks.filter((t) => isTaskInbox(t));
      case 'today':
        return filteredTasks.filter((t) => isTaskDueToday(t));
      case 'upcoming':
        return filteredTasks.filter((t) => isTaskUpcoming(t));
      case 'completed':
        return filteredTasks.filter((t) => t.status === 'Completed');
      default:
        return filteredTasks;
    }
  }, [activeSection, filteredTasks]);

  const handleOpenTask = async (task: Task) => {
    setSelectedTask(task);
    try {
      const fresh = await getTaskById(task.id);
      setSelectedTask(fresh);
    } catch {
      // Keep already-loaded task details if background refresh fails
    }
  };

  const handleCreateTask = async (payload: CreateTaskInput) => {
    setCreatingTask(true);
    try {
      const created = await createTask(payload);
      setCreateModalOpen(false);
      pushToast('success', 'Task created', `"${created.title}" added to workspace.`);
      await fetchWorkspaceData(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create task.';
      pushToast('error', 'Could not create task', message);
    } finally {
      setCreatingTask(false);
    }
  };

  const handleSaveTask = async (id: string, payload: UpdateTaskInput) => {
    setDrawerSaving(true);
    try {
      const updated = await updateTask(id, payload);
      setSelectedTask(updated);
      pushToast('success', 'Changes saved', `"${updated.title}" updated.`);
      await fetchWorkspaceData(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update task.';
      pushToast('error', 'Could not update task', message);
    } finally {
      setDrawerSaving(false);
    }
  };

  const handleStatusChange = async (taskId: string, nextStatus: TaskStatus) => {
    setBusyTaskIds((prev) => new Set(prev).add(taskId));
    setDrawerSaving(true);
    try {
      const updated = await updateTaskStatus(taskId, nextStatus);
      if (selectedTask?.id === taskId) {
        setSelectedTask(updated);
      }
      pushToast('success', `Marked as ${nextStatus}`, updated.title);
      await fetchWorkspaceData(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update status.';
      pushToast('error', 'Status update failed', message);
    } finally {
      setBusyTaskIds((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
      setDrawerSaving(false);
    }
  };

  const handleToggleComplete = (task: Task) => {
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    void handleStatusChange(task.id, nextStatus);
  };

  const handleConfirmDelete = async (task: Task) => {
    setDeletingTask(true);
    try {
      await deleteTask(task.id);
      setDeleteCandidate(null);
      if (selectedTask?.id === task.id) {
        setSelectedTask(null);
      }
      pushToast('success', 'Task deleted', `"${task.title}" permanently removed.`);
      await fetchWorkspaceData(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete task.';
      pushToast('error', 'Delete failed', message);
    } finally {
      setDeletingTask(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
    setSortBy('created_at');
    setSortOrder('desc');
  };

  const openCreateModal = (initialCat?: string) => {
    setModalInitialCategory(initialCat || defaultCategory);
    setCreateModalOpen(true);
  };

  const toggleFocusMode = () => {
    setFocusMode((prev) => {
      const next = !prev;
      if (next) {
        setMobileMenuOpen(false);
      }
      return next;
    });
  };

  const activeMeta = SECTION_META[activeSection];
  const isTaskListSection =
    activeSection === 'inbox' ||
    activeSection === 'all' ||
    activeSection === 'today' ||
    activeSection === 'upcoming' ||
    activeSection === 'completed';

  const hasActiveFilters =
    search.trim().length > 0 ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    (activeSection !== 'completed' && statusFilter !== 'All');

  const getEmptyStateConfig = () => {
    if (hasActiveFilters) {
      return {
        icon: SearchX,
        title: 'No matching tasks',
        description: 'No tasks match your current search or filter criteria.',
        secondaryActionLabel: 'Reset filters',
        onSecondaryAction: handleResetFilters,
      };
    }

    switch (activeSection) {
      case 'inbox':
        return {
          icon: Inbox,
          title: 'Inbox is clear',
          description: 'Unscheduled active tasks without a due date will collect here for triage.',
        };
      case 'today':
        return {
          icon: Sun,
          title: 'Nothing scheduled for today',
          description: 'Tasks due today appear here so you can plan your daily focus.',
        };
      case 'upcoming':
        return {
          icon: CalendarRange,
          title: 'No upcoming tasks',
          description: 'Assign future due dates to tasks to preview your upcoming schedule.',
        };
      case 'completed':
        return {
          icon: CheckCircle2,
          title: 'No completed tasks yet',
          description: 'Completed tasks are archived here once you check them off.',
        };
      default:
        return {
          icon: Layers,
          title: 'No tasks yet',
          description: 'Create your first task to start organizing your schedule and priorities.',
        };
    }
  };

  const emptyConfig = getEmptyStateConfig();

  return (
    <div className="min-h-screen flex bg-[#F8F8F6] dark:bg-[#141414] text-[#191919] dark:text-[#F5F5F5]">
      {!focusMode && (
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          metrics={metrics}
          categoryCount={new Set(allTasks.map((t) => t.category || 'General')).size}
          themePreference={themePreference}
          onChangeTheme={setThemePreference}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          activeSection={activeSection}
          sectionTitle={activeMeta.title}
          focusMode={focusMode}
          onToggleFocusMode={toggleFocusMode}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCreate={() => openCreateModal()}
          searchValue={search}
          onSearchChange={setSearch}
          searchInputRef={searchInputRef}
          tasks={allTasks}
          onSelectTask={(task) => void handleOpenTask(task)}
          onNavigate={setActiveSection}
        />

        <main
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-10 py-7 space-y-6 ${
            focusMode ? 'max-w-3xl' : 'max-w-[1200px]'
          }`}
        >
          {!focusMode && activeSection !== 'dashboard' && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-1">
              <p className="text-sm text-[#777777] dark:text-[#929292]">
                {activeMeta.subtitle}
              </p>
              {!loading && !apiError && isTaskListSection && (
                <span className="text-xs font-mono tabular-nums text-[#777777] dark:text-[#929292] whitespace-nowrap">
                  {displayedTasks.length} {displayedTasks.length === 1 ? 'task' : 'tasks'}
                </span>
              )}
            </div>
          )}

          {apiError && (
            <div
              role="alert"
              className="border border-[#C94A4A]/35 bg-[#C94A4A]/8 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#C94A4A] dark:text-[#F07575] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
                    {apiError.code === 'DATABASE_NOT_CONFIGURED'
                      ? 'Supabase PostgreSQL connection required'
                      : apiError.code === 'INVALID_DATABASE_URL'
                        ? 'Invalid DATABASE_URL format'
                        : 'Database connection issue'}
                  </h2>
                  <p className="text-xs text-[#777777] dark:text-[#929292] mt-1 max-w-2xl">
                    {apiError.message}{' '}
                    {(apiError.code === 'DATABASE_NOT_CONFIGURED' ||
                      apiError.code === 'INVALID_DATABASE_URL') &&
                      'Check DATABASE_URL in Settings → Secrets (or server .env) using your Supabase PostgreSQL URI and retry.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void fetchWorkspaceData(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#E8E8E5] dark:border-[#303030] bg-white dark:bg-[#202020] text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#282828] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
              </button>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              tasks={allTasks}
              metrics={metrics}
              loading={loading}
              busyTaskIds={busyTaskIds}
              selectedTaskId={selectedTask?.id || null}
              focusMode={focusMode}
              onSelectTask={(task) => void handleOpenTask(task)}
              onToggleComplete={handleToggleComplete}
              onChangeStatus={(task, nextStatus) => void handleStatusChange(task.id, nextStatus)}
              onRequestDelete={setDeleteCandidate}
              onNavigate={setActiveSection}
              onOpenCreate={() => openCreateModal()}
            />
          )}

          {isTaskListSection && (
            <div className="space-y-4">
              {!focusMode && (
                <TaskToolbar
                  search={search}
                  onSearchChange={setSearch}
                  category={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  categories={categories}
                  priority={priorityFilter}
                  onPriorityChange={setPriorityFilter}
                  status={statusFilter}
                  onStatusChange={setStatusFilter}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSortChange={(field, order) => {
                    setSortBy(field);
                    setSortOrder(order);
                  }}
                  hideStatusFilter={activeSection === 'completed'}
                  onResetFilters={handleResetFilters}
                />
              )}

              <TaskList
                tasks={displayedTasks}
                loading={loading || listLoading}
                busyTaskIds={busyTaskIds}
                selectedTaskId={selectedTask?.id || null}
                onSelectTask={(task) => void handleOpenTask(task)}
                onToggleComplete={handleToggleComplete}
                onChangeStatus={(task, nextStatus) => void handleStatusChange(task.id, nextStatus)}
                onRequestDelete={setDeleteCandidate}
                onOpenCreate={() => openCreateModal()}
                emptyIcon={emptyConfig.icon}
                emptyTitle={emptyConfig.title}
                emptyDescription={emptyConfig.description}
                secondaryEmptyActionLabel={emptyConfig.secondaryActionLabel}
                onSecondaryEmptyAction={emptyConfig.onSecondaryAction}
              />
            </div>
          )}

          {activeSection === 'categories' && (
            <CategoriesView
              tasks={allTasks}
              loading={loading}
              busyTaskIds={busyTaskIds}
              onSelectTask={(task) => void handleOpenTask(task)}
              onToggleComplete={handleToggleComplete}
              onCreateInCategory={(cat) => openCreateModal(cat)}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              themePreference={themePreference}
              onChangeTheme={setThemePreference}
              defaultCategory={defaultCategory}
              onChangeDefaultCategory={setDefaultCategory}
              defaultPriority={defaultPriority}
              onChangeDefaultPriority={setDefaultPriority}
              categories={categories}
              focusMode={focusMode}
              onToggleFocusMode={toggleFocusMode}
              totalTasks={allTasks.length}
            />
          )}
        </main>
      </div>

      <TaskDrawer
        task={selectedTask}
        categories={categories}
        saving={drawerSaving}
        onClose={() => setSelectedTask(null)}
        onSave={handleSaveTask}
        onQuickStatus={handleStatusChange}
        onRequestDelete={setDeleteCandidate}
      />

      <TaskModal
        open={createModalOpen}
        categories={categories}
        defaultCategory={modalInitialCategory}
        defaultPriority={defaultPriority}
        submitting={creatingTask}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateTask}
      />

      <ConfirmDeleteDialog
        task={deleteCandidate}
        deleting={deletingTask}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
