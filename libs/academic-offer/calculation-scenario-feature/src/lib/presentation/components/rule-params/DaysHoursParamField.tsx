import {
  Checkbox,
  FormControl,
  FormHelperText,
  FormLabel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { DAYS, HOURS, type DayHour } from '../../../domain/entities/rule-params';
import type { ParamFieldProps } from './types';

export function DaysHoursParamField({ param, value, onChange, error }: ParamFieldProps) {
  const selected = Array.isArray(value) ? (value as DayHour[]) : [];
  const isChecked = (day: string, hour: number) => selected.some((s) => s.day === day && s.hour === hour);
  const toggle = (day: DayHour['day'], hour: number) =>
    onChange(
      isChecked(day, hour)
        ? selected.filter((s) => !(s.day === day && s.hour === hour))
        : [...selected, { day, hour }],
    );

  return (
    <FormControl error={!!error} component="fieldset" sx={{ width: '100%' }}>
      <FormLabel component="legend">{param.name} *</FormLabel>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Día</TableCell>
            {HOURS.map((hour) => (
              <TableCell key={hour} align="center">
                {hour}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {DAYS.map((day) => (
            <TableRow key={day.code}>
              <TableCell>{day.label}</TableCell>
              {HOURS.map((hour) => (
                <TableCell key={hour} align="center" padding="checkbox">
                  <Checkbox
                    checked={isChecked(day.code, hour)}
                    onChange={() => toggle(day.code, hour)}
                    slotProps={{ input: { 'aria-label': `${day.label} hora ${hour}` } }}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {(error ?? param.description) && <FormHelperText>{error ?? param.description}</FormHelperText>}
    </FormControl>
  );
}
