// Tipos del backend de cálculo, reexportados para que las capas superiores no importen la librería cliente.
export type {
  Scenario,
  ScenarioGroup,
  CreateScenarioGroupRequest,
  CreateSubjectAssignment,
} from '@cgarcia0910/api-calculation-scenario';

export interface CreateScenarioInput {
  name: string;
  description?: string;
}
