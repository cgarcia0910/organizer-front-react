import { TextField } from '@mui/material';
import type { ParamFieldProps } from './types';

export function NumberParamField({ param, value, onChange, error }: ParamFieldProps) {
  return (
    <TextField
      type="number"
      label={`${param.name} *`}
      size="small"
      fullWidth
      value={typeof value === 'number' ? value : ''}
      onChange={(e) => {
        const raw = (e.target as unknown as { value: string }).value;
        onChange(raw === '' ? '' : Number(raw));
      }}
      error={!!error}
      helperText={error ?? param.description}
    />
  );
}
