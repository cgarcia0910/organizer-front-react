import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Alert, Box, Breadcrumbs, Link, Stack, Tab, Tabs, Typography } from '@mui/material';
import { ScenarioGroupsTab } from '../components/ScenarioGroupsTab';
import { ScenarioRulesTab } from '../components/ScenarioRulesTab';
import { useScenarios } from '../hooks/data-access/useScenarioQueries';

type DetailTab = 'groups' | 'rules';

export function CalculationScenarioDetailPage() {
  const { scenarioId = '' } = useParams();
  const [tab, setTab] = useState<DetailTab>('groups');
  const { data: scenarios, isLoading, isError } = useScenarios();

  const scenario = scenarios?.find((item) => item.id === scenarioId);

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/calculation-scenarios" underline="hover" color="inherit">
          Escenarios
        </Link>
        <Typography color="text.primary">{scenario?.name ?? (isLoading ? 'Cargando…' : 'Escenario')}</Typography>
      </Breadcrumbs>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          No se pudo cargar el escenario. Inténtalo de nuevo.
        </Alert>
      )}

      {!isLoading && !isError && !scenario && (
        <Stack spacing={1}>
          <Alert severity="warning">Escenario no encontrado.</Alert>
          <Link component={RouterLink} to="/calculation-scenarios">
            Volver a Escenarios
          </Link>
        </Stack>
      )}

      {scenario && (
        <>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {scenario.name}
          </Typography>
          {scenario.description && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {scenario.description}
            </Typography>
          )}

          <Tabs value={tab} onChange={(_, value: DetailTab) => setTab(value)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
            <Tab label="Grupos" value="groups" />
            <Tab label="Reglas" value="rules" />
          </Tabs>

          {tab === 'groups' && <ScenarioGroupsTab scenarioId={scenario.id} />}
          {tab === 'rules' && <ScenarioRulesTab scenarioId={scenario.id} />}
        </>
      )}
    </Box>
  );
}
