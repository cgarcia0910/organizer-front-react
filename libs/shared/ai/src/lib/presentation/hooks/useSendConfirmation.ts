import { useMutation } from '@tanstack/react-query';

import { postJson } from './aiRequest';
import { useThread } from './useThread';

export function useSendConfirmation(threadId: string) {
  const { addMessage } = useThread(threadId);

  return useMutation({
    mutationFn: (confirmation: string) =>
      postJson('/ai/chat/confirm', { threadId, confirmation }),
    onSuccess: (message) => addMessage(message),
  });
}
