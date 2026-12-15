# Design

## Context

`Dashboard` (`apps/react-front/src/app/dashboard.tsx`) monta `SidebarMenu` fuera del `Routes` y el contenido dentro de `Routes`, bajo `ProtectedRoute`. Las rutas `/academic-offer/courses` y `/academic-offer/teachers` ya están declaradas. `SidebarMenu` está dentro del `BrowserRouter` de `main.tsx`, así que puede usar hooks de react-router.

## Goals / Non-Goals

**Goals**
- Que la URL sea la fuente de verdad de la sección activa.
- Que el cambio sea local a `SidebarMenu`.

**Non-Goals**
- Crear páginas nuevas o rutas para Dashboard y Configuración.
- Rediseñar el menú.

## Decisions

1. **Usar `useNavigate` para cambiar de sección.** Motivo: es la forma directa de cambiar la URL con react-router y conserva el historial del navegador.
2. **Derivar `selected` de `useLocation().pathname`.** Cursos queda seleccionado si la ruta empieza por `/academic-offer/courses`; Profesores, si empieza por `/academic-offer/teachers`. Se elimina `activeSection`. Motivo: evita dos fuentes de verdad y corrige la selección al recargar.
3. **Mantener `handleNavigation` para el cierre móvil.** Tras navegar, se llama a `setMobileOpen(false)`.
4. **Dashboard y Configuración sin cambios de navegación.** Se conservan como elementos sin ruta. Mantenerlos sin resaltado derivado evita inventar una página. Alternativa descartada: redirigirlos a `/academic-offer/courses`, que daría una falsa sensación de página propia.

## Risks / Trade-offs

- Dashboard y Configuración no tienen destino claro y siguen sin funcionar. Mitigación: se documentan como incompleto en el spec.
- Un test de `SidebarMenu` que renderice sin `MemoryRouter` fallará al usar hooks de router. Mitigación: envolver el render en `MemoryRouter` en el test afectado.

## Migration Plan

No hay datos ni API que migrar. Se despliega junto con la app.
