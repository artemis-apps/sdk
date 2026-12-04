import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export const emptyStateVariants = cva('flex flex-col items-center justify-center text-center', {
  variants: {
    variant: {
      /** A dashed frame, for an empty block inside a page. */
      outline: 'gap-3 rounded-xl border border-dashed px-6 py-12',
      /** No frame and more air, for a whole empty panel or "no search results". */
      plain: 'gap-4 px-6 py-20',
    },
  },
  defaultVariants: { variant: 'outline' },
});

export interface EmptyStateProps extends VariantProps<typeof emptyStateVariants> {
  /** A Phosphor icon, drawn bare (no badge) in a muted tone. */
  icon?: React.ReactNode;
  /** Replaces the icon with any picture (e.g. a cluster of avatars), rendered as is. */
  illustration?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  illustration,
  title,
  description,
  action,
  variant,
  className,
}: EmptyStateProps) {
  const plain = variant === 'plain';
  return (
    <div
      data-slot="empty-state"
      data-variant={variant ?? 'outline'}
      className={cn(emptyStateVariants({ variant }), className)}
    >
      {illustration ??
        (icon && (
          <div
            aria-hidden
            className={cn(
              'flex text-muted-foreground/70',
              plain ? 'mb-1 [&_svg]:size-10' : '[&_svg]:size-7',
            )}
          >
            {icon}
          </div>
        ))}
      <div className={cn('flex flex-col', plain ? 'max-w-xs gap-1.5' : 'max-w-sm gap-1')}>
        <h2 className={cn(plain ? 'font-semibold text-base tracking-tight' : 'font-medium')}>
          {title}
        </h2>
        {description && <p className="text-balance text-muted-foreground text-sm">{description}</p>}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
