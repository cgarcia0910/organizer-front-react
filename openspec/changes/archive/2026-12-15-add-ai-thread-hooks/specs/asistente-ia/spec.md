## ADDED Requirements

### Requirement: Hilo de mensajes

El sistema SHALL mantener la lista de mensajes de un hilo en la caché de TanStack Query, bajo la clave `['ai-thread', threadId]` (o `'new'` cuando no hay hilo). La lista SHALL empezar vacía y SHALL NOT recargarse desde el servidor, porque no existe un endpoint para recuperar mensajes.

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

### Requirement: Envío de texto

El sistema SHALL enviar el texto del usuario con `POST /ai/chat`, con cuerpo `{ threadId?, content }`, y SHALL añadir el mensaje devuelto por el servidor al hilo cuando la respuesta es correcta.

#### Scenario: Envío correcto

- **WHEN** el usuario envía un texto
- **THEN** se hace `POST /ai/chat` con el texto
- **AND** el mensaje devuelto se añade al hilo

#### Scenario: Error del servidor

- **WHEN** `POST /ai/chat` responde con un error
- **THEN** la mutación queda en estado de error y la lista no cambia

### Requirement: Envío de adjuntos

El sistema SHALL enviar un fichero con `POST /ai/chat/upload` como `multipart/form-data`, en el campo `file`, y SHALL añadir el mensaje devuelto al hilo.

#### Scenario: Subida correcta

- **WHEN** el usuario envía un fichero
- **THEN** se hace `POST /ai/chat/upload` con el fichero en el campo `file`
- **AND** el mensaje devuelto se añade al hilo

### Requirement: Confirmación

El sistema SHALL enviar una confirmación con `POST /ai/chat/confirm`, con cuerpo `{ threadId, confirmation }`. El `threadId` SHALL ser obligatorio. El mensaje devuelto SHALL añadirse al hilo. (La integración de la confirmación en la interfaz queda fuera de este cambio.)

#### Scenario: Confirmación correcta

- **WHEN** se confirma una acción en un hilo existente
- **THEN** se hace `POST /ai/chat/confirm` con `threadId` y `confirmation`
- **AND** el mensaje devuelto se añade al hilo

### Requirement: Envío de texto desde el chat

El sistema SHALL, al enviar un texto desde el chat, mostrar el mensaje del usuario al instante y llamar a `useSendText` con el texto. La respuesta del servidor SHALL añadirse al hilo. Mientras el envío no termina, el campo de entrada SHALL conservar su texto.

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

#### Scenario: Hilo sin identificador

- **WHEN** el chat no tiene `threadId`
- **THEN** los mensajes se guardan en la clave `'new'` y el envío no incluye `threadId`

### Requirement: Subida de adjuntos desde el chat

El sistema SHALL, al elegir un fichero con el botón `+`, llamar a `useSendAttachment` de inmediato. Cada chip SHALL mostrar su estado: subiendo, subido o error.

#### Scenario: Subida al elegir el fichero

- **WHEN** el usuario elige un fichero con `+`
- **THEN** se hace `POST /ai/chat/upload` con ese fichero
- **AND** su chip muestra el estado "subiendo"

#### Scenario: Subida completada

- **WHEN** `POST /ai/chat/upload` responde correctamente
- **THEN** el chip muestra el estado "subido"

#### Scenario: Subida con error

- **WHEN** `POST /ai/chat/upload` falla
- **THEN** el chip muestra el estado "error"
- **AND** se muestra un aviso de error encima del campo de entrada

#### Scenario: Limpieza de adjuntos al enviar

- **WHEN** el usuario envía un texto con adjuntos
- **THEN** los chips desaparecen del campo, como antes de la integración
