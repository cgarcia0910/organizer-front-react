import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSendText } from './useSendText';
import { useThread } from './useThread';

afterEach(() => vi.unstubAllGlobals());

function setup(threadId?: string, onThreadId?: (id: string) => void) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(
    () => ({
      send: useSendText(threadId, { onThreadId }),
      thread: useThread(threadId),
    }),
    { wrapper },
  );
}

function stubReply(body: unknown, status = 200) {
  const fetchMock = vi.fn(
    async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const reply = {
  thread_id: 't1',
  status: 'completed',
  message: 'Respuesta',
  pending_action: null,
};

describe('useSendText', () => {
  it('hace POST a /ai/chat con threadId y message', async () => {
    const fetchMock = stubReply(reply);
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
      message: 'Hola',
    });
  });

  it('mapea la respuesta del contrato a un mensaje del agente', async () => {
    stubReply(reply);
    const { result } = setup('t1');

    await act(async () => {
      await result.current.send.mutateAsync('Hola');
    });

    await waitFor(() => {
      expect(result.current.thread.data).toHaveLength(1);
      expect(result.current.thread.data[0]).toMatchObject({
        role: 'agent',
        text: 'Respuesta',
      });
    });
  });

  it('avisa del hilo cuando el servidor devuelve un thread_id distinto', async () => {
    stubReply({ ...reply, thread_id: 't9' });
    const onThreadId = vi.fn();
    const { result } = setup(undefined, onThreadId);

    await act(async () => {
      await result.current.send.mutateAsync('Hola');
    });

    expect(onThreadId).toHaveBeenCalledWith('t9');
  });

  it('una respuesta de error deja la mutación en error y no añade mensajes', async () => {
    stubReply('', 500);
    const { result } = setup('t1');

    await act(async () => {
      await result.current.send.mutateAsync('Hola').catch(() => undefined);
    });

    await waitFor(() => expect(result.current.send.isError).toBe(true));
    expect(result.current.thread.data).toEqual([]);
  });
});
