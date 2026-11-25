interface CategoryBadgeProps {
  category: string;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const display = category?.trim() || 'General';

  return (
    <span className="inline-flex items-center text-xs font-medium text-[#777777] dark:text-[#929292] whitespace-nowrap">
      {display}
    </span>
  );
}
