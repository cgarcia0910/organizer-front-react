import { useMutation, useQueryClient } from '@tanstack/react-query';

import { postJson } from './aiRequest';
import { toChatReply } from './aiContract';
import type { ChatReplyDto } from './aiContract';
import { receiveReply } from './useThread';
import type { ThreadOptions } from './useThread';

export const AI_CHAT_MUTATION_KEY = ['ai-chat'] as const;

export function useSendText(threadId?: string, options?: ThreadOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: AI_CHAT_MUTATION_KEY,
    mutationFn: (message: string) =>
      postJson<ChatReplyDto, ReturnType<typeof toChatReply>>(
        '/ai/chat',
        { thread_id: threadId, message },
        toChatReply,
      ),
    onSuccess: (reply) =>
      receiveReply(queryClient, threadId, reply, options?.onThreadId),
  });
}
