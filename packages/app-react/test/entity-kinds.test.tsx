import { CORE_API_PATHS, type EntityKind, fillPath } from '@ismou-workspace/contracts';
import { ApiError, createQueryClient } from '@ismou-workspace/web-kit';
import { stubFetch } from '@ismou-workspace/web-kit/testing';
import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  contentDispositionFileName,
  fetchKindTemplate,
  relayed,
} from '../src/entities/entities.api.ts';
import { useEntityKinds } from '../src/entities/use-entities.ts';

const DOCUMENT: EntityKind = {
  appId: 'office',
  appName: 'Office',
  kind: 'document',
  iconUrl: 'http://office.test/icons/document.svg',
  hasTemplate: true,
};

const KINDS = relayed(fillPath(CORE_API_PATHS.entityKinds, { type: 'drive.item' }));
const TEMPLATE = relayed(
  fillPath(CORE_API_PATHS.entityKindTemplate, {
    type: 'drive.item',
    appId: 'office',
    kind: 'document',
  }),
);

function wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={createQueryClient()}>{children}</QueryClientProvider>;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('entity kinds', () => {
  it('lists the kinds the apps support through the relay', async () => {
    stubFetch({ [`GET ${KINDS}`]: () => Response.json({ kinds: [DOCUMENT] }) });

    const { result } = renderHook(() => useEntityKinds('drive.item'), { wrapper });

    expect(result.current).toEqual([]);
    await waitFor(() => expect(result.current).toEqual([DOCUMENT]));
  });

  it('has none when the core can’t tell', async () => {
    const fetchMock = stubFetch({
      [`GET ${KINDS}`]: () => Response.json({ error: { message: 'Not found.' } }, { status: 404 }),
    });

    const { result } = renderHook(() => useEntityKinds('drive.item'), { wrapper });

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current).toEqual([]);
  });
});

describe('kind templates', () => {
  it('fetches the template in the language spoken, named as the app names it', async () => {
    const fetchMock = stubFetch({
      [`GET ${TEMPLATE}`]: () =>
        new Response('blank', {
          headers: {
            'content-type': 'application/vnd.oasis.opendocument.text',
            'content-disposition': `attachment; filename="Document.odt"; filename*=UTF-8''Document%20vierge.odt`,
          },
        }),
    });

    const file = await fetchKindTemplate('drive.item', 'office', 'document', 'fr');

    expect(file.name).toBe('Document vierge.odt');
    expect(file.type).toBe('application/vnd.oasis.opendocument.text');
    expect(await file.text()).toBe('blank');
    const url = new URL(String(fetchMock.mock.lastCall?.[0]), 'http://web.test');
    expect(url.searchParams.get('locale')).toBe('fr');
  });

  it('names it after the kind when the app gives no name', async () => {
    stubFetch({ [`GET ${TEMPLATE}`]: () => new Response('blank') });

    const file = await fetchKindTemplate('drive.item', 'office', 'document', 'en');

    expect(file.name).toBe('document');
  });

  it('fails with the core’s reason', async () => {
    stubFetch({
      [`GET ${TEMPLATE}`]: () =>
        Response.json({ error: { message: 'Office is unreachable.' } }, { status: 502 }),
    });

    const failure = fetchKindTemplate('drive.item', 'office', 'document', 'en');

    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toThrow('Office is unreachable.');
  });
});

describe('content disposition file names', () => {
  it.each([
    ['attachment; filename="report.docx"', 'report.docx'],
    ['attachment; filename=report.docx', 'report.docx'],
    ['inline; filename="say \\"hi\\".txt"', 'say "hi".txt'],
    [`attachment; filename="r_sum_.docx"; filename*=UTF-8''r%C3%A9sum%C3%A9.docx`, 'résumé.docx'],
    [`attachment; filename="fallback.docx"; filename*=UTF-8''%E0%A4%A.docx`, 'fallback.docx'],
    ['attachment', undefined],
    [null, undefined],
  ])('reads %s', (header, name) => {
    expect(contentDispositionFileName(header)).toBe(name);
  });
});
