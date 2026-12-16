import { useMutation } from '@tanstack/react-query';

import { postJson } from './aiRequest';
import { useThread } from './useThread';

export function useSendText(threadId?: string) {
  const { addMessage } = useThread(threadId);

  return useMutation({
    mutationFn: (content: string) =>
      postJson('/ai/chat', { threadId, message: content }),
    onSuccess: (message) => addMessage(message),
  });
}
