import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScenarioGroupsTable } from './ScenarioGroupsTable';

const group = {
  id: 'g1',
  name: 'Grupo A',
  course: { id: 'c1', name: 'Matemáticas' },
  subjectAssignments: [
    { subject: { id: 's1', name: 'Álgebra' }, teacher: { id: 't1', name: 'Ana Pérez' } },
  ],
};

describe('ScenarioGroupsTable', () => {
  it('muestra el grupo con su curso y sus asignaciones anidadas', () => {
    render(<ScenarioGroupsTable groups={[group]} />);
    expect(screen.getByText('Grupo A')).toBeTruthy();
    expect(screen.getByText('Matemáticas')).toBeTruthy();
    expect(screen.getByText(/Álgebra – Ana Pérez/)).toBeTruthy();
  });

  it('muestra "Sin asignaturas" cuando el grupo no tiene asignaciones', () => {
    render(<ScenarioGroupsTable groups={[{ ...group, subjectAssignments: [] }]} />);
    expect(screen.getByText('Sin asignaturas')).toBeTruthy();
  });
});
