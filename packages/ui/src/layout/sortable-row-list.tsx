import { useSharedMessages } from '@ismou-workspace/translations/react';
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DotsSixVerticalIcon } from '@phosphor-icons/react';
import * as React from 'react';
import { cn } from '../lib/cn.ts';
import { RowList, RowListItem, type RowListItemProps, type RowListProps } from './row-list.tsx';

/** What a row tells its list: its name, for the handle and the announcements. */
const SortableLabels = React.createContext<Map<string, string> | null>(null);

export interface SortableRowListProps extends Omit<RowListProps, 'children'> {
  /** The ids of the rows, in their order. */
  ids: string[];
  /** Names of the rows by id: what the handles say and what screen readers hear. */
  labels: Record<string, string>;
  /** The new order, once a row is dropped elsewhere (or moved with the keyboard). */
  onReorder: (ids: string[]) => void;
  /** Rows stay put, e.g. while the list is filtered or for who may not reorder it. */
  disabled?: boolean;
  children: React.ReactNode;
}

/**
 * A `RowList` whose rows (`SortableRowListItem`) are put in order by their handle: dragged with
 * the pointer, or picked up with Space or Enter and moved with the arrow keys.
 */
export function SortableRowList({
  ids,
  labels,
  onReorder,
  disabled = false,
  children,
  ...props
}: SortableRowListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const t = useSharedMessages().ui.sortableRowList;
  const labelMap = React.useMemo(() => new Map(Object.entries(labels)), [labels]);
  const nameOf = (id: string | number) => labelMap.get(String(id)) ?? t.row;
  const placeOf = (id: string | number) => ids.indexOf(String(id)) + 1;

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => t.pickedUp(nameOf(active.id)),
          onDragOver: ({ active, over }) =>
            over ? t.at(nameOf(active.id), placeOf(over.id), ids.length) : '',
          onDragEnd: ({ active, over }) =>
            over
              ? t.droppedAt(nameOf(active.id), placeOf(over.id), ids.length)
              : t.dropped(nameOf(active.id)),
          onDragCancel: ({ active }) => t.cancelled(nameOf(active.id)),
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={disabled}>
        <SortableLabels.Provider value={disabled ? null : labelMap}>
          <RowList {...props}>{children}</RowList>
        </SortableLabels.Provider>
      </SortableContext>
    </DndContext>
  );
}

export interface SortableRowListItemProps extends RowListItemProps {
  /** One of the list's `ids`. */
  id: string;
}

/**
 * A row of a `SortableRowList`: its handle comes first, the row's content after it. It keeps the
 * `ref` it is given (an `EntityMenu` around it passes its trigger's) alongside dnd-kit's own.
 */
export function SortableRowListItem({
  id,
  ref,
  className,
  style,
  children,
  ...props
}: SortableRowListItemProps) {
  const labels = React.useContext(SortableLabels);
  const t = useSharedMessages().ui.sortableRowList;
  const name = labels?.get(id);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: !labels });
  // The ref given may be new at every render (Radix composes one per render): reading it through
  // a ref keeps the row's own ref stable, so dnd-kit never loses the row in the middle of a drag.
  const givenRef = React.useRef(ref);
  givenRef.current = ref;
  const composedRef = React.useCallback(
    (node: HTMLLIElement | null) => {
      setNodeRef(node);
      const given = givenRef.current;
      if (typeof given === 'function') given(node);
      else if (given) given.current = node;
    },
    [setNodeRef],
  );

  return (
    <RowListItem
      {...props}
      ref={composedRef}
      style={{ ...style, transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && 'relative z-10 bg-background shadow-lg', className)}
    >
      {labels && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          aria-label={name === undefined ? t.moveRow : t.move(name)}
          className="flex shrink-0 cursor-grab touch-none items-center self-stretch rounded-md pl-2 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing [&_svg]:size-4"
          {...attributes}
          {...listeners}
        >
          <DotsSixVerticalIcon weight="bold" />
        </button>
      )}
      {children}
    </RowListItem>
  );
}
