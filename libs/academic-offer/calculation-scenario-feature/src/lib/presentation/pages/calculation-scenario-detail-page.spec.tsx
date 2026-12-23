import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CalculationScenarioDetailPage } from './calculation-scenario-detail-page';

vi.mock('../../application/use-cases/scenario-use-cases', () => ({
  getScenarios: vi.fn(async () => [{ id: 's1', name: 'Otoño' }]),
  createScenario: vi.fn(),
  createScenarioGroup: vi.fn(),
  getCourseOptions: vi.fn(),
  getScenarioGroups: vi.fn(async () => []),
  getSubjectTeachers: vi.fn(),
  getTeacherOptions: vi.fn(async () => ({ items: [], totalElements: 0 })),
  getRules: vi.fn(async () => []),
  getScenarioRules: vi.fn(async () => []),
  createScenarioRule: vi.fn(),
}));
vi.mock('@react-front/courses-crud-feature', () => ({ getCourseSubjects: vi.fn() }));


describe('CalculationScenarioDetailPage', () => {
  it('muestra Grupos por defecto y cambia a Reglas', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/calculation-scenarios/s1']}>
          <Routes>
            <Route path="/calculation-scenarios/:scenarioId" element={<CalculationScenarioDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    const groups = await screen.findByRole('tab', { name: 'Grupos' });
    expect(groups.getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('tab', { name: 'Reglas' }));
    expect(screen.getByRole('tab', { name: 'Reglas' }).getAttribute('aria-selected')).toBe('true');
    expect(await screen.findByRole('button', { name: /Nueva regla/ })).toBeTruthy();
  });
});
