import { useMutation, useQueryClient } from '@tanstack/react-query';

import { postForm } from './aiRequest';
import { toChatReply } from './aiContract';
import type { ChatReplyDto } from './aiContract';
import { AI_CHAT_MUTATION_KEY } from './useSendText';
import { receiveReply } from './useThread';
import type { ThreadOptions } from './useThread';

export function useSendAttachment(threadId?: string, options?: ThreadOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: AI_CHAT_MUTATION_KEY,
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      if (threadId) form.append('thread_id', threadId);
      return postForm<ChatReplyDto, ReturnType<typeof toChatReply>>(
        '/ai/chat/upload',
        form,
        toChatReply,
      );
    },
    onSuccess: (reply) =>
      receiveReply(queryClient, threadId, reply, options?.onThreadId),
  });
}
