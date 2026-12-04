import { useSharedMessages } from '@ismou-workspace/translations/react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import type * as React from 'react';
import { cn } from '../lib/cn.ts';
import { MENU_ITEM_CLASS_NAME } from './dropdown-menu.tsx';

export interface SearchableOption {
  value: string;
  /** What the option shows, e.g. an `Identity`. */
  content: React.ReactNode;
}

export interface SearchableOptionsProps {
  search: string;
  onSearchChange: (search: string) => void;
  /** Names the search input, e.g. "Search users". */
  searchLabel: string;
  placeholder?: string;
  /** The options matching `search`. */
  options: readonly SearchableOption[];
  /** The chosen value, marked in the list. */
  value: string | undefined;
  onSelect: (value: string) => void;
  /** Listed first, alone: the choice of nothing ("All users"). */
  emptyOption?: { value: string; label: string };
  /** Shown when no option matches. */
  emptyText?: string;
  /** Shown instead of the options, e.g. why they can't be listed. */
  notice?: React.ReactNode;
}

/**
 * Choices too many for a menu: a search field over the list. Goes inside a `PopoverContent`
 * (with `className="p-0"`), opened by a `SelectButton`.
 */
export function SearchableOptions({
  search,
  onSearchChange,
  searchLabel,
  placeholder,
  options,
  value,
  onSelect,
  emptyOption,
  emptyText,
  notice,
}: SearchableOptionsProps) {
  const t = useSharedMessages();
  const item = (key: string, optionValue: string, content: React.ReactNode) => (
    <li key={key}>
      <button
        type="button"
        aria-pressed={optionValue === value}
        className={cn(MENU_ITEM_CLASS_NAME, 'w-full text-left aria-pressed:bg-accent')}
        onClick={() => onSelect(optionValue)}
      >
        {content}
      </button>
    </li>
  );

  return (
    <div data-slot="searchable-options" className="flex flex-col">
      <div className="flex items-center gap-2 border-b px-3">
        <MagnifyingGlassIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          // biome-ignore lint/a11y/noAutofocus: the list opens to search.
          autoFocus
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
          aria-label={searchLabel}
          className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <ul className="max-h-72 overflow-y-auto p-1.5">
        {emptyOption &&
          item(
            'empty',
            emptyOption.value,
            <span className="text-muted-foreground">{emptyOption.label}</span>,
          )}
        {notice ? (
          <li className="px-2 py-3 text-muted-foreground text-sm">{notice}</li>
        ) : options.length === 0 ? (
          <li className="px-2 py-3 text-center text-muted-foreground text-sm">
            {emptyText ?? t.ui.searchableOptions.noMatch}
          </li>
        ) : (
          options.map((option) => item(option.value, option.value, option.content))
        )}
      </ul>
    </div>
  );
}
