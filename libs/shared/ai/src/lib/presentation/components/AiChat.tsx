import { useRef, useState } from 'react';

import { Box } from '@mui/material';

import { AiAgentMessage } from './AiAgentMessage';
import { AiAttachment, AiChatInput } from './AiChatInput';
import { AiUserMessage } from './AiUserMessage';

export type AiMessage = { id: string; role: 'user' | 'agent'; text: string };

export function AiChat() {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState<AiAttachment[]>([]);
  const nextId = useRef(0);

  const newId = () => {
    nextId.current += 1;
    return String(nextId.current);
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { id: newId(), role: 'user', text }]);
    setDraft('');
    setAttachments([]);
  };

  const handleAddFiles = (files: File[]) => {
    setAttachments((prev) => [
      ...prev,
      ...files.map((file) => ({ id: newId(), name: file.name })),
    ]);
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
        {messages.map((message) =>
          message.role === 'user' ? (
            <AiUserMessage key={message.id} text={message.text} />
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
        />
      </Box>
    </Box>
  );
}

export default AiChat;
