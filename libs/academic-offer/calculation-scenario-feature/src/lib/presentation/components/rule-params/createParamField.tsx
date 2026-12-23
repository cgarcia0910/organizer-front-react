import type { ComponentType } from 'react';
import { Alert } from '@mui/material';
import { DaysHoursParamField } from './DaysHoursParamField';
import { DaysParamField } from './DaysParamField';
import { NumberParamField } from './NumberParamField';
import { TeacherParamField } from './TeacherParamField';
import type { ParamFieldProps } from './types';

function UnsupportedParamField({ param }: ParamFieldProps) {
  return (
    <Alert severity="warning">
      {param.name}: Tipo de parámetro no soportado ({param.paramType})
    </Alert>
  );
}

// Registro paramType → componente: soportar un tipo nuevo es añadir una entrada.
const registry: Record<string, ComponentType<ParamFieldProps>> = {
  NUMBER: NumberParamField,
  DAYS_SELECTOR: DaysParamField,
  DAYS_HOURS_SELECTOR: DaysHoursParamField,
  TEACHER_SELECTOR: TeacherParamField,
};

/** Factory: devuelve el componente de formulario adecuado para el `paramType`. */
export function createParamField(paramType: string): ComponentType<ParamFieldProps> {
  return registry[paramType] ?? UnsupportedParamField;
}

export { UnsupportedParamField };
