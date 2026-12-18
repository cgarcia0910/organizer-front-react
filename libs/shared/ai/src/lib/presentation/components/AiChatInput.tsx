import { useRef } from 'react';
import type { KeyboardEvent } from 'react';

import {
  Alert,
  Box,
  Chip,
  IconButton,
  Paper,
  Stack,
  TextField,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';

export type AiAttachmentStatus = 'uploading' | 'done' | 'error';

export interface AiAttachment {
  id: string;
  name: string;
  status: AiAttachmentStatus;
}

const STATUS_LABEL: Record<AiAttachmentStatus, string> = {
  uploading: 'subiendo…',
  done: 'subido',
  error: 'error',
};

interface AiChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  attachments: AiAttachment[];
  onAddFiles: (files: File[]) => void;
  onRemoveAttachment: (id: string) => void;
  error?: string | null;
  onDismissError?: () => void;
  disabled?: boolean;
}

export function AiChatInput({
  value,
  onChange,
  onSend,
  attachments,
  onAddFiles,
  onRemoveAttachment,
  error,
  onDismissError,
  disabled = false,
}: AiChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canSend = value.trim().length > 0 && !disabled;

  // Enter envía; Shift+Enter inserta salto de línea.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 4,
        p: 1.5,
      }}
    >
      {error && (
        <Alert severity="error" onClose={onDismissError} sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}

      {attachments.length > 0 && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ mb: 1, flexWrap: 'wrap', gap: 1 }}
        >
          {attachments.map((file) => (
            <Chip
              key={file.id}
              label={`${file.name} · ${STATUS_LABEL[file.status]}`}
              size="small"
              color={file.status === 'error' ? 'error' : 'default'}
              variant="outlined"
              onDelete={() => onRemoveAttachment(file.id)}
            />
          ))}
        </Stack>
      )}

      <TextField
        fullWidth
        multiline
        minRows={1}
        maxRows={6}
        placeholder="Escribe un mensaje..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        variant="standard"
        slotProps={{ input: { disableUnderline: true } }}
      />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mt: 1,
        }}
      >
        <IconButton
          aria-label="Añadir ficheros al contexto"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          size="small"
        >
          <AddIcon />
        </IconButton>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) onAddFiles(files);
            event.target.value = '';
          }}
        />

        <IconButton
          aria-label="Enviar mensaje"
          onClick={onSend}
          disabled={!canSend}
          color="primary"
          size="small"
          sx={{
            bgcolor: canSend ? 'primary.main' : 'action.disabledBackground',
            color: canSend ? '#fff' : 'action.disabled',
            '&:hover': { bgcolor: 'primary.dark' },
          }}
        >
          <ArrowUpwardIcon />
        </IconButton>
      </Box>
    </Paper>
  );
}

export default AiChatInput;
