import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';

import type { AiMessage } from '../../domain/entities/ai-message';

// Hilo activo: el primer thread_id que devuelve el servidor, sea de texto,
// subida o confirmación. Lo comparten todos los endpoints.
export const activeThreadKey = ['ai-active-thread'] as const;

export function useActiveThreadId(): string | undefined {
  const { data } = useQuery<string | undefined>({
    queryKey: activeThreadKey,
    queryFn: () => undefined,
    enabled: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return data;
}

export const threadKey = (threadId?: string) =>
  ['ai-thread', threadId ?? 'new'] as const;

export interface ThreadOptions {
  // Se llama cuando el servidor fija o cambia el identificador del hilo.
  onThreadId?: (threadId: string) => void;
}

interface Reply {
  threadId: string;
  message?: AiMessage;
}

function appendUnique(previous: AiMessage[], message: AiMessage) {
  return previous.some((m) => m.id === message.id)
    ? previous
    : [...previous, message];
}

// Recibe la respuesta del servidor. La clave correcta es la que indica la
// respuesta, no la de la petición: una mutación conserva la clave con la que
// se lanzó. Si la petición se envió sin hilo, los mensajes de 'new' pasan al
// hilo nuevo.
export function receiveReply(
  queryClient: QueryClient,
  sentThreadId: string | undefined,
  reply: Reply,
  onThreadId?: (threadId: string) => void,
) {
  if (sentThreadId === undefined) {
    const pending = queryClient.getQueryData<AiMessage[]>(threadKey()) ?? [];
    queryClient.setQueryData<AiMessage[]>(
      threadKey(reply.threadId),
      (previous = []) => pending.reduce(appendUnique, previous),
    );
    queryClient.removeQueries({ queryKey: threadKey() });
  }

  if (reply.message) {
    const message = reply.message;
    queryClient.setQueryData<AiMessage[]>(
      threadKey(reply.threadId),
      (previous = []) => appendUnique(previous, message),
    );
  }

  // Solo se guarda si no hay hilo activo: los siguientes envíos lo reutilizan.
  if (queryClient.getQueryData<string>(activeThreadKey) === undefined) {
    console.log(reply.threadId)
    queryClient.setQueryData<string>(activeThreadKey, reply.threadId);
  }

  if (reply.threadId !== sentThreadId) {
    onThreadId?.(reply.threadId);
  }
}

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
    queryClient.setQueryData<AiMessage[]>(queryKey, (previous = []) =>
      appendUnique(previous, message),
    );
  };

  const updateMessage = (id: string, updates: Partial<AiMessage>) => {
    queryClient.setQueryData<AiMessage[]>(queryKey, (previous = []) =>
      previous.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    );
  };

  return { ...query, addMessage, updateMessage };
}
