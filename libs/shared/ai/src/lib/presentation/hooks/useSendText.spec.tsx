import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSendText } from './useSendText';
import { useThread } from './useThread';

afterEach(() => vi.unstubAllGlobals());

function setup(threadId?: string) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(
    () => ({ send: useSendText(threadId), thread: useThread(threadId) }),
    { wrapper },
  );
  return hook;
}

describe('useSendText', () => {
  it('hace POST a /ai/chat con el texto y el threadId', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({ id: 'm1', role: 'agent', text: 'Respuesta' }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { result } = setup('t1');

    await act(async () => {
      await result.current.send.mutateAsync('Hola');
    });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/ai/chat');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      threadId: 't1',
      content: 'Hola',
    });
  });

  it('añade al hilo el mensaje devuelto por el servidor', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ id: 'm1', role: 'agent', text: 'Respuesta' }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            },
          ),
      ),
    );
    const { result } = setup('t1');

    await act(async () => {
      await result.current.send.mutateAsync('Hola');
    });

    await waitFor(() =>
      expect(result.current.thread.data).toEqual([
        { id: 'm1', role: 'agent', text: 'Respuesta' },
      ]),
    );
  });

  it('una respuesta de error deja la mutación en error y no añade mensajes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 500 })),
    );
    const { result } = setup('t1');

    await act(async () => {
      await result.current.send.mutateAsync('Hola').catch(() => undefined);
    });

    await waitFor(() => expect(result.current.send.isError).toBe(true));
    expect(result.current.thread.data).toEqual([]);
  });
});
