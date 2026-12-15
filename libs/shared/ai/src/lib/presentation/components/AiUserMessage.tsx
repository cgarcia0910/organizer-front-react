import { Box } from '@mui/material';

interface AiUserMessageProps {
  text: string;
}

export function AiUserMessage({ text }: AiUserMessageProps) {
  return (
    <Box
      sx={{
        alignSelf: 'flex-end',
        maxWidth: '80%',
        px: 2,
        py: 1,
        borderRadius: 4,
        bgcolor: '#F0F0F0',
        color: 'text.primary',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      {text}
    </Box>
  );
}

export default AiUserMessage;
