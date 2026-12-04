import type * as React from 'react';
import { cn } from '../lib/cn.ts';

/**
 * Fields in two columns on wide screens, one on small ones. A field spanning both columns takes
 * `className="sm:col-span-2"`.
 */
export function FormGrid({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="form-grid"
      className={cn('grid gap-x-8 gap-y-4 sm:grid-cols-2', className)}
      {...props}
    />
  );
}
