import BoringAvatar from 'boring-avatars';
import { AVATAR_PALETTE } from '../brand/generated-avatar.ts';
import { cn } from '../lib/cn.ts';

export { AVATAR_PALETTE } from '../brand/generated-avatar.ts';

export type EntityAvatarVariant =
  | 'marble'
  | 'beam'
  | 'pixel'
  | 'sunset'
  | 'ring'
  | 'bauhaus'
  | 'geometric'
  | 'abstract';

export interface EntityAvatarProps {
  /** Seed of the generated picture (the avatar's seed, else the entity id). */
  name: string;
  /** An uploaded picture. When set, it is shown instead of the generated one. */
  imageUrl?: string;
  /** Diameter in CSS pixels. Defaults to 32. */
  size?: number;
  /** boring-avatars style. Defaults to `beam`: a small friendly face. */
  variant?: EntityAvatarVariant;
  /** Overrides the palette (hex colors). */
  colors?: readonly string[];
  /** Draws a ring in the page background colour around the avatar, for stacks and overlaps. */
  ring?: boolean;
  /** Accessible name. Omit (decorative) when the name is printed next to the avatar. */
  label?: string;
  className?: string;
}

/** The avatar of an account or a contact: its uploaded picture, else a generated face (boring-avatars). */
export function EntityAvatar({
  name,
  imageUrl,
  size = 32,
  variant = 'beam',
  colors = AVATAR_PALETTE,
  ring = false,
  label,
  className,
}: EntityAvatarProps) {
  return (
    <span
      data-slot="entity-avatar"
      role="img"
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        'inline-flex shrink-0 overflow-hidden rounded-full [&>svg]:size-full',
        ring && 'ring-2 ring-background',
        className,
      )}
      style={{ width: size, height: size }}
    >
      {imageUrl ? (
        <img src={imageUrl} alt="" width={size} height={size} className="size-full object-cover" />
      ) : (
        <BoringAvatar name={name} size={size} variant={variant} colors={[...colors]} />
      )}
    </span>
  );
}
