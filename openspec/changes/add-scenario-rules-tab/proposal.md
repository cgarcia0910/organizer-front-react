# Proposal

## Why

El detalle de un escenario de cálculo solo tiene la pestaña **Grupos**. El backend ya expone las reglas (catálogo de reglas y reglas asignadas a un escenario) en `@cgarcia0910/api-calculation-scenario` 2.0.0, pero no hay forma de verlas ni de configurarlas desde la aplicación.

## What Changes

- Nueva pestaña **Reglas** en `/calculation-scenarios/:scenarioId`, junto a **Grupos**.
- Tabla de reglas del escenario (`GET /scenarios/{id}/rules`) con el mismo estilo que la tabla de grupos.
- Botón "Nueva regla" que abre un drawer lateral con:
  - un desplegable "Tipo de regla" cargado con el catálogo (`RulesApi.getRules`);
  - al elegir un tipo, un formulario generado a partir de `params` de la regla (`id`, `name`, `description`, `paramType`);
  - guardado con `POST /scenarios/{id}/rules` (`ruleId` y `params` con `paramId` y `value`).
- Un **factory de campos** que elige el componente según `paramType`:
  - `NUMBER`: campo numérico.
  - `DAYS_SELECTOR`: grupo de casillas de lunes a viernes (selección múltiple).
  - `DAYS_HOURS_SELECTOR`: tabla de casillas, días de lunes a viernes por horas de 1 a 6.
  - `TEACHER_SELECTOR`: desplegable de profesores del catálogo (`@cgarcia0910/api-academiccatalog`), con un máximo de 99 por estar paginado.
- Un `paramType` desconocido se muestra como campo no soportado y bloquea el guardado.

## Capabilities

### New Capabilities
- `escenario-calculo-reglas`: pestaña de reglas del escenario, alta de regla y formularios dinámicos por tipo de parámetro.

### Modified Capabilities
- `escenario-calculo`: la pestaña "Grupos" deja de ser la única del detalle (requisito "Pestañas del detalle").

## Out of Scope

- Editar los valores de una regla ya creada (`updateScenarioRuleParams`) y borrar reglas: no se piden.
- Filtros, orden o paginación del lado del servidor en la tabla.
- Validaciones de negocio entre reglas.

## Impact

- **Código nuevo**: componentes de pestaña, tabla, formulario y factory de campos en `libs/academic-offer/calculation-scenario-feature`; clientes `RulesApiFp` y `ScenarioRulesApiFp`; casos de uso y hooks de consulta.
- **Código modificado**: `calculation-scenario-detail-page.tsx` (nueva pestaña) y `client.ts`.
- **Dependencias**: ninguna nueva; `@cgarcia0910/api-calculation-scenario` ^2.0.0 ya está instalada.
- **Supuesto a confirmar**: la librería no documenta la forma JSON del `value` de cada tipo; ver `design.md`.
