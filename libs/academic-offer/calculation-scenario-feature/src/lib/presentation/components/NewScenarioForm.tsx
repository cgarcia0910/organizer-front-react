import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, Divider, IconButton, Paper, Stack, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { z } from 'zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateScenario } from '../hooks/data-access/useScenarioQueries';

export const scenarioSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  description: z.string().trim(),
});

export type ScenarioFormValues = z.infer<typeof scenarioSchema>;

interface NewScenarioFormProps {
  onClose: () => void;
}

export function NewScenarioForm({ onClose }: NewScenarioFormProps) {
  const createScenario = useCreateScenario();
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ScenarioFormValues>({
    defaultValues: { name: '', description: '' },
    resolver: zodResolver(scenarioSchema),
  });

  const onSubmit: SubmitHandler<ScenarioFormValues> = async (data) => {
    setSaveError(null);
    try {
      await createScenario.mutateAsync(data);
      onClose();
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? `No se pudo crear el escenario: ${error.message}`
          : 'No se pudo crear el escenario. Inténtalo de nuevo.',
      );
    }
  };

  return (
    <Paper elevation={0} sx={{ width: '100%', maxWidth: 640, p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Nuevo escenario
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Indica el nombre y, si quieres, una descripción.
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <TextField
            label="Nombre *"
            fullWidth
            size="small"
            {...register('name')}
            error={!!errors.name}
            helperText={errors.name?.message}
          />
          <TextField
            label="Descripción"
            fullWidth
            size="small"
            multiline
            minRows={3}
            {...register('description')}
          />
        </Stack>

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
            disabled={createScenario.isPending}
            startIcon={createScenario.isPending ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{ textTransform: 'none', boxShadow: 'none' }}
          >
            Guardar escenario
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
