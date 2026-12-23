import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useCreateScenarioRule } from './useScenarioQueries';

vi.mock('../../../application/use-cases/scenario-use-cases', () => ({
  getScenarios: vi.fn(),
  createScenario: vi.fn(),
  createScenarioGroup: vi.fn(),
  getCourseOptions: vi.fn(),
  getScenarioGroups: vi.fn(),
  getSubjectTeachers: vi.fn(),
  getTeacherOptions: vi.fn(async () => ({ items: [], totalElements: 0 })),
  getRules: vi.fn(),
  getScenarioRules: vi.fn(),
  createScenarioRule: vi.fn(async () => ({})),
}));
vi.mock('@react-front/courses-crud-feature', () => ({ getCourseSubjects: vi.fn() }));


describe('useCreateScenarioRule', () => {
  it('invalida la caché de reglas del escenario tras crear', async () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, 'invalidateQueries');
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useCreateScenarioRule('s1'), { wrapper });
    await result.current.mutateAsync({ ruleId: 'r1', params: [] });
    await waitFor(() => expect(spy).toHaveBeenCalledWith({ queryKey: ['scenario-rules', 's1'] }));
  });
});
