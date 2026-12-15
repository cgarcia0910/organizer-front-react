import { Box } from '@mui/material';

interface AiAgentMessageProps {
  text: string;
}

export function AiAgentMessage({ text }: AiAgentMessageProps) {
  return (
    <Box
      sx={{
        alignSelf: 'stretch',
        px: 1,
        py: 1,
        color: 'text.primary',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      {text}
    </Box>
  );
}

export default AiAgentMessage;
