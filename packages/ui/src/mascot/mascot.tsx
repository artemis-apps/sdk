import { type AvatarDefinition, validateAvatar } from 'open-bot-avatar';
import { type MountedAvatar, mountAvatar } from 'open-bot-avatar/dom';
import { useEffect, useRef } from 'react';
import { cn } from '../lib/cn.ts';
import definitionJson from './mascot.definition.json';
import { useThinkingMotion } from './use-thinking-motion.ts';

/**
 * The Ismou mascot's shape, shipped with the package (no runtime fetch) and checked once
 * against the open-bot-avatar contract when the module loads.
 */
const MASCOT_DEFINITION: AvatarDefinition = (() => {
  const result = validateAvatar(definitionJson);
  if (!result.ok) throw new Error(`Invalid mascot definition: ${result.errors.join('; ')}`);
  return result.value;
})();

export interface MascotProps {
  /** Width and height in CSS pixels. */
  size: number;
  /** Body color, any CSS color. Defaults to the primary; pass `white` on painted surfaces. */
  color?: string;
  /** Eye color, any CSS color. Defaults to the page background, so the eyes read as cut-outs. */
  eyeColor?: string;
  /** Accessible name. Empty (the default) marks the mascot decorative. */
  label?: string;
  /** While true the mascot spins and bounces (e.g. while something is being computed). */
  thinking?: boolean;
  /** Eyes and body follow the pointer anywhere on the page. Defaults to true. */
  followPointer?: boolean;
  /** Draw one fixed pose and never animate (tiny icons, lists). */
  still?: boolean;
  className?: string;
}

/**
 * The Ismou mascot: our wrapper around open-bot-avatar's `mountAvatar`. The library draws the
 * shape (idle motion, gaze, volume) and follows prefers-reduced-motion; the thinking motion is
 * applied to the host square by `useThinkingMotion`, so the shape itself never changes state.
 */
export function Mascot({
  size,
  color = 'var(--primary)',
  eyeColor = 'var(--background)',
  label = '',
  thinking = false,
  followPointer = true,
  still = false,
  className,
}: MascotProps) {
  const host = useRef<HTMLDivElement>(null);
  const mascot = useRef<MountedAvatar | null>(null);
  const latest = useRef({ color, eyeColor, label, followPointer });
  latest.current = { color, eyeColor, label, followPointer };

  useThinkingMotion(host, thinking);

  // Remounts only when `still` changes: every other option is updated in place.
  useEffect(() => {
    if (!host.current) return;
    const mounted = mountAvatar(host.current, {
      definition: MASCOT_DEFINITION,
      ...latest.current,
      still,
      reducedMotion: 'system',
    });
    mascot.current = mounted;
    return () => {
      mounted.destroy();
      mascot.current = null;
    };
  }, [still]);

  useEffect(() => {
    mascot.current?.update({ color, eyeColor, label, followPointer });
  }, [color, eyeColor, label, followPointer]);

  return (
    <div
      ref={host}
      data-slot="mascot"
      className={cn('shrink-0', className)}
      style={{ width: size, height: size }}
    />
  );
}
