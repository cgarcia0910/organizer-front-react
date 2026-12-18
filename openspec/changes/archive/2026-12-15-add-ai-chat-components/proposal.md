# Proposal

## Why

El panel inferior del asistente (`AiSidePanel`) es hoy un marcador con el texto "El asistente estará disponible próximamente.". Para que el usuario pueda conversar con el asistente hacen falta los elementos básicos de un chat: un campo para escribir, un globo para sus mensajes y un texto para las respuestas del agente. Se describen aquí solo la interfaz y el contenedor; no hay conexión con ningún modelo.

## What Changes

Un componente contenedor, `AiChat`, que se mete dentro de `AiSidePanel` en lugar del marcador y compone tres tipos de elementos:

1. **Campo de entrada (`AiChatInput`)**, con aspecto similar al de Claude:
   - Caja redondeada con el texto multilínea.
   - Botón **+** a la izquierda para añadir ficheros al contexto de la conversación. Los ficheros elegidos aparecen como chips encima del campo y se pueden quitar.
   - Botón de **enviar** a la derecha.
   - El campo crece en altura al escribir texto que ocupa varias líneas, hasta un máximo; a partir de ahí aparece scroll interno.
   - Enter envía el mensaje; Shift+Enter inserta un salto de línea. El botón de enviar está desactivado si el campo está vacío.
2. **Globo de mensaje de usuario (`AiUserMessage`)**: burbuja alineada a la derecha, estética similar a Claude. Solo muestra el texto que escribe el usuario.
3. **Texto de respuesta del agente (`AiAgentMessage`)**: texto alineado a la izquierda, sin globo, con el mismo estilo que Claude.

El contenedor (`AiChat`) mantiene la lista de mensajes y el texto del campo, y al enviar añade un mensaje de usuario a la lista. No genera respuestas del agente en este cambio.

Fuera de alcance:
- Llamadas a un modelo o a una API de IA; las respuestas del agente no se generan.
- Subida real de ficheros al servidor: los ficheros solo se listan como chips en el contexto.
- Persistencia de la conversación entre recargas.
- Renderizado de markdown o código en las respuestas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `asistente-ia`: el contenido del panel pasa de un marcador a la conversación, con campo de entrada, globos de usuario y texto del agente.

## Impact

- **Código**: nuevos componentes en la librería `libs/shared/ai` (`@react-front/ai`, en `src/lib/presentation/components/`): `AiChat`, `AiChatInput`, `AiUserMessage`, `AiAgentMessage`, y cambio en `AiSidePanel.tsx`, que muestra `AiChat` en su cuerpo en lugar del texto de marcador.
- **Dependencias**: ninguna nueva; se usan MUI y los iconos ya instalados (`Add`, `ArrowUpward`, `AttachFile`).
- **Datos y API**: ninguno.
