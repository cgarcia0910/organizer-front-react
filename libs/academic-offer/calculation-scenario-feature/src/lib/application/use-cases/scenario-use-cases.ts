import {
  Configuration,
  CoursesApiFp,
  QueriesApiFp,
} from '@cgarcia0910/api-academiccatalog';
import type { CreateScenarioGroupRequest } from '@cgarcia0910/api-calculation-scenario';
import { scenarioGroupsApi, scenariosApi } from '../client';
import type { CreateScenarioInput } from '../../domain/entities/scenario';

const catalogConfiguration = new Configuration({ basePath: '/resources' });
const catalogCourses = CoursesApiFp(catalogConfiguration);
const catalogQueries = QueriesApiFp(catalogConfiguration);

// Compromiso: no hay listado de cursos sin paginar; se pide una página grande de una vez.
export const COURSE_OPTIONS_SIZE = 99;
// Compromiso: profesores habilitados para una asignatura, en una sola página.
const SUBJECT_TEACHERS_SIZE = 99;

export async function getScenarios() {
  const request = await scenariosApi.getScenarios();
  return (await request()).data;
}

export async function createScenario(input: CreateScenarioInput) {
  const description = input.description?.trim();
  const request = await scenariosApi.createScenario({
    name: input.name.trim(),
    ...(description ? { description } : {}),
  });
  return (await request()).data;
}

export async function getScenarioGroups(scenarioId: string) {
  const request = await scenarioGroupsApi.getScenarioGroups(scenarioId);
  return (await request()).data;
}

export async function createScenarioGroup(
  scenarioId: string,
  input: CreateScenarioGroupRequest,
) {
  const request = await scenarioGroupsApi.createScenarioGroup(scenarioId, input);
  return (await request()).data;
}

/** Página de cursos del catálogo para el selector de curso (con `totalElements` para avisar si se trunca). */
export async function getCourseOptions() {
  const request = await catalogCourses.listCourses(0, COURSE_OPTIONS_SIZE);
  return (await request()).data;
}

/** Profesores con habilitación efectiva para una asignatura del curso. */
export async function getSubjectTeachers(courseId: string, subjectId: string) {
  const request = await catalogQueries.listTeachersForSubject(
    courseId,
    subjectId,
    0,
    SUBJECT_TEACHERS_SIZE,
  );
  return (await request()).data.items;
}
