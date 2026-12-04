import { useSharedMessages } from '@ismou-workspace/translations/react';
import { CaretDownIcon, MagnifyingGlassIcon, UserPlusIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { useId } from 'react';
import { Badge } from './badge.tsx';
import { Button } from './button.tsx';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu.tsx';
import { EntityAvatar } from './entity-avatar.tsx';
import { ErrorAlert } from './error-alert.tsx';
import { Identity } from './identity.tsx';
import { Input } from './input.tsx';
import { Skeleton } from './skeleton.tsx';
import { Spinner } from './spinner.tsx';

/** Someone a resource can be shared with: an account of the platform. */
export interface SharePerson {
  id: string;
  name: string;
  email: string;
  /** Seed of the generated avatar; ignored when `avatarUrl` is set. */
  avatarSeed: string;
  avatarUrl?: string;
}

/** A level a share can grant, as the level picker shows it. */
export interface ShareLevelOption<Level extends string> {
  value: Level;
  label: string;
  /** What it allows, in a few words. */
  description: string;
}

export interface ShareMember<Level extends string> {
  person: SharePerson;
  level: Level;
}

export interface ShareDialogProps<Level extends string> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** E.g. `Share “Work”`. */
  title: string;
  description?: React.ReactNode;
  /** The signed-in account, marked "you". */
  currentPersonId: string;
  /** `undefined` while loading; `null` once the owner's account no longer exists. */
  owner: SharePerson | null | undefined;
  /** How the owner's level reads, e.g. "Owner". */
  ownerLabel: string;
  /** `undefined` while loading. */
  members: ShareMember<Level>[] | undefined;
  /** Grantable levels, lowest first; people are added at the first one. */
  levels: ShareLevelOption<Level>[];
  /** The signed-in account may add people, change levels and remove access. */
  canManage: boolean;
  /** A failure loading the shares. */
  loadError?: Error | null;
  /** A failure of the last change. */
  changeError?: Error | null;
  /** A change is being saved: controls are disabled meanwhile. */
  saving?: boolean;
  search: string;
  onSearchChange: (search: string) => void;
  /** People matching `search`; `undefined` while searching or without a search. */
  searchResults: SharePerson[] | undefined;
  searchError?: Error | null;
  onAdd: (person: SharePerson, level: Level) => void;
  onChangeLevel: (personId: string, level: Level) => void;
  /** Removes someone's access, or the signed-in account's own (leaving). */
  onRemove: (personId: string) => void;
  /** Extra information under the list, e.g. access inherited from a container. */
  note?: React.ReactNode;
}

interface PersonRowProps {
  person: SharePerson;
  isYou: boolean;
  children: React.ReactNode;
}

function PersonRow({ person, isYou, children }: PersonRowProps) {
  const t = useSharedMessages();
  return (
    <li className="flex items-center gap-3 py-2">
      <Identity
        className="flex-1"
        media={<EntityAvatar name={person.avatarSeed} imageUrl={person.avatarUrl} size={32} />}
        title={person.name}
        badge={isYou && <Badge variant="subtle">{t.common.you}</Badge>}
        description={person.email}
      />
      <span className="shrink-0">{children}</span>
    </li>
  );
}

function RowsSkeleton() {
  const t = useSharedMessages();
  return (
    <div role="status" aria-label={t.ui.shareDialog.loadingPeople} className="flex flex-col gap-1">
      {['first', 'second'].map((key) => (
        <div key={key} className="flex items-center gap-3 py-2">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Who a resource is shared with, and at which level: the owner, then every share. Managers add
 * people from a search, change their level or remove them; others see the list and may leave.
 * Holds no data: the app's sharing hook feeds it (see `@ismou-workspace/app-react`).
 */
export function ShareDialog<Level extends string>({
  open,
  onOpenChange,
  title,
  description,
  currentPersonId,
  owner,
  ownerLabel,
  members,
  levels,
  canManage,
  loadError,
  changeError,
  saving = false,
  search,
  onSearchChange,
  searchResults,
  searchError,
  onAdd,
  onChangeLevel,
  onRemove,
  note,
}: ShareDialogProps<Level>) {
  const messages = useSharedMessages();
  const t = messages.ui.shareDialog;
  const searchId = useId();
  const labelOf = (level: Level) => levels.find((option) => option.value === level)?.label ?? level;
  const reached = new Set([owner?.id, ...(members ?? []).map((member) => member.person.id)]);
  const candidates = searchResults?.filter((person) => !reached.has(person.id));
  const firstLevel = levels[0]?.value;

  function renderSearchResults() {
    if (!search.trim()) return null;
    let body: React.ReactNode;
    if (searchError) body = <ErrorAlert title={t.searchFailed} error={searchError} />;
    else if (!candidates) body = <Spinner className="mx-auto my-2" />;
    else if (candidates.length === 0) {
      body = <p className="py-2 text-center text-muted-foreground text-sm">{t.noOneElse}</p>;
    } else {
      body = (
        <ul aria-label={t.matchingPeople} className="flex flex-col">
          {candidates.map((person) => (
            <PersonRow key={person.id} person={person} isYou={person.id === currentPersonId}>
              <Button
                variant="outline"
                size="sm"
                disabled={saving || person.id === currentPersonId || firstLevel === undefined}
                onClick={() => firstLevel !== undefined && onAdd(person, firstLevel)}
                aria-label={t.addPerson(person.name)}
              >
                <UserPlusIcon />
                {messages.common.add}
              </Button>
            </PersonRow>
          ))}
        </ul>
      );
    }
    return <div className="rounded-lg border px-3 py-1">{body}</div>;
  }

  function renderLevel(member: ShareMember<Level>) {
    const isYou = member.person.id === currentPersonId;
    if (!canManage) {
      if (!isYou)
        return <span className="text-muted-foreground text-sm">{labelOf(member.level)}</span>;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" disabled={saving}>
              {labelOf(member.level)}
              <CaretDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem variant="destructive" onSelect={() => onRemove(member.person.id)}>
              {t.leave}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            disabled={saving}
            aria-label={t.accessOf(member.person.name, labelOf(member.level))}
          >
            {labelOf(member.level)}
            <CaretDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuRadioGroup
            value={member.level}
            onValueChange={(value) => {
              const option = levels.find((candidate) => candidate.value === value);
              if (option && option.value !== member.level) {
                onChangeLevel(member.person.id, option.value);
              }
            }}
          >
            {levels.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                <span className="flex flex-col">
                  <span>{option.label}</span>
                  <span className="text-muted-foreground text-xs">{option.description}</span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => onRemove(member.person.id)}>
            {isYou ? t.leave : t.removeAccess}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  function renderPeople() {
    if (loadError) return <ErrorAlert title={t.loadFailed} error={loadError} />;
    if (owner === undefined || !members) return <RowsSkeleton />;
    return (
      <ul aria-label={t.peopleWithAccess} className="flex flex-col">
        {owner ? (
          <PersonRow person={owner} isYou={owner.id === currentPersonId}>
            <span className="text-muted-foreground text-sm">{ownerLabel}</span>
          </PersonRow>
        ) : (
          <li className="py-2 text-muted-foreground text-sm">{t.ownerGone}</li>
        )}
        {members.map((member) => (
          <PersonRow
            key={member.person.id}
            person={member.person}
            isYou={member.person.id === currentPersonId}
          >
            {renderLevel(member)}
          </PersonRow>
        ))}
      </ul>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="truncate leading-normal">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {canManage && (
          <div className="flex flex-col gap-2">
            <label htmlFor={searchId} className="sr-only">
              {t.searchLabel}
            </label>
            <div className="relative">
              <MagnifyingGlassIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={searchId}
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={t.searchLabel}
                autoComplete="off"
                className="pl-9"
              />
            </div>
            {renderSearchResults()}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-sm">{t.peopleWithAccess}</h3>
          {renderPeople()}
        </div>
        {note && <p className="text-muted-foreground text-xs leading-5">{note}</p>}
        <ErrorAlert title={t.saveFailed} error={changeError ?? null} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{messages.common.done}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
