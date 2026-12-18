# Proposal

## Why

Cuando el asistente necesita que el usuario apruebe una acción, `POST /ai/chat` responde con `status: "awaiting_confirmation"`, `message: null` y un `pending_action` con las acciones a ejecutar. Hoy el chat no tiene forma de representarlo:

- `toChatReply` convierte `message` en `text`. Con `message: null`, el globo queda vacío o roto.
- `pending_action` se guarda en la respuesta mapeada, pero nada lo muestra. El usuario no sabe qué se va a crear ni puede aprobarlo o rechazarlo.
- `useSendConfirmation` existe y envía `POST /ai/chat/confirm`, pero no está conectado a la interfaz (quedó fuera de alcance en `2026-12-16-thread-id-contrato-chat`).

Este cambio añade un nuevo tipo de mensaje en el chat: un **mensaje de confirmación** que lista las acciones pendientes y ofrece dos botones, Aceptar y Cancelar.

Ejemplo de respuesta que debe mostrarse:

```json
{
  "thread_id": "4d0d9cbc-e5a5-47de-89ce-6e697aa33a65",
  "status": "awaiting_confirmation",
  "message": null,
  "pending_action": {
    "acciones": [
      {
        "herramienta": "create_teachers",
        "datos": { "firstName": "Barbara", "lastName": "Sanchez", "email": "" }
      }
    ]
  }
}
```

## What Changes

- **Reconocer la confirmación pendiente.** `aiContract.ts` interpreta `status: "awaiting_confirmation"` como un mensaje de tipo confirmación, en lugar de un mensaje de texto. Si `message` es `null`, el texto ya no se usa.
- **Extraer los profesores a crear.** De `pending_action.acciones`, las entradas con `herramienta: "create_teachers"` se convierten en una lista de `{ firstName, lastName, email }`. Un `email` vacío se muestra como "Sin email". Las acciones de otra herramienta se muestran con el nombre de la herramienta, sin datos, para no ocultar nada que el usuario tenga que aprobar.
- **Nuevo componente `AiConfirmationMessage`.** Muestra el título "El asistente va a crear estos profesores:", la lista de profesores y dos botones: **Aceptar** y **Cancelar**.
- **Botones conectados a `useSendConfirmation`.** Aceptar envía la confirmación positiva y Cancelar la negativa, usando el `threadId` activo. Al responder el servidor, los dos botones se deshabilitan en ese mensaje para que no se pueda decidir dos veces.
- **Render en `AiChat`.** La lista de mensajes distingue el tipo de mensaje y muestra `AiConfirmationMessage` cuando corresponde.

## Supuestos a validar

- El backend acepta `confirmation` como texto. El endpoint espera `{ approved, thread_id }`, con `approved` booleano: `true` para Aceptar y `false` para Cancelar.
- La respuesta de `/chat/confirm` no añade ningún mensaje al hilo (regla ya vigente en la spec). Tras decidir, el usuario solo ve los botones deshabilitados y no recibe un texto de resultado. Si el backend devuelve un mensaje de resultado, habrá que cambiar esta regla.
- Un `pending_action` sin acciones `create_teachers` sigue mostrándose como confirmación, con las acciones genéricas.
- Solo se trata `status: "awaiting_confirmation"` como confirmación. Otros estados no se cambian.

## Fuera de alcance

- Editar los datos del profesor antes de aprobar.
- Mostrar el resultado de la confirmación como mensaje nuevo.
- Mostrar en la lista de profesores otros campos además de nombre, apellidos y email.
- Cambios en `apps/react-front` más allá de lo que ya consume `AiChat`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `asistente-ia`: el chat muestra mensajes de confirmación con la lista de profesores a crear y los botones Aceptar y Cancelar, y la respuesta `awaiting_confirmation` deja de tratarse como texto.

## Impact

- **Código**: `libs/shared/ai/src/lib/domain/entities/ai-message.ts` (tipo de mensaje de confirmación), `hooks/aiContract.ts` (mapeo de `awaiting_confirmation`), `hooks/useSendConfirmation.ts` (valores de confirmación), `components/AiChat.tsx` (render por tipo), y un componente nuevo `components/AiConfirmationMessage.tsx`.
- **Tests**: `aiContract.spec.ts`, `useSendConfirmation.spec.tsx`, `AiChat.spec.tsx` y un nuevo `AiConfirmationMessage.spec.tsx`.
- **Dependencias**: ninguna nueva. Se usan los componentes MUI ya presentes (`Button`, `Typography`, `List`).
- **Backend**: depende de que `/chat` devuelva `awaiting_confirmation` con la forma del ejemplo, y de que `/chat/confirm` acepte `{ approved, thread_id }`.
