import { describe, expect, it } from 'vitest';
import { scenarioSchema } from './NewScenarioForm';
import { scenarioGroupSchema } from './NewScenarioGroupForm';
import { buildRuleSchema } from './rule-schemas';

describe('scenarioSchema', () => {
  it('rechaza un nombre vacío o solo con espacios', () => {
    expect(scenarioSchema.safeParse({ name: '   ', description: '' }).success).toBe(false);
  });

  it('acepta nombre sin descripción', () => {
    expect(scenarioSchema.safeParse({ name: 'Otoño', description: '' }).success).toBe(true);
  });
});

describe('scenarioGroupSchema', () => {
  const valid = {
    groupName: 'Grupo A',
    courseId: 'c1',
    subjectAssignments: [{ subjectId: 's1', subjectName: 'Álgebra', teacherId: 't1' }],
  };

  it('acepta un grupo con una asignación completa', () => {
    expect(scenarioGroupSchema.safeParse(valid).success).toBe(true);
  });

  it('exige al menos una asignatura en el curso', () => {
    expect(scenarioGroupSchema.safeParse({ ...valid, subjectAssignments: [] }).success).toBe(false);
  });

  it('exige profesor en cada asignatura', () => {
    const result = scenarioGroupSchema.safeParse({
      ...valid,
      subjectAssignments: [{ subjectId: 's1', subjectName: 'Álgebra', teacherId: '' }],
    });
    expect(result.success).toBe(false);
  });
});

describe('buildRuleSchema', () => {
  const rules = [
    {
      id: 'r1',
      name: 'Regla',
      description: '',
      ruleType: 'HARD',
      ruleEntity: 'TEACHER',
      params: [
        { id: 'n', name: 'Número', paramType: 'NUMBER' },
        { id: 'd', name: 'Días', paramType: 'DAYS_SELECTOR' },
        { id: 'h', name: 'Horas', paramType: 'DAYS_HOURS_SELECTOR' },
        { id: 't', name: 'Profesor', paramType: 'TEACHER_SELECTOR' },
      ],
    },
    { id: 'r2', name: 'Rara', description: '', ruleType: 'SOFT', ruleEntity: 'GROUP', params: [{ id: 'x', name: 'X', paramType: 'OTHER' }] },
  ];
  const schema = buildRuleSchema(rules);
  const values = { n: 3, d: ['MONDAY'], h: [{ day: 'MONDAY', hour: 1 }], t: 't1' };

  it('exige tipo de regla', () => {
    expect(schema.safeParse({ ruleId: '', values: {} }).success).toBe(false);
  });

  it('acepta valores completos', () => {
    expect(schema.safeParse({ ruleId: 'r1', values }).success).toBe(true);
  });

  it.each([
    ['número vacío', { ...values, n: '' }],
    ['días vacíos', { ...values, d: [] }],
    ['horas vacías', { ...values, h: [] }],
    ['profesor sin elegir', { ...values, t: '' }],
  ])('rechaza %s', (_name, v) => {
    expect(schema.safeParse({ ruleId: 'r1', values: v }).success).toBe(false);
  });

  it('rechaza un parámetro de tipo no soportado', () => {
    expect(schema.safeParse({ ruleId: 'r2', values: { x: 1 } }).success).toBe(false);
  });
});
