import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCourseSubjects, type SubjectWithId } from '@react-front/courses-crud-feature';
import type {
  CreateScenarioGroupRequest,
  CreateScenarioRuleRequest,
} from '@cgarcia0910/api-calculation-scenario';
import {
  createScenario,
  createScenarioGroup,
  createScenarioRule,
  getCourseOptions,
  getRules,
  getScenarioGroups,
  getScenarioRules,
  getScenarios,
  getSubjectTeachers,
  getTeacherOptions,
} from '../../../application/use-cases/scenario-use-cases';
import type { CreateScenarioInput } from '../../../domain/entities/scenario';

export function useScenarios() {
  return useQuery({
    queryKey: ['scenarios'],
    queryFn: getScenarios,
  });
}

export function useCreateScenario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateScenarioInput) => createScenario(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scenarios'] });
    },
  });
}

export function useScenarioGroups(scenarioId: string) {
  return useQuery({
    queryKey: ['scenario-groups', scenarioId],
    queryFn: () => getScenarioGroups(scenarioId),
    enabled: !!scenarioId,
  });
}

export function useCreateScenarioGroup(scenarioId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateScenarioGroupRequest) => createScenarioGroup(scenarioId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scenario-groups', scenarioId] });
    },
  });
}

export function useCourseOptions() {
  return useQuery({
    queryKey: ['course-options'],
    queryFn: getCourseOptions,
  });
}

/** Mismo queryKey que en teacher-crud-feature: comparten caché de asignaturas por curso. */
export function useCourseSubjects(courseId: string | undefined) {
  return useQuery({
    queryKey: ['course-subjects', courseId],
    queryFn: (): Promise<SubjectWithId[]> => getCourseSubjects(courseId as string),
    enabled: !!courseId,
  });
}

export function useSubjectTeachers(courseId: string, subjectId: string) {
  return useQuery({
    queryKey: ['subject-teachers', courseId, subjectId],
    queryFn: () => getSubjectTeachers(courseId, subjectId),
    enabled: !!courseId && !!subjectId,
  });
}

export function useRules(enabled = true) {
  return useQuery({
    queryKey: ['rules'],
    queryFn: getRules,
    enabled,
  });
}

export function useScenarioRules(scenarioId: string) {
  return useQuery({
    queryKey: ['scenario-rules', scenarioId],
    queryFn: () => getScenarioRules(scenarioId),
    enabled: !!scenarioId,
  });
}

export function useCreateScenarioRule(scenarioId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateScenarioRuleRequest) => createScenarioRule(scenarioId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scenario-rules', scenarioId] });
    },
  });
}

export function useTeacherOptions(enabled = true) {
  return useQuery({
    queryKey: ['teacher-options'],
    queryFn: getTeacherOptions,
    enabled,
  });
}
