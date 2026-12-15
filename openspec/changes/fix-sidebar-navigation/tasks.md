# Tasks

## 1. Navegación en SidebarMenu

- [x] 1.1 Importar `useNavigate` y `useLocation` de `react-router-dom` en `apps/react-front/src/components/SidebarMenu.tsx`.
- [x] 1.2 Eliminar el estado `activeSection` y su valor inicial `'Cursos'`.
- [x] 1.3 Cambiar `handleNavigation` para que reciba una ruta, llame a `navigate(ruta)` y a `setMobileOpen(false)`.
- [x] 1.4 Calcular `selected` de "Cursos" y "Profesores" a partir de `location.pathname`.
- [x] 1.5 Conectar "Cursos" a `/academic-offer/courses` y "Profesores" a `/academic-offer/teachers`.
- [x] 1.6 Dejar "Dashboard" y "Configuración" sin navegación ni resaltado derivado.

## 2. Tests

- [x] 2.1 Envolver en `MemoryRouter` los tests existentes que rendericen `SidebarMenu` o `Dashboard`, si los hay.
- [x] 2.2 Añadir test: seleccionar "Profesores" cambia la ruta a `/academic-offer/teachers` y resalta el elemento.
- [x] 2.3 Añadir test: seleccionar "Cursos" cambia la ruta a `/academic-offer/courses`.
- [x] 2.4 Añadir test: con `initialEntries={['/academic-offer/teachers']}`, "Profesores" aparece resaltado y "Cursos" no.
- [ ] 2.5 Ejecutar los tests de `apps/react-front` y comprobar que pasan.

## 3. Verificación manual

- [ ] 3.1 Arrancar la app, iniciar sesión y comprobar que el enlace a Profesores cambia la URL y el contenido.
- [ ] 3.2 Recargar en `/academic-offer/teachers` y comprobar el resaltado.
- [ ] 3.3 Comprobar el cierre del cajón móvil al navegar.

## 4. Specs

- [ ] 4.1 Tras implementar y aprobar, sincronizar el delta de `shell-navegacion` con `openspec/specs/shell-navegacion/spec.md` y quitar la nota de selección local de la sección Notas.
