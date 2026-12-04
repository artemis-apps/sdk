import type * as React from 'react';
import { cn } from '../lib/cn.ts';

export type GrainSurfaceProps = React.ComponentProps<'div'>;

/**
 * The brand surface: the primary texture of the primary buttons and the app icons (the
 * primary's light-to-dark gradient under the film grain), at its largest. Children render in
 * white. An accent: reserve it for the sign-in painted half and similar brand moments.
 */
export function GrainSurface({ className, ...props }: GrainSurfaceProps) {
  return (
    <div
      data-slot="grain-surface"
      className={cn('primary-texture text-white', className)}
      {...props}
    />
  );
}
