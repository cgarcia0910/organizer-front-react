import {
  Configuration,
  RulesApiFp,
  ScenarioGroupsApiFp,
  ScenarioRulesApiFp,
  ScenariosApiFp,
} from '@cgarcia0910/api-calculation-scenario';

// Prefijo del backend de cálculo; el proxy de Vite lo reenvía (ver vite.config.mts).
const configuration = new Configuration({ basePath: '/calculation-scenario/v1' });

export const scenariosApi = ScenariosApiFp(configuration);
export const scenarioGroupsApi = ScenarioGroupsApiFp(configuration);
export const rulesApi = RulesApiFp(configuration);
export const scenarioRulesApi = ScenarioRulesApiFp(configuration);
