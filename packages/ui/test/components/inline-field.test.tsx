import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InlineField } from '../../src/components/inline-field.tsx';

afterEach(cleanup);

function open(name: RegExp) {
  fireEvent.click(screen.getByRole('button', { name }));
  return screen.getByRole('textbox', { name: 'Email' }) as HTMLInputElement;
}

describe('InlineField', () => {
  it('shows the value as a button named by its label', () => {
    render(<InlineField label="Email" value="ada@example.com" onCommit={() => {}} />);

    expect(screen.getByRole('button', { name: 'Email ada@example.com' })).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('shows the placeholder when empty', () => {
    render(<InlineField label="Phone" value="" placeholder="Add a phone" onCommit={() => {}} />);

    expect(screen.getByRole('button', { name: 'Phone Add a phone' })).toBeTruthy();
  });

  it('turns into a labelled input on click and commits on Enter', async () => {
    const onCommit = vi.fn();
    render(<InlineField label="Email" type="email" value="ada@example.com" onCommit={onCommit} />);

    const input = open(/Email/);
    expect(input.type).toBe('email');
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, { target: { value: 'ada@lovelace.dev' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull());
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith('ada@lovelace.dev');
  });

  it('edits several lines when multiline: Enter breaks the line, Ctrl + Enter commits', async () => {
    const onCommit = vi.fn();
    render(<InlineField label="Note" multiline value="" onCommit={onCommit} />);

    fireEvent.click(screen.getByRole('button', { name: /Note/ }));
    const area = screen.getByRole('textbox', { name: 'Note' });
    expect(area.tagName).toBe('TEXTAREA');
    fireEvent.change(area, { target: { value: 'First line\nSecond line' } });
    fireEvent.keyDown(area, { key: 'Enter' });
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.keyDown(area, { key: 'Enter', ctrlKey: true });

    await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull());
    expect(onCommit).toHaveBeenCalledWith('First line\nSecond line');
  });

  it('opens on keyboard focus', () => {
    render(<InlineField label="Email" value="ada@example.com" onCommit={() => {}} />);

    act(() => screen.getByRole('button').focus());

    expect(screen.getByRole('textbox', { name: 'Email' })).toBeTruthy();
  });

  it('commits on blur', async () => {
    const onCommit = vi.fn();
    render(<InlineField label="Email" value="" onCommit={onCommit} />);

    const input = open(/Email/);
    fireEvent.change(input, { target: { value: 'grace@example.com' } });
    fireEvent.blur(input);

    await waitFor(() => expect(onCommit).toHaveBeenCalledWith('grace@example.com'));
  });

  it('cancels on Escape without committing', async () => {
    const onCommit = vi.fn();
    render(<InlineField label="Email" value="ada@example.com" onCommit={onCommit} />);

    const input = open(/Email/);
    fireEvent.change(input, { target: { value: 'changed' } });
    fireEvent.keyDown(input, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull());
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Email ada@example.com' })).toBeTruthy();
  });

  it('does not commit an unchanged value', async () => {
    const onCommit = vi.fn();
    render(<InlineField label="Email" value="ada@example.com" onCommit={onCommit} />);

    fireEvent.keyDown(open(/Email/), { key: 'Enter' });

    await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull());
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('stays read-only with a spinner while an async commit is pending', async () => {
    let resolve: () => void = () => {};
    const onCommit = vi.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        }),
    );
    render(<InlineField label="Email" value="" onCommit={onCommit} />);

    const input = open(/Email/);
    fireEvent.change(input, { target: { value: 'ada@example.com' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => expect(input.readOnly).toBe(true));
    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();

    fireEvent.blur(input);
    expect(onCommit).toHaveBeenCalledTimes(1);

    await act(async () => resolve());
    await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull());
  });

  it('keeps the draft open when the commit fails, and shows the error', async () => {
    const onCommit = vi.fn(() => Promise.reject(new Error('taken')));
    const { rerender } = render(<InlineField label="Email" value="" onCommit={onCommit} />);

    const input = open(/Email/);
    fireEvent.change(input, { target: { value: 'ada@example.com' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(input.readOnly).toBe(false));

    rerender(<InlineField label="Email" value="" error="Already used" onCommit={onCommit} />);

    const stillOpen = screen.getByRole('textbox', { name: 'Email' }) as HTMLInputElement;
    expect(stillOpen.value).toBe('ada@example.com');
    expect(stillOpen.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Already used').id).toBe(stillOpen.getAttribute('aria-describedby'));
  });

  it('cannot be edited when disabled', () => {
    render(<InlineField label="Email" value="ada@example.com" disabled onCommit={() => {}} />);

    fireEvent.click(screen.getByRole('button'));

    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('reports Escape and edit mode changes to the caller', async () => {
    const onCancel = vi.fn();
    const onEditingChange = vi.fn();
    render(
      <InlineField
        label="Email"
        value="ada@example.com"
        onCommit={() => {}}
        onCancel={onCancel}
        onEditingChange={onEditingChange}
      />,
    );

    const input = open(/Email/);
    expect(onEditingChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(input, { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull());
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onEditingChange).toHaveBeenLastCalledWith(false);
  });
});
