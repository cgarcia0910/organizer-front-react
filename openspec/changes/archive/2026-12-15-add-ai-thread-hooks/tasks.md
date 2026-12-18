# Tasks

## 1. Tipo y hilo de mensajes

- [x] 1.1 Reutilizar el tipo `AiMessage` de `AiChat.tsx` (mover a un fichero de tipos de la librería si lo importa más de un hook).
- [x] 1.2 Crear `libs/shared/ai/src/lib/presentation/hooks/useThread.ts`:
  - `useQuery` con clave `['ai-thread', threadId ?? 'new']`, `queryFn: async () => []`, `initialData: []`, `staleTime: Infinity`, `gcTime: Infinity`.
  - `addMessage(message)` con `setQueryData`, ignorando duplicados por `id`.
  - `updateMessage(id, updates)` con `setQueryData`, fusionando `updates`.
  - Devolver `{ ...query, addMessage, updateMessage }`.

## 2. Mutaciones de envío

- [x] 2.1 Crear `useSendText.ts`: `POST /ai/chat` con cuerpo JSON `{ threadId?, content }`; `onSuccess` llama a `addMessage` con la respuesta.
- [x] 2.2 Crear `useSendAttachment.ts`: `POST /ai/chat/upload` con `FormData` (campo `file`, y `threadId` si existe); `onSuccess` llama a `addMessage`.
- [x] 2.3 Crear `useSendConfirmation.ts`: `POST /ai/chat/confirm` con cuerpo JSON `{ threadId, confirmation }`, `threadId` obligatorio; `onSuccess` llama a `addMessage`.
- [x] 2.4 Las tres mutaciones lanzan error si `response.ok` es falso.

## 3. Exportación

- [x] 3.1 Exportar `useThread`, `useSendText`, `useSendAttachment` y `useSendConfirmation` desde `libs/shared/ai/src/index.ts`.

## 4. Tests

- [x] 4.1 `useThread.spec.tsx`: la lista empieza vacía; `addMessage` añade; `addMessage` con el mismo `id` no duplica; `updateMessage` fusiona campos.
- [x] 4.2 `useSendText.spec.tsx`: llama a `POST /ai/chat` con el cuerpo esperado; al responder, el mensaje aparece en el hilo; con respuesta de error, la mutación falla.
- [x] 4.3 `useSendAttachment.spec.tsx`: llama a `POST /ai/chat/upload` con `FormData` que contiene el fichero; añade el mensaje devuelto.
- [x] 4.4 `useSendConfirmation.spec.tsx`: llama a `POST /ai/chat/confirm` con `threadId` y `confirmation`; añade el mensaje devuelto.
- [x] 4.5 Ejecutar los tests de `libs/shared/ai`.

## 5. Verificación

- [x] 5.1 Ejecutar `tsc --noEmit -p libs/shared/ai/tsconfig.lib.json` sin errores.

## 6. Integración con el chat (sin confirmación)

- [x] 6.1 `AiChat`: aceptar prop opcional `threadId`; sustituir el `useState` de mensajes por `useThread(threadId)`.
- [x] 6.2 `AiChat`: al enviar, añadir el mensaje del usuario con `addMessage` (id `local-<n>`) y llamar a `useSendText(threadId).mutate(texto)`.
- [x] 6.3 `AiChat`: en `onError` de `useSendText` marcar el mensaje local con `updateMessage(id, { failed: true })` y no borrar el texto del campo. Añadir `failed?: boolean` a `AiMessage`.
- [x] 6.4 `AiChatInput`: recibir `attachments` con `status` (`uploading` | `done` | `error`) y mostrar el estado en cada chip.
- [x] 6.5 `AiChat`: al elegir un fichero llamar a `useSendAttachment(threadId).mutate(file)` y actualizar el estado del adjunto en `onSuccess`/`onError`.
- [x] 6.6 `AiChatInput`: mostrar un `Alert` severidad `error` encima del campo cuando haya un error de envío o de subida.
- [x] 6.7 No conectar `useSendConfirmation` en ningún componente.
- [x] 6.8 Tests: envío muestra el globo al instante; respuesta del servidor aparece en la lista; error marca el globo y conserva el texto; subida cambia el estado del chip; error de subida muestra aviso.
- [x] 6.9 Ejecutar los tests de `libs/shared/ai` y `apps/react-front/src/components` y el typecheck de la librería.

## 7. Specs

- [x] 7.1 Tras aprobar y archivar, fusionar el delta de `asistente-ia` en `openspec/specs/asistente-ia/spec.md`.
