import { useState } from 'react';
import { Alert, Box, Button, Drawer, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { ScenariosTable } from '../components/ScenariosTable';
import { NewScenarioForm } from '../components/NewScenarioForm';
import { useScenarios } from '../hooks/data-access/useScenarioQueries';

export function CalculationScenariosPage() {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError } = useScenarios();

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: 'baseline' }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            Escenario de cálculo
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Gestiona los escenarios de cálculo.
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            Nuevo escenario
          </Button>
        </Box>
      </Stack>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          No se pudieron cargar los escenarios. Inténtalo de nuevo.
        </Alert>
      )}

      <ScenariosTable scenarios={isError ? [] : (data ?? [])} loading={isLoading} />

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { top: '64px', height: 'calc(100% - 64px)' } } }}
      >
        <NewScenarioForm key="new" onClose={() => setOpen(false)} />
      </Drawer>
    </Box>
  );
}
