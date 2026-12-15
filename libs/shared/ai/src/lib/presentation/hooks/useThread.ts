import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { AiMessage } from '../../domain/entities/ai-message';

export const threadKey = (threadId?: string) =>
  ['ai-thread', threadId ?? 'new'] as const;

// No existe endpoint GET de mensajes: la lista empieza vacía y solo crece
// con addMessage. Nunca se refresca desde el servidor.
export function useThread(threadId?: string) {
  const queryClient = useQueryClient();
  const queryKey = threadKey(threadId);

  const query = useQuery<AiMessage[]>({
    queryKey,
    queryFn: async () => [],
    initialData: [],
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const addMessage = (message: AiMessage) => {
    queryClient.setQueryData<AiMessage[]>(queryKey, (previous = []) => {
      if (previous.some((m) => m.id === message.id)) {
        return previous;
      }
      return [...previous, message];
    });
  };

  const updateMessage = (id: string, updates: Partial<AiMessage>) => {
    queryClient.setQueryData<AiMessage[]>(queryKey, (previous = []) =>
      previous.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    );
  };

  return { ...query, addMessage, updateMessage };
}
