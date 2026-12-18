import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSendConfirmation } from './useSendConfirmation';
import { useThread } from './useThread';

afterEach(() => vi.unstubAllGlobals());

function setup(thread = 't1') {
  const fetchMock = vi.fn(
    async () =>
      new Response(JSON.stringify({ approved: true, thread_id: thread }), {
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
  return { fetchMock, wrapper };
}

describe('useSendConfirmation', () => {
  it('hace POST a /ai/chat/confirm con approved y thread_id, no añade mensajes y devuelve el resultado', async () => {
    const { fetchMock, wrapper } = setup();
    const { result } = renderHook(
      () => ({ send: useSendConfirmation('t1'), thread: useThread('t1') }),
      { wrapper },
    );

    let approved: boolean | undefined;
    await act(async () => {
      const reply = await result.current.send.mutateAsync(true);
      approved = reply.approved;
    });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/ai/chat/confirm');
    expect(JSON.parse(init.body as string)).toEqual({
      approved: true,
      thread_id: 't1',
    });
    expect(approved).toBe(true);
    await waitFor(() => expect(result.current.thread.data).toEqual([]));
  });

  it.each([true, false])('envía approved=%s', async (value) => {
    const { fetchMock, wrapper } = setup();
    const { result } = renderHook(() => useSendConfirmation('t1'), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(value);
    });

    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(JSON.parse(init.body as string)).toEqual({
      approved: value,
      thread_id: 't1',
    });
  });
});

describe('useSendConfirmation con mensaje de respuesta', () => {
  it('añade al hilo el mensaje que devuelve confirm', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            approved: true,
            thread_id: 't1',
            status: 'completed',
            message: 'Profesor creado',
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
      () => ({ send: useSendConfirmation('t1'), thread: useThread('t1') }),
      { wrapper },
    );

    await act(async () => {
      await result.current.send.mutateAsync(true);
    });

    await waitFor(() =>
      expect(result.current.thread.data).toEqual([
        expect.objectContaining({ role: 'agent', text: 'Profesor creado' }),
      ]),
    );
  });
});
