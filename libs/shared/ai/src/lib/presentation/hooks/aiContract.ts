import type {
  AiMessage,
  ConfirmationAction,
} from '../../domain/entities/ai-message';

// Forma que devuelve el backend en /ai/chat y /ai/chat/upload.
export interface ChatReplyDto {
  thread_id: string;
  status: string;
  message: string | null;
  pending_action: unknown;
}

// Forma que devuelve el backend en /ai/chat/confirm. Puede traer el mismo
// texto y estado que /ai/chat cuando el agente responde tras la decisión.
export interface ConfirmReplyDto {
  approved: boolean;
  thread_id: string;
  status?: string;
  message?: string | null;
  pending_action?: unknown;
}

export interface ChatReply {
  threadId: string;
  message: AiMessage;
  pendingAction: unknown;
}

export interface ConfirmReply {
  threadId: string;
  approved: boolean;
  // Presente solo si la confirmación devuelve un mensaje del agente.
  message?: AiMessage;
  pendingAction?: unknown;
}

interface PendingDto {
  acciones?: { herramienta?: unknown; datos?: unknown }[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

// Convierte pending_action en acciones mostrables. Si la forma no es la
// esperada devuelve [] y no lanza error.
export function toConfirmationActions(pending: unknown): ConfirmationAction[] {
  if (!isRecord(pending) || !Array.isArray((pending as PendingDto).acciones)) {
    return [];
  }
  const acciones = (pending as PendingDto).acciones ?? [];
  return acciones.flatMap((accion): ConfirmationAction[] => {
    if (!isRecord(accion) || typeof accion.herramienta !== 'string') return [];
    if (accion.herramienta === 'create_teachers') {
      const datos = isRecord(accion.datos) ? accion.datos : {};
      return [
        {
          kind: 'create_teacher',
          firstName: String(datos.firstName ?? ''),
          lastName: String(datos.lastName ?? ''),
          email: String(datos.email ?? ''),
        },
      ];
    }
    return [{ kind: 'other', tool: accion.herramienta }];
  });
}

export function toChatReply(dto: ChatReplyDto): ChatReply {
  const actions =
    dto.status === 'awaiting_confirmation'
      ? toConfirmationActions(dto.pending_action)
      : [];

  if (dto.status === 'awaiting_confirmation' && actions.length > 0) {
    return {
      threadId: dto.thread_id,
      message: {
        id: crypto.randomUUID(),
        role: 'agent',
        text: '',
        confirmation: { actions },
      },
      pendingAction: dto.pending_action,
    };
  }

  // Sin acciones legibles, una confirmación pendiente se muestra como aviso.
  const text =
    dto.status === 'awaiting_confirmation'
      ? 'El asistente necesita tu confirmación, pero no se pudo leer la acción.'
      : (dto.message ?? '');

  return {
    threadId: dto.thread_id,
    message: {
      id: crypto.randomUUID(),
      role: 'agent',
      text,
    },
    pendingAction: dto.pending_action,
  };
}

export function toConfirmReply(dto: ConfirmReplyDto): ConfirmReply {
  const base = { threadId: dto.thread_id, approved: dto.approved };
  if (dto.status === undefined && dto.message === undefined) return base;

  // Mismo tratamiento que una respuesta de /ai/chat.
  const chat = toChatReply({
    thread_id: dto.thread_id,
    status: dto.status ?? 'completed',
    message: dto.message ?? null,
    pending_action: dto.pending_action ?? null,
  });
  return {
    ...base,
    message: chat.message,
    pendingAction: chat.pendingAction,
  };
}
