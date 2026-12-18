import { useRef, useState } from 'react';

import { Box } from '@mui/material';
import { useIsMutating } from '@tanstack/react-query';

import { useSendAttachment } from '../hooks/useSendAttachment';
import { useSendConfirmation } from '../hooks/useSendConfirmation';
import { AI_CHAT_MUTATION_KEY, useSendText } from '../hooks/useSendText';
import { useActiveThreadId, useThread } from '../hooks/useThread';
import type { AiMessage } from '../../domain/entities/ai-message';
import { AiAgentMessage } from './AiAgentMessage';
import { AiAttachment, AiChatInput } from './AiChatInput';
import { AiConfirmationMessage } from './AiConfirmationMessage';
import { AiUserMessage } from './AiUserMessage';

export type { AiMessage };

interface AiChatProps {
  threadId?: string;
}

export function AiChat({ threadId: initialThreadId }: AiChatProps) {
  // El hilo lo fija el servidor en la primera respuesta.
  // El hilo activo está en la caché (useThread); el prop es solo el inicial.
  const storedThreadId = useActiveThreadId();
  const threadId = storedThreadId ?? initialThreadId;
  const { data: messages, addMessage, updateMessage } = useThread(threadId);
  const sendText = useSendText(threadId);
  const sendAttachment = useSendAttachment(threadId);
  const sendConfirmation = useSendConfirmation(threadId ?? '');
  const [pendingDecision, setPendingDecision] = useState<string | null>(null);

  // Sin hilo, dos primeras peticiones podrían crear dos hilos: se espera a la
  // primera respuesta antes de enviar o subir otra cosa.
  const busy = useIsMutating({ mutationKey: AI_CHAT_MUTATION_KEY }) > 0;
  const blocked = threadId === undefined && busy;

  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState<AiAttachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const nextId = useRef(0);

  const newId = (prefix: string) => {
    nextId.current += 1;
    return `${prefix}${nextId.current}`;
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || blocked) return;

    // El globo del usuario aparece al instante; la respuesta del servidor
    // se añade en onSuccess del hook.
    const localId = newId('local-');
    addMessage({ id: localId, role: 'user', text });
    setError(null);
    setAttachments([]);

    sendText.mutate(text, {
      onSuccess: () => setDraft(''),
      onError: (err) => {
        updateMessage(localId, { failed: true });
        setError(err.message);
      },
    });
  };

  const decide = (message: AiMessage, approved: boolean) => {
    const confirmation = message.confirmation;
    if (!confirmation || confirmation.resolved) return;
    setError(null);
    setPendingDecision(message.id);
    sendConfirmation.mutate(approved, {
      onSuccess: () => {
        setPendingDecision(null);
        updateMessage(message.id, {
          confirmation: { ...confirmation, resolved: true },
        });
      },
      onError: (err) => {
        setPendingDecision(null);
        setError(err.message);
      },
    });
  };

  const setAttachmentStatus = (id: string, status: AiAttachment['status']) =>
    setAttachments((prev) =>
      prev.map((file) => (file.id === id ? { ...file, status } : file)),
    );

  const handleAddFiles = (files: File[]) => {
    if (blocked) return;
    files.forEach((file) => {
      const id = newId('att-');
      setAttachments((prev) => [
        ...prev,
        { id, name: file.name, status: 'uploading' },
      ]);
      sendAttachment.mutate(file, {
        onSuccess: () => setAttachmentStatus(id, 'done'),
        onError: (err) => {
          setAttachmentStatus(id, 'error');
          setError(err.message);
        },
      });
    });
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((file) => file.id !== id));
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
      }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          pb: 2,
        }}
      >
        {messages.map((message: AiMessage) =>
          message.role === 'user' ? (
            <AiUserMessage
              key={message.id}
              text={message.text}
              failed={message.failed}
            />
          ) : message.confirmation ? (
            <AiConfirmationMessage
              key={message.id}
              actions={message.confirmation.actions}
              resolved={message.confirmation.resolved}
              pending={pendingDecision === message.id}
              onAccept={() => decide(message, true)}
              onCancel={() => decide(message, false)}
            />
          ) : (
            <AiAgentMessage key={message.id} text={message.text} />
          ),
        )}
      </Box>

      <Box sx={{ pt: 1 }}>
        <AiChatInput
          value={draft}
          onChange={setDraft}
          onSend={handleSend}
          attachments={attachments}
          onAddFiles={handleAddFiles}
          onRemoveAttachment={handleRemoveAttachment}
          disabled={blocked}
          error={error}
          onDismissError={() => setError(null)}
        />
      </Box>
    </Box>
  );
}

export default AiChat;
