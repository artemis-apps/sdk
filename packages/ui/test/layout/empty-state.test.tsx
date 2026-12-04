import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Button } from '../../src/components/button.tsx';
import { EmptyState } from '../../src/layout/empty-state.tsx';

afterEach(cleanup);

describe('EmptyState', () => {
  it('renders the title, description, icon and action', () => {
    render(
      <EmptyState
        icon={<svg data-testid="icon" />}
        title="No apps yet"
        description="Enroll an app to see it here."
        action={<Button>Enroll an app</Button>}
      />,
    );

    expect(screen.getByRole('heading', { name: 'No apps yet' })).toBeTruthy();
    expect(screen.getByText('Enroll an app to see it here.')).toBeTruthy();
    expect(screen.getByTestId('icon')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Enroll an app' })).toBeTruthy();
  });

  it('renders only the title when nothing else is given', () => {
    const { container } = render(<EmptyState title="Nothing here" />);

    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeTruthy();
    expect(container.querySelectorAll('p')).toHaveLength(0);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('has a frameless, airy variant with an optional illustration', () => {
    const { container } = render(
      <EmptyState
        variant="plain"
        illustration={<div data-testid="illustration" />}
        icon={<svg data-testid="icon" />}
        title="No one matches"
      />,
    );

    const root = container.querySelector('[data-slot="empty-state"]') as HTMLElement;
    expect(root.dataset.variant).toBe('plain');
    expect(root.className).not.toContain('border');
    expect(screen.getByTestId('illustration')).toBeTruthy();
    expect(screen.queryByTestId('icon')).toBeNull();
  });
});
