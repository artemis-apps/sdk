import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Button } from '../../src/components/button.tsx';

afterEach(cleanup);

describe('Button', () => {
  it('renders a native button with the default variant and size', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });

    expect(button.tagName).toBe('BUTTON');
    expect(button.dataset.slot).toBe('button');
    expect(button.dataset.variant).toBe('default');
    expect(button.className).toContain('primary-texture');
    expect(button.className).toContain('h-9');
  });

  it('applies the requested variant and size', () => {
    render(
      <Button variant="destructive" size="sm">
        Delete
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Delete' });

    expect(button.dataset.variant).toBe('destructive');
    expect(button.className).toContain('bg-danger');
    expect(button.className).toContain('h-8');
    expect(button.className).not.toContain('primary-texture');
  });

  it('lets a caller class override a variant class', () => {
    render(<Button className="h-12">Tall</Button>);

    const className = screen.getByRole('button', { name: 'Tall' }).className;
    expect(className).toContain('h-12');
    expect(className).not.toContain('h-9');
  });

  it('renders its child element instead of a button with asChild', () => {
    render(
      <Button asChild variant="outline">
        <a href="/apps">Apps</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Apps' });

    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/apps');
    expect(link.dataset.slot).toBe('button');
    expect(link.className).toContain('border');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
