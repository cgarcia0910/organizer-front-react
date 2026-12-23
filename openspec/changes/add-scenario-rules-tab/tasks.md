# Tasks

## 1. Dominio y acceso a datos

- [x] 1.1 Crear `domain/entities/rule-params.ts` con los tipos `Rule`, `RuleParam`, `ScenarioRule` reexportados, las constantes de días (`MONDAY`…`FRIDAY` con etiqueta) y horas (1–6), y los tipos de valor por `paramType`. Verificar: `npx tsc --noEmit -p libs/academic-offer/calculation-scenario-feature/tsconfig.lib.json` sin errores.
- [x] 1.2 Añadir `RulesApiFp` y `ScenarioRulesApiFp` a `application/client.ts`. Verificar: compila y ambos se exportan.
- [x] 1.3 Añadir `getRules`, `getScenarioRules` y `createScenarioRule` a `scenario-use-cases.ts`. Verificar: test unitario con la API simulada que comprueba los argumentos de `createScenarioRule`.
- [x] 1.4 Añadir los hooks `useRules`, `useScenarioRules` y `useCreateScenarioRule` (invalida `['scenario-rules', scenarioId]`). Verificar: test del hook que comprueba la invalidación tras crear.

## 2. Campos de parámetro y factory

- [x] 2.1 Crear `NumberParamField` (campo numérico). Verificar: test de componente que escribe un número y recibe `onChange` con un `number`.
- [x] 2.2 Crear `DaysParamField` (casillas de lunes a viernes). Verificar: test que marca dos días y recibe exactamente esos dos.
- [x] 2.3 Crear `DaysHoursParamField` (tabla de casillas, 5 días × 6 horas). Verificar: test que marca lunes–1 y viernes–6 y recibe exactamente esas dos combinaciones.
- [x] 2.4 Crear el factory `createParamField(param)` con registro por `paramType` y campo "Tipo de parámetro no soportado" por defecto. Verificar: test que comprueba el componente devuelto para cada tipo y para un tipo desconocido.

## 3. Formulario de nueva regla

- [x] 3.1 Crear el generador del esquema `zod` por tipo de regla (`buildRuleSchema`). Verificar: tests en `scenario-schemas.spec.ts` para número vacío, días vacíos, horas vacías y tipo no soportado.
- [x] 3.2 Crear `NewScenarioRuleForm`: desplegable "Tipo de regla", descripción, campos por factory, reinicio al cambiar de tipo, envío con `{ ruleId, params }`, errores de carga y de guardado. Verificar: test de componente del envío válido, sin tipo elegido y con error de la API (el drawer sigue abierto).

## 4. Pestaña y tabla

- [x] 4.1 Crear `ScenarioRulesTable` (columnas Nombre, Tipo, Entidad, Parámetros; vacío y "Sin parámetros"). Verificar: test de componente similar a `ScenarioGroupsTable.spec.tsx`.
- [x] 4.2 Crear `ScenarioRulesTab` con botón "Nueva regla", tabla, alerta de error y `Drawer`. Verificar: test que abre el drawer.
- [x] 4.3 Añadir la pestaña "Reglas" a `calculation-scenario-detail-page.tsx` (`DetailTab = 'groups' | 'rules'`). Verificar: test o prueba manual de cambio de pestaña con "Grupos" por defecto.

## 5. Selector de profesor

- [x] 5.1 Añadir `TEACHER_SELECTOR` al dominio, `getTeacherOptions` (página de 99) y `useTeacherOptions`. Verificar: test del esquema que rechaza profesor sin elegir.
- [x] 5.2 Crear `TeacherParamField`, registrarlo en el factory y mostrar el nombre del profesor en la tabla. Verificar: tests del campo (emite el id) y de la tabla (muestra el nombre).

## 6. Verificación

- [x] 6.1 Ejecutar lint, tests y build de la librería y de `react-front`. Verificar: los tres comandos terminan sin errores.
- [ ] 6.2 Confirmar con el backend la forma del `value` de `DAYS_SELECTOR`, `DAYS_HOURS_SELECTOR` y `TEACHER_SELECTOR` y crear una regla de cada tipo contra el backend real. Verificar: la regla aparece en la tabla con los valores correctos.
