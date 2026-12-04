import { useSharedMessages } from '@ismou-workspace/translations/react';
import { SignOutIcon, UserCircleIcon } from '@phosphor-icons/react';
import * as React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu.tsx';
import { EntityAvatar } from './entity-avatar.tsx';

export interface AccountMenuProps {
  /** Seed of the generated avatar (`avatar.seed`); ignored when `avatarUrl` is set. */
  avatarSeed: string;
  /** The uploaded picture, when the account has one. */
  avatarUrl?: string;
  name: string;
  email: string;
  onSignOut: () => void;
  signingOut?: boolean;
  /**
   * Adds a "Manage account" item: pass an empty link element (an `<a href>` to the core's
   * account page, or the router's `<Link>` inside the core); it receives the item's content.
   */
  manageAccountLink?: React.ReactElement<{ children?: React.ReactNode }>;
}

/** Avatar button opening the signed-in account's menu (the topbar's `account` slot). */
export function AccountMenu({
  avatarSeed,
  avatarUrl,
  name,
  email,
  onSignOut,
  signingOut = false,
  manageAccountLink,
}: AccountMenuProps) {
  const t = useSharedMessages().ui.accountMenu;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t.label}
        className="inline-flex size-8 items-center justify-center rounded-full outline-none transition-shadow hover:ring-4 hover:ring-muted focus-ring data-[state=open]:ring-4 data-[state=open]:ring-muted"
      >
        <EntityAvatar name={avatarSeed} imageUrl={avatarUrl} size={32} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center gap-3 py-2">
          <EntityAvatar name={avatarSeed} imageUrl={avatarUrl} size={36} />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate">{name}</span>
            <span className="truncate font-normal text-muted-foreground text-xs">{email}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {manageAccountLink && (
          <DropdownMenuItem asChild>
            {React.cloneElement(manageAccountLink, {
              children: (
                <>
                  <UserCircleIcon />
                  {t.manageAccount}
                </>
              ),
            })}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem disabled={signingOut} onSelect={onSignOut}>
          <SignOutIcon />
          {t.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
