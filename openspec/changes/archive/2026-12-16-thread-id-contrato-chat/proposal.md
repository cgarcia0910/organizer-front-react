# Proposal

## Why

El backend del asistente devuelve un `thread_id` en cada respuesta. La conversación depende de ese identificador: el primer mensaje del agente lo entrega y, a partir de ahí, debe enviarse en todas las peticiones (`/chat`, `/chat/upload` y `/chat/confirm`).

Hoy el chat no lo cumple:

- `AiChat` no guarda ningún `threadId`; los mensajes del primer envío quedan bajo la clave `'new'` y nunca se trasladan.
- `postJson` y `postForm` devuelven el cuerpo JSON tal cual, pero el contrato real no es `AiMessage`: trae `thread_id`, `status`, `message` y `pending_action`. Sin mapeo, `text` y `role` quedan `undefined`.
- `useSendText` envía `message`, pero la spec y el `design.md` del cambio archivado dicen `content`.

## Contrato del backend

Todas las respuestas de `/chat` y `/chat/upload` tienen esta forma:

```json
{
  "thread_id": "eb71d631-1757-4e5b-b23f-3dd90d617cbc",
  "status": "completed",
  "message": "¡Hola! ¿En qué puedo ayudarte hoy?",
  "pending_action": null
}
```

`/chat/confirm` devuelve otra forma, sin texto:

```json
{ "approved": true, "thread_id": "3fd15121-c917-4aa7-87e1-f643da2c019f" }
```

## What Changes

- **Contrato tipado y mapeo.** Un módulo `aiContract.ts` define los tipos de respuesta del backend y una función que los convierte al modelo de TanStack:
  - `message` → `AiMessage.text`.
  - `role` fijo a `'agent'`.
  - `id` generado en cliente, porque la respuesta no trae identificador de mensaje.
  - `thread_id` → `threadId` (campo de la respuesta mapeada, no del mensaje).
  - `pending_action` se conserva en la respuesta mapeada, pero no se muestra. Confirmar queda para más adelante.
- **Hilo que persiste.** `AiChat` guarda el `threadId` en estado. Se inicializa con el prop opcional `threadId`, y se actualiza con el `thread_id` de la primera respuesta, ya sea de texto o de subida. Desde ese momento se envía en todas las peticiones.
- **Migración de la clave.** Los mensajes enviados antes de tener hilo están bajo `['ai-thread', 'new']`. Al recibir el `thread_id`, esa lista se copia a `['ai-thread', <thread_id>]` y se elimina la clave `'new'`. Así el historial visible no desaparece.
- **Respuesta por su hilo.** Cada respuesta se añade a la clave del `thread_id` que devuelve el servidor, no a la clave con la que se lanzó la petición. Una mutación captura sus opciones al lanzarse, así que sin esto una respuesta llegada después de la migración caería en la clave vieja.
- **`useSendText`.** Envía `{ threadId?, message }`. Corrige el campo a `message` en la spec.
- **`useSendAttachment`.** Envía `threadId` como campo del `FormData` cuando existe.
- **`useSendConfirmation`.** Mapea `{ approved, thread_id }`. Actualiza el hilo, pero no añade ningún mensaje, porque la respuesta no trae texto. Su interfaz sigue fuera de alcance.

## Supuestos a validar

- El backend acepta el cuerpo con `threadId` y `message` en camelCase, tal como se envía hoy. La respuesta usa snake_case, así que la petición podría esperar `thread_id`. Si es así, cambia solo el mapeo de la petición.
- Solo `status: "completed"` está confirmado. Cualquier otro valor se muestra igual que un mensaje del agente.
- Mientras no existe `threadId` y hay una petición en vuelo, el envío de texto y la subida se bloquean. Así no se crean dos hilos a la vez. Es una recomendación; se puede cambiar.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `asistente-ia`: el hilo guarda y reutiliza el `thread_id`, las respuestas se mapean desde el contrato del backend, y el envío de texto usa `message`.

## Fuera de alcance

- Mostrar `pending_action` o integrar la confirmación en la interfaz.
- Historial o GET de mensajes.
- Streaming de respuestas.

## Impact

- **Código**: `libs/shared/ai/src/lib/presentation/hooks/` (`aiContract.ts` nuevo, `aiRequest.ts`, `useThread.ts`, `useSendText.ts`, `useSendAttachment.ts`, `useSendConfirmation.ts`), `AiChat.tsx`, y `AiChatInput.tsx` si hay que bloquear el envío.
- **Tests**: los de hooks y `AiChat.spec.tsx`.
- **Dependencias**: ninguna nueva.
- **Backend**: depende de que los tres endpoints devuelvan los contratos indicados arriba.
