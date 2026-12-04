import { Slot as SlotPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface TextProps extends React.ComponentProps<'p'> {
  /** Secondary: a description, an address, a calm status. */
  muted?: boolean;
  /** A heading inside a section, in the body size. */
  strong?: boolean;
  /** A Phosphor icon before the text, e.g. a calm all-clear. */
  icon?: React.ReactNode;
  /** Render the child element (an `h4`, a `span`…) with the text's look. */
  asChild?: boolean;
}

/** A paragraph of the interface, in the body size. Smaller, quieter lines are `Caption`s. */
export function Text({
  muted = false,
  strong = false,
  icon,
  asChild = false,
  className,
  children,
  ...props
}: TextProps) {
  const Comp = asChild ? SlotPrimitive.Slot : 'p';
  return (
    <Comp
      data-slot="text"
      className={cn(
        'text-sm leading-relaxed',
        muted && 'text-muted-foreground',
        strong && 'font-medium',
        icon && 'flex items-center gap-2.5 [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    >
      {icon}
      <SlotPrimitive.Slottable>{children}</SlotPrimitive.Slottable>
    </Comp>
  );
}
