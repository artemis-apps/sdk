import type * as React from 'react';
import { Spinner } from '../components/spinner.tsx';

export interface FullPageMessageProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  loading?: boolean;
  /** Content under the message, as wide as a reading column (a block of data to copy). */
  children?: React.ReactNode;
}

export function FullPageMessage({
  title,
  description,
  action,
  loading = false,
  children,
}: FullPageMessageProps) {
  return (
    <div
      data-slot="full-page-message"
      className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-6 text-center"
    >
      {loading && <Spinner className="size-6" />}
      <div className="flex max-w-md flex-col gap-1">
        <h1 className="font-semibold text-lg tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      {children && <div className="w-full max-w-2xl">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
