# Tasks

## 1. Configuración y cliente

- [ ] 1.1 En `apps/react-front/vite.config.mts`, añadir la ruta `/calculation-scenario` al proxy de `server` y de `preview`, apuntando a `http://localhost:8081` sin reescritura (o según la respuesta a la pregunta 1 de `design.md`).
- [ ] 1.2 Crear la librería `libs/academic-offer/calculation-scenario-feature` con `package.json`, `project.json` (si hace falta), `tsconfig*.json`, `vite.config.mts`, `eslint.config.mjs` y `src/index.ts`, siguiendo `teacher-crud-feature`.
- [ ] 1.3 Registrar el alias `@react-front/calculation-scenario-feature` en `tsconfig.base.json` y en el workspace, igual que las demás librerías de `academic-offer`.
- [ ] 1.4 Confirmar que `@cgarcia0910/api-calculation-scenario` está en `package.json` y `package-lock.json` (ya declarada en `dependencies`).

## 2. Dominio y aplicación

- [ ] 2.1 `domain/entities/`: definir `Scenario`, `ScenarioGroup`, `ScenarioGroupCourse`, `ScenarioSubjectAssignment` y `CreateScenarioGroup` como tipos de la vista.
- [ ] 2.2 `application/use-cases/get-scenarios.ts`: llamar a `ScenariosApiFp(new Configuration({ basePath }))` y devolver la lista.
- [ ] 2.3 `application/use-cases/create-scenario.ts`: enviar `{ name, description? }`, omitiendo `description` si está vacía.
- [ ] 2.4 `application/use-cases/get-scenario-groups.ts`: llamar a `ScenarioGroupsApiFp` con el id del escenario.
- [ ] 2.5 `application/use-cases/create-scenario-group.ts`: enviar `groupName`, `courseId` y `subjectAssignments`.
- [ ] 2.6 Tests de cada caso de uso con `vi.mock` del cliente, en `*.spec.ts` junto al código.

## 3. Datos (hooks)

- [ ] 3.1 `useScenarios`: `useQuery` con clave `['scenarios']`.
- [ ] 3.2 `useCreateScenario`: `useMutation` que invalida `['scenarios']` al terminar con éxito.
- [ ] 3.3 `useScenarioGroups(scenarioId)`: `useQuery` con clave `['scenario-groups', scenarioId]`, deshabilitada sin id.
- [ ] 3.4 `useCreateScenarioGroup(scenarioId)`: `useMutation` que invalida `['scenario-groups', scenarioId]`.
- [ ] 3.5 Reutilizar `useCourseOptions` y `useCourseSubjects` de `teacher-crud-feature` o duplicarlos en la nueva librería, según la respuesta a la pregunta 2 de `design.md`.
- [ ] 3.6 Tests de los hooks: éxito, error e invalidación de caché.

## 4. Listado de escenarios

- [ ] 4.1 `CalculationScenariosHeader`: título "Escenario de cálculo", descripción y botón "Nuevo escenario" arriba a la derecha.
- [ ] 4.2 `CalculationScenariosTable`: columnas Nombre y Descripción, filas clicables que navegan a `/calculation-scenarios/{id}`, estado de carga y mensaje de lista vacía.
- [ ] 4.3 `NewScenarioForm`: campos Nombre (obligatorio, `trim`) y Descripción (opcional), con validación con `zod` y botón "Guardar escenario".
- [ ] 4.4 `CalculationScenariosPage`: orquesta el listado, el error de carga (`Alert`) y el `Drawer` derecho con `top: 64px`, igual que `TeachersPage`.
- [ ] 4.5 Tests: carga, error, lista vacía, navegación al pulsar fila, alta válida, nombre vacío, error al crear.

## 5. Detalle de escenario

- [ ] 5.1 `CalculationScenarioDetailPage`: lee `:scenarioId` con `useParams`, obtiene el escenario de `useScenarios` y muestra el `Breadcrumbs` `Escenarios > <nombre>`, con "Escenarios" como enlace a `/calculation-scenarios`.
- [ ] 5.2 Estado "Escenario no encontrado" con enlace de vuelta si el id no está en el listado.
- [ ] 5.3 Grupo de pestañas (MUI `Tabs`) con una sola pestaña "Grupos", activa por defecto.
- [ ] 5.4 Tests: migas de pan, enlace de vuelta, escenario no encontrado, pestaña por defecto.

## 6. Pestaña Grupos

- [ ] 6.1 `ScenarioGroupsTab`: cabecera con botón "Nuevo grupo" y tabla de grupos.
- [ ] 6.2 `ScenarioGroupsTable`: columnas Nombre del grupo, Curso y Asignaturas. Cada asignación muestra `asignatura – profesor`; sin asignaciones muestra "Sin asignaturas".
- [ ] 6.3 Estados: carga, error, escenario sin grupos.
- [ ] 6.4 Tests de la tabla con grupos con y sin asignaciones.

## 7. Formulario de grupo

- [ ] 7.1 `NewScenarioGroupForm`: `react-hook-form` + `zod`. Campos Nombre del grupo y Curso (obligatorios), y `useFieldArray` para las filas de asignación.
- [ ] 7.2 `ScenarioGroupAssignmentRow`: selects de Asignatura (cargadas según el curso) y Profesor (desde el listado de profesores). Botón para eliminar fila.
- [ ] 7.3 Botón "Añadir asignación". El formulario exige al menos una fila y muestra el error si se eliminan todas.
- [ ] 7.4 Al cambiar el curso, recargar asignaturas y limpiar las filas con asignatura que no pertenece al nuevo curso.
- [ ] 7.5 Envío: llamar a `createScenarioGroup`, cerrar el drawer al éxito y mostrar error sin cerrarlo al fallar.
- [ ] 7.6 Tests: envío válido, validación de filas, sin filas, cambio de curso limpia asignaturas, error al crear.

## 8. Menú y rutas

- [ ] 8.1 En `SidebarMenu.tsx`, añadir `ListItemButton` "Escenario de cálculo" de primer nivel con icono `Calculate`, entre "Oferta académica" y "Configuración". Navega a `/calculation-scenarios` y se resalta con `pathname.startsWith('/calculation-scenarios')`.
- [ ] 8.2 En `SidebarMenu.spec.tsx`, test de navegación y de resaltado en el detalle.
- [ ] 8.3 En `dashboard.tsx`, añadir dentro de `ProtectedRoute` las rutas `/calculation-scenarios` y `/calculation-scenarios/:scenarioId`.
- [ ] 8.4 En `sidebar-links.spec.tsx`, test de la URL tras pulsar "Escenario de cálculo" y de que se renderiza el listado.

## 9. Verificación

- [ ] 9.1 `npx nx lint react-front` y `npx nx lint calculation-scenario-feature` sin errores.
- [ ] 9.2 `npx vitest run` desde la raíz; todos los tests nuevos y los existentes pasan.
- [ ] 9.3 `npx nx build react-front` sin errores de tipos.
- [ ] 9.4 Prueba manual en `npx nx serve react-front`: listado, alta de escenario, detalle, migas, alta de grupo con dos filas y cambio de curso.
- [ ] 9.5 Actualizar `openspec/specs/shell-navegacion/spec.md` y crear `openspec/specs/escenario-calculo/spec.md` al archivar el cambio (ver `openspec-archive-change`).
