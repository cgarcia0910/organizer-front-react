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
    mutationFn: (confirmation: string) =>
      postJson<ConfirmReplyDto, ReturnType<typeof toConfirmReply>>(
        '/ai/chat/confirm',
        { threadId, confirmation },
        toConfirmReply,
      ),
    onSuccess: (reply) =>
      receiveReply(queryClient, threadId, reply, options?.onThreadId),
  });
}
