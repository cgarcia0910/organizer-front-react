import type { RuleParam } from '../../../domain/entities/rule-params';

/** Contrato común de los campos de parámetro: el formulario solo conoce estas props. */
export interface ParamFieldProps {
  param: RuleParam;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
}
