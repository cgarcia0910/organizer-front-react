# Asistente IA Specification

## Purpose

Describe el panel inferior del asistente de IA: cómo se abre desde el menú lateral, cómo se redimensiona y cómo se cierra. En esta versión es un marcador sin integración con ningún modelo. Implementado en `apps/react-front` (`components/AiSidePanel.tsx`, `components/SidebarMenu.tsx`, `app/dashboard.tsx`).

## Requirements

### Requirement: Botón para abrir el asistente

El sistema SHALL mostrar en el menú lateral un elemento "Abrir AI" con el icono `SmartToy`, situado después de "Configuración". Al pulsarlo SHALL abrir el panel del asistente.

#### Scenario: Abrir el panel desde el menú

- **WHEN** el usuario pulsa "Abrir AI" en el menú lateral
- **THEN** se muestra el panel del asistente en la parte inferior del área de contenido
- **AND** la página sigue visible y es interactiva

#### Scenario: Botón con el panel ya abierto

- **WHEN** el panel ya está abierto y el usuario vuelve a pulsar "Abrir AI"
- **THEN** el panel permanece abierto sin duplicarse

### Requirement: Panel inferior permanente

El sistema SHALL mostrar el panel del asistente como franja permanente en la parte inferior del área de contenido. El panel SHALL ocupar el 100% del ancho del área de contenido y, por defecto, el 25% del alto de la ventana. El panel SHALL NOT usar fondo de superposición y SHALL NOT cerrarse al hacer clic fuera de él.

#### Scenario: Ancho completo del área de contenido

- **WHEN** el panel está abierto
- **THEN** su ancho es igual al del área de contenido, a la derecha del menú lateral en escritorio
- **AND** en móvil ocupa el ancho completo de la pantalla

#### Scenario: Altura por defecto

- **WHEN** el panel se abre por primera vez desde que se cargó la página
- **THEN** su alto es el 25% del alto de la ventana

#### Scenario: Sin contenido por debajo

- **WHEN** el panel está abierto
- **THEN** el área de contenido se reduce en altura para no quedar por debajo del panel
- **AND** el contenido de la página es desplazable dentro de esa área reducida

#### Scenario: Clic fuera del panel

- **WHEN** el usuario hace clic en el área de contenido o en el menú lateral mientras el panel está abierto
- **THEN** el panel permanece abierto

### Requirement: Altura redimensionable

El sistema SHALL permitir cambiar el alto del panel arrastrando su borde superior con el ratón. El alto SHALL quedar limitado a un mínimo de 120 px y a un máximo del 80% del alto de la ventana.

#### Scenario: Ampliar el panel

- **WHEN** el usuario arrastra el borde superior del panel hacia arriba
- **THEN** el alto del panel aumenta siguiendo el puntero
- **AND** no supera el 80% del alto de la ventana

#### Scenario: Reducir el panel

- **WHEN** el usuario arrastra el borde superior del panel hacia abajo
- **THEN** el alto del panel disminuye siguiendo el puntero
- **AND** no baja de 120 px

#### Scenario: Altura no persistente

- **WHEN** el usuario recarga la página
- **THEN** el panel vuelve a estar cerrado y, al abrirse, recupera el 25% del alto de la ventana

### Requirement: Cierre con aspa

El sistema SHALL mostrar en la cabecera del panel un botón con el icono `Close` (aspa) que cierra el panel.

#### Scenario: Cerrar con el aspa

- **WHEN** el usuario pulsa el aspa de la cabecera del panel
- **THEN** el panel se cierra
- **AND** el área de contenido recupera toda su altura

#### Scenario: Reabrir tras cerrar

- **WHEN** el panel está cerrado y el usuario pulsa "Abrir AI"
- **THEN** el panel vuelve a abrirse

### Requirement: Contenido del panel

El sistema SHALL mostrar en el panel una cabecera con el título "Asistente" y, en el cuerpo, el componente de conversación `AiChat`, que contiene la lista de mensajes y el campo de entrada. No se generan respuestas del agente en este cambio.

#### Scenario: Contenido inicial

- **WHEN** el panel se abre
- **THEN** se muestra el título "Asistente", una lista de mensajes vacía y el campo de entrada

### Requirement: Campo de entrada del asistente

El sistema SHALL mostrar un campo de texto multilínea con botón `+` a la izquierda para añadir ficheros al contexto y botón de enviar a la derecha.

#### Scenario: Campo que crece con el texto

- **WHEN** el usuario escribe un texto que ocupa varias líneas
- **THEN** el campo aumenta su altura hasta un máximo de 6 líneas
- **AND** a partir de ese máximo aparece desplazamiento interno

#### Scenario: Enviar con Enter

- **WHEN** el usuario pulsa Enter con texto en el campo
- **THEN** el mensaje se envía y el campo se vacía

#### Scenario: Salto de línea con Shift+Enter

- **WHEN** el usuario pulsa Shift+Enter
- **THEN** se inserta un salto de línea y el mensaje no se envía

#### Scenario: Envío desactivado sin texto

- **WHEN** el campo está vacío
- **THEN** el botón de enviar está desactivado

#### Scenario: Añadir ficheros al contexto

- **WHEN** el usuario pulsa `+` y elige uno o varios ficheros
- **THEN** cada fichero aparece como un chip encima del campo con su nombre
- **AND** el usuario puede quitar cada chip antes de enviar
- **AND** los ficheros no se suben a ningún servidor

#### Scenario: Adjuntos tras enviar

- **WHEN** el usuario envía un mensaje con ficheros en el contexto
- **THEN** los chips desaparecen del campo

### Requirement: Globo de mensaje de usuario

El sistema SHALL mostrar cada mensaje enviado por el usuario en un globo alineado a la derecha, con el texto tal cual lo escribió, saltos de línea incluidos.

#### Scenario: Mensaje enviado

- **WHEN** el usuario envía un mensaje
- **THEN** aparece un globo alineado a la derecha con ese texto
- **AND** el globo ocupa como máximo el 80% del ancho de la lista

### Requirement: Texto de respuesta del agente

El sistema SHALL mostrar cada respuesta del agente como texto alineado a la izquierda, sin globo ni fondo, con el texto tal cual lo recibe, saltos de línea incluidos.

#### Scenario: Respuesta del agente

- **WHEN** la lista contiene un mensaje del agente
- **THEN** su texto aparece alineado a la izquierda, sin globo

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
