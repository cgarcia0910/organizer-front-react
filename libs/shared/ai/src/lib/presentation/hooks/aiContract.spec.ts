import { describe, expect, it } from 'vitest';
import {
  toChatReply,
  toConfirmationActions,
  toConfirmReply,
} from './aiContract';

const pendingOne = {
  acciones: [
    {
      herramienta: 'create_teachers',
      datos: { firstName: 'Barbara', lastName: 'Sanchez', email: '' },
    },
  ],
};

describe('toChatReply confirmación', () => {
  it('muestra un profesor a crear sin texto de agente', () => {
    const reply = toChatReply({
      thread_id: 't1',
      status: 'awaiting_confirmation',
      message: null,
      pending_action: pendingOne,
    });

    expect(reply.threadId).toBe('t1');
    expect(reply.message.text).toBe('');
    expect(reply.message.confirmation?.actions).toEqual([
      {
        kind: 'create_teacher',
        firstName: 'Barbara',
        lastName: 'Sanchez',
        email: '',
      },
    ]);
  });

  it('mantiene el orden con varios profesores', () => {
    const reply = toChatReply({
      thread_id: 't1',
      status: 'awaiting_confirmation',
      message: null,
      pending_action: {
        acciones: [
          {
            herramienta: 'create_teachers',
            datos: { firstName: 'A', lastName: 'X', email: 'a@x' },
          },
          {
            herramienta: 'create_teachers',
            datos: { firstName: 'B', lastName: 'Y', email: 'b@y' },
          },
        ],
      },
    });

    expect(
      reply.message.confirmation?.actions.map((a) =>
        a.kind === 'create_teacher' ? a.firstName : a.tool,
      ),
    ).toEqual(['A', 'B']);
  });

  it('una herramienta distinta se muestra por nombre', () => {
    const reply = toChatReply({
      thread_id: 't1',
      status: 'awaiting_confirmation',
      message: null,
      pending_action: {
        acciones: [{ herramienta: 'delete_course', datos: {} }],
      },
    });

    expect(reply.message.confirmation?.actions).toEqual([
      { kind: 'other', tool: 'delete_course' },
    ]);
  });

  it('una forma inesperada muestra un aviso de texto, sin botones', () => {
    const reply = toChatReply({
      thread_id: 't1',
      status: 'awaiting_confirmation',
      message: null,
      pending_action: { raro: true },
    });

    expect(reply.message.confirmation).toBeUndefined();
    expect(reply.message.text).toContain('no se pudo leer la acción');
  });

  it('status completed sigue mapeando message como texto', () => {
    const reply = toChatReply({
      thread_id: 't1',
      status: 'completed',
      message: 'Hola',
      pending_action: null,
    });

    expect(reply.message.text).toBe('Hola');
    expect(reply.message.confirmation).toBeUndefined();
  });
});

describe('toConfirmationActions', () => {
  it('devuelve [] si no hay acciones', () => {
    expect(toConfirmationActions(null)).toEqual([]);
  });
});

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

describe('toConfirmReply con mensaje', () => {
  it('trata el mensaje de la confirmación como una respuesta de chat', () => {
    const reply = toConfirmReply({
      approved: true,
      thread_id: 't1',
      status: 'completed',
      message: 'Profesor creado',
      pending_action: null,
    });

    expect(reply.threadId).toBe('t1');
    expect(reply.approved).toBe(true);
    expect(reply.message).toMatchObject({
      role: 'agent',
      text: 'Profesor creado',
    });
  });

  it('sin mensaje no añade ningún message', () => {
    expect(
      toConfirmReply({ approved: false, thread_id: 't1' }),
    ).not.toHaveProperty('message');
  });
});
