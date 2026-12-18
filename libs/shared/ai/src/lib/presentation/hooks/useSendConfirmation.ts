import { useMutation, useQueryClient } from '@tanstack/react-query';

import { postJson } from './aiRequest';
import { toConfirmReply } from './aiContract';
import type { ConfirmReplyDto } from './aiContract';
import { receiveReply } from './useThread';
import type { ThreadOptions } from './useThread';

// La confirmación no devuelve texto: solo fija el hilo, no añade mensajes.
export function useSendConfirmation(threadId: string, options?: ThreadOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    // approved: decisión del usuario sobre la acción pendiente.
    mutationFn: (approved: boolean) =>
      postJson<ConfirmReplyDto, ReturnType<typeof toConfirmReply>>(
        '/ai/chat/confirm',
        { approved, thread_id: threadId },
        toConfirmReply,
      ),
    onSuccess: (reply) =>
      receiveReply(queryClient, threadId, reply, options?.onThreadId),
  });
}
