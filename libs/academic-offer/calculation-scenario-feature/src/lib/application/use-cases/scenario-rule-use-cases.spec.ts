import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createScenarioRule, getRules, getScenarioRules } from './scenario-use-cases';

const { createScenarioRuleApi } = vi.hoisted(() => ({
  createScenarioRuleApi: vi.fn(async () => async () => ({ data: {} })),
}));

vi.mock('../client', () => ({
  scenariosApi: {},
  scenarioGroupsApi: {},
  rulesApi: { getRules: vi.fn(async () => async () => ({ data: [{ id: 'r1' }] })) },
  scenarioRulesApi: {
    getScenarioRules: vi.fn(async () => async () => ({ data: [{ id: 'sr1' }] })),
    createScenarioRule: createScenarioRuleApi,
  },
}));


describe('casos de uso de reglas', () => {
  beforeEach(() => vi.clearAllMocks());

  it('getRules y getScenarioRules devuelven los datos', async () => {
    expect(await getRules()).toEqual([{ id: 'r1' }]);
    expect(await getScenarioRules('s1')).toEqual([{ id: 'sr1' }]);
  });

  it('createScenarioRule envía el id del escenario y el cuerpo', async () => {
    const input = { ruleId: 'r1', params: [{ paramId: 'n', value: 3 }] };
    await createScenarioRule('s1', input);
    expect(createScenarioRuleApi).toHaveBeenCalledWith('s1', input);
  });
});
