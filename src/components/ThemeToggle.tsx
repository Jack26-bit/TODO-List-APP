import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../types/task';

interface ThemeToggleProps {
  value: ThemePreference;
  onChange: (theme: ThemePreference) => void;
  collapsed?: boolean;
}

const MODES: { id: ThemePreference; label: string; icon: typeof Monitor }[] = [
  { id: 'system', label: 'Auto', icon: Monitor },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
];

export function ThemeToggle({ value, onChange, collapsed = false }: ThemeToggleProps) {
  if (collapsed) {
    const currentIndex = MODES.findIndex((m) => m.id === value);
    const nextMode = MODES[(currentIndex + 1) % MODES.length];
    const CurrentIcon = MODES[currentIndex]?.icon || Monitor;

    return (
      <button
        type="button"
        onClick={() => onChange(nextMode.id)}
        title={`Theme: ${MODES[currentIndex]?.label} (click for ${nextMode.label})`}
        aria-label={`Switch theme (current: ${MODES[currentIndex]?.label})`}
        className="w-full h-9 flex items-center justify-center rounded-lg border border-[#E8E8E5] dark:border-[#303030] bg-[#F8F8F6] dark:bg-[#202020] text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF]"
      >
        <CurrentIcon className="w-4 h-4" />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#E8E8E5]/60 dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030]"
    >
      {MODES.map((mode) => {
        const Icon = mode.icon;
        const active = value === mode.id;
        return (
          <button
            key={mode.id}
            type="button"
            onClick={() => onChange(mode.id)}
            aria-pressed={active}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] ${
              active
                ? 'bg-white dark:bg-[#202020] text-[#191919] dark:text-[#F5F5F5] shadow-2xs'
                : 'text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
}
