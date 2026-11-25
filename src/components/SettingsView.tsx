import type { TaskPriority, ThemePreference } from '../types/task';
import { ThemeToggle } from './ThemeToggle';

interface SettingsViewProps {
  themePreference: ThemePreference;
  onChangeTheme: (theme: ThemePreference) => void;
  defaultCategory: string;
  onChangeDefaultCategory: (category: string) => void;
  defaultPriority: TaskPriority;
  onChangeDefaultPriority: (priority: TaskPriority) => void;
  categories: string[];
  focusMode: boolean;
  onToggleFocusMode: () => void;
  totalTasks: number;
}

export function SettingsView({
  themePreference,
  onChangeTheme,
  defaultCategory,
  onChangeDefaultCategory,
  defaultPriority,
  onChangeDefaultPriority,
  categories,
  focusMode,
  onToggleFocusMode,
  totalTasks,
}: SettingsViewProps) {
  const shortcuts = [
    { keys: '⌘K / Ctrl+K', action: 'Focus workspace search bar' },
    { keys: 'N', action: 'Open Create Task modal' },
    { keys: 'Esc', action: 'Close open modal, drawer, or menu' },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <section className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] divide-y divide-[#E8E8E5] dark:divide-[#303030]">
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
              Appearance
            </h2>
            <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
              Choose between system preference, warm daylight, or deep charcoal dark mode.
            </p>
          </div>
          <div className="w-full sm:w-56 shrink-0">
            <ThemeToggle value={themePreference} onChange={onChangeTheme} />
          </div>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
              Default Category
            </h3>
            <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
              Pre-selected category when creating new tasks.
            </p>
          </div>
          <select
            aria-label="Default task category"
            value={defaultCategory}
            onChange={(e) => onChangeDefaultCategory(e.target.value)}
            className="h-9 px-3 text-xs font-medium rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] w-full sm:w-44"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
              Default Priority
            </h3>
            <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
              Initial priority level assigned in the task creation modal.
            </p>
          </div>
          <select
            aria-label="Default task priority"
            value={defaultPriority}
            onChange={(e) => onChangeDefaultPriority(e.target.value as TaskPriority)}
            className="h-9 px-3 text-xs font-medium rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] w-full sm:w-44"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5]">
              Focus Mode
            </h3>
            <p className="text-xs text-[#777777] dark:text-[#929292] mt-0.5">
              Hide navigation sidebar and secondary panels for distraction-free execution.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleFocusMode}
            aria-pressed={focusMode}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              focusMode
                ? 'bg-[#5555D9] dark:bg-[#8585FF] text-white dark:text-[#141414] border-transparent'
                : 'bg-[#F8F8F6] dark:bg-[#141414] border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#282828]'
            }`}
          >
            {focusMode ? 'Enabled' : 'Disabled'}
          </button>
        </div>
      </section>

      <section className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] p-5">
        <h3 className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F5] mb-3">
          Keyboard Shortcuts
        </h3>
        <div className="divide-y divide-[#E8E8E5]/80 dark:divide-[#303030]/80">
          {shortcuts.map((item) => (
            <div key={item.keys} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs">
              <span className="text-[#777777] dark:text-[#929292]">{item.action}</span>
              <kbd className="px-2 py-1 rounded border border-[#E8E8E5] dark:border-[#303030] bg-[#F8F8F6] dark:bg-[#141414] font-mono text-[11px] text-[#191919] dark:text-[#F5F5F5] whitespace-nowrap">
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-[#E8E8E5] dark:border-[#303030] rounded-lg bg-white dark:bg-[#202020] p-5 flex items-center justify-between gap-4 text-xs">
        <div>
          <div className="font-semibold text-[#191919] dark:text-[#F5F5F5]">
            Workspace Storage
          </div>
          <div className="text-[#777777] dark:text-[#929292] mt-0.5">
            Synced directly via Express REST API and PostgreSQL
          </div>
        </div>
        <span className="font-mono tabular-nums text-[#777777] dark:text-[#929292]">
          {totalTasks} records
        </span>
      </section>
    </div>
  );
}
