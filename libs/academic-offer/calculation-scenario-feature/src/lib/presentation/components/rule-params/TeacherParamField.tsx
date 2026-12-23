import { MenuItem, TextField } from '@mui/material';
import { useTeacherOptions } from '../../hooks/data-access/useScenarioQueries';
import type { ParamFieldProps } from './types';

export function TeacherParamField({ param, value, onChange, error }: ParamFieldProps) {
  const teachersQuery = useTeacherOptions();
  const teachers = teachersQuery.data?.items ?? [];
  const truncated = (teachersQuery.data?.totalElements ?? 0) > teachers.length;

  return (
    <TextField
      select
      label={`${param.name} *`}
      size="small"
      fullWidth
      value={typeof value === 'string' ? value : ''}
      disabled={teachersQuery.isLoading}
      onChange={(e) => onChange((e.target as unknown as { value: string }).value)}
      error={!!error || teachersQuery.isError}
      helperText={
        error ??
        (teachersQuery.isError
          ? 'No se pudieron cargar los profesores.'
          : truncated
            ? 'Solo se muestran los primeros profesores del catálogo.'
            : param.description)
      }
    >
      {teachers.map((teacher) => (
        <MenuItem key={teacher.id} value={teacher.id}>
          {teacher.firstName} {teacher.lastName}
        </MenuItem>
      ))}
    </TextField>
  );
}
