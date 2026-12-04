import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Mascot } from '../../src/mascot/mascot.tsx';
import { destroy, mountAvatar, update } from '../support/mock-open-bot-avatar.ts';

vi.mock('open-bot-avatar/dom', () => import('../support/mock-open-bot-avatar.ts'));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Mascot', () => {
  it('mounts the bundled definition into a square host', () => {
    const { container } = render(<Mascot size={48} color="white" label="Ismou" />);

    const host = container.querySelector('[data-slot="mascot"]') as HTMLElement;
    expect(host.style.width).toBe('48px');
    expect(host.style.height).toBe('48px');
    expect(mountAvatar).toHaveBeenCalledTimes(1);
    const [mountedHost, options] = mountAvatar.mock.calls[0] ?? [];
    expect(mountedHost).toBe(host);
    expect(options).toMatchObject({
      color: 'white',
      label: 'Ismou',
      followPointer: true,
      still: false,
      definition: { version: 1, name: 'Mascot' },
    });
  });

  it('updates colors in place and destroys on unmount', () => {
    const { rerender, unmount } = render(<Mascot size={32} />);

    rerender(<Mascot size={32} color="red" />);
    expect(update).toHaveBeenLastCalledWith(expect.objectContaining({ color: 'red' }));
    expect(mountAvatar).toHaveBeenCalledTimes(1);

    unmount();
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it('renders while thinking without crashing', () => {
    const { container, rerender } = render(<Mascot size={32} thinking />);
    rerender(<Mascot size={32} thinking={false} />);

    expect(container.querySelector('[data-slot="mascot"]')).not.toBeNull();
  });
});
