import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface SettingsSectionProps {
  title: string;
  description?: React.ReactNode;
  /** Colours the title as a destructive zone. */
  tone?: 'default' | 'danger';
  children: React.ReactNode;
}

/**
 * A titled group of settings, in one readable column: the title and its description, then the
 * content (its blocks spaced by `md`). Sections follow each other, set apart by whitespace and a
 * hairline, never by a box.
 */
export function SettingsSection({
  title,
  description,
  tone = 'default',
  children,
}: SettingsSectionProps) {
  const titleId = `settings-${title.toLowerCase().replaceAll(/\W+/g, '-')}`;

  return (
    <section
      data-slot="settings-section"
      aria-labelledby={titleId}
      className="flex max-w-xl flex-col gap-6 border-t py-8 first-of-type:border-t-0 first-of-type:pt-0"
    >
      <div className="flex flex-col gap-1">
        <h2
          id={titleId}
          className={cn(
            'font-semibold text-base tracking-tight',
            tone === 'danger' && 'text-danger-foreground',
          )}
        >
          {title}
        </h2>
        {description && (
          <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  );
}
