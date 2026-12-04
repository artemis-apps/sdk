import { cva, type VariantProps } from 'class-variance-authority';
import { Slot as SlotPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

/**
 * The spacing scale of layouts. Components never put margins around themselves: the layout
 * holding them spaces them, with one of these steps.
 * - `xs` (4px): a title and its subtitle.
 * - `sm` (8px): controls of one group, lines of one block.
 * - `md` (16px): the blocks of a section.
 * - `lg` (24px): the sections of a panel or a sheet.
 * - `xl` (32px): the regions of a page (its header, its content).
 */
const GAPS = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
} as const;

export type LayoutGap = keyof typeof GAPS;

const stackVariants = cva('flex min-w-0 flex-col', {
  variants: {
    gap: GAPS,
    align: { stretch: '', start: 'items-start', center: 'items-center', end: 'items-end' },
  },
  defaultVariants: { gap: 'md', align: 'stretch' },
});

export interface StackProps
  extends React.ComponentProps<'div'>,
    VariantProps<typeof stackVariants> {
  /** Render the child element (a `section`, a `ul`…) instead of a `div`. */
  asChild?: boolean;
}

/** Children one under the other, spaced by a step of the layout scale. */
export function Stack({ gap, align, asChild = false, className, ...props }: StackProps) {
  const Comp = asChild ? SlotPrimitive.Slot : 'div';
  return (
    <Comp data-slot="stack" className={cn(stackVariants({ gap, align }), className)} {...props} />
  );
}

const inlineVariants = cva('flex min-w-0 items-center', {
  variants: {
    gap: GAPS,
    justify: {
      start: '',
      between: 'justify-between',
      end: 'justify-end',
      center: 'justify-center',
    },
    wrap: { true: 'flex-wrap', false: '' },
  },
  defaultVariants: { gap: 'sm', justify: 'start', wrap: false },
});

export interface InlineProps
  extends React.ComponentProps<'div'>,
    VariantProps<typeof inlineVariants> {
  asChild?: boolean;
}

/** Children side by side, vertically centered, spaced by a step of the layout scale. */
export function Inline({ gap, justify, wrap, asChild = false, className, ...props }: InlineProps) {
  const Comp = asChild ? SlotPrimitive.Slot : 'div';
  return (
    <Comp
      data-slot="inline"
      className={cn(inlineVariants({ gap, justify, wrap }), className)}
      {...props}
    />
  );
}
