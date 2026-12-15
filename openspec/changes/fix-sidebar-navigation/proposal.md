# Proposal

## Why

El menú lateral (`apps/react-front/src/components/SidebarMenu.tsx`) solo cambia un estado local (`activeSection`). Al pulsar "Profesores" el elemento se resalta, pero la URL no cambia y el contenido sigue mostrando cursos. La ruta `/academic-offer/teachers` ya existe en `dashboard.tsx` y renderiza `TeachersPage`, así que el enlace está roto por falta de conexión, no por falta de página. Además, el elemento resaltado no refleja la ruta real: al recargar, siempre aparece "Cursos" y, al entrar directamente en `/academic-offer/teachers`, el menú no marca "Profesores".

Está documentado como comportamiento actual en `openspec/specs/shell-navegacion/spec.md` y como punto 5 en `openspec/baseline-analysis.md`.

## What Changes

- **Navegación real**: cada elemento del menú con página (Cursos, Profesores) navega a su ruta con `react-router` (`/academic-offer/courses` y `/academic-offer/teachers`), actualizando la URL.
- **Selección derivada de la URL**: el elemento resaltado se calcula a partir de la ruta actual, no de un estado local. Así la selección es correcta al recargar y al entrar por enlace directo.
- **Cierre del menú móvil** al navegar, igual que hoy.
- **Dashboard y Configuración**: no tienen página en el código. Se mantienen sin navegación en esta iteración (ver Impact).

Fuera de alcance:
- Crear una página de Dashboard o de Configuración.
- Cambiar la estructura visual del menú, los iconos o el colapso de "Oferta académica".
- Corregir `app.spec.tsx` y los tests E2E de plantilla (baseline items 6-7), salvo los tests que este cambio haga fallar en `SidebarMenu`, si existen.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `shell-navegacion`: cambia el requisito "Menú lateral" para que los elementos con página navegen y reflejen la URL, y se eliminan las anotaciones *(comportamiento actual)* de sus escenarios.

## Impact

- **Código**: `apps/react-front/src/components/SidebarMenu.tsx` (uso de `useNavigate` y `useLocation`). `dashboard.tsx` no cambia: las rutas ya existen.
- **Estado compartido**: `activeSection` desaparece. `mobileOpen`/`setMobileOpen` siguen igual.
- **Comportamiento visible**: la URL cambia al pulsar Cursos o Profesores; el resaltado sigue a la URL.
- **Riesgo bajo**: no hay cambios de API ni de datos.
