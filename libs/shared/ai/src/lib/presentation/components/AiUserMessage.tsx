import { Box, Typography } from '@mui/material';

interface AiUserMessageProps {
  text: string;
  failed?: boolean;
}

export function AiUserMessage({ text, failed = false }: AiUserMessageProps) {
  return (
    <Box sx={{ alignSelf: 'flex-end', maxWidth: '80%' }}>
      <Box
        sx={{
          px: 2,
          py: 1,
          borderRadius: 4,
          bgcolor: '#F0F0F0',
          color: failed ? 'error.main' : 'text.primary',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {text}
      </Box>
      {failed && (
        <Typography
          variant="caption"
          color="error"
          sx={{ display: 'block', textAlign: 'right' }}
        >
          No se pudo enviar
        </Typography>
      )}
    </Box>
  );
}

export default AiUserMessage;
