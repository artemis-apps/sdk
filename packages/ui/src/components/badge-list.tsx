import * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface BadgeListProps extends React.ComponentProps<'ul'> {
  /** `Badge`s: each becomes an item of the list. */
  children: React.ReactNode;
}

/** A wrapping row of badges, read as a list. */
export function BadgeList({ className, children, ...props }: BadgeListProps) {
  return (
    <ul data-slot="badge-list" className={cn('flex flex-wrap gap-1.5', className)} {...props}>
      {React.Children.toArray(children).map((child) => (
        <li key={React.isValidElement(child) ? child.key : String(child)}>{child}</li>
      ))}
    </ul>
  );
}
