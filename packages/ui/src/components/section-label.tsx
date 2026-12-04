import { Slot as SlotPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface SectionLabelProps extends React.ComponentProps<'p'> {
  /** Render the child element (an `h3`, a `legend`…) with the label's look. */
  asChild?: boolean;
}

/** The small uppercase heading of a group: a list's count, a sheet's section, a sidebar group. */
export function SectionLabel({ asChild = false, className, ...props }: SectionLabelProps) {
  const Comp = asChild ? SlotPrimitive.Slot : 'p';
  return (
    <Comp
      data-slot="section-label"
      className={cn(
        'font-medium text-muted-foreground text-xs uppercase tracking-wide tabular-nums',
        className,
      )}
      {...props}
    />
  );
}
