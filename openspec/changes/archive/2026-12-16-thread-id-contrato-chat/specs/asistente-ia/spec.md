## ADDED Requirements

### Requirement: Contrato de respuesta del asistente

El sistema SHALL interpretar las respuestas de `POST /ai/chat` y `POST /ai/chat/upload` con la forma `{ thread_id, status, message, pending_action }`, y la respuesta de `POST /ai/chat/confirm` con la forma `{ approved, thread_id }`. Para las dos primeras SHALL mapear `message` a un mensaje del agente con `role: 'agent'` y `text` igual a `message`, con un `id` generado en cliente. `thread_id` SHALL tomarse como identificador del hilo.

#### Scenario: Respuesta de texto mapeada

- **WHEN** `POST /ai/chat` responde con `{ thread_id: "t1", status: "completed", message: "Hola", pending_action: null }`
- **THEN** el hilo recibe un mensaje `{ role: 'agent', text: 'Hola' }` con `id` generado en cliente
- **AND** el hilo activo pasa a ser `t1`

#### Scenario: Respuesta de confirmación sin texto

- **WHEN** `POST /ai/chat/confirm` responde con `{ approved: true, thread_id: "t1" }`
- **THEN** no se añade ningún mensaje al hilo
- **AND** el hilo activo se fija a `t1`

### Requirement: Hilo de mensajes

El sistema SHALL mantener la lista de mensajes de un hilo en la caché de TanStack Query, bajo la clave `['ai-thread', threadId]` (o `'new'` cuando no hay hilo). La lista SHALL empezar vacía y SHALL NOT recargarse desde el servidor, porque no existe un endpoint para recuperar mensajes. Cuando el servidor devuelve el primer `thread_id`, la lista bajo `'new'` SHALL trasladarse a la clave de ese hilo y la clave `'new'` SHALL eliminarse, sin perder los mensajes.

#### Scenario: Hilo sin historial

- **WHEN** un componente consume `useThread` por primera vez
- **THEN** la lista de mensajes es un array vacío

#### Scenario: Añadir un mensaje

- **WHEN** se llama a `addMessage` con un mensaje
- **THEN** el mensaje se añade al final de la lista

#### Scenario: Añadir un mensaje duplicado

- **WHEN** se llama a `addMessage` con un mensaje cuyo `id` ya está en la lista
- **THEN** la lista no cambia

#### Scenario: Actualizar un mensaje

- **WHEN** se llama a `updateMessage` con un `id` existente y un objeto de cambios
- **THEN** el mensaje con ese `id` conserva sus campos y recibe los cambios

#### Scenario: Migración al recibir el primer hilo

- **WHEN** el hilo activo era `undefined` con mensajes bajo `'new'` y llega una respuesta con `thread_id` `t1`
- **THEN** esos mensajes pasan a la clave `['ai-thread', 't1']`
- **AND** la clave `'new'` deja de existir

### Requirement: Envío de texto

El sistema SHALL enviar el texto del usuario con `POST /ai/chat`, con cuerpo `{ threadId?, message }`, y SHALL añadir el mensaje devuelto por el servidor al hilo indicado por su `thread_id` cuando la respuesta es correcta. Si el hilo activo existe, SHALL incluir `threadId` en el cuerpo de todas las peticiones.

#### Scenario: Envío correcto

- **WHEN** el usuario envía un texto
- **THEN** se hace `POST /ai/chat` con `message` igual al texto
- **AND** el mensaje devuelto se añade al hilo

#### Scenario: Envío con hilo activo

- **WHEN** el hilo activo es `t1` y el usuario envía un texto
- **THEN** el cuerpo de `POST /ai/chat` incluye `threadId: "t1"`

#### Scenario: Error del servidor

- **WHEN** `POST /ai/chat` responde con un error
- **THEN** la mutación queda en estado de error y la lista no cambia

### Requirement: Envío de adjuntos

El sistema SHALL enviar un fichero con `POST /ai/chat/upload` como `multipart/form-data`, en el campo `file`, incluyendo el campo `threadId` cuando el hilo activo existe. SHALL añadir el mensaje devuelto al hilo indicado por su `thread_id`.

#### Scenario: Subida correcta

- **WHEN** el usuario envía un fichero
- **THEN** se hace `POST /ai/chat/upload` con el fichero en el campo `file`
- **AND** el mensaje devuelto se añade al hilo

#### Scenario: Subida como primer mensaje

- **WHEN** no hay hilo activo y el usuario sube un fichero
- **THEN** el `thread_id` de la respuesta pasa a ser el hilo activo
- **AND** los mensajes previos bajo `'new'` se trasladan a ese hilo

### Requirement: Confirmación

El sistema SHALL enviar una confirmación con `POST /ai/chat/confirm`, con cuerpo `{ threadId, confirmation }`. El `threadId` SHALL ser obligatorio. La respuesta `{ approved, thread_id }` SHALL usarse para fijar el hilo activo, sin añadir mensajes al hilo. La integración de la confirmación en la interfaz queda fuera de este cambio.

#### Scenario: Confirmación correcta

- **WHEN** se confirma una acción en un hilo existente
- **THEN** se hace `POST /ai/chat/confirm` con `threadId` y `confirmation`
- **AND** no se añade ningún mensaje al hilo

### Requirement: Envío de texto desde el chat

El sistema SHALL, al enviar un texto desde el chat, mostrar el mensaje del usuario al instante y llamar a `useSendText` con el texto y el hilo activo. La respuesta del servidor SHALL añadirse al hilo. Mientras el envío no termina, el campo de entrada SHALL conservar su texto.

#### Scenario: Mensaje del usuario inmediato

- **WHEN** el usuario envía un texto
- **THEN** aparece un globo de usuario con ese texto antes de recibir respuesta del servidor
- **AND** se hace `POST /ai/chat` con el texto

#### Scenario: Respuesta del servidor

- **WHEN** `POST /ai/chat` responde correctamente
- **THEN** la respuesta se muestra en la lista de mensajes

#### Scenario: Envío con error

- **WHEN** `POST /ai/chat` falla
- **THEN** el globo del usuario se marca como fallido
- **AND** se muestra un aviso de error encima del campo de entrada
- **AND** el texto del campo se conserva para reenviarlo

#### Scenario: Primer mensaje sin hilo

- **WHEN** el chat no tiene hilo activo y el usuario envía un texto
- **THEN** el mensaje del usuario se guarda bajo `'new'` y la petición no incluye `threadId`
- **AND** cuando llega la respuesta con `thread_id`, el hilo activo pasa a ser ese identificador y los mensajes se trasladan a él

#### Scenario: Envío bloqueado mientras se crea el hilo

- **WHEN** no hay hilo activo y hay una petición de texto o de subida en curso
- **THEN** el botón de enviar y el selector de ficheros están deshabilitados hasta recibir la respuesta
