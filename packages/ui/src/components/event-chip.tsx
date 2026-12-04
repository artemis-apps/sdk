import type * as React from 'react';
import type { PaletteColor } from '../brand/app-brands.ts';
import { cn } from '../lib/cn.ts';

const TONES: Readonly<Record<PaletteColor, string>> = {
  blue: 'bg-blue-soft text-blue-foreground before:bg-blue',
  cyan: 'bg-cyan-soft text-cyan-foreground before:bg-cyan',
  green: 'bg-green-soft text-green-foreground before:bg-green',
  violet: 'bg-violet-soft text-violet-foreground before:bg-violet',
  yellow: 'bg-yellow-soft text-yellow-foreground before:bg-yellow',
  orange: 'bg-orange-soft text-orange-foreground before:bg-orange',
  red: 'bg-red-soft text-red-foreground before:bg-red',
};

export interface EventChipProps extends Omit<React.ComponentProps<'button'>, 'title'> {
  /** The colour of its calendar. */
  color: PaletteColor;
  title: React.ReactNode;
  /** A short line with it: its time, its place. */
  meta?: React.ReactNode;
  /**
   * - `line` (default): one line, in a day of a month, or in an all-day row;
   * - `block`: fills the box a time grid gives it, the title over its time.
   */
  variant?: 'line' | 'block';
}

/** An event in a calendar view: a tinted chip of its calendar's colour, with a bar on its edge. */
export function EventChip({
  color,
  title,
  meta,
  variant = 'line',
  className,
  ...props
}: EventChipProps) {
  return (
    <button
      type="button"
      data-slot="event-chip"
      data-variant={variant}
      className={cn(
        'relative flex min-w-0 overflow-hidden rounded-sm pl-2 text-left text-xs outline-none transition-[filter] hover:brightness-95 focus-ring',
        // The bar of the calendar's colour, on the leading edge.
        'before:absolute before:inset-y-0 before:left-0 before:w-0.75',
        TONES[color],
        variant === 'line'
          ? 'h-5 w-full shrink-0 items-center gap-1.5 pr-1.5'
          : 'size-full flex-col gap-0.5 py-1 pr-1 shadow-xs ring-1 ring-panel',
        className,
      )}
      {...props}
    >
      <span className="truncate font-medium">{title}</span>
      {meta && <span className="truncate opacity-80">{meta}</span>}
    </button>
  );
}
