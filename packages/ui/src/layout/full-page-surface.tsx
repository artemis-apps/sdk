import type * as React from 'react';

export interface FullPageSurfaceProps {
  /** The element an outside script mounts its interface in (an editor). */
  surfaceRef: React.Ref<HTMLDivElement>;
  /** Shown over the surface while it isn't ready (a loading `FullPageMessage`). */
  cover?: React.ReactNode;
}

/**
 * The whole page given to an interface drawn by an outside script (an editor of documents): it
 * mounts in the surface, hidden under `cover` until ready.
 */
export function FullPageSurface({ surfaceRef, cover }: FullPageSurfaceProps) {
  return (
    <div data-slot="full-page-surface" className="grid h-svh *:col-start-1 *:row-start-1">
      <div ref={surfaceRef} data-slot="full-page-surface-content" />
      {cover}
    </div>
  );
}
