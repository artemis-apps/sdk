import type * as React from 'react';
import { Checkbox } from './checkbox.tsx';
import { Label } from './label.tsx';

export interface CheckboxFieldProps
  extends Omit<React.ComponentProps<typeof Checkbox>, 'id' | 'children'> {
  id: string;
  label: React.ReactNode;
  /** What checking it means, under the label. */
  description?: React.ReactNode;
}

/** A checkbox with its label and, under it, what it means. */
export function CheckboxField({ id, label, description, ...props }: CheckboxFieldProps) {
  const descriptionId = `${id}-description`;
  return (
    <div data-slot="checkbox-field" className="flex items-start gap-3">
      <Checkbox
        id={id}
        className="mt-0.5"
        aria-describedby={description ? descriptionId : undefined}
        {...props}
      />
      <div className="grid gap-1">
        <Label htmlFor={id}>{label}</Label>
        {description && (
          <p id={descriptionId} className="text-muted-foreground text-sm">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
