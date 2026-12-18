# Design

## Context

`2026-12-16-thread-id-contrato-chat` dejó el contrato de `/chat` mapeado a `AiMessage` y el hilo persistente. Ese mapeo asume que `message` siempre es texto. Con `status: "awaiting_confirmation"` el backend manda `message: null` y las acciones en `pending_action`, así que el mapeo produce un mensaje de agente vacío.

Código actual relevante:

- `domain/entities/ai-message.ts`: `AiMessage { id, role: 'user' | 'agent', text, failed? }`. No hay forma de expresar una confirmación.
- `hooks/aiContract.ts`: `toChatReply(dto)` siempre construye `{ role: 'agent', text: dto.message }` y guarda `pendingAction` en la respuesta, sin usarlo.
- `hooks/useSendConfirmation.ts`: envía `{ threadId, confirmation }` a `/ai/chat/confirm` y fija el hilo. No añade mensajes (`receiveReply` sin `message`).
- `components/AiChat.tsx`: renderiza cada mensaje como `AiUserMessage` o `AiAgentMessage` según `role`. No hay tercer caso.
- `hooks/useThread.ts`: `updateMessage(id, partial)` ya existe y sirve para deshabilitar los botones tras decidir.

## Goals / Non-Goals

**Goals**
- Mostrar la lista de profesores a crear y los botones Aceptar y Cancelar en el hilo.
- Enviar la decisión con `useSendConfirmation` y no permitir una segunda decisión sobre el mismo mensaje.
- Tratar `message: null` sin romper el render.

**Non-Goals**
- Editar datos antes de aprobar.
- Mostrar un mensaje con el resultado de la confirmación.
- Cambiar el contrato de `/chat/confirm` ni sus respuestas.

## Decisions

1. **Tipo de mensaje explícito.** `AiMessage` gana un campo opcional `confirmation`:

   ```ts
   export type ConfirmationAction =
     | { kind: 'create_teacher'; firstName: string; lastName: string; email: string }
     | { kind: 'other'; tool: string };

   export type AiMessage = {
     id: string;
     role: 'user' | 'agent';
     text: string;
     failed?: boolean;
     // Presente solo en mensajes de confirmación pendiente.
     confirmation?: {
       actions: ConfirmationAction[];
       resolved?: boolean;
     };
   };
   ```

   Motivo: un campo opcional no rompe los mensajes existentes ni los tests de `receiveReply` y `useThread`. Un tipo de `role` nuevo obligaría a cambiar más código.

2. **Mapeo en `aiContract.ts`.** `toChatReply` decide por `status`:
   - `awaiting_confirmation` → `message` con `text: ''` y `confirmation.actions` construido desde `pending_action.acciones`.
   - Otro estado → igual que ahora, con `text: dto.message ?? ''`.

   La extracción de acciones es una función pura `toConfirmationActions(pending)`. Si `pending_action` no tiene la forma esperada, devuelve `[]` y no lanza error. En ese caso el mensaje no se muestra como confirmación, sino como texto: "El asistente necesita tu confirmación, pero no se pudo leer la acción." Así el usuario no ve botones que no sabe qué aprueban.

3. **Cuerpo de confirmación.** `useSendConfirmation` recibe `approved: boolean` y envía `{ approved, thread_id }` a `/ai/chat/confirm`, tal como lo espera el endpoint.

4. **Componente `AiConfirmationMessage`.** Props: `actions`, `resolved`, `onAccept`, `onCancel`, `pending` (mutación en curso). Usa `List`/`ListItem` de MUI para los profesores y dos `Button` (`variant="contained"` para Aceptar, `variant="outlined"` para Cancelar). Sin lógica de red: el contenedor decide.

5. **Conexión en `AiChat`.** `AiChat` crea `const sendConfirmation = useSendConfirmation(threadId, threadOptions)`. Al pulsar un botón llama a `sendConfirmation.mutate(approved, { onSuccess: () => updateMessage(message.id, { confirmation: { ...c, resolved: true } }) })`. En `onError` no cambia el mensaje y muestra `setError`. El render elige `AiConfirmationMessage` cuando `message.confirmation` existe.

   Motivo: mantener la decisión en `AiChat`, donde ya están el hilo, los errores y `updateMessage`.

6. **Sin cambios en `receiveReply`.** La respuesta de `/chat` con confirmación entra por `receiveReply` como cualquier mensaje (`appendUnique` por `id`). La de `/chat/confirm` sigue sin mensaje.

## Risks / Trade-offs

- **Forma del cuerpo sin probar contra el backend.** Se implementa `{ approved, thread_id }` según el contrato indicado. Mitigación: prueba manual con el backend antes de dar el cambio por bueno.
- **Sin mensaje de resultado.** El usuario ve los botones deshabilitados, pero no sabe si la acción se hizo. Mitigación: se deja explícito como supuesto; si se quiere feedback, se añade en un cambio posterior.
- **Estado en memoria.** Si el usuario recarga la página, la confirmación pendiente desaparece del chat, porque no hay GET de mensajes. Es coherente con la regla vigente de historial no recargable.
