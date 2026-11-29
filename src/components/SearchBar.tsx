import { forwardRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  shortcutHint?: string;
  compact?: boolean;
  onFocus?: () => void;
  className?: string;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  {
    value,
    onChange,
    placeholder = 'Search tasks...',
    shortcutHint,
    compact = false,
    onFocus,
    className = '',
  },
  ref
) {
  const resolvedShortcutHint =
    shortcutHint ??
    (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K');

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="w-3.5 h-3.5 text-[#777777] dark:text-[#929292] absolute left-3 pointer-events-none" />
      <input
        ref={ref}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            onChange('');
          }
        }}
        onFocus={onFocus}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`w-full ${
          compact ? 'h-9 text-xs' : 'h-9.5 text-sm'
        } pl-8.5 ${
          value ? 'pr-8' : resolvedShortcutHint ? 'pr-12' : 'pr-3'
        } rounded-lg bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] placeholder:text-[#777777] dark:placeholder:text-[#929292] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors`}
      />
      {value ? (
        <button
          type="button"
          onClick={(event) => {
            onChange('');
            const input = event.currentTarget.parentElement?.querySelector('input');
            window.requestAnimationFrame(() => input?.focus());
          }}
          aria-label="Clear search"
          className="absolute right-2 p-1 rounded text-[#777777] hover:text-[#191919] dark:text-[#929292] dark:hover:text-[#F5F5F5] transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : (
        resolvedShortcutHint && (
          <kbd
            aria-hidden="true"
            className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-[#777777] dark:text-[#929292] bg-[#F1F1EE] dark:bg-[#1B1B1B] border border-[#E8E8E5] dark:border-[#303030] rounded absolute right-2 pointer-events-none"
          >
            {resolvedShortcutHint}
          </kbd>
        )
      )}
    </div>
  );
});
