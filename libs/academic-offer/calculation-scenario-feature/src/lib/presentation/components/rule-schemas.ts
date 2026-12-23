import { z } from 'zod';
import { validateParamValue, type Rule } from '../../domain/entities/rule-params';

/** Esquema del formulario "Nueva regla": valida cada parámetro según el tipo de la regla elegida. */
export function buildRuleSchema(rules: Rule[]) {
  return z
    .object({
      ruleId: z.string().min(1, 'Elige un tipo de regla'),
      values: z.record(z.string(), z.unknown()),
    })
    .superRefine((data, ctx) => {
      const rule = rules.find((r) => r.id === data.ruleId);
      if (!rule) return;
      for (const param of rule.params) {
        const message = validateParamValue(param.paramType, data.values[param.id]);
        if (message) ctx.addIssue({ code: 'custom', path: ['values', param.id], message });
      }
    });
}

export type RuleFormValues = z.infer<ReturnType<typeof buildRuleSchema>>;
