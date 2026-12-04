import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ErrorAlert } from '../../src/components/error-alert.tsx';

afterEach(cleanup);

describe('ErrorAlert', () => {
  it('shows the title and the error message', () => {
    render(<ErrorAlert title="Unable to save" error={new Error('Network down')} />);

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Unable to save');
    expect(alert.textContent).toContain('Network down');
  });

  it('renders nothing without an error', () => {
    const { container } = render(<ErrorAlert title="Unable to save" error={null} />);

    expect(container.innerHTML).toBe('');
  });
});
