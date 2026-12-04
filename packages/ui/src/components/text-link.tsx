import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { Slot as SlotPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface TextLinkProps extends React.ComponentProps<'a'> {
  /** Render the child element (the router's `<Link>`) with the link's look. */
  asChild?: boolean;
  /** Leads out of the app: opens in a new tab, an arrow shows on hover. */
  external?: boolean;
}

/** A link inside text or a row: plain at rest, underlined on hover. */
export function TextLink({
  asChild = false,
  external = false,
  className,
  children,
  ...props
}: TextLinkProps) {
  const Comp = asChild ? SlotPrimitive.Slot : 'a';
  return (
    <Comp
      data-slot="text-link"
      className={cn(
        'group/text-link inline-flex min-w-0 items-center gap-1 rounded-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-ring',
        className,
      )}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    >
      <SlotPrimitive.Slottable>{children}</SlotPrimitive.Slottable>
      {external && (
        <ArrowUpRightIcon
          aria-hidden
          className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/text-link:opacity-100"
        />
      )}
    </Comp>
  );
}
