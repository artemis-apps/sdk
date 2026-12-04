import { CaretRightIcon } from '@phosphor-icons/react';
import { Slot as SlotPrimitive } from 'radix-ui';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';
import { DROP_TARGET_CLASS_NAME, type DropState } from './drag-and-drop.tsx';

export interface BreadcrumbsProps extends React.ComponentProps<'nav'> {
  /** Accessible name of the trail, e.g. "Folder path". */
  label: string;
}

/** Where something sits: its containers from the outermost one, each leading back to it. */
export function Breadcrumbs({ label, className, children, ...props }: BreadcrumbsProps) {
  return (
    <nav data-slot="breadcrumbs" aria-label={label} className={cn('min-w-0', className)} {...props}>
      <ol className="flex min-w-0 flex-wrap items-center gap-0.5 text-muted-foreground text-sm">
        {children}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps extends React.ComponentProps<'a'> {
  /** The last step, where the account is: not a link, marked `aria-current`. */
  current?: boolean;
  /** A small icon before the label, e.g. the drive's on its first step. */
  icon?: React.ReactNode;
  /** Render the child element (the router's `<Link>`) as the step's link. */
  asChild?: boolean;
  /** The step is a drop target (`useDropTarget`): pass the hook's `ref` as the step's `ref`. */
  dropState?: DropState;
}

/** One step of `Breadcrumbs`: a link back to it, or the current place. */
export function BreadcrumbItem({
  current = false,
  icon,
  asChild = false,
  dropState,
  className,
  children,
  ...props
}: BreadcrumbItemProps) {
  const Comp = asChild && !current ? SlotPrimitive.Slot : current ? 'span' : 'a';
  return (
    <li className="flex min-w-0 items-center gap-0.5">
      <Comp
        data-slot="breadcrumb-item"
        data-drop={dropState}
        aria-current={current ? 'page' : undefined}
        className={cn(
          'flex h-7 min-w-0 max-w-56 items-center gap-1.5 rounded-md px-1.5 outline-none transition-colors',
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
          current
            ? 'font-medium text-foreground'
            : 'hover:bg-accent hover:text-accent-foreground focus-ring',
          DROP_TARGET_CLASS_NAME,
          className,
        )}
        {...props}
      >
        {icon}
        <SlotPrimitive.Slottable>
          {asChild && !current ? children : <span className="truncate">{children}</span>}
        </SlotPrimitive.Slottable>
      </Comp>
      {!current && <CaretRightIcon aria-hidden className="size-3.5 shrink-0" />}
    </li>
  );
}
