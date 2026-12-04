import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { EntityAvatar } from '../../src/components/entity-avatar.tsx';

afterEach(cleanup);

/** React's generated ids differ between renders; the picture must not. */
const withoutIds = (html: string) => html.replaceAll(/_r_\w+_/g, 'id');

describe('EntityAvatar', () => {
  it('renders a generated svg at the requested size', () => {
    const { container } = render(<EntityAvatar name="Ada Lovelace" size={40} />);

    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('width')).toBe('40');
    const root = container.querySelector('[data-slot="entity-avatar"]') as HTMLElement;
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.style.width).toBe('40px');
  });

  it('is deterministic for a name and differs between names', () => {
    const first = withoutIds(render(<EntityAvatar name="Ada" />).container.innerHTML);
    cleanup();
    const again = withoutIds(render(<EntityAvatar name="Ada" />).container.innerHTML);
    cleanup();
    const other = withoutIds(render(<EntityAvatar name="Grace" />).container.innerHTML);

    expect(again).toBe(first);
    expect(other).not.toBe(first);
  });

  it('is an image with a name when labelled', () => {
    render(<EntityAvatar name="Ada" label="Ada Lovelace" ring />);

    const image = screen.getByRole('img', { name: 'Ada Lovelace' });
    expect(image.className).toContain('ring-2');
  });

  it('shows the uploaded picture instead of the generated one', () => {
    const { container } = render(
      <EntityAvatar name="seed" imageUrl="http://core.test/files/abc" label="Ada" />,
    );
    expect(container.querySelector('img')?.getAttribute('src')).toBe('http://core.test/files/abc');
    expect(container.querySelector('svg')).toBeNull();
  });
});
