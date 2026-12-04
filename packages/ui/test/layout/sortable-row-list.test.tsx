import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EntityMenu } from '../../src/components/entity-menu.tsx';
import { SortableRowList, SortableRowListItem } from '../../src/layout/sortable-row-list.tsx';

afterEach(cleanup);

const LABELS = { a: 'Alpha', b: 'Beta' };

function renderList({ disabled = false } = {}) {
  return render(
    <SortableRowList ids={['a', 'b']} labels={LABELS} onReorder={vi.fn()} disabled={disabled}>
      {Object.entries(LABELS).map(([id, label]) => (
        <EntityMenu
          key={id}
          label={`Actions for ${label}`}
          actions={[{ id: 'open', label: 'Open', onSelect: () => {} }]}
        >
          <SortableRowListItem id={id}>{label}</SortableRowListItem>
        </EntityMenu>
      ))}
    </SortableRowList>,
  );
}

describe('SortableRowList', () => {
  it('gives each row a handle named after it', () => {
    renderList();

    expect(screen.getByRole('button', { name: 'Move Alpha' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Move Beta' })).toBeDefined();
  });

  it('hands the row to the ref it is given too, like the one an EntityMenu passes', () => {
    const ref = vi.fn();

    render(
      <SortableRowList ids={['a']} labels={LABELS} onReorder={vi.fn()}>
        <SortableRowListItem id="a" ref={ref}>
          Alpha
        </SortableRowListItem>
      </SortableRowList>,
    );

    expect(ref).toHaveBeenCalledWith(screen.getByRole('listitem'));
  });

  it('moves a row inside an EntityMenu, whose trigger passes the row a ref of its own', async () => {
    renderList();

    fireEvent.keyDown(screen.getByRole('button', { name: 'Move Alpha' }), { code: 'Space' });

    // Only rows dnd-kit can measure (their element reached it) have a place to announce.
    expect(await screen.findByText('Alpha is at place 1 of 2.')).toBeDefined();
  });

  it('shows no handles while disabled', () => {
    renderList({ disabled: true });

    expect(screen.queryByRole('button', { name: /^Move/ })).toBeNull();
  });
});
