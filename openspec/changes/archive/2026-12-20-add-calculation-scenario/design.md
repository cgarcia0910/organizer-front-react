# Design

## Contexto observado

- **Cliente de cálculo** (`node_modules/@cgarcia0910/api-calculation-scenario`): `ScenariosApi` con `createScenario` (`POST /scenarios`) y `getScenarios` (`GET /scenarios`); `ScenarioGroupsApi` con `createScenarioGroup` (`POST /scenarios/{idScenario}/groups`) y `getScenarioGroups` (`GET /scenarios/{idScenario}/groups`). No hay endpoint de detalle de un escenario ni de edición o borrado.
- **Modelos**: `Scenario { id, name, description? }`. `ScenarioGroup { id, name, course: Course, subjectAssignments: SubjectAssignment[] }`, con `SubjectAssignment { subject: Subject, teacher: Teacher }`. `CreateScenarioGroupRequest { groupName, courseId, subjectAssignments: { subjectId, teacherId }[] }`.
- **URL base del cliente**: el `BASE_PATH` de la librería es un marcador (`https://api.example.com/calculation-scenario/v1`). Hay que pasar `new Configuration({ basePath: ... })` igual que hacen las librerías de catálogo con `/resources`.
- **Proxy de Vite** (`apps/react-front/vite.config.mts`): solo hay reglas para `/api`, `/ai` y `/resources`, en `server` y en `preview`.
- **Catálogo**: `teacher-crud-feature` ya consume `@cgarcia0910/api-academiccatalog` para cursos (`get-course-options.ts`), profesores (`get-teacher-page.ts`) y asignaturas de un curso (`useCourseSubjects`). El formulario de grupo puede reutilizar esas piezas.
- **Patrón de UX**: `TeachersPage` abre un `Drawer` a la derecha con `top: 64px` y altura `calc(100% - 64px)`, con `key` por registro. `TeachersHeader` pone el botón "Nuevo profesor" arriba a la derecha. El formulario de habilitaciones (`HabilitationRowFields`, `TeacherHabilitationsTable`) es el modelo para las filas anidadas.
- **Enrutado**: `apps/react-front/src/app/dashboard.tsx` define las rutas dentro de `<Route element={<ProtectedRoute />}>`, con `*` redirigiendo a `/academic-offer/courses`.
- **Menú**: `SidebarMenu.tsx` tiene Dashboard, Oferta académica (colapsable) y Configuración, todos de primer nivel.

## Decisiones

### D1. Librería nueva por dominio

Se crea `libs/academic-offer/calculation-scenario-feature` con paquete `@react-front/calculation-scenario-feature`, con la misma estructura de capas que `teacher-crud-feature`:

- `src/lib/domain/entities/` — tipos de la vista (`Scenario`, `ScenarioGroup`, `CreateScenarioGroup`), mapeados desde la librería cliente.
- `src/lib/application/use-cases/` — `get-scenarios`, `create-scenario`, `get-scenario-groups`, `create-scenario-group`, que llaman a `ScenariosApiFp` y `ScenarioGroupsApiFp`.
- `src/lib/presentation/pages/` — `calculation-scenarios-page.tsx` (listado) y `calculation-scenario-detail-page.tsx` (detalle con migas y pestañas).
- `src/lib/presentation/components/` — cabecera del listado, tabla de escenarios, formulario de escenario, pestaña de grupos, tabla de grupos, formulario de grupo.
- `src/lib/presentation/hooks/data-access/` — `useScenarios`, `useCreateScenario`, `useScenarioGroups`, `useCreateScenarioGroup`.

`dashboard.tsx` importa las dos páginas desde `src/index.ts`, igual que `TeachersPage`.

### D2. Detalle sin endpoint por id

No existe `GET /scenarios/{id}`. El detalle usa `useScenarios()` (misma clave de caché que el listado) y busca el escenario por id. Mientras carga, la migas muestran "Escenario" como texto provisional. Si no aparece, se muestra "Escenario no encontrado". Se descarta pasar el nombre por `location.state` porque se rompe al recargar la página.

### D3. Cliente de cálculo y proxy

- Se añade la ruta `'/calculation-scenario'` al proxy de `server` y `preview` de Vite, apuntando a `http://localhost:8081` como `/resources`.
- Las llamadas usan `new Configuration({ basePath: '/calculation-scenario/v1' })`.
- **Supuesto**: el backend monta sus rutas bajo `/calculation-scenario/v1`, de modo que el proxy no reescribe el prefijo. Ver "Preguntas abiertas".

### D4. Pestañas en la URL o en estado

Las pestañas se mantienen en estado local de la página (MUI `Tabs`), sin rutas propias. Con una única pestaña no compensa añadir `/grupos` a la URL. Cuando se añadan pestañas se puede pasar a `?tab=`.

### D5. Formulario de grupo con filas anidadas

- El formulario usa `react-hook-form` + `zod`, como `NewEditTeacherForm`. El esquema exige `groupName` y `courseId` no vacíos, y `subjectAssignments` con al menos una fila, cada una con `subjectId` y `teacherId` no vacíos.
- Las filas usan `useFieldArray`, con el mismo diseño que `HabilitationRowFields`.
- Al cambiar `courseId`, las asignaturas se cargan con `useCourseSubjects(courseId)` y las filas con una asignatura que no pertenece al curso nuevo se limpian.
- La lista de profesores se obtiene del listado de profesores existente (`getTeacherPage`), pidiendo un tamaño suficiente para un desplegable. **Supuesto**: el número de profesores cabe en una sola página. Ver "Preguntas abiertas".

### D6. Estado del drawer

Igual que `TeachersPage`: `open` en la página, la cabecera llama a `onCreate`, y el formulario va en un `Drawer` anclado a la derecha con `key` del escenario o grupo. Al guardar con éxito se cierra y se invalida la clave de caché correspondiente (`['scenarios']` o `['scenario-groups', scenarioId]`).

### D7. Presentación de grupos

La tabla de grupos tiene una fila por grupo. La columna "Asignaturas" muestra las asignaciones en una lista (`asignatura – profesor`), que es la parte anidada del modelo. No se usa un DataGrid con filas expandibles en esta iteración.

### D8. Menú

"Escenario de cálculo" es un `ListItemButton` de primer nivel entre "Oferta académica" y "Configuración", con icono `Calculate` de `@mui/icons-material`. Se resalta cuando la ruta empieza por `/calculation-scenarios`.

## Preguntas abiertas

1. **Prefijo del backend.** ¿Las rutas de cálculo viven en `/calculation-scenario/v1` detrás del mismo host que `/resources` (`localhost:8081`)? Si es otro host o prefijo, cambian D3 y el proxy.
2. **Listado de profesores para el formulario de grupo.** ¿Hay un endpoint de opciones (como `getCourseOptions`) o se usa el listado paginado? Si el listado es paginado, el desplegable necesita búsqueda.
3. **Nombre del escenario en el detalle.** D2 depende de que el listado de escenarios siga siendo barato de obtener. Si el backend añade `GET /scenarios/{id}`, D2 se simplifica.

## Riesgos

- Sin `GET /scenarios/{id}`, un detalle abierto directamente desde un enlace antiguo depende de que el listado contenga el escenario. Un escenario recién creado puede no aparecer si la caché está obsoleta; el alta invalida `['scenarios']`, así que no debería ocurrir.
- La librería cliente declara `axios` como dependencia. Ya hay `axios` en el árbol de dependencias por el catálogo; no se espera conflicto, pero conviene confirmarlo al instalar.
