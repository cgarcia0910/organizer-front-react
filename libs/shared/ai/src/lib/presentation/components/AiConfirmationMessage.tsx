import { Box, Button, List, ListItem, Typography } from '@mui/material';

import type { ConfirmationAction } from '../../domain/entities/ai-message';

interface AiConfirmationMessageProps {
  actions: ConfirmationAction[];
  resolved?: boolean;
  pending?: boolean;
  onAccept: () => void;
  onCancel: () => void;
}

function describeAction(action: ConfirmationAction) {
  if (action.kind === 'other') return action.tool;
  const name = `${action.firstName} ${action.lastName}`.trim();
  return action.email ? `${name} (${action.email})` : `${name} · Sin email`;
}

export function AiConfirmationMessage({
  actions,
  resolved = false,
  pending = false,
  onAccept,
  onCancel,
}: AiConfirmationMessageProps) {
  const disabled = resolved || pending;

  return (
    <Box
      sx={{
        alignSelf: 'stretch',
        px: 1,
        py: 1,
        color: 'text.primary',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      <Typography variant="body2" sx={{ mb: 0.5 }}>
        El asistente va a crear estos profesores:
      </Typography>
      <List dense disablePadding>
        {actions.map((action, index) => (
          <ListItem key={index} disableGutters sx={{ py: 0 }}>
            {describeAction(action)}
          </ListItem>
        ))}
      </List>
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 1 }}>
        <Button variant="outlined" onClick={onCancel} disabled={disabled}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={onAccept} disabled={disabled}>
          Aceptar
        </Button>
      </Box>
    </Box>
  );
}

export default AiConfirmationMessage;
