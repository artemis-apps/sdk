import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

const cornerMarkVariants = cva(
  'absolute flex items-center justify-center rounded-full bg-card text-foreground shadow-xs ring-2 ring-panel',
  {
    variants: {
      size: {
        xs: 'size-3 [&_svg]:size-2',
        sm: 'size-3.5 [&_svg]:size-2.5',
        md: 'size-4.5 [&_svg]:size-3',
        lg: 'size-5 [&_svg]:size-3.5',
        xl: 'size-6 [&_svg]:size-4',
      },
      /**
       * Where it sits on the bottom-right corner of its (relative) parent: just past it, over an
       * icon; centred on it, half over a picture.
       */
      placement: {
        icon: '-right-1 -bottom-1',
        corner: 'right-0 bottom-0 translate-x-1/2 translate-y-1/2',
      },
    },
    defaultVariants: { size: 'md', placement: 'icon' },
  },
);

export interface CornerMarkProps extends VariantProps<typeof cornerMarkVariants> {
  /** A Phosphor icon saying something of the item (a person: shared with you). */
  children: React.ReactNode;
  className?: string;
}

/** A small disc over the bottom-right corner of a picture or an icon, with a mark in it. */
export function CornerMark({ size, placement, children, className }: CornerMarkProps) {
  return (
    <span
      aria-hidden
      data-slot="corner-mark"
      className={cn(cornerMarkVariants({ size, placement }), className)}
    >
      {children}
    </span>
  );
}
