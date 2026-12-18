import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { activeThreadKey, receiveReply, threadKey } from './useThread';
import type { AiMessage } from '../../domain/entities/ai-message';

const msg = (id: string, text = id): AiMessage => ({
  id,
  role: 'agent',
  text,
});

describe('receiveReply', () => {
  it('traslada los mensajes de "new" al primer thread_id y elimina "new"', () => {
    const client = new QueryClient();
    client.setQueryData(threadKey(), [msg('local-1', 'Hola')]);

    receiveReply(client, undefined, { threadId: 't1', message: msg('a1') });

    expect(client.getQueryData(threadKey('t1'))).toEqual([
      msg('local-1', 'Hola'),
      msg('a1'),
    ]);
    expect(client.getQueryData(threadKey())).toBeUndefined();
  });

  it('añade la respuesta a la clave del thread_id recibido, no a la de la petición', () => {
    const client = new QueryClient();
    client.setQueryData(threadKey('t1'), []);

    receiveReply(client, undefined, { threadId: 't2', message: msg('a1') });

    expect(client.getQueryData(threadKey('t2'))).toEqual([msg('a1')]);
    expect(client.getQueryData(threadKey('t1'))).toEqual([]);
  });

  it('no duplica un mensaje ya presente', () => {
    const client = new QueryClient();
    client.setQueryData(threadKey('t1'), [msg('a1')]);

    receiveReply(client, 't1', { threadId: 't1', message: msg('a1') });

    expect(client.getQueryData(threadKey('t1'))).toEqual([msg('a1')]);
  });

  it('notifica el hilo solo cuando cambia respecto al enviado', () => {
    const client = new QueryClient();
    const onThreadId = vi.fn();

    receiveReply(client, 't1', { threadId: 't1' }, onThreadId);
    expect(onThreadId).not.toHaveBeenCalled();

    receiveReply(client, undefined, { threadId: 't7' }, onThreadId);
    expect(onThreadId).toHaveBeenCalledWith('t7');
  });

  it('una confirmación sin mensaje solo fija el hilo', () => {
    const client = new QueryClient();
    client.setQueryData(threadKey('t1'), [msg('a1')]);

    receiveReply(client, 't1', { threadId: 't1' });

    expect(client.getQueryData(threadKey('t1'))).toEqual([msg('a1')]);
  });
});

describe('hilo activo', () => {
  it('guarda el primer thread_id recibido si no hay hilo activo', () => {
    const client = new QueryClient();

    receiveReply(client, undefined, { threadId: 'up1', message: msg('a1') });

    expect(client.getQueryData(activeThreadKey)).toBe('up1');
  });

  it('no sustituye un hilo activo ya guardado', () => {
    const client = new QueryClient();
    client.setQueryData(activeThreadKey, 't1');

    receiveReply(client, 't1', { threadId: 't2', message: msg('a2') });

    expect(client.getQueryData(activeThreadKey)).toBe('t1');
  });
});
