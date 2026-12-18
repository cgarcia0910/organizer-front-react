# Design

## Context

`AiChat` (`libs/shared/ai/src/lib/presentation/components/AiChat.tsx`) define el tipo `AiMessage = { id, role: 'user' | 'agent', text }` y guarda la lista en `useState`. El proyecto ya usa `@tanstack/react-query` (`QueryClientProvider` en `main.tsx`) y sus hooks de datos siguen el patrón `useQuery` / `useMutation` en `hooks/data-access/`. Las llamadas HTTP existentes en `auth.api.ts` usan `fetch`.

## Goals / Non-Goals

**Goals**
- Un hilo de mensajes compartido por clave, que los tres envíos actualizan de la misma forma.
- Hooks pequeños y separados, uno por operación de envío.

**Non-Goals**
- Persistencia, carga inicial de historial o sincronización con el servidor.
- Cambiar `AiChat` para usar los hooks.

## Decisions

1. **`useThread` con `useQuery` y datos vacíos.** `queryFn` y `initialData` devuelven `[]`; `staleTime` y `gcTime` son `Infinity` para que nadie vuelva a ejecutar la consulta. Motivo: el requisito pide un hilo sin endpoint GET, y la caché es la única fuente de la lista.
2. **Clave `['ai-thread', threadId ?? 'new']`.** Los envíos sin `threadId` escriben en la clave `'new'`. Motivo: `useSendText()` puede usarse antes de que exista un hilo.
   - **Supuesto a validar:** si la respuesta del servidor trae un `threadId` nuevo, el mensaje debería moverse a la clave de ese hilo. Este cambio no lo hace: solo añade el mensaje a la clave que recibe el hook. Queda para cuando se conecte el backend.
3. **`addMessage` ignora duplicados por `id`.** Motivo: el ejemplo de referencia lo hace y evita duplicados si una mutación se reintenta.
4. **`updateMessage` fusiona `updates`.** Devuelve la lista sin cambios si no encuentra el `id`.
5. **`fetch` en lugar de `axios`.** El ejemplo de referencia usa `axios`, pero el paquete no está declarado ni usado en el repositorio. Añadirlo es una dependencia nueva que no se ha pedido. Se usa `fetch` con el mismo patrón que `auth.api.ts`.
   - Los errores HTTP (`!response.ok`) se convierten en excepciones para que la mutación entre en estado de error.
6. **Forma del mensaje devuelto.** Se asume que el servidor devuelve un objeto con la forma `AiMessage` (`id`, `role`, `text`). Si la respuesta tiene otra forma, hay que mapearla antes de `addMessage`. Esto se decide al conectar el backend.
7. **`useSendConfirmation` exige `threadId`.** El tipo del parámetro no admite `undefined`. Motivo: confirmar algo sin hilo no tiene sentido.

## Integración con AiChat

8. **`AiChat` usa `useThread` y `useSendText`.** La lista renderizada sale de `useThread(threadId)`. `AiChat` recibe un prop opcional `threadId`; sin él usa la clave `'new'`. Se quita el `useState` de mensajes.
9. **Mensaje del usuario inmediato.** Antes de llamar a `POST /ai/chat`, `AiChat` añade el mensaje del usuario con `addMessage` usando un `id` generado en cliente (prefijo `local-`). Cuando la mutación responde, `onSuccess` añade la respuesta del servidor. Motivo: el globo del usuario aparece al instante. Supuesto a validar: el servidor devuelve la respuesta del agente y no un eco del mensaje; si devuelve el eco, habrá que sustituir el mensaje local por el devuelto usando `updateMessage`.
10. **Subida al seleccionar el fichero.** Cada fichero elegido con `+` llama a `useSendAttachment` de inmediato, sin esperar al envío de texto. Cada adjunto guarda un estado (`uploading`, `done`, `error`) que el chip muestra. Motivo: la petición pide subir al elegir el fichero.
    - Al enviar texto se limpian los chips, como hoy. Asumo que el servidor asocia las subidas al hilo por `threadId`; si el hilo es `'new'`, la asociación no se puede hacer hasta que exista un hilo. Queda como supuesto a validar.
11. **Errores.** Un error de `useSendText` o `useSendAttachment` se muestra como `Alert` de severidad `error` encima del campo, con el mensaje de la excepción. El mensaje local del usuario se conserva y se marca con `updateMessage` como fallido (`failed: true`). El texto del campo no se borra si el envío falla, para que el usuario lo reenvíe.
12. **Sin confirmación.** `useSendConfirmation` no se conecta. Motivo: la petición la deja para más adelante.

## Risks / Trade-offs

- La decisión 9 depende de qué devuelve `POST /ai/chat`. Si el contrato cambia, el globo local y la respuesta podrían duplicarse; por eso queda como supuesto explícito.
- Las subidas con hilo `'new'` pueden quedar sin asociar a un hilo real (decisión 10).
- Los mensajes enviados sin hilo quedan en la clave `'new'` y no se mueven al hilo real. Mitigación: queda documentado como supuesto (decisión 2).
- Como la caché nunca se invalida, una recarga de página pierde los mensajes. Es el comportamiento pedido, porque no hay endpoint de historial.

## Migration Plan

No hay datos previos. Los hooks se exportan desde `@react-front/ai`; `AiChat` no cambia en este cambio.
