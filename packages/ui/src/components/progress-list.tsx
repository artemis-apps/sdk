import type * as React from 'react';
import { Identity } from './identity.tsx';
import { Progress, type ProgressProps } from './progress.tsx';
import { SectionLabel } from './section-label.tsx';

export interface ProgressListProps {
  /** What the tasks are, as a small heading: "Uploading 3 files". */
  title: React.ReactNode;
  /** A small control at the end of the heading, e.g. clearing the finished tasks. */
  action?: React.ReactNode;
  /** Its `ProgressListItem`s. */
  children: React.ReactNode;
  /** A quiet line under the tasks, e.g. how to retry the failed ones. */
  footer?: React.ReactNode;
}

/**
 * Tasks running side by side (uploads, imports), each with its own progress, under a heading.
 * Made to fill a popover: the heading, the tasks and the footer share one inset.
 */
export function ProgressList({ title, action, children, footer }: ProgressListProps) {
  return (
    <div data-slot="progress-list" className="flex flex-col gap-1">
      <div className="flex h-8 items-center justify-between gap-2 pl-2">
        <SectionLabel asChild>
          <h2>{title}</h2>
        </SectionLabel>
        {action}
      </div>
      <ul className="flex max-h-80 flex-col gap-px overflow-y-auto">{children}</ul>
      {footer && <p className="px-2 pt-1 pb-1.5 text-muted-foreground text-xs">{footer}</p>}
    </div>
  );
}

export interface ProgressListItemProps {
  /** A small picture of what the task works on (a file's type). */
  media?: React.ReactNode;
  title: React.ReactNode;
  /** Where it stands: "42% of 3 MB", or why it failed. */
  description?: React.ReactNode;
  /** From 0 to 100; `null` while unknown. Omit once there is nothing left to show. */
  value?: number | null;
  tone?: ProgressProps['tone'];
  /** Accessible name of the bar, e.g. "Upload of report.pdf". */
  progressLabel?: string;
}

/** One task of a `ProgressList`: what it is, where it stands, and its bar while it runs. */
export function ProgressListItem({
  media,
  title,
  description,
  value,
  tone,
  progressLabel,
}: ProgressListItemProps) {
  return (
    <li data-slot="progress-list-item" className="flex flex-col gap-2 rounded-md p-2">
      <Identity size="sm" media={media} title={title} description={description} />
      {value !== undefined && <Progress aria-label={progressLabel} value={value} tone={tone} />}
    </li>
  );
}
