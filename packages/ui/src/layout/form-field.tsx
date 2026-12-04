import { Slot as SlotPrimitive } from 'radix-ui';
import type * as React from 'react';
import { Label } from '../components/label.tsx';

export interface FormFieldProps {
  label: React.ReactNode;
  htmlFor: string;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  /** A single control element; it receives `id`, `aria-describedby` and `aria-invalid`. */
  children: React.ReactElement;
}

export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
  const hintId = `${htmlFor}-hint`;
  const errorId = `${htmlFor}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div data-slot="form-field" className="flex flex-col gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      <SlotPrimitive.Slot
        id={htmlFor}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : undefined}
      >
        {children}
      </SlotPrimitive.Slot>
      {hint && (
        <p id={hintId} className="text-muted-foreground text-sm">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-danger-foreground text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
