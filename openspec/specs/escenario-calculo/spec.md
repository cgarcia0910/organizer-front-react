# escenario-calculo Specification

## Purpose

Describe el listado, alta y detalle de escenarios de cálculo y la gestión de sus grupos (curso y asignaciones de asignatura-profesor), accesibles en `/calculation-scenarios` solo para usuarios autenticados.

## Requirements

### Requirement: Listado de escenarios

El sistema SHALL mostrar en `/calculation-scenarios` una tabla con todos los escenarios devueltos por `GET /scenarios`. La tabla muestra las columnas Nombre y Descripción. La tabla no está paginada del lado del servidor: la librería devuelve la lista completa.

#### Scenario: Carga inicial

- **WHEN** el usuario accede a `/calculation-scenarios`
- **THEN** se llama a `getScenarios` y las filas muestran los escenarios recibidos
- **AND** mientras carga se muestra el indicador de carga de la tabla

#### Scenario: Escenario sin descripción

- **WHEN** un escenario llega sin `description`
- **THEN** la celda de descripción aparece vacía

#### Scenario: Error al cargar

- **WHEN** la petición del listado falla
- **THEN** se muestra un mensaje de error visible y la tabla no muestra filas antiguas

#### Scenario: Listado vacío

- **WHEN** `getScenarios` devuelve una lista vacía
- **THEN** la tabla muestra un mensaje indicando que no hay escenarios

### Requirement: Navegación al detalle de un escenario

El sistema SHALL navegar a `/calculation-scenarios/:scenarioId` cuando el usuario pulsa una fila del listado o su acción "Ver detalle".

#### Scenario: Abrir detalle desde el listado

- **WHEN** el usuario pulsa la fila de un escenario
- **THEN** la URL cambia a `/calculation-scenarios/{id}` con el id de ese escenario

### Requirement: Alta de escenario

El sistema SHALL abrir un drawer lateral con el formulario "Nuevo escenario" al pulsar el botón "Nuevo escenario" en la cabecera del listado. El formulario SHALL tener los campos Nombre (obligatorio) y Descripción (opcional).

#### Scenario: Envío válido

- **WHEN** el usuario introduce un nombre y pulsa "Guardar escenario"
- **THEN** el drawer permanece abierto hasta recibir la respuesta de la API
- **AND** se llama a `POST /scenarios` con `name` y, si se ha escrito, `description`
- **AND** al terminar con éxito el drawer se cierra y la caché del listado de escenarios se invalida

#### Scenario: Nombre vacío

- **WHEN** el usuario envía el formulario con el nombre vacío o solo con espacios
- **THEN** se muestra un error en el campo Nombre y no se llama a la API

#### Scenario: Descripción vacía

- **WHEN** el usuario deja la descripción vacía
- **THEN** la petición se envía sin el campo `description`

#### Scenario: Error al crear

- **WHEN** falla `POST /scenarios`
- **THEN** se muestra un mensaje de error visible
- **AND** el drawer permanece abierto con los datos introducidos

### Requirement: Cabecera y migas de pan del detalle

El sistema SHALL mostrar en la página de detalle un breadcrumb con la forma `Escenarios > <nombre del escenario>`. "Escenarios" SHALL navegar a `/calculation-scenarios`. El nombre del escenario se obtiene del listado de escenarios.

#### Scenario: Migas de pan

- **WHEN** el usuario está en `/calculation-scenarios/{id}` y el escenario existe en el listado
- **THEN** el breadcrumb muestra "Escenarios" como enlace y el nombre del escenario como texto actual

#### Scenario: Volver al listado

- **WHEN** el usuario pulsa "Escenarios" en el breadcrumb
- **THEN** la URL cambia a `/calculation-scenarios`

#### Scenario: Escenario no encontrado

- **WHEN** el id de la URL no corresponde a ningún escenario del listado
- **THEN** se muestra un mensaje de "Escenario no encontrado" con un enlace de vuelta a "Escenarios"

### Requirement: Pestañas del detalle

El sistema SHALL mostrar en el detalle un grupo de pestañas con "Grupos" y "Reglas". "Grupos" es la pestaña activa por defecto.

#### Scenario: Pestaña por defecto

- **WHEN** el usuario abre el detalle de un escenario
- **THEN** la pestaña "Grupos" aparece seleccionada y se muestra su contenido

#### Scenario: Cambiar a Reglas

- **WHEN** el usuario pulsa la pestaña "Reglas"
- **THEN** la pestaña "Reglas" aparece seleccionada y se muestra su contenido

### Requirement: Listado de grupos de un escenario

El sistema SHALL mostrar en la pestaña "Grupos" una tabla con los grupos devueltos por `GET /scenarios/{idScenario}/groups`. Las columnas son Nombre del grupo, Curso y Asignaturas. La columna Asignaturas muestra cada asignación como asignatura y profesor.

#### Scenario: Carga de grupos

- **WHEN** se muestra la pestaña "Grupos" de un escenario
- **THEN** se llama a `getScenarioGroups` con el id del escenario
- **AND** cada fila muestra el nombre del grupo, el nombre del curso y las asignaciones `asignatura – profesor` del grupo

#### Scenario: Grupo sin asignaciones

- **WHEN** un grupo llega con `subjectAssignments` vacío
- **THEN** la columna Asignaturas muestra "Sin asignaturas"

#### Scenario: Escenario sin grupos

- **WHEN** `getScenarioGroups` devuelve una lista vacía
- **THEN** la tabla muestra un mensaje indicando que el escenario no tiene grupos

#### Scenario: Error al cargar grupos

- **WHEN** la petición de grupos falla
- **THEN** se muestra un mensaje de error visible y la tabla no muestra filas antiguas

### Requirement: Alta de grupo

El sistema SHALL abrir un drawer lateral con el formulario "Nuevo grupo" al pulsar "Nuevo grupo" en la pestaña "Grupos". El formulario SHALL tener Nombre del grupo (obligatorio) y Curso (obligatorio), elegido de la lista de cursos del catálogo (página de hasta 99 cursos).

Al elegir curso, el formulario SHALL cargar una fila por cada asignatura activa del curso. Cada fila muestra la asignatura (no editable) y un selector Profesor obligatorio con los profesores habilitados para esa asignatura. Todas las asignaturas del curso SHALL tener profesor para poder guardar; el formulario no permite añadir ni quitar filas.

#### Scenario: Envío válido de grupo

- **WHEN** el usuario rellena el nombre, elige curso y asigna un profesor a cada asignatura, y pulsa "Guardar grupo"
- **THEN** el drawer permanece abierto hasta recibir la respuesta de la API
- **AND** se llama a `POST /scenarios/{idScenario}/groups` con `groupName`, `courseId` y `subjectAssignments` (una entrada por asignatura, con `subjectId` y `teacherId`)
- **AND** al terminar con éxito el drawer se cierra y la caché de grupos del escenario se invalida

#### Scenario: Primera elección de curso

- **WHEN** el usuario elige un curso sin asignaciones previas en el formulario
- **THEN** se cargan las asignaturas del curso como filas, sin pedir confirmación

#### Scenario: Cambio de curso con asignaciones

- **WHEN** el usuario elige un curso distinto estando ya cargadas las asignaciones de otro curso
- **THEN** se muestra un diálogo "¿Cambiar de curso?" con el texto "El cambio de curso provocará el borrado de las asignaciones configuradas. ¿Desea continuar?" y las opciones "No" y "Sí"
- **AND** con "Sí" se borran las asignaciones, se cargan las asignaturas del nuevo curso como filas y el curso queda cambiado
- **AND** con "No" el curso no cambia y las asignaciones se mantienen

#### Scenario: Curso sin asignaturas

- **WHEN** el curso elegido no tiene asignaturas activas
- **THEN** no aparecen filas y el envío muestra que el curso no tiene asignaturas

#### Scenario: Asignatura sin profesores habilitados

- **WHEN** una asignatura no tiene profesores habilitados
- **THEN** su selector de profesor queda vacío con el aviso "Ningún profesor está habilitado para esta asignatura"
- **AND** el formulario no se puede guardar mientras esa asignatura no tenga profesor

#### Scenario: Error al cargar asignaturas

- **WHEN** falla la carga de las asignaturas del curso elegido
- **THEN** se muestra un mensaje de error y el curso no cambia

#### Scenario: Error al crear grupo

- **WHEN** falla `POST /scenarios/{idScenario}/groups`
- **THEN** se muestra un mensaje de error visible
- **AND** el drawer permanece abierto con los datos introducidos

### Requirement: Acceso protegido al escenario de cálculo

El sistema MUST mostrar el listado, el detalle y el alta solo a usuarios autenticados, con las mismas restricciones que el resto del dashboard: sin sesión, la ruta redirige a `/login` conservando la ruta de origen.

#### Scenario: Usuario sin sesión

- **WHEN** un usuario sin sesión accede a `/calculation-scenarios` o a `/calculation-scenarios/{id}`
- **THEN** se redirige a `/login`

#### Scenario: Usuario autenticado

- **WHEN** un usuario autenticado accede a `/calculation-scenarios`
- **THEN** se muestra el listado dentro del layout de la aplicación
