import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  icon?: LucideIcon;
}

export function FilterDropdown({
  label,
  value,
  options,
  onChange,
  icon: Icon,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const isFiltered = value !== options[0]?.value && value !== 'All';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        className={`h-9 px-3 inline-flex items-center gap-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5555D9] dark:focus-visible:ring-[#8585FF] ${
          isFiltered
            ? 'bg-[#5555D9]/8 dark:bg-[#8585FF]/12 border-[#5555D9]/35 dark:border-[#8585FF]/40 text-[#5555D9] dark:text-[#8585FF]'
            : 'bg-white dark:bg-[#202020] border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#262626]'
        }`}
      >
        {Icon && <Icon className="w-3.5 h-3.5 text-[#777777] dark:text-[#929292] shrink-0" />}
        <span>{selectedOption?.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#777777] dark:text-[#929292] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="animate-dropdown-in absolute left-0 sm:left-auto sm:right-0 mt-1.5 min-w-[180px] max-h-64 overflow-y-auto rounded-lg bg-white dark:bg-[#202020] border border-[#E8E8E5] dark:border-[#303030] shadow-lg py-1 z-40"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between gap-3 transition-colors ${
                  active
                    ? 'text-[#5555D9] dark:text-[#8585FF] bg-[#5555D9]/6 dark:bg-[#8585FF]/10 font-medium'
                    : 'text-[#191919] dark:text-[#F5F5F5] hover:bg-[#F1F1EE] dark:hover:bg-[#2A2A2A]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
