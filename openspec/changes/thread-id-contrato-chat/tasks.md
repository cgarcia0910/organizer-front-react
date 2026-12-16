# Tasks

## 1. Contrato y mapeo

- [x] 1.1 Crear `libs/shared/ai/src/lib/presentation/hooks/aiContract.ts` con los tipos `ChatReplyDto` y `ConfirmReplyDto`.
- [x] 1.2 Implementar `toChatReply(dto)` → `{ threadId, message: AiMessage, pendingAction }`, con `id` generado en cliente y `role: 'agent'`.
- [x] 1.3 Implementar `toConfirmReply(dto)` → `{ threadId, approved }`.
- [x] 1.4 Tests de mapeo: texto, `status` distinto de `completed`, `pending_action` no nulo, y confirmación sin texto.

## 2. Hilo y migración

- [x] 2.1 En `useThread.ts`, añadir `receiveReply(queryClient, sentThreadId, reply)`: migra `'new'` al primer `thread_id`, añade el mensaje a la clave de la respuesta y notifica `onThreadId`.
- [x] 2.2 Tests: migración sin pérdida de mensajes, respuesta que llega tras la migración cae en la clave nueva, y no hay duplicados.

## 3. Hooks de envío

- [x] 3.1 `useSendText(threadId?, { onThreadId })`: enviar `{ threadId, message }`, mapear con `toChatReply` y usar `receiveReply`.
- [x] 3.2 `useSendAttachment(threadId?, { onThreadId })`: añadir `threadId` al `FormData` si existe, y usar `receiveReply`.
- [x] 3.3 `useSendConfirmation(threadId, { onThreadId })`: mapear con `toConfirmReply`, fijar el hilo y no añadir mensajes.
- [x] 3.4 Actualizar los tests de hooks: `useSendText.spec` debe esperar `message`, y añadir casos de `threadId` en la segunda petición.

## 4. Chat

- [x] 4.1 `AiChat`: estado `threadId` inicializado desde el prop, pasado a los hooks con `onThreadId: setThreadId`.
- [x] 4.2 Deshabilitar enviar y el selector `+` mientras no hay hilo y hay una petición en curso.
- [x] 4.3 Tests de `AiChat`: la primera respuesta fija el hilo, el segundo envío incluye `threadId`, y el historial previo se conserva tras la migración.

## 5. Verificación

- [x] 5.1 Ejecutar `npx vitest run libs/shared/ai apps/react-front/src/components`.
- [x] 5.2 Ejecutar `npx tsc --noEmit -p libs/shared/ai/tsconfig.lib.json`.
- [ ] 5.3 Probar contra el backend real (puerto 8000 vía WSL, según el proxy) que la segunda petición lleva el `thread_id` de la primera.

## 6. Specs

- [ ] 6.1 Tras aprobar y archivar, fusionar el delta de `asistente-ia` en `openspec/specs/asistente-ia/spec.md`.
