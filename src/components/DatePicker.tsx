import { Calendar } from 'lucide-react';

interface DatePickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

function formatPreset(daysFromToday: number, hour = 17): string {
  const target = new Date();
  target.setDate(target.getDate() + daysFromToday);
  target.setHours(hour, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T${pad(
    target.getHours()
  )}:${pad(target.getMinutes())}`;
}

export function DatePicker({ id, value, onChange, label = 'Due Date' }: DatePickerProps) {
  const presets = [
    { label: 'Today', getValue: () => formatPreset(0, 17) },
    { label: 'Tomorrow', getValue: () => formatPreset(1, 10) },
    { label: 'Next Week', getValue: () => formatPreset(7, 10) },
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-[#191919] dark:text-[#F5F5F5]"
        >
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset.getValue())}
              className="px-2 py-0.5 text-[11px] font-medium rounded border border-[#E8E8E5] dark:border-[#303030] bg-[#F8F8F6] dark:bg-[#1B1B1B] text-[#777777] dark:text-[#929292] hover:text-[#191919] dark:hover:text-[#F5F5F5] hover:border-[#D4D4CF] dark:hover:border-[#424242] transition-colors whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-1.5 py-0.5 text-[11px] font-medium text-[#777777] hover:text-[#C94A4A] dark:text-[#929292] dark:hover:text-[#F07575] transition-colors whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="relative flex items-center">
        <Calendar className="w-3.5 h-3.5 text-[#777777] dark:text-[#929292] absolute left-3 pointer-events-none" />
        <input
          id={id}
          type="datetime-local"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-10 pl-9 pr-3 text-sm font-mono tabular-nums rounded-lg bg-[#F8F8F6] dark:bg-[#141414] border border-[#E8E8E5] dark:border-[#303030] text-[#191919] dark:text-[#F5F5F5] focus:bg-white dark:focus:bg-[#202020] focus:outline-none focus:border-[#5555D9] dark:focus:border-[#8585FF] transition-colors"
        />
      </div>
    </div>
  );
}
