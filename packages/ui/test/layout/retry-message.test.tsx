import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RetryMessage } from '../../src/layout/retry-message.tsx';

afterEach(cleanup);

describe('RetryMessage', () => {
  it('names what is unreachable, explains why and retries on demand', () => {
    const onRetry = vi.fn();
    render(
      <RetryMessage serviceName="Ismou" error={new Error('Network down.')} onRetry={onRetry} />,
    );

    expect(screen.getByRole('heading', { name: 'Unable to reach Ismou' })).toBeTruthy();
    expect(screen.getByText('Network down.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
