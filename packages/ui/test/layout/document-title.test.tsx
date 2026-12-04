import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DocumentTitle, documentTitle } from '../../src/layout/document-title.tsx';
import { PageHeader } from '../../src/layout/page-header.tsx';

afterEach(cleanup);

describe('documentTitle', () => {
  it('names the page, then the app; just the app on its own page', () => {
    expect(documentTitle('Drive', 'Projects')).toBe('Projects | Drive · Ismou');
    expect(documentTitle('Contacts', 'Contacts')).toBe('Contacts · Ismou');
    expect(documentTitle('Drive')).toBe('Drive · Ismou');
  });
});

describe('DocumentTitle', () => {
  it('titles the tab after the page header shown, and gives the old title back', () => {
    document.title = 'Before';
    const { rerender, unmount } = render(
      <DocumentTitle appName="Drive">
        <PageHeader title="Projects" />
      </DocumentTitle>,
    );
    expect(document.title).toBe('Projects | Drive · Ismou');

    rerender(
      <DocumentTitle appName="Drive">
        <p>No header</p>
      </DocumentTitle>,
    );
    expect(document.title).toBe('Drive · Ismou');

    unmount();
    expect(document.title).toBe('Before');
  });
});
