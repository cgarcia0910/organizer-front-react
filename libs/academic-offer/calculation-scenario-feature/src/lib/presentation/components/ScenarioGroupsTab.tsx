import { useState } from 'react';
import { Alert, Box, Button, Drawer, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { ScenarioGroupsTable } from './ScenarioGroupsTable';
import { NewScenarioGroupForm } from './NewScenarioGroupForm';
import { useScenarioGroups } from '../hooks/data-access/useScenarioQueries';

interface ScenarioGroupsTabProps {
  scenarioId: string;
}

export function ScenarioGroupsTab({ scenarioId }: ScenarioGroupsTabProps) {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError } = useScenarioGroups(scenarioId);

  return (
    <Box>
      <Stack direction="row" sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Grupos del escenario
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Nuevo grupo
        </Button>
      </Stack>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          No se pudieron cargar los grupos. Inténtalo de nuevo.
        </Alert>
      )}

      <ScenarioGroupsTable groups={isError ? [] : (data ?? [])} loading={isLoading} />

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { top: '64px', height: 'calc(100% - 64px)' } } }}
      >
        <NewScenarioGroupForm key={scenarioId} scenarioId={scenarioId} onClose={() => setOpen(false)} />
      </Drawer>
    </Box>
  );
}
