import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ShareDialog,
  type ShareDialogProps,
  type SharePerson,
} from '../../src/components/share-dialog.tsx';

afterEach(cleanup);

type Level = 'viewer' | 'editor';

const person = (id: string, name: string): SharePerson => ({
  id,
  name,
  email: `${name.toLowerCase()}@example.com`,
  avatarSeed: id,
});

const ada = person('ada', 'Ada');
const grace = person('grace', 'Grace');
const linus = person('linus', 'Linus');

function renderDialog(overrides: Partial<ShareDialogProps<Level>> = {}) {
  const props: ShareDialogProps<Level> = {
    open: true,
    onOpenChange: vi.fn(),
    title: 'Share “Work”',
    currentPersonId: ada.id,
    owner: ada,
    ownerLabel: 'Owner',
    members: [{ person: grace, level: 'viewer' }],
    levels: [
      { value: 'viewer', label: 'Viewer', description: 'Can view' },
      { value: 'editor', label: 'Editor', description: 'Can view and edit' },
    ],
    canManage: true,
    search: '',
    onSearchChange: vi.fn(),
    searchResults: undefined,
    onAdd: vi.fn(),
    onChangeLevel: vi.fn(),
    onRemove: vi.fn(),
    ...overrides,
  };
  render(<ShareDialog {...props} />);
  return props;
}

const openMenu = (name: string | RegExp) =>
  fireEvent.keyDown(screen.getByRole('button', { name }), { key: 'Enter' });

describe('ShareDialog', () => {
  it('lists the owner, then every share with its level', () => {
    renderDialog();

    const list = screen.getByRole('list', { name: 'People with access' });
    const rows = within(list).getAllByRole('listitem');
    expect(rows.map((row) => row.textContent)).toEqual([
      'AdaYouada@example.comOwner',
      'Gracegrace@example.comViewer',
    ]);
  });

  it('adds a found person at the lowest level, leaving out who already has access', () => {
    const props = renderDialog({ search: 'a', searchResults: [ada, grace, linus] });

    const results = screen.getByRole('list', { name: 'Matching people' });
    expect(within(results).getAllByRole('listitem')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Add Linus' }));

    expect(props.onAdd).toHaveBeenCalledWith(linus, 'viewer');
  });

  it('changes a level and removes access', async () => {
    const props = renderDialog();

    openMenu('Access of Grace: Viewer');
    fireEvent.click(await screen.findByRole('menuitemradio', { name: /Editor/ }));
    expect(props.onChangeLevel).toHaveBeenCalledWith(grace.id, 'editor');

    openMenu('Access of Grace: Viewer');
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Remove access' }));
    expect(props.onRemove).toHaveBeenCalledWith(grace.id);
  });

  it('lets people without management rights only read the list, or leave', async () => {
    const props = renderDialog({
      canManage: false,
      currentPersonId: grace.id,
      members: [
        { person: grace, level: 'viewer' },
        { person: linus, level: 'editor' },
      ],
    });

    expect(screen.queryByPlaceholderText('Add people by name or email')).toBeNull();
    expect(screen.queryByRole('button', { name: /Access of Linus/ })).toBeNull();
    openMenu('Viewer');
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Leave' }));
    expect(props.onRemove).toHaveBeenCalledWith(grace.id);
  });

  it('tells when the owner account is gone', () => {
    renderDialog({ owner: null });

    expect(screen.getByText("The owner's account no longer exists.")).toBeTruthy();
  });
});
