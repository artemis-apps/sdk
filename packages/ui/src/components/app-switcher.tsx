import { useSharedMessages } from '@ismou-workspace/translations/react';
import { DotsNineIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { Button } from './button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu.tsx';

export interface AppSwitcherEntry {
  id: string;
  name: string;
  /** Where the app lives (its web client's URL). */
  href: string;
  /** The app's icon, e.g. `<ContactsAppIcon size="lg" />`. */
  icon: React.ReactNode;
  /** The app being used: marked as the current page. */
  current?: boolean;
}

export interface AppSwitcherProps {
  apps: readonly AppSwitcherEntry[];
  /** Accessible name of the trigger and of the menu (not displayed). Defaults to "Apps". */
  label?: string;
}

/**
 * The topbar's app launcher, placed next to the account avatar: a dots button opening a grid of
 * the apps (icon above name), each a link. A menu: arrow keys move between apps, Enter opens one.
 */
export function AppSwitcher({ apps, label: labelProp }: AppSwitcherProps) {
  const t = useSharedMessages();
  const label = labelProp ?? t.ui.appSwitcher.label;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={label}
          className="data-[state=open]:bg-accent"
        >
          <DotsNineIcon weight="bold" className="size-6" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label={label} align="end" sideOffset={8} className="w-80">
        <div data-slot="app-switcher-grid" className="grid grid-cols-3 gap-1">
          {apps.map((app) => (
            <DropdownMenuItem key={app.id} asChild>
              <a
                href={app.href}
                aria-current={app.current ? 'page' : undefined}
                // A menu item laid out as a tile: the menu's radius and focus tint, the current app
                // marked like the sidebar's current page.
                className="flex-col gap-2 p-3 text-center aria-[current=page]:bg-primary-soft aria-[current=page]:font-medium"
              >
                <span aria-hidden className="flex">
                  {app.icon}
                </span>
                <span className="line-clamp-2 w-full break-words text-foreground text-xs leading-tight">
                  {app.name}
                </span>
              </a>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
