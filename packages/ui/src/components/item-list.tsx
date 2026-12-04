import { CheckIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

/** Sentences to read one after the other (consequences, rules), as bullets. */
export function BulletList({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="bullet-list"
      className={cn(
        'flex max-w-prose list-disc flex-col gap-2 pl-5 text-sm leading-relaxed marker:text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

/** A list of `ChecklistItem`s. */
export function Checklist({ className, ...props }: React.ComponentProps<'ul'>) {
  return <ul data-slot="checklist" className={cn('flex flex-col gap-3', className)} {...props} />;
}

export interface ChecklistItemProps {
  title: React.ReactNode;
  description?: React.ReactNode;
}

/** Something granted or verified: a check mark, what it is, and what it means. */
export function ChecklistItem({ title, description }: ChecklistItemProps) {
  return (
    <li data-slot="checklist-item" className="flex items-start gap-3">
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
        <CheckIcon aria-hidden className="size-3" />
      </span>
      <div className="grid gap-0.5 text-sm">
        <span>{title}</span>
        {description && <span className="text-muted-foreground">{description}</span>}
      </div>
    </li>
  );
}
