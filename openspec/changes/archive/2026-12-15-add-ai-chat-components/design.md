# Design

## Context

`AiSidePanel` (`apps/react-front/src/components/AiSidePanel.tsx`) tiene una cabecera con el título "Asistente" y el aspa, y un cuerpo con un `Box` que hoy contiene el texto de marcador. El cuerpo ya tiene `flex: 1` y `overflow: auto`, así que el contenedor del chat puede ocupar ese espacio. El proyecto usa MUI 7 (`slotProps`) y no tiene librería de markdown ni de chat.

## Goals / Non-Goals

**Goals**
- Un contenedor `AiChat` que compone los tres tipos de elementos y es el único que conoce el estado.
- Componentes presentacionales pequeños, sin lógica de negocio, probables por separado.
- Estética sobria, en la línea de Claude: globos de usuario redondeados, texto de agente sin fondo, campo de entrada con borde suave.

**Non-Goals**
- Generación de respuestas, streaming, markdown, código con resaltado.
- Subida o lectura real de ficheros.

## Decisions

1. **Estado en `AiChat`.** Guarda `messages: { id, role: 'user' | 'agent', text }[]`, `draft` (texto del campo) y `attachments: { id, name }[]`. Los componentes hijos reciben props y callbacks. Motivo: un único punto de estado facilita la prueba del flujo completo y deja el sitio donde luego se conectará la IA.
2. **Estructura de componentes.**
   - `AiChat`: contenedor. Área de mensajes (scroll, `flex: 1`) y, debajo, `AiChatInput`.
   - `AiChatInput`: caja de texto multilínea, botón `+` (`Add`), chips de adjuntos, botón enviar (`ArrowUpward`).
   - `AiUserMessage` y `AiAgentMessage`: presentacionales; reciben `text`.
   Motivo: el contenedor decide qué tipo renderizar según `role`.
3. **Input multilínea con altura automática.** `TextField multiline` con `minRows={1}` y `maxRows={6}`; MUI ya crece hasta `maxRows` y luego muestra scroll. Motivo: evita escribir un autosize propio.
4. **Ficheros en el contexto.** El botón `+` abre un `<input type="file" multiple>` oculto. Cada fichero elegido se añade a `attachments` como chip con su nombre y un botón para quitarlo. No se sube nada. Motivo: el requisito es "añadir al contexto", y sin backend el contexto solo existe en el cliente.
5. **Envío.** Enter envía si el texto no está vacío (sin Shift); Shift+Enter inserta salto. Al enviar se añade un mensaje `user` con el texto y se vacía el campo. Los adjuntos se quitan al enviar. Motivo: convención habitual de chat. Decisión tomada por defecto; se puede cambiar.
6. **Globo de usuario.** Alineado a la derecha, `maxWidth: 80%`, fondo `action.hover` o gris claro, radio 16 px, texto con `whiteSpace: 'pre-wrap'` para respetar saltos de línea.
7. **Texto del agente.** Alineado a la izquierda, sin fondo ni borde, ancho completo, `whiteSpace: 'pre-wrap'`. Motivo: estilo de Claude, donde la respuesta no va en globo.
8. **Mensajes del agente en este cambio.** El contenedor sabe renderizarlos, pero no se generan. Motivo: el requisito pide el componente, no la respuesta.

## Risks / Trade-offs

- Sin respuestas del agente, la lista solo muestra mensajes del usuario y el componente del agente no se ve en uso real. Mitigación: los tests cubren el renderizado con `role: 'agent'`.
- El campo con `maxRows={6}` depende de la altura del panel; con el panel al 25% el área de mensajes queda pequeña. Mitigación: el usuario puede redimensionar el panel.

## Migration Plan

No hay datos. El marcador de texto de `AiSidePanel` se sustituye por `AiChat`; el resto del panel no cambia.
