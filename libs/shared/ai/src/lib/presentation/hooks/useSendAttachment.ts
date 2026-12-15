import { useMutation } from '@tanstack/react-query';

import { postForm } from './aiRequest';
import { useThread } from './useThread';

export function useSendAttachment(threadId?: string) {
  const { addMessage } = useThread(threadId);

  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      if (threadId) form.append('threadId', threadId);
      return postForm('/ai/chat/upload', form);
    },
    onSuccess: (message) => addMessage(message),
  });
}
