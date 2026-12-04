import { useSharedMessages } from '@ismou-workspace/translations/react';
import { Input } from './input.tsx';

export interface DateRangeFieldProps {
  /** `YYYY-MM-DD`, or `undefined` for an open start. */
  from: string | undefined;
  to: string | undefined;
  onFromChange: (from: string | undefined) => void;
  onToChange: (to: string | undefined) => void;
}

/** Two small dates, "from … to …", muted while unset; each bounds the other. */
export function DateRangeField({ from, to, onFromChange, onToChange }: DateRangeFieldProps) {
  const t = useSharedMessages().ui.dateRange;
  const className = 'w-auto text-muted-foreground data-[filled=true]:text-foreground';
  return (
    <div data-slot="date-range-field" className="flex items-center gap-1.5">
      <Input
        type="date"
        size="sm"
        aria-label={t.from}
        value={from ?? ''}
        max={to}
        onChange={(event) => onFromChange(event.target.value || undefined)}
        data-filled={from !== undefined}
        className={className}
      />
      <span className="text-muted-foreground text-sm">{t.separator}</span>
      <Input
        type="date"
        size="sm"
        aria-label={t.to}
        value={to ?? ''}
        min={from}
        onChange={(event) => onToChange(event.target.value || undefined)}
        data-filled={to !== undefined}
        className={className}
      />
    </div>
  );
}
