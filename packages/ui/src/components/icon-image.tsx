import { useState } from 'react';
import { cn } from '../lib/cn.ts';

export interface IconImageProps {
  /** Where the picture is served (an app's icon for a kind of file it handles). */
  src: string;
  className?: string;
}

/**
 * A picture standing where a Phosphor icon would (a menu item, a button): the same size, kept
 * whole. One that can't be loaded leaves its room empty, so labels stay aligned.
 */
export function IconImage({ src, className }: IconImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      onError={() => setFailed(true)}
      data-slot="icon-image"
      className={cn(
        'pointer-events-none size-4 shrink-0 object-contain',
        failed && 'invisible',
        className,
      )}
    />
  );
}
