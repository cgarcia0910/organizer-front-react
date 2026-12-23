import { Checkbox, FormControl, FormControlLabel, FormGroup, FormHelperText, FormLabel } from '@mui/material';
import { DAYS } from '../../../domain/entities/rule-params';
import type { ParamFieldProps } from './types';

export function DaysParamField({ param, value, onChange, error }: ParamFieldProps) {
  const selected = Array.isArray(value) ? (value as string[]) : [];
  const toggle = (code: string) =>
    onChange(selected.includes(code) ? selected.filter((d) => d !== code) : [...selected, code]);

  return (
    <FormControl error={!!error} component="fieldset">
      <FormLabel component="legend">{param.name} *</FormLabel>
      <FormGroup row>
        {DAYS.map((day) => (
          <FormControlLabel
            key={day.code}
            label={day.label}
            control={<Checkbox checked={selected.includes(day.code)} onChange={() => toggle(day.code)} />}
          />
        ))}
      </FormGroup>
      {(error ?? param.description) && <FormHelperText>{error ?? param.description}</FormHelperText>}
    </FormControl>
  );
}
