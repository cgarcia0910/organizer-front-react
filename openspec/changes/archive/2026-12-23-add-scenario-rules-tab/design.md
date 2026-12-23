# Design

## Context

La feature vive en `libs/academic-offer/calculation-scenario-feature` con capas `domain/`, `application/` y `presentation/`. La pestaña **Grupos** (`ScenarioGroupsTab`, `ScenarioGroupsTable`, `NewScenarioGroupForm`) es el patrón a seguir: tabla `DataGrid`, botón que abre un `Drawer` derecho, formulario con `react-hook-form` + `zod`, hooks de TanStack Query. Ver `proposal.md` para la motivación.

La librería `@cgarcia0910/api-calculation-scenario` 2.0.0 (ya instalada) expone:

- `RulesApi.getRules()` → `Rule[]` con `id`, `name`, `description`, `ruleType`, `ruleEntity`, `params: RuleParam[]`; `RuleParam` tiene `id`, `name`, `description?`, `paramType` (string).
- `ScenarioRulesApi.getScenarioRules(idScenario)` → `ScenarioRule[]` (con `params` que incluyen `paramId`, `name`, `paramType` y `value`).
- `ScenarioRulesApi.createScenarioRule(idScenario, { ruleId, params: [{ paramId, value }] })`.

## Goals / Non-Goals

**Goals:**
- Pestaña Reglas con tabla y alta, con el mismo aspecto y flujo que Grupos.
- Formulario dinámico extensible: añadir un `paramType` nuevo debe ser registrar un componente, sin tocar el formulario.

**Non-Goals:**
- Editar o borrar reglas, y `updateScenarioRuleParams`.

## Decisions

**1. Factory de campos por registro.** Un mapa `paramType → componente` (`NUMBER`, `DAYS_SELECTOR`, `DAYS_HOURS_SELECTOR`) y una función `createParamField(param)` que devuelve el componente o un campo de "no soportado". Alternativa descartada: `switch` dentro del formulario, porque obliga a editarlo con cada tipo nuevo.

**2. Contrato común de campo.** Cada campo recibe `param`, `value`, `onChange`, `error`. El formulario los conecta con `Controller` de `react-hook-form`, con un valor por `paramId` en el objeto `values`.

**3. Esquema de validación dinámico.** El esquema `zod` se construye a partir del tipo de regla elegido: `ruleId` obligatorio y, por parámetro, una validación según su tipo (`NUMBER`: número finito; los otros dos: al menos un elemento). Se reinicia el formulario al cambiar de tipo de regla.

**4. Forma del `value` (supuesto).** La librería tipa `value` como `any` y no documenta la forma. Se propone:
- `NUMBER`: `number`.
- `DAYS_SELECTOR`: `string[]` con códigos `MONDAY`…`FRIDAY`.
- `DAYS_HOURS_SELECTOR`: `{ day: string; hour: number }[]` con `day` en `MONDAY`…`FRIDAY` y `hour` de 1 a 6.
- `TEACHER_SELECTOR`: `string` con el id del profesor.

Se centraliza en un módulo de dominio (`rule-params.ts`) para que cambiarla sea tocar un solo sitio.

**4b. Profesores.** `TEACHER_SELECTOR` usa `TeachersApiFp.listTeachers(0, 99)` (`useTeacherOptions`, clave `['teacher-options']`), con el mismo compromiso que `COURSE_OPTIONS_SIZE`: una sola página de 99 y aviso si `totalElements` la supera. La tabla de reglas resuelve el id a nombre con esa misma consulta, solo si alguna regla tiene un parámetro de ese tipo.

**5. Catálogo y reglas del escenario con consultas separadas.** `useRules` (clave `['rules']`, se carga al abrir el drawer) y `useScenarioRules(scenarioId)` (clave `['scenario-rules', scenarioId]`), invalidada tras crear. Clientes nuevos `RulesApiFp` y `ScenarioRulesApiFp` en `client.ts`, con el mismo `basePath`.

**6. Tabla.** Columnas Nombre, Tipo (`ruleType`), Entidad (`ruleEntity`) y Parámetros (`name: valor` por línea, con un formateador por `paramType`). Los valores `DAYS_*` se muestran con etiquetas en español.

## Risks / Trade-offs

- **Forma del `value` no confirmada con el backend**: si difiere, el alta fallará o guardará datos que la tabla no sepa mostrar. Mitigación: módulo único; confirmar con el backend antes de dar por buena la implementación.
- **`paramType` llega como `string`**, sin enum en el tipo: un valor nuevo del backend cae en "no soportado" y bloquea el alta de esa regla hasta añadir su componente.
- **Un parámetro numérico sin límites**: no hay mínimo ni máximo en el contrato; solo se exige un número finito.

## Open Questions

- ¿Cuál es la forma exacta del `value` para `DAYS_SELECTOR` y `DAYS_HOURS_SELECTOR`, y los códigos de día que acepta el backend? Hasta confirmarlo se aplica el supuesto de la decisión 4.
