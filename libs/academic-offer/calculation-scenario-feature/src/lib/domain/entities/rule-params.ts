// Tipos del backend de cálculo para reglas, reexportados para que las capas superiores no importen la librería cliente.
export type {
  Rule,
  RuleParam,
  ScenarioRule,
  ScenarioRuleParam,
  CreateScenarioRuleRequest,
} from '@cgarcia0910/api-calculation-scenario';

export const PARAM_TYPES = ['NUMBER', 'DAYS_SELECTOR', 'DAYS_HOURS_SELECTOR', 'TEACHER_SELECTOR'] as const;
export type KnownParamType = (typeof PARAM_TYPES)[number];

export function isKnownParamType(paramType: string): paramType is KnownParamType {
  return (PARAM_TYPES as readonly string[]).includes(paramType);
}

// Supuesto pendiente de confirmar con el backend (ver design.md, decisión 4):
// la forma del `value` de cada tipo se centraliza aquí.
export const DAYS = [
  { code: 'MONDAY', label: 'Lunes' },
  { code: 'TUESDAY', label: 'Martes' },
  { code: 'WEDNESDAY', label: 'Miércoles' },
  { code: 'THURSDAY', label: 'Jueves' },
  { code: 'FRIDAY', label: 'Viernes' },
] as const;
export type DayCode = (typeof DAYS)[number]['code'];

export const HOURS = [1, 2, 3, 4, 5, 6] as const;

export interface DayHour {
  day: DayCode;
  hour: number;
}

export const dayLabel = (code: string) => DAYS.find((d) => d.code === code)?.label ?? code;

/** Valor inicial del campo en el formulario según el tipo de parámetro. */
export function emptyParamValue(paramType: string): unknown {
  if (paramType === 'DAYS_SELECTOR' || paramType === 'DAYS_HOURS_SELECTOR') return [];
  return '';
}

/** Devuelve el mensaje de error del valor, o `undefined` si es válido. */
export function validateParamValue(paramType: string, value: unknown): string | undefined {
  switch (paramType) {
    case 'NUMBER':
      return typeof value === 'number' && Number.isFinite(value) ? undefined : 'Introduce un número';
    case 'DAYS_SELECTOR':
      return Array.isArray(value) && value.length > 0 ? undefined : 'Elige al menos un día';
    case 'DAYS_HOURS_SELECTOR':
      return Array.isArray(value) && value.length > 0 ? undefined : 'Elige al menos un día y hora';
    case 'TEACHER_SELECTOR':
      return typeof value === 'string' && value !== '' ? undefined : 'Elige un profesor';
    default:
      return 'Tipo de parámetro no soportado';
  }
}

/** Texto legible de un valor guardado, para la tabla de reglas. */
export function formatParamValue(
  paramType: string,
  value: unknown,
  teacherNames: Record<string, string> = {},
): string {
  if (value === undefined || value === null || value === '') return '—';
  if (paramType === 'TEACHER_SELECTOR') return teacherNames[String(value)] ?? String(value);
  if (paramType === 'DAYS_SELECTOR' && Array.isArray(value)) {
    return value.map((d) => dayLabel(String(d))).join(', ');
  }
  if (paramType === 'DAYS_HOURS_SELECTOR' && Array.isArray(value)) {
    return value
      .map((item: Partial<DayHour>) => `${dayLabel(String(item.day))} ${item.hour}`)
      .join(', ');
  }
  return String(value);
}
