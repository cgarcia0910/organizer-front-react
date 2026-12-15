import { Box, Button, Stack, Typography } from '@mui/material';

import AddIcon from '@mui/icons-material/Add';

interface TeachersHeaderProps {
  onCreate: () => void;
}

export function TeachersHeader({ onCreate }: TeachersHeaderProps) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{
        mb: 3,
        justifyContent: 'space-between',
        alignItems: 'baseline',
      }}
    >
      <Box>
        <Typography variant="h4" fontWeight={600}>
          Profesores
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Gestiona el catálogo de profesores.
        </Typography>
      </Box>

      <Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onCreate}>
          Nuevo profesor
        </Button>
      </Box>
    </Stack>
  );
}
