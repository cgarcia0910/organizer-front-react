# Proposal

## Why

El chat del asistente (`@react-front/ai`) guarda hoy sus mensajes en un `useState` local dentro de `AiChat`. Para conectarlo al backend hace falta una capa de datos con TanStack Query: un hilo de mensajes compartido por clave y tres operaciones de envío (texto, adjunto y confirmación). No existe endpoint para recuperar el historial, así que el hilo empieza vacío y se rellena a medida que el usuario envía mensajes.

## What Changes

En `libs/shared/ai/src/lib/presentation/hooks/` se añaden:

- **`useThread(threadId?)`**: consulta de TanStack Query con clave `['ai-thread', threadId ?? 'new']`, `queryFn` y `initialData` que devuelven `[]`, `staleTime: Infinity` y `gcTime: Infinity`. Expone la lista de mensajes y dos métodos:
  - `addMessage(message)`: añade el mensaje si no existe ya (comparando `id`).
  - `updateMessage(id, updates)`: fusiona `updates` en el mensaje con ese `id`.
- **`useSendText(threadId?)`**: `useMutation` que hace `POST /ai/chat` con cuerpo `{ threadId?, content }`.
- **`useSendAttachment(threadId?)`**: `useMutation` que hace `POST /ai/chat/upload` con un `FormData` que contiene el fichero en el campo `file` y, si existe, `threadId`.
- **`useSendConfirmation(threadId)`**: `useMutation` que hace `POST /ai/chat/confirm` con cuerpo `{ threadId, confirmation }`. El `threadId` es obligatorio.

Las tres mutaciones llaman a `addMessage` con el mensaje devuelto por el servidor en `onSuccess`.

### Integración con el chat

`AiChat` y sus hijos dejan de usar su estado local y pasan a usar los hooks:

- **Enviar texto**: al pulsar enviar (o Enter) se llama a `useSendText`. El mensaje del usuario se muestra al instante y la respuesta del servidor se añade al hilo.
- **Subir un fichero**: al elegirlo con `+` se llama a `useSendAttachment` inmediatamente. El chip muestra el estado de la subida (subiendo, subido o error).
- **Errores**: si un envío o una subida falla, el usuario ve un aviso en el área del campo de entrada.
- El hilo que se muestra es el de `useThread`, sin `threadId` mientras no exista uno.

La integración de la confirmación (`useSendConfirmation`) queda fuera de este cambio y se hará después.

Fuera de alcance:
- Integrar `useSendConfirmation` en la interfaz.
- Recuperar el historial o refrescar la lista.
- Que el servidor devuelva un `threadId` nuevo y que el hilo cambie a esa clave.
- Endpoint GET de historial y refresco de la lista.
- Respuestas de streaming del agente.
- Añadir `axios`: el ejemplo de referencia lo usaba, pero el proyecto no lo declara; se usa `fetch`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `asistente-ia`: se añade la capa de datos del hilo de mensajes y el envío de texto, adjuntos y confirmaciones.

## Impact

- **Código**: nuevos ficheros en `libs/shared/ai/src/lib/presentation/hooks/` (`useThread.ts`, `useSendText.ts`, `useSendAttachment.ts`, `useSendConfirmation.ts`), tests y exportación en `libs/shared/ai/src/index.ts`.
- **Dependencias**: ninguna nueva. Usa `@tanstack/react-query`, ya declarado en el `package.json` raíz.
- **Backend**: depende de los endpoints `/ai/chat`, `/ai/chat/upload` y `/ai/chat/confirm`, que se asumen existentes.
