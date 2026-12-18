## MODIFIED Requirements

### Requirement: Contenido del panel

El sistema SHALL mostrar en el panel una cabecera con el título "Asistente" y, en el cuerpo, el componente de conversación `AiChat`, que contiene la lista de mensajes y el campo de entrada. No se generan respuestas del agente en este cambio.

#### Scenario: Contenido inicial

- **WHEN** el panel se abre
- **THEN** se muestra el título "Asistente", una lista de mensajes vacía y el campo de entrada

## ADDED Requirements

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
