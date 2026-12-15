import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { useThread } from './useThread';

function setup() {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe('useThread', () => {
  it('empieza con una lista vacía', () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useThread('t1'), { wrapper });

    expect(result.current.data).toEqual([]);
  });

  it('addMessage añade el mensaje al final', async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useThread('t1'), { wrapper });

    act(() =>
      result.current.addMessage({ id: '1', role: 'user', text: 'Hola' }),
    );

    await waitFor(() =>
      expect(result.current.data).toEqual([
        { id: '1', role: 'user', text: 'Hola' },
      ]),
    );
  });

  it('addMessage no duplica un mensaje con el mismo id', async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useThread('t1'), { wrapper });

    act(() =>
      result.current.addMessage({ id: '1', role: 'user', text: 'Hola' }),
    );
    act(() =>
      result.current.addMessage({ id: '1', role: 'user', text: 'Hola' }),
    );

    await waitFor(() => expect(result.current.data).toHaveLength(1));
  });

  it('updateMessage fusiona los cambios en el mensaje', async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useThread('t1'), { wrapper });

    act(() =>
      result.current.addMessage({ id: '1', role: 'agent', text: 'Cargando' }),
    );
    act(() => result.current.updateMessage('1', { text: 'Listo' }));

    await waitFor(() =>
      expect(result.current.data).toEqual([
        { id: '1', role: 'agent', text: 'Listo' },
      ]),
    );
  });

  it('los hilos distintos tienen listas separadas', async () => {
    const { wrapper } = setup();
    const a = renderHook(() => useThread('a'), { wrapper });
    const b = renderHook(() => useThread('b'), { wrapper });

    act(() =>
      a.result.current.addMessage({ id: '1', role: 'user', text: 'Solo en a' }),
    );

    await waitFor(() => expect(a.result.current.data).toHaveLength(1));
    expect(b.result.current.data).toEqual([]);
  });
});
