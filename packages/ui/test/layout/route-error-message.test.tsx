import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RouteErrorMessage } from '../../src/layout/route-error-message.tsx';

afterEach(cleanup);

describe('RouteErrorMessage', () => {
  it('tells an unknown route apart and links back home', () => {
    render(<RouteErrorMessage notFound homeLink={<a href="/">Back home</a>} />);

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back home' }).getAttribute('href')).toBe('/');
  });

  it('reports an unexpected error', () => {
    render(<RouteErrorMessage notFound={false} homeLink={<a href="/">Back home</a>} />);

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeTruthy();
  });
});
