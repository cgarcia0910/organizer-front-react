# Proposal

## Why

El catálogo académico tiene Cursos y Profesores, pero no hay forma de preparar un **escenario de cálculo**: un conjunto de grupos (curso + asignaturas + profesor asignado) con el que el backend de cálculo trabaja. La librería `@cgarcia0910/api-calculation-scenario` (ya declarada en `package.json`) expone el acceso a esos datos, pero no se usa en ningún sitio.

Este cambio añade la sección **Escenario de cálculo** al menú, con:

- un listado de escenarios con alta por drawer lateral;
- una página de detalle por escenario, con migas de pan y pestañas;
- en esta iteración, una única pestaña **Grupos**, con listado y alta de grupos (con sus asignaciones de asignatura y profesor anidadas).

## What Changes

- **Menú lateral**: nueva entrada de primer nivel "Escenario de cálculo", al mismo nivel que "Dashboard" y "Oferta académica".
- **Listado de escenarios** (`/calculation-scenarios`): tabla con los escenarios (`GET /scenarios`) y botón superior "Nuevo escenario" que abre un drawer con el formulario (`POST /scenarios`: nombre obligatorio, descripción opcional).
- **Detalle de escenario** (`/calculation-scenarios/:scenarioId`):
  - migas de pan `Escenarios > <nombre>`, donde "Escenarios" vuelve al listado;
  - pestañas; en esta iteración solo **Grupos**;
  - **Grupos**: tabla de grupos del escenario (`GET /scenarios/{id}/groups`) y botón "Nuevo grupo" que abre un drawer con el formulario (`POST /scenarios/{id}/groups`): nombre del grupo, curso y filas de asignación (asignatura + profesor), siguiendo el patrón de habilitaciones de profesor.
- **Rutas protegidas**: ambas rutas quedan detrás de `ProtectedRoute`, como el resto del dashboard.
- **Proxy de desarrollo**: el cliente de la librería necesita una ruta propia en Vite (`/calculation-scenario`), igual que `/resources` y `/ai`.

## Out of Scope

- Pestañas distintas de **Grupos** (se definirán en iteraciones siguientes).
- Edición o borrado de escenarios y de grupos: la librería no expone esos endpoints.
- Endpoint de detalle de un escenario por id: la librería no lo expone. El detalle obtiene el escenario del listado en caché (ver `design.md`).
- Paginación del listado de escenarios: la librería devuelve la lista completa sin parámetros.
- Cálculo o ejecución del escenario.

## Impact

- **Código nuevo**: nueva librería `libs/academic-offer/calculation-scenario-feature` (nombre provisional, ver `design.md`) con capas `domain/`, `application/`, `presentation/`, siguiendo `teacher-crud-feature`.
- **Código modificado**: `apps/react-front/src/components/SidebarMenu.tsx`, `apps/react-front/src/app/dashboard.tsx`, `apps/react-front/vite.config.mts`, `package.json` (ya contiene la dependencia; no requiere cambio salvo verificar versión).
- **Specs**: nueva spec `escenario-calculo`; delta `MODIFIED` sobre `shell-navegacion` (Menú lateral).
- **Dependencias**: ninguna nueva. Reutiliza `@cgarcia0910/api-academiccatalog` para cursos, asignaturas y profesores.
- **Backend**: se asume que el backend de cálculo responde bajo el prefijo `/calculation-scenario/v1`. Pendiente de confirmar (ver `design.md`, "Preguntas abiertas").
