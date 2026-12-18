## ADDED Requirements

### Requirement: Mensaje de confirmación en el chat

El sistema SHALL mostrar un mensaje de confirmación en la lista del chat cuando `POST /ai/chat` responde con `status: "awaiting_confirmation"`. El mensaje SHALL mostrar el título "El asistente va a crear estos profesores:", la lista de profesores de las acciones `create_teachers` de `pending_action.acciones` y dos botones: "Aceptar" y "Cancelar". El mensaje SHALL NOT mostrar texto del agente aunque `message` sea `null`.

#### Scenario: Confirmación con un profesor

- **WHEN** `POST /ai/chat` responde con `status: "awaiting_confirmation"`, `message: null` y `pending_action.acciones` con una acción `create_teachers` con `firstName: "Barbara"` y `lastName: "Sanchez"`
- **THEN** la lista del chat muestra un mensaje de confirmación
- **AND** el mensaje muestra "Barbara Sanchez" en la lista de profesores
- **AND** muestra los botones "Aceptar" y "Cancelar"

#### Scenario: Profesor sin email

- **WHEN** la acción `create_teachers` tiene `email: ""`
- **THEN** la lista muestra "Sin email" junto al profesor

#### Scenario: Varios profesores

- **WHEN** `pending_action.acciones` contiene varias acciones `create_teachers`
- **THEN** la lista muestra un elemento por cada acción, en el mismo orden

#### Scenario: Acción de otra herramienta

- **WHEN** una acción de `pending_action.acciones` tiene una `herramienta` distinta de `create_teachers`
- **THEN** el mensaje muestra el nombre de esa herramienta como elemento de la lista, sin datos

### Requirement: Aceptar o cancelar una confirmación

El sistema SHALL enviar la decisión del usuario con `POST /ai/chat/confirm`, con cuerpo `{ approved, thread_id }`, donde `approved` es `true` para Aceptar y `false` para Cancelar. Tras la respuesta del servidor, los botones del mensaje SHALL quedar deshabilitados para que la decisión no se repita. Si la respuesta de `/ai/chat/confirm` trae un mensaje (`message`, `status`, `pending_action`), SHALL tratarse igual que una respuesta de `/ai/chat`: el mensaje se añade al hilo y, si trae `awaiting_confirmation`, se muestra como nueva confirmación. Si no trae mensaje, no se añade ninguno.

#### Scenario: Aceptar

- **WHEN** el usuario pulsa "Aceptar" en un mensaje de confirmación del hilo `t1`
- **THEN** se hace `POST /ai/chat/confirm` con `{ approved: true, thread_id: "t1" }`
- **AND** los botones del mensaje quedan deshabilitados

#### Scenario: Cancelar

- **WHEN** el usuario pulsa "Cancelar" en un mensaje de confirmación del hilo `t1`
- **THEN** se hace `POST /ai/chat/confirm` con `{ approved: false, thread_id: "t1" }`
- **AND** los botones del mensaje quedan deshabilitados

#### Scenario: Confirmación que devuelve mensaje

- **WHEN** `POST /ai/chat/confirm` responde con `{ approved: true, thread_id: "t1", status: "completed", message: "Profesor creado", pending_action: null }`
- **THEN** el hilo recibe un mensaje del agente con `text: "Profesor creado"`
- **AND** los botones del mensaje de confirmación quedan deshabilitados

#### Scenario: Error al confirmar

- **WHEN** `POST /ai/chat/confirm` responde con un error
- **THEN** los botones siguen habilitados
- **AND** el chat muestra el error

### Requirement: Mapeo de respuestas con confirmación pendiente

El sistema SHALL mapear `POST /ai/chat` y `POST /ai/chat/upload` con `status: "awaiting_confirmation"` a un mensaje de tipo confirmación, con el `pending_action` y un `id` generado en cliente. Cuando `message` es `null`, el mensaje SHALL NOT tener `text` de agente. Las respuestas con otro `status` SHALL mapearse como hasta ahora.

#### Scenario: Respuesta con confirmación pendiente

- **WHEN** `POST /ai/chat` responde con `{ thread_id: "t1", status: "awaiting_confirmation", message: null, pending_action: { acciones: [...] } }`
- **THEN** el hilo recibe un mensaje de confirmación con esas acciones
- **AND** el hilo activo pasa a ser `t1`

#### Scenario: Respuesta de texto sin cambios

- **WHEN** `POST /ai/chat` responde con `status: "completed"` y `message: "Hola"`
- **THEN** el hilo recibe un mensaje del agente con `text: "Hola"`

### Requirement: Hilo activo compartido

El sistema SHALL guardar el hilo activo en la caché de `useThread`, bajo una clave propia, cuando no hay ninguno guardado y llega el primer `thread_id`, venga de texto, subida o confirmación. Los envíos de texto, subida y confirmación SHALL usar ese hilo activo. Un hilo activo ya guardado SHALL NOT ser sustituido por un `thread_id` posterior.

#### Scenario: Primera subida fija el hilo

- **WHEN** no hay hilo activo y `POST /ai/chat/upload` responde con `thread_id: "up1"`
- **THEN** el hilo activo pasa a ser `up1`
- **AND** el siguiente envío de texto incluye `threadId: "up1"`

#### Scenario: Hilo activo existente

- **WHEN** el hilo activo es `t1` y una respuesta trae `thread_id: "t2"`
- **THEN** el hilo activo sigue siendo `t1`
