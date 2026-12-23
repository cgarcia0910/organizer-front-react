import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScenarioRulesTable } from './ScenarioRulesTable';

const rule = {
  id: 'sr1',
  ruleId: 'r1',
  name: 'Máx. horas',
  description: '',
  ruleType: 'HARD',
  ruleEntity: 'TEACHER',
  params: [
    { paramId: 'n', name: 'Horas', paramType: 'NUMBER', value: 4 },
    { paramId: 'd', name: 'Días', paramType: 'DAYS_SELECTOR', value: ['MONDAY', 'FRIDAY'] },
  ],
};

describe('ScenarioRulesTable', () => {
  it('muestra la regla con sus parámetros y valores', () => {
    render(<ScenarioRulesTable rules={[rule]} />);
    expect(screen.getByText('Máx. horas')).toBeTruthy();
    expect(screen.getByText('HARD')).toBeTruthy();
    expect(screen.getByText('Horas: 4')).toBeTruthy();
    expect(screen.getByText('Días: Lunes, Viernes')).toBeTruthy();
  });

  it('muestra el nombre del profesor en un parámetro TEACHER_SELECTOR', () => {
    const teacherRule = { ...rule, params: [{ paramId: 't', name: 'Profesor', paramType: 'TEACHER_SELECTOR', value: 't1' }] };
    render(<ScenarioRulesTable rules={[teacherRule]} teacherNames={{ t1: 'Ana Pérez' }} />);
    expect(screen.getByText('Profesor: Ana Pérez')).toBeTruthy();
  });

  it('muestra "Sin parámetros" cuando la regla no tiene parámetros', () => {
    render(<ScenarioRulesTable rules={[{ ...rule, params: [] }]} />);
    expect(screen.getByText('Sin parámetros')).toBeTruthy();
  });
});
