# Design

## Context

`Dashboard` (`apps/react-front/src/app/dashboard.tsx`) es un `Box` flex con la topnav fija, `SidebarMenu` (250 px en `md`) y un `Box component="main"` con `flexGrow: 1` que contiene las rutas. Los formularios de alta usan `Drawer anchor="right"` temporal. El panel nuevo no puede ser un `Drawer` temporal porque bloquea la página, oscurece el fondo y se cierra al hacer clic fuera.

## Goals / Non-Goals

**Goals**
- Panel permanente en la parte inferior, que empuja el contenido hacia arriba sin overlay.
- Altura por defecto del 25% de la ventana, redimensionable con el ratón.
- Estado de apertura controlado desde `Dashboard`, con el botón en `SidebarMenu`.

**Non-Goals**
- Lógica del asistente, llamadas a API o historial de conversación.
- Persistir el alto entre recargas.
- Cambiar los formularios de alta.

## Decisions

1. **Panel como fila flex inferior dentro del área de contenido.** `Dashboard` pasa a tener, a la derecha del menú, una columna flex con `main` (`flexGrow: 1`, `minHeight: 0`, `overflow: auto`) y, debajo, el `AiSidePanel`. Motivo: al ser flex, el contenido se reduce en altura sin cálculos de margen. El panel no tapa la sidebar: su ancho es el del área de contenido.
2. **Altura por defecto y límites.** Por defecto `height = 25vh`. Mínimo 120 px y máximo 80 % del alto de la ventana. Motivo: 120 px sigue dejando visible la cabecera y una línea de texto; el máximo evita que cubra toda la página.
3. **Redimensionado.** Una barra de 6 px en el borde superior del panel con `cursor: row-resize`. Al pulsar y arrastrar, el alto cambia con el movimiento del puntero, limitado por los valores anteriores. Motivo: es el gesto habitual para paneles inferiores. Se implementa con eventos de puntero (`pointerdown` en la barra y `pointermove`/`pointerup` en `window`).
4. **Estado `aiOpen` en `Dashboard`.** `SidebarMenu` recibe `onOpenAi`, y `Dashboard` pasa `open` y `onClose` al panel. El alto del panel vive en el propio `AiSidePanel`. Motivo: el botón y el panel son hermanos; el estado de apertura sube al padre común. El alto no necesita subir porque nadie más lo usa.
5. **Sin persistencia.** Al recargar, el panel vuelve cerrado y con el 25 %. Motivo: no se ha pedido.
6. **Móvil (`xs`).** El panel usa el mismo comportamiento: ancho del área de contenido (que en `xs` es la pantalla completa, porque el menú es un cajón), altura redimensionable. Motivo: un panel inferior ya ocupa todo el ancho, así que no hace falta un caso especial. Esta decisión no estaba en la petición: se toma por defecto y se puede cambiar antes de implementar.
7. **Icono del botón**: `SmartToy` (robot). Cierre con `Close`.

## Risks / Trade-offs

- Con el panel abierto, el área de contenido tiene menos alto y las tablas de cursos y profesores pueden necesitar scroll vertical. Mitigación: el `main` tiene `overflow: auto`, y la verificación manual lo revisa.
- En móvil, el 25 % del alto puede ser poco útil. Mitigación: el usuario puede arrastrar el borde para ampliarlo hasta el 80 %.

## Migration Plan

No hay datos ni API. Se despliega con la app; el panel empieza cerrado.
