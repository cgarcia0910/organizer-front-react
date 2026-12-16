import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSendConfirmation } from './useSendConfirmation';
import { useThread } from './useThread';

afterEach(() => vi.unstubAllGlobals());

describe('useSendConfirmation', () => {
  it('hace POST a /ai/chat/confirm, no añade mensajes y devuelve el resultado', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ approved: true, thread_id: 't1' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const client = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(
      () => ({ send: useSendConfirmation('t1'), thread: useThread('t1') }),
      { wrapper },
    );

    let approved: boolean | undefined;
    await act(async () => {
      const reply = await result.current.send.mutateAsync('Sí');
      approved = reply.approved;
    });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/ai/chat/confirm');
    expect(JSON.parse(init.body as string)).toEqual({
      threadId: 't1',
      confirmation: 'Sí',
    });
    expect(approved).toBe(true);
    await waitFor(() => expect(result.current.thread.data).toEqual([]));
  });
});
