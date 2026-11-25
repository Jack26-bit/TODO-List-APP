import {
  CalendarRange,
  CheckCircle2,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { DashboardMetrics, NavSection, ThemePreference } from '../types/task';
import { ThemeToggle } from './ThemeToggle';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  metrics: DashboardMetrics;
  categoryCount: number;
  themePreference: ThemePreference;
  onChangeTheme: (theme: ThemePreference) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: LucideIcon;
  count?: number;
}

interface NavGroupConfig {
  label: string;
  items: NavItemConfig[];
}

export function Sidebar({
  activeSection,
  onSelectSection,
  metrics,
  categoryCount,
  themePreference,
  onChangeTheme,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const groups: NavGroupConfig[] = [
    {
      label: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'inbox', label: 'Inbox', icon: Inbox, count: metrics.inbox },
      ],
    },
    {
      label: 'Schedule',
      items: [
        { id: 'today', label: 'Today', icon: Sun, count: metrics.today },
        { id: 'upcoming', label: 'Upcoming', icon: CalendarRange, count: metrics.upcoming },
        { id: 'all', label: 'All Tasks', icon: Layers, count: metrics.total },
        { id: 'completed', label: 'Completed', icon: CheckCircle2, count: metrics.completed },
      ],
    },
    {
      label: 'Organize',
      items: [
        { id: 'categories', label: 'Categories', icon: FolderKanban, count: categoryCount },
        { id: 'settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div
        className={`flex h-full flex-col justify-between bg-[#F1F1EE] dark:bg-[#1B1B1B] border-r border-[#E8E8E5] dark:border-[#303030] select-none transition-[width] duration-200 ease-out ${
          isCompact ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div
            className={`flex items-center h-14 border-b border-[#E8E8E5] dark:border-[#303030] shrink-0 ${
              isCompact ? 'justify-center px-2' : 'justify-between px-4'
            }`}
          >
            {!isCompact && (
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] rounded-md px-1 py-0.5 whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-md bg-[#5555D9] dark:bg-[#8585FF] flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="w-3.5 h-3.5 text-white dark:text-[#141414]"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 8.2L6.4 11.1L12.5 4.9"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-sm font-semibold tracking-tight text-[#191919] dark:text-[#F5F5F5]">
                  Cadence
                </span>
              </button>
            )}

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-2 text-[#777777] hover:text-[#191919] dark:text-[#929292] dark:hover:text-[#F5F5F5] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9]"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
                className="p-1.5 text-[#777777] hover:text-[#191919] dark:text-[#929292] dark:hover:text-[#F5F5F5] hover:bg-[#E8E8E5]/60 dark:hover:bg-[#262626] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF]"
              >
                {isCompact ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          <nav
            aria-label="Workspace navigation"
            className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
          >
            {groups.map((group) => (
              <div key={group.label} className="space-y-1">
                {!isCompact && (
                  <div className="px-2.5 pb-1 text-[11px] font-medium text-[#777777] dark:text-[#929292]">
                    {group.label}
                  </div>
                )}

                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      title={isCompact ? item.label : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center ${
                        isCompact ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-2'
                      } text-[13px] rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] ${
                        isActive
                          ? 'bg-white dark:bg-[#242424] text-[#191919] dark:text-[#F5F5F5] font-medium border border-[#E8E8E5] dark:border-[#303030] shadow-2xs'
                          : 'text-[#666666] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] hover:bg-[#E8E8E5]/55 dark:hover:bg-[#242424]/70 border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive
                              ? 'text-[#5555D9] dark:text-[#8585FF]'
                              : 'text-[#777777] dark:text-[#929292]'
                          }`}
                        />
                        {!isCompact && (
                          <span className="truncate whitespace-nowrap">{item.label}</span>
                        )}
                      </span>

                      {!isCompact && typeof item.count === 'number' && (
                        <span
                          className={`font-mono text-[11px] tabular-nums shrink-0 ${
                            isActive
                              ? 'text-[#5555D9] dark:text-[#8585FF] font-medium'
                              : 'text-[#888888] dark:text-[#767676]'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="p-3 border-t border-[#E8E8E5] dark:border-[#303030] space-y-3 shrink-0">
          {!isCompact ? (
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-md bg-[#E8E8E5] dark:bg-[#2A2A2A] border border-[#DCDCD7] dark:border-[#383838] flex items-center justify-center text-[11px] font-semibold text-[#191919] dark:text-[#F5F5F5] shrink-0">
                  NK
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#191919] dark:text-[#F5F5F5] truncate">
                    Neeraj Kiran
                  </div>
                  <div className="text-[11px] text-[#777777] dark:text-[#929292] truncate">
                    Personal Workspace
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleNavClick('settings')}
                aria-label="Open settings"
                title="Settings"
                className="p-1.5 rounded-md text-[#777777] hover:text-[#191919] dark:text-[#929292] dark:hover:text-[#F5F5F5] hover:bg-[#E8E8E5]/60 dark:hover:bg-[#262626] transition-colors shrink-0"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNavClick('settings')}
              title="Neeraj Kiran · Settings"
              aria-label="Profile and settings"
              className="w-full flex items-center justify-center py-1 rounded-md hover:bg-[#E8E8E5]/55 dark:hover:bg-[#242424] transition-colors"
            >
              <div className="w-7 h-7 rounded-md bg-[#E8E8E5] dark:bg-[#2A2A2A] border border-[#DCDCD7] dark:border-[#383838] flex items-center justify-center text-[11px] font-semibold text-[#191919] dark:text-[#F5F5F5]">
                NK
              </div>
            </button>
          )}

          <ThemeToggle value={themePreference} onChange={onChangeTheme} collapsed={isCompact} />
        </div>
      </div>
    );
  };

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {renderSidebarBody(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="animate-fade-in fixed inset-0 bg-black/35 dark:bg-black/65 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{renderSidebarBody(true)}</div>
        </div>
      )}
    </>
  );
}
