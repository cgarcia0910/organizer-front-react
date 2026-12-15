import { useRef, useState } from 'react';

import { Box } from '@mui/material';

import { useSendAttachment } from '../hooks/useSendAttachment';
import { useSendText } from '../hooks/useSendText';
import { useThread } from '../hooks/useThread';
import type { AiMessage } from '../../domain/entities/ai-message';
import { AiAgentMessage } from './AiAgentMessage';
import { AiAttachment, AiChatInput } from './AiChatInput';
import { AiUserMessage } from './AiUserMessage';

export type { AiMessage };

interface AiChatProps {
  threadId?: string;
}

export function AiChat({ threadId }: AiChatProps) {
  const { data: messages, addMessage, updateMessage } = useThread(threadId);
  const sendText = useSendText(threadId);
  const sendAttachment = useSendAttachment(threadId);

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
    if (!text) return;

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

  const setAttachmentStatus = (id: string, status: AiAttachment['status']) =>
    setAttachments((prev) =>
      prev.map((file) => (file.id === id ? { ...file, status } : file)),
    );

  const handleAddFiles = (files: File[]) => {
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
          error={error}
          onDismissError={() => setError(null)}
        />
      </Box>
    </Box>
  );
}

export default AiChat;
