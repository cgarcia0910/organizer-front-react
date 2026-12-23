import { useMemo, useState } from 'react';
import { Alert, Box, Button, Drawer, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { ScenarioRulesTable } from './ScenarioRulesTable';
import { NewScenarioRuleForm } from './NewScenarioRuleForm';
import { useScenarioRules, useTeacherOptions } from '../hooks/data-access/useScenarioQueries';

interface ScenarioRulesTabProps {
  scenarioId: string;
}

export function ScenarioRulesTab({ scenarioId }: ScenarioRulesTabProps) {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError } = useScenarioRules(scenarioId);
  // Los nombres de profesor solo se piden si alguna regla tiene un parámetro TEACHER_SELECTOR.
  const hasTeacherParams = (data ?? []).some((rule) => rule.params.some((p) => p.paramType === 'TEACHER_SELECTOR'));
  const teachersQuery = useTeacherOptions(hasTeacherParams);
  const teacherNames = useMemo(
    () =>
      Object.fromEntries(
        (teachersQuery.data?.items ?? []).map((t) => [t.id, `${t.firstName} ${t.lastName}`]),
      ),
    [teachersQuery.data],
  );

  return (
    <Box>
      <Stack direction="row" sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Reglas del escenario
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Nueva regla
        </Button>
      </Stack>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          No se pudieron cargar las reglas. Inténtalo de nuevo.
        </Alert>
      )}

      <ScenarioRulesTable rules={isError ? [] : (data ?? [])} loading={isLoading} teacherNames={teacherNames} />

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { top: '64px', height: 'calc(100% - 64px)' } } }}
      >
        {/* Se monta solo abierto: el catálogo se carga al abrir y el formulario nace limpio. */}
        {open && <NewScenarioRuleForm scenarioId={scenarioId} onClose={() => setOpen(false)} />}
      </Drawer>
    </Box>
  );
}
