# Design

## Context

`add-ai-thread-hooks` dejó los hooks de TanStack Query y el chat conectado a los endpoints, pero asumió que la respuesta era un `AiMessage`. El contrato real es distinto, y el hilo no se mantiene entre peticiones. Este cambio corrige ambas cosas sin tocar la interfaz de confirmación.

Código actual relevante:

- `useThread.ts`: clave `['ai-thread', threadId ?? 'new']`. `addMessage` y `updateMessage` escriben en la clave que recibe el hook en ese render.
- `aiRequest.ts`: `postJson` y `postForm` devuelven `response.json() as AiMessage`, sin mapeo.
- `AiChat.tsx`: recibe `threadId?` como prop, pero no lo cambia nunca.

## Goals / Non-Goals

**Goals**
- Mantener el `thread_id` devuelto por el backend y enviarlo en todas las peticiones posteriores.
- Mapear las respuestas de `/chat` y `/chat/upload` a `AiMessage`, y las de `/chat/confirm` a un resultado sin texto.
- No perder el historial visible cuando el hilo pasa de `'new'` a un identificador real.

**Non-Goals**
- Mostrar `pending_action` o integrar la confirmación.
- Historial remoto.

## Decisions

1. **Módulo de contrato.** `libs/shared/ai/src/lib/presentation/hooks/aiContract.ts` contiene:
   - Los tipos `ChatReplyDto` (`thread_id`, `status`, `message`, `pending_action`) y `ConfirmReplyDto` (`approved`, `thread_id`).
   - `toChatReply(dto)`, que devuelve `{ threadId, message: AiMessage, pendingAction }`, con `message` = `{ id: crypto.randomUUID(), role: 'agent', text: dto.message }`.
   - `toConfirmReply(dto)`, que devuelve `{ threadId, approved }`.
   
   Motivo: el mapeo queda en un único sitio y se prueba sin red.

2. **`aiRequest.ts` devuelve la respuesta mapeada.** `postJson` y `postForm` reciben un mapeador como argumento, o cada hook lo aplica tras la petición. Se elige que cada hook pase su mapeador, para que `aiRequest` no conozca los contratos.

3. **Recepción en un único punto.** Una función `receiveReply(queryClient, sentThreadId, reply)`, en `useThread.ts`:
   - Si `sentThreadId` era `undefined` y `reply.threadId` existe, copia `['ai-thread','new']` a `threadKey(reply.threadId)` y elimina la clave `'new'`.
   - Añade `reply.message` a `threadKey(reply.threadId ?? sentThreadId)`, sin duplicados.
   - Notifica el nuevo hilo al chat mediante un callback `onThreadId`.
   
   Motivo: la clave correcta depende de la respuesta, no de la petición.

4. **Estado del hilo en `AiChat`.** `const [threadId, setThreadId] = useState(props.threadId)`. Se pasa a `useThread`, `useSendText` y `useSendAttachment`. Los hooks reciben `{ onThreadId: setThreadId }` como opción. Así el hilo vive en el chat y no hace falta una caché aparte.

5. **Migración de la clave.** Se usa `queryClient.setQueryData` para copiar la lista y `queryClient.removeQueries` para borrar `'new'`. Va dentro de `receiveReply`, no en el componente, para que se pruebe junto con el hook.

6. **Campos de petición.** `useSendText` envía `{ threadId, message }` (sin `threadId` si no existe). `useSendAttachment` añade `threadId` al `FormData` si existe. `useSendConfirmation` envía `{ threadId, confirmation }`, con `threadId` obligatorio.

7. **Confirmación sin mensaje.** `useSendConfirmation` no llama a `addMessage`. Solo actualiza el hilo si la respuesta trae un `thread_id` distinto. Mostrar el resultado de `approved` queda para el cambio de confirmación.

8. **Bloqueo sin hilo.** `AiChat` deshabilita enviar y subir mientras `threadId` es `undefined` y hay una petición pendiente de `useSendText` o `useSendAttachment`. Motivo: dos primeras peticiones simultáneas podrían crear dos hilos. Supuesto a validar.

9. **Estado `status`.** Se trata `completed` como éxito. Otros valores no cambian el flujo y se muestran como texto del agente. No hay un listado de estados confirmado.

## Risks / Trade-offs

- **Nombres de campo en la petición.** La respuesta usa snake_case y la petición, camelCase. Si el backend espera `thread_id` en la petición, habrá que cambiar solo los cuerpos de `useSendText`, `useSendAttachment` y `useSendConfirmation`. Se valida con una petición real antes de archivar.
- **`crypto.randomUUID`.** Disponible en navegadores modernos y en jsdom 22+. Si el entorno de test no lo tiene, se usa un contador como en `AiChat`.
- **Mensajes locales tras la migración.** El globo `local-<n>` se crea bajo `'new'`. Si el hilo llega antes de que termine el envío, `updateMessage` debe apuntar a la clave actual del hilo, no a la capturada. Se cubre con un test específico.

## Migration Plan

No hay datos persistidos: el hilo vive en memoria de la sesión. Revertir supone devolver el código a `add-ai-thread-hooks`.
