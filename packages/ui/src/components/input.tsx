import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export interface InputProps extends Omit<React.ComponentProps<'input'>, 'size'> {
  /** Matches the buttons of the same size: `sm` in a toolbar of filters, `lg` on sign-in pages. */
  size?: 'default' | 'sm' | 'lg';
  /**
   * Text that always follows the value, inside the field but not part of it (a file's
   * extension, a unit). The input's props (`id`, `aria-*`) stay on the input itself.
   */
  suffix?: React.ReactNode;
}

const FIELD_CLASSES =
  'flex h-9 w-full min-w-0 rounded-md border border-input bg-card text-base shadow-xs transition-[color,box-shadow] md:text-sm data-[size=sm]:h-8 data-[size=sm]:text-sm data-[size=lg]:h-10';

const VALUE_CLASSES =
  'outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50';

export function Input({ className, type, size = 'default', suffix, ...props }: InputProps) {
  if (suffix !== undefined) {
    return (
      <div
        data-slot="input-group"
        data-size={size}
        className={cn(
          FIELD_CLASSES,
          'items-center',
          'focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
          'has-aria-invalid:border-danger has-aria-invalid:ring-danger/20',
          'has-disabled:cursor-not-allowed has-disabled:opacity-50',
          className,
        )}
      >
        <input
          type={type}
          data-slot="input"
          className={cn(VALUE_CLASSES, 'h-full min-w-0 flex-1 bg-transparent py-1 pl-3')}
          {...props}
        />
        <span data-slot="input-suffix" className="shrink-0 select-none pr-3 text-muted-foreground">
          {suffix}
        </span>
      </div>
    );
  }
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size}
      className={cn(
        FIELD_CLASSES,
        VALUE_CLASSES,
        'px-3 py-1 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-medium file:text-foreground file:text-sm',
        'focus-visible:border-ring focus-ring',
        'aria-invalid:border-danger aria-invalid:ring-danger/20',
        className,
      )}
      {...props}
    />
  );
}

export interface TextareaProps extends React.ComponentProps<'textarea'> {
  /** Monospaced, for data people paste (a manifest). */
  code?: boolean;
}

/** Several lines of text: a description, or pasted data. */
export function Textarea({ className, code = false, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex min-h-24 w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-base shadow-xs outline-none transition-[color,box-shadow] selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        'focus-visible:border-ring focus-ring',
        'aria-invalid:border-danger aria-invalid:ring-danger/20',
        code && 'min-h-64 font-mono text-xs md:text-xs',
        className,
      )}
      {...props}
    />
  );
}
