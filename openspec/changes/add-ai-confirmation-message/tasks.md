# Tasks

## 1. Modelo y mapeo

- [x] 1.1 En `libs/shared/ai/src/lib/domain/entities/ai-message.ts`, añadir el tipo `ConfirmationAction` y el campo opcional `confirmation` a `AiMessage`.
- [x] 1.2 En `aiContract.ts`, implementar `toConfirmationActions(pending)`: filtra `create_teachers` a `{ kind: 'create_teacher', firstName, lastName, email }` y convierte el resto a `{ kind: 'other', tool }`. Devuelve `[]` si la forma no es la esperada.
- [x] 1.3 En `toChatReply`, si `status === 'awaiting_confirmation'` y hay acciones, crear el mensaje con `confirmation.actions` y `text: ''`. Si no hay acciones leíbles, crear un mensaje de texto de aviso. Para el resto, usar `text: dto.message ?? ''`.
- [x] 1.4 Tests de `aiContract.spec.ts`: confirmación con un profesor, email vacío, varios profesores, otra herramienta, forma inesperada, y `status: "completed"` sin cambios.

## 2. Envío de la decisión

- [x] 2.1 En `useSendConfirmation.ts`, enviar `{ approved, thread_id }` con `approved: boolean`.
- [x] 2.2 Test de `useSendConfirmation.spec.tsx`: los dos valores `approved` se envían con `thread_id` y no se añade ningún mensaje.

## 3. Componente

- [x] 3.1 Crear `libs/shared/ai/src/lib/presentation/components/AiConfirmationMessage.tsx` con título, lista de acciones, botones Aceptar y Cancelar, y props `resolved`, `pending`, `onAccept`, `onCancel`.
- [x] 3.2 Con `resolved` o `pending`, los dos botones quedan deshabilitados.
- [x] 3.3 Test `AiConfirmationMessage.spec.tsx`: muestra "Barbara Sanchez", muestra "Sin email" si corresponde, llama a `onAccept` y `onCancel`, y deshabilita los botones con `resolved`.

## 4. Chat

- [x] 4.1 En `AiChat.tsx`, crear `sendConfirmation = useSendConfirmation(threadId, threadOptions)`.
- [x] 4.2 Renderizar `AiConfirmationMessage` cuando `message.confirmation` existe. Al pulsar, llamar a `sendConfirmation.mutate` y, en `onSuccess`, marcar `resolved` con `updateMessage`. En `onError`, mostrar el error sin marcar.
- [x] 4.3 Test de `AiChat.spec.tsx`: una respuesta `awaiting_confirmation` muestra los botones, Aceptar envía `approved: true`, y tras la respuesta los botones quedan deshabilitados.

## 5. Verificación

- [x] 5.1 Ejecutar `npx vitest run libs/shared/ai`.
- [x] 5.2 Ejecutar `npx tsc --noEmit -p libs/shared/ai/tsconfig.lib.json`.
- [ ] 5.3 Ejecutar `npx nx lint shared-ai` (confirmar el nombre del proyecto con `npx nx show projects`).
- [ ] 5.4 Probar contra el backend real que `/chat/confirm` acepta `{ approved, thread_id }`. Este punto debe cerrarse antes de dar el cambio por bueno.

## 6. Specs

- [ ] 6.1 Tras aprobar y archivar, fusionar el delta de `asistente-ia` en `openspec/specs/asistente-ia/spec.md`.
