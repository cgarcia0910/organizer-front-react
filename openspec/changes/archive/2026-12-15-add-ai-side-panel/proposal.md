# Proposal

## Why

Los formularios de alta de cursos y profesores se abren como cajón temporal (`Drawer` de MUI) que bloquea la página y se cierra al hacer clic fuera. Para un asistente de IA eso no sirve: el usuario necesita seguir trabajando con la página mientras el panel está abierto, y que el contenido se ajuste a su lado.

## What Changes

- **Botón "Abrir AI"** en el menú lateral (`SidebarMenu`), con icono `SmartToy` de `@mui/icons-material`, al final del menú, después de "Configuración".
- **Panel inferior permanente** que se abre al pulsar el botón:
  - Se sitúa en la parte inferior de la pantalla.
  - Ocupa el 100% del ancho del área de contenido (a la derecha del menú lateral en escritorio; ancho completo en móvil).
  - Ocupa por defecto el 25% del alto de la ventana.
  - Su alto es redimensionable arrastrando su borde superior.
  - No es un overlay: el contenido se reduce en altura para dejar sitio al panel; no hay contenido por debajo.
  - No tiene fondo oscuro ni se cierra al hacer clic fuera; solo se cierra con un aspa (`Close`) en su cabecera.
  - La página sigue siendo interactiva mientras el panel está abierto.
- **Contenido del panel**: cabecera con título "Asistente" y aspa; cuerpo con un mensaje de marcador ("El asistente estará disponible próximamente.").

Fuera de alcance:
- Conectar el panel a un modelo o a una API de IA.
- Persistir el alto ni el estado abierto/cerrado entre recargas.
- Rediseñar los formularios de alta existentes (cajón temporal); se mantienen tal cual.

## Capabilities

### New Capabilities

- `asistente-ia`: panel inferior del asistente de IA (apertura desde el menú, cierre con aspa, altura redimensionable).

### Modified Capabilities

- `shell-navegacion`: el área de contenido principal se reduce en altura cuando el panel del asistente está abierto; el menú lateral incluye el botón "Abrir AI".

## Impact

- **Código**: `apps/react-front/src/components/SidebarMenu.tsx` (botón nuevo, prop de apertura), `apps/react-front/src/app/dashboard.tsx` (estado `aiOpen` y layout con el panel), nuevo componente `apps/react-front/src/components/AiSidePanel.tsx` (con asa de redimensionado).
- **Formularios de alta**: sin cambios. Siguen en `Drawer` temporal.
- **Datos y API**: ninguno.
