import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ScenarioRulesTab } from './ScenarioRulesTab';

const { createScenarioRule } = vi.hoisted(() => ({ createScenarioRule: vi.fn() }));
vi.mock('../../application/use-cases/scenario-use-cases', () => ({
  getScenarios: vi.fn(),
  createScenario: vi.fn(),
  createScenarioGroup: vi.fn(),
  getCourseOptions: vi.fn(),
  getScenarioGroups: vi.fn(),
  getSubjectTeachers: vi.fn(),
  getTeacherOptions: vi.fn(async () => ({ items: [], totalElements: 0 })),
  getScenarioRules: vi.fn(async () => []),
  getRules: vi.fn(async () => [
    {
      id: 'r1',
      name: 'Máx. horas',
      description: 'Límite diario',
      ruleType: 'HARD',
      ruleEntity: 'TEACHER',
      params: [{ id: 'n', name: 'Horas', paramType: 'NUMBER' }],
    },
  ]),
  createScenarioRule,
}));
vi.mock('@react-front/courses-crud-feature', () => ({ getCourseSubjects: vi.fn() }));


function renderTab() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ScenarioRulesTab scenarioId="s1" />
    </QueryClientProvider>,
  );
}

async function openAndPick() {
  fireEvent.click(screen.getByRole('button', { name: /Nueva regla/ }));
  const select = await screen.findByRole('combobox');
  await waitFor(() => expect(select.getAttribute('aria-disabled')).not.toBe('true'));
  fireEvent.mouseDown(select);
  fireEvent.click(await screen.findByRole('option', { name: 'Máx. horas' }));
}

describe('ScenarioRulesTab', () => {
  beforeEach(() => createScenarioRule.mockReset());

  it('abre el drawer y muestra el campo del parámetro al elegir el tipo', async () => {
    renderTab();
    await openAndPick();
    expect(await screen.findByLabelText(/Horas/)).toBeTruthy();
    expect(screen.getByText('Límite diario')).toBeTruthy();
  });

  it('no llama a la API sin tipo de regla', async () => {
    renderTab();
    fireEvent.click(screen.getByRole('button', { name: /Nueva regla/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Guardar regla' }));
    expect(await screen.findByText('Elige un tipo de regla')).toBeTruthy();
    expect(createScenarioRule).not.toHaveBeenCalled();
  });

  it('envía ruleId y params y cierra el drawer', async () => {
    createScenarioRule.mockResolvedValue({});
    renderTab();
    await openAndPick();
    fireEvent.change(await screen.findByLabelText(/Horas/), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar regla' }));
    await waitFor(() =>
      expect(createScenarioRule).toHaveBeenCalledWith('s1', { ruleId: 'r1', params: [{ paramId: 'n', value: 4 }] }),
    );
    await waitFor(() => expect(screen.queryByText('Nueva regla', { selector: 'h6' })).toBeNull());
  });

  it('mantiene el drawer abierto si falla la API', async () => {
    createScenarioRule.mockRejectedValueOnce(new Error('boom'));
    renderTab();
    await openAndPick();
    fireEvent.change(await screen.findByLabelText(/Horas/), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar regla' }));
    expect(await screen.findByText(/No se pudo crear la regla: boom/)).toBeTruthy();
    expect(screen.getByLabelText(/Horas/)).toBeTruthy();
  });
});
