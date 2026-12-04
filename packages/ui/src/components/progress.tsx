import { Progress as ProgressPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface ProgressProps
  extends Omit<React.ComponentProps<typeof ProgressPrimitive.Root>, 'value'> {
  /** From 0 to 100; `null` while the amount is unknown. */
  value: number | null;
  /** `danger` for a task that failed, `success` for one that is done. */
  tone?: 'primary' | 'success' | 'danger';
}

const TONES = {
  primary: 'bg-primary',
  success: 'bg-success',
  danger: 'bg-danger',
} as const;

/** How far a task went, as a thin bar (an upload, an import). */
export function Progress({ value, tone = 'primary', className, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'h-full rounded-full transition-[width] duration-300 ease-out',
          TONES[tone],
          value === null && 'w-1/3 animate-pulse',
        )}
        style={value === null ? undefined : { width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
