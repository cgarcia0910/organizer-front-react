import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Controller, useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { emptyParamValue } from '../../domain/entities/rule-params';
import { useCreateScenarioRule, useRules } from '../hooks/data-access/useScenarioQueries';
import { createParamField } from './rule-params/createParamField';
import { buildRuleSchema, type RuleFormValues } from './rule-schemas';

interface NewScenarioRuleFormProps {
  scenarioId: string;
  onClose: () => void;
}

export function NewScenarioRuleForm({ scenarioId, onClose }: NewScenarioRuleFormProps) {
  const rulesQuery = useRules();
  const createRule = useCreateScenarioRule(scenarioId);
  const [saveError, setSaveError] = useState<string | null>(null);
  const rules = rulesQuery.data ?? [];

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<RuleFormValues>({
    defaultValues: { ruleId: '', values: {} },
    // El esquema depende del catálogo cargado; se reevalúa en cada validación.
    resolver: (values, context, options) => zodResolver(buildRuleSchema(rules))(values, context, options),
  });

  const onSubmit: SubmitHandler<RuleFormValues> = async (data) => {
    setSaveError(null);
    const rule = rules.find((r) => r.id === data.ruleId);
    if (!rule) return;
    try {
      await createRule.mutateAsync({
        ruleId: rule.id,
        params: rule.params.map((param) => ({ paramId: param.id, value: data.values[param.id] })),
      });
      onClose();
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? `No se pudo crear la regla: ${error.message}`
          : 'No se pudo crear la regla. Inténtalo de nuevo.',
      );
    }
  };

  const selectRule = (ruleId: string) => {
    // Al cambiar de tipo se descartan los valores del tipo anterior.
    const rule = rules.find((r) => r.id === ruleId);
    reset({
      ruleId,
      values: Object.fromEntries((rule?.params ?? []).map((p) => [p.id, emptyParamValue(p.paramType)])),
    });
  };

  return (
    <Paper elevation={0} sx={{ width: '100%', maxWidth: 640, p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Nueva regla
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Elige el tipo de regla y completa sus parámetros.
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Divider sx={{ my: 2 }} />

      {rulesQuery.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          No se pudo cargar el catálogo de reglas. Inténtalo de nuevo.
        </Alert>
      )}

      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="ruleId"
          control={control}
          render={({ field }) => {
            const selected = rules.find((r) => r.id === field.value);
            return (
              <Stack spacing={2}>
                <TextField
                  select
                  label="Tipo de regla *"
                  size="small"
                  fullWidth
                  value={field.value}
                  disabled={rulesQuery.isLoading || rulesQuery.isError}
                  onChange={(e) => selectRule((e.target as unknown as { value: string }).value)}
                  onBlur={field.onBlur}
                  inputRef={field.ref}
                  error={!!errors.ruleId}
                  helperText={errors.ruleId?.message ?? selected?.description}
                >
                  {rules.map((rule) => (
                    <MenuItem key={rule.id} value={rule.id}>
                      {rule.name}
                    </MenuItem>
                  ))}
                </TextField>

                {selected?.params.map((param) => {
                  const ParamField = createParamField(param.paramType);
                  const paramError = (errors.values as Record<string, { message?: string }> | undefined)?.[param.id]
                    ?.message;
                  return (
                    <Controller
                      key={`${selected.id}-${param.id}`}
                      name={`values.${param.id}`}
                      control={control}
                      render={({ field: valueField }) => (
                        <ParamField
                          param={param}
                          value={valueField.value}
                          onChange={valueField.onChange}
                          error={paramError}
                        />
                      )}
                    />
                  );
                })}
              </Stack>
            );
          }}
        />

        <Divider sx={{ my: 2 }} />

        {saveError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {saveError}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button variant="outlined" onClick={onClose} sx={{ textTransform: 'none' }}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={createRule.isPending}
            startIcon={createRule.isPending ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{ textTransform: 'none', boxShadow: 'none' }}
          >
            Guardar regla
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
