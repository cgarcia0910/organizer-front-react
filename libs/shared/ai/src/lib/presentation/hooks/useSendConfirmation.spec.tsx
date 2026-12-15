import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSendConfirmation } from './useSendConfirmation';
import { useThread } from './useThread';

afterEach(() => vi.unstubAllGlobals());

describe('useSendConfirmation', () => {
  it('hace POST a /ai/chat/confirm con threadId y confirmation', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ id: 'c1', role: 'user', text: 'Sí' }), {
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

    await act(async () => {
      await result.current.send.mutateAsync('Sí');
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
    await waitFor(() =>
      expect(result.current.thread.data).toEqual([
        { id: 'c1', role: 'user', text: 'Sí' },
      ]),
    );
  });
});
