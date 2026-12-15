# Tasks

> Nota: los componentes del chat se movieron a la librería `libs/shared/ai` (`@react-front/ai`), siguiendo la estructura de `src/lib/presentation/components/`. `AiSidePanel.tsx` se queda en `apps/react-front`.

## 1. Componentes presentacionales

- [x] 1.1 Crear `libs/shared/ai/src/lib/presentation/components/AiUserMessage.tsx`: globo alineado a la derecha, `maxWidth: 80%`, fondo gris claro, radio 16 px, `whiteSpace: 'pre-wrap'`.
- [x] 1.2 Crear `libs/shared/ai/src/lib/presentation/components/AiAgentMessage.tsx`: texto alineado a la izquierda, sin fondo ni borde, `whiteSpace: 'pre-wrap'`.
- [x] 1.3 Crear `libs/shared/ai/src/lib/presentation/components/AiChatInput.tsx` con:
  - `TextField multiline`, `minRows={1}`, `maxRows={6}`, borde redondeado.
  - Botón `+` (`Add`) a la izquierda que dispara un `<input type="file" multiple>` oculto.
  - Chips de adjuntos encima del campo, cada uno con botón para quitarlo.
  - Botón de enviar (`ArrowUpward`) a la derecha, desactivado con el campo vacío.
  - Enter envía; Shift+Enter inserta salto de línea.

## 2. Contenedor AiChat

- [x] 2.1 Crear `libs/shared/ai/src/lib/presentation/components/AiChat.tsx` con estado `messages`, `draft` y `attachments`.
- [x] 2.2 Renderizar la lista de mensajes con scroll (`flex: 1`, `overflow: auto`) y, según `role`, `AiUserMessage` o `AiAgentMessage`.
- [x] 2.3 Al enviar: añadir un mensaje `user` con el texto, vaciar `draft` y quitar los adjuntos. No enviar si el texto está vacío.
- [x] 2.4 Al elegir ficheros: añadirlos a `attachments` (solo nombre y un id).

## 3. Integración en AiSidePanel

- [x] 3.1 Sustituir el texto de marcador del cuerpo de `AiSidePanel.tsx` por `<AiChat />`.
- [x] 3.2 Mantener la cabecera "Asistente" y el aspa sin cambios.
- [x] 3.3 Ajustar el cuerpo para que ocupe el alto disponible (`flex: 1`, `minHeight: 0`).

## 4. Tests

- [x] 4.1 `AiUserMessage.spec.tsx`: muestra el texto.
- [x] 4.2 `AiAgentMessage.spec.tsx`: muestra el texto.
- [x] 4.3 `AiChatInput.spec.tsx`: el botón de enviar está desactivado con el campo vacío; Enter llama a `onSend` con el texto; Shift+Enter no envía; elegir un fichero muestra su chip; el chip se puede quitar.
- [x] 4.4 `AiChat.spec.tsx`: enviar un mensaje lo muestra como globo de usuario y vacía el campo; los adjuntos se quitan tras enviar.
- [x] 4.5 Ejecutar los tests de `apps/react-front`.

## 5. Verificación manual

- [x] 5.1 Escribir un texto largo y comprobar que el campo crece hasta 6 líneas y luego aparece scroll. *(confirmada por el usuario)*
- [x] 5.2 Añadir dos ficheros con `+`, quitar uno y enviar: el globo aparece y el campo se limpia. *(confirmada por el usuario)*
- [x] 5.3 Comprobar que el texto del agente y los globos se ven con la estética esperada en el panel al 25% y al 60%. *(confirmada por el usuario)*

## 6. Specs

- [x] 6.1 Tras aprobar y archivar, fusionar el delta de `asistente-ia` en `openspec/specs/asistente-ia/spec.md`. *(confirmada por el usuario)*
