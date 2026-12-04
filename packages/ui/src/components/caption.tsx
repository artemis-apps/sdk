import type * as React from 'react';
import { cn } from '../lib/cn.ts';

/** A quiet line of small text: where something comes from, a list's end, a footnote. */
export function Caption({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="caption"
      className={cn('text-muted-foreground text-xs leading-5', className)}
      {...props}
    />
  );
}
