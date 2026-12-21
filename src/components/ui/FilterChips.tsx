export interface ChipOption {
  value: string;
  label: string;
}

interface FilterChipsProps {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  // one scrolling row instead of wrapping (the sell screen on a phone)
  scrollable?: boolean;
}

// pill filter row (categories on the sell screen; reusable for any single-choice filter)
export default function FilterChips({ options, value, onChange, ariaLabel, scrollable = false }: FilterChipsProps) {
  return (
    <div role='group' aria-label={ariaLabel} className={`flex gap-2 ${scrollable ? '-mb-2 overflow-x-auto pb-2' : 'flex-wrap'}`}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <button
            key={option.value || 'all'}
            type='button'
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900 ${
              selected ? 'bg-brand-900 text-white' : 'border border-line bg-surface text-muted hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
