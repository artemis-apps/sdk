import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface EntityHeaderProps {
  /** The entity's large avatar or logo. */
  media: React.ReactNode;
  title: React.ReactNode;
  /** Id of the title, to name the region it heads. */
  titleId?: string;
  /** `lg` for a detail panel, `md` inside a sheet. */
  size?: 'md' | 'lg';
  /** Under the title: an address, a picker of the entity's place. */
  children?: React.ReactNode;
}

/** The head of an entity's page: its picture, with its name and what goes with it beside. */
export function EntityHeader({ media, title, titleId, size = 'lg', children }: EntityHeaderProps) {
  return (
    <div data-slot="entity-header" className="flex w-full min-w-0 items-center gap-5">
      <span className="flex shrink-0">{media}</span>
      <div className="flex min-w-0 flex-col">
        <h2
          id={titleId}
          className={cn(
            'break-words font-semibold tracking-tight',
            size === 'lg' ? 'text-3xl' : 'text-xl',
          )}
        >
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
