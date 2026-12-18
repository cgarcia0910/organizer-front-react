import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSendAttachment } from './useSendAttachment';
import { useThread } from './useThread';

afterEach(() => vi.unstubAllGlobals());

describe('useSendAttachment', () => {
  it('hace POST a /ai/chat/upload con el fichero y el threadId, y añade la respuesta', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            thread_id: 't1',
            status: 'completed',
            message: 'Imagen procesada.',
            pending_action: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const client = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(
      () => ({ send: useSendAttachment('t1'), thread: useThread('t1') }),
      { wrapper },
    );

    const file = new File(['x'], 'datos.csv', { type: 'text/csv' });
    await act(async () => {
      await result.current.send.mutateAsync(file);
    });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/ai/chat/upload');
    expect(init.method).toBe('POST');
    const form = init.body as FormData;
    expect(form.get('file')).toBeInstanceOf(File);
    expect(form.get('threadId')).toBe('t1');

    await waitFor(() =>
      expect(result.current.thread.data).toEqual([
        expect.objectContaining({ role: 'agent', text: 'Imagen procesada.' }),
      ]),
    );
  });
});
