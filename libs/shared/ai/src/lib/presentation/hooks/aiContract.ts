import type { AiMessage } from '../../domain/entities/ai-message';

// Forma que devuelve el backend en /ai/chat y /ai/chat/upload.
export interface ChatReplyDto {
  thread_id: string;
  status: string;
  message: string;
  pending_action: unknown;
}

// Forma que devuelve el backend en /ai/chat/confirm (sin texto).
export interface ConfirmReplyDto {
  approved: boolean;
  thread_id: string;
}

export interface ChatReply {
  threadId: string;
  message: AiMessage;
  pendingAction: unknown;
}

export interface ConfirmReply {
  threadId: string;
  approved: boolean;
}

export function toChatReply(dto: ChatReplyDto): ChatReply {
  return {
    threadId: dto.thread_id,
    message: {
      id: crypto.randomUUID(),
      role: 'agent',
      text: dto.message,
    },
    pendingAction: dto.pending_action,
  };
}

export function toConfirmReply(dto: ConfirmReplyDto): ConfirmReply {
  return { threadId: dto.thread_id, approved: dto.approved };
}
