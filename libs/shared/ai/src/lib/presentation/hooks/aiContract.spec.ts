import { describe, expect, it } from 'vitest';
import { toChatReply, toConfirmReply } from './aiContract';

describe('toChatReply', () => {
  it('mapea message a un mensaje del agente y thread_id a threadId', () => {
    const reply = toChatReply({
      thread_id: 'eb71',
      status: 'completed',
      message: '¡Hola!',
      pending_action: null,
    });

    expect(reply.threadId).toBe('eb71');
    expect(reply.message).toMatchObject({ role: 'agent', text: '¡Hola!' });
    expect(reply.message.id).toEqual(expect.any(String));
    expect(reply.pendingAction).toBeNull();
  });

  it('genera un id distinto para cada respuesta', () => {
    const dto = {
      thread_id: 't1',
      status: 'completed',
      message: 'x',
      pending_action: null,
    };
    expect(toChatReply(dto).message.id).not.toBe(toChatReply(dto).message.id);
  });

  it('conserva pending_action sin mostrarlo como mensaje', () => {
    const action = { type: 'create_teachers' };
    const reply = toChatReply({
      thread_id: 't1',
      status: 'completed',
      message: 'Confirma',
      pending_action: action,
    });

    expect(reply.pendingAction).toEqual(action);
  });
});

describe('toConfirmReply', () => {
  it('mapea approved y thread_id', () => {
    expect(toConfirmReply({ approved: true, thread_id: '3fd1' })).toEqual({
      threadId: '3fd1',
      approved: true,
    });
  });
});
