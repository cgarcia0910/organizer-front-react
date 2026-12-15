# Tasks

## 1. Estado y layout en Dashboard

- [x] 1.1 Añadir `const [aiOpen, setAiOpen] = useState(false)` en `apps/react-front/src/app/dashboard.tsx`.
- [x] 1.2 Pasar `onOpenAi={() => setAiOpen(true)}` a `SidebarMenu`.
- [x] 1.3 Dentro del área de contenido (a la derecha del menú), apilar `main` (`flexGrow: 1`, `minHeight: 0`, `overflow: auto`) y, debajo, `<AiSidePanel open={aiOpen} onClose={() => setAiOpen(false)} />`.

## 2. Componente AiSidePanel

- [x] 2.1 Crear `apps/react-front/src/components/AiSidePanel.tsx`.
- [x] 2.2 Estado local `height`, inicial `25vh`. Límites: mínimo 120 px, máximo `80vh`.
- [x] 2.3 Barra de redimensionado de 6 px en el borde superior con `cursor: row-resize`. `pointerdown` inicia el arrastre; `pointermove` y `pointerup` en `window` actualizan y terminan el arrastre, con el alto acotado por los límites.
- [x] 2.4 Cabecera con título "Asistente" y `IconButton` con `CloseIcon` (`aria-label="Cerrar asistente"`).
- [x] 2.5 Cuerpo con el mensaje "El asistente estará disponible próximamente."
- [x] 2.6 Estilo: `component="aside"`, ancho 100% del contenedor, alto `height` (0 cuando `open` es false), borde superior `1px solid #E5E7EB`, fondo `#FFFFFF`, `flexShrink: 0`.

## 3. Botón en SidebarMenu

- [x] 3.1 Añadir prop `onOpenAi: () => void` a `SidebarMenuProps`.
- [x] 3.2 Añadir `ListItemButton` "Abrir AI" con `SmartToyIcon`, después de "Configuración" y separado por `Divider`.
- [x] 3.3 El clic llama a `onOpenAi` sin cerrar el menú móvil ni navegar.

## 4. Tests

- [x] 4.1 `AiSidePanel.spec.tsx`: con `open` true muestra el título y el aspa; al pulsar el aspa llama a `onClose`; con `open` false no es visible.
- [x] 4.2 `AiSidePanel.spec.tsx`: arrastrar la barra hacia arriba aumenta el alto, sin pasar del 80% de la ventana; hacia abajo lo reduce, sin bajar de 120 px.
- [x] 4.3 `SidebarMenu.spec.tsx`: pulsar "Abrir AI" llama a `onOpenAi` y no cambia la URL.
- [x] 4.4 Ejecutar los tests de `apps/react-front` y de las libs de academic-offer.

## 5. Verificación manual

- [x] 5.1 Abrir el panel desde el menú: ocupa el ancho del área de contenido, el 25% del alto, y la página sigue interactiva. *(confirmada por el usuario)*
- [x] 5.2 Arrastrar el borde superior: el alto cambia y respeta mínimo y máximo. *(confirmada por el usuario)*
- [x] 5.3 Pulsar fuera del panel: el panel no se cierra. *(confirmada por el usuario)*
- [x] 5.4 Pulsar el aspa: el panel se cierra y el contenido recupera toda la altura. *(confirmada por el usuario)*
- [x] 5.5 Con el panel abierto, abrir "Nuevo curso" y "Nuevo profesor": los drawers siguen bajo la topnav. *(confirmada por el usuario)*
- [x] 5.6 Revisar las tablas con el panel abierto: scroll vertical dentro del área principal. *(confirmada por el usuario)*

## 6. Specs

- [x] 6.1 Tras aprobar y archivar, fusionar los deltas `asistente-ia` (nueva) y `shell-navegacion` (MODIFIED "Área de contenido principal") en `openspec/specs/`. *(sincronizada a mano; CLI de OpenSpec no disponible)*
