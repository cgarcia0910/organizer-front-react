import { describe, expect, it } from 'vitest';
import { scenarioSchema } from './NewScenarioForm';
import { scenarioGroupSchema } from './NewScenarioGroupForm';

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
