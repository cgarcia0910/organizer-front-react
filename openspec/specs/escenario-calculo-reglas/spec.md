# escenario-calculo-reglas Specification

## Purpose

Describe la pestaña Reglas del detalle de un escenario de cálculo: listado de reglas asignadas y alta de una regla con un formulario generado a partir de los parámetros de su tipo.

## Requirements

### Requirement: Listado de reglas del escenario

El sistema SHALL mostrar en la pestaña "Reglas" una tabla con las reglas devueltas por `GET /scenarios/{idScenario}/rules`. Las columnas son Nombre, Tipo, Entidad y Parámetros.

#### Scenario: Carga de reglas

- **WHEN** se muestra la pestaña "Reglas" de un escenario
- **THEN** se llama a `getScenarioRules` con el id del escenario
- **AND** cada fila muestra el nombre de la regla, su tipo, su entidad y sus parámetros con el valor guardado
- **AND** un parámetro `TEACHER_SELECTOR` muestra el nombre del profesor en lugar de su id

#### Scenario: Regla sin parámetros

- **WHEN** una regla llega con `params` vacío
- **THEN** la columna Parámetros muestra "Sin parámetros"

#### Scenario: Escenario sin reglas

- **WHEN** `getScenarioRules` devuelve una lista vacía
- **THEN** la tabla muestra un mensaje indicando que el escenario no tiene reglas

#### Scenario: Error al cargar reglas

- **WHEN** la petición de reglas falla
- **THEN** se muestra un mensaje de error visible y la tabla no muestra filas antiguas

### Requirement: Selección del tipo de regla

El sistema SHALL abrir un drawer lateral con el formulario "Nueva regla" al pulsar "Nueva regla" en la pestaña "Reglas". El drawer SHALL mostrar un desplegable "Tipo de regla" con las reglas devueltas por `getRules`.

#### Scenario: Apertura del drawer

- **WHEN** el usuario pulsa "Nueva regla"
- **THEN** se abre el drawer y se carga el catálogo de reglas
- **AND** el desplegable muestra el nombre de cada regla

#### Scenario: Error al cargar el catálogo

- **WHEN** falla `getRules`
- **THEN** se muestra un mensaje de error y no se puede elegir tipo de regla

#### Scenario: Elegir un tipo de regla

- **WHEN** el usuario elige un tipo de regla
- **THEN** aparece su descripción y un campo por cada elemento de `params`, en el orden recibido
- **AND** cada campo muestra el `name` del parámetro como etiqueta y su `description`, si existe, como ayuda

#### Scenario: Cambiar de tipo de regla

- **WHEN** el usuario elige otro tipo de regla
- **THEN** los campos del tipo anterior se descartan y se muestran los del nuevo, sin valores previos

#### Scenario: Regla sin parámetros

- **WHEN** el tipo elegido tiene `params` vacío
- **THEN** no aparecen campos y la regla se puede guardar

### Requirement: Campo numérico

El sistema SHALL mostrar un selector numérico para un parámetro de tipo `NUMBER`. El valor enviado SHALL ser un número.

#### Scenario: Valor numérico

- **WHEN** el usuario escribe un número en el campo
- **THEN** al guardar, `value` del parámetro es ese número

#### Scenario: Campo vacío

- **WHEN** el usuario deja el campo vacío y envía
- **THEN** se muestra un error en el campo y no se llama a la API

### Requirement: Selector de días

El sistema SHALL mostrar un grupo de casillas con los días de lunes a viernes para un parámetro de tipo `DAYS_SELECTOR`, permitiendo marcar varios.

#### Scenario: Selección múltiple

- **WHEN** el usuario marca lunes y miércoles
- **THEN** al guardar, `value` del parámetro contiene exactamente esos dos días

#### Scenario: Ningún día marcado

- **WHEN** el usuario envía sin marcar ningún día
- **THEN** se muestra un error en el campo y no se llama a la API

### Requirement: Selector de días y horas

El sistema SHALL mostrar una tabla de casillas para un parámetro de tipo `DAYS_HOURS_SELECTOR`, con los días de lunes a viernes y las horas de 1 a 6, permitiendo marcar cualquier combinación de día y hora.

#### Scenario: Marcar combinaciones

- **WHEN** el usuario marca lunes hora 1 y viernes hora 6
- **THEN** al guardar, `value` del parámetro contiene exactamente esas dos combinaciones de día y hora

#### Scenario: Ninguna casilla marcada

- **WHEN** el usuario envía sin marcar ninguna casilla
- **THEN** se muestra un error en el campo y no se llama a la API

### Requirement: Selector de profesor

El sistema SHALL mostrar un desplegable con los profesores del catálogo para un parámetro de tipo `TEACHER_SELECTOR`. El listado se pide en una sola página de hasta 99 profesores. El valor enviado SHALL ser el id del profesor.

#### Scenario: Elegir profesor

- **WHEN** el usuario elige un profesor del desplegable
- **THEN** al guardar, `value` del parámetro es el id de ese profesor

#### Scenario: Sin profesor elegido

- **WHEN** el usuario envía sin elegir profesor
- **THEN** se muestra un error en el campo y no se llama a la API

#### Scenario: Catálogo truncado

- **WHEN** el catálogo tiene más de 99 profesores
- **THEN** el desplegable muestra los primeros 99 y un aviso de que solo se muestran los primeros

#### Scenario: Error al cargar profesores

- **WHEN** falla la carga de profesores
- **THEN** el campo muestra un mensaje de error y no se puede elegir profesor

### Requirement: Tipo de parámetro no soportado

El sistema SHALL mostrar un aviso en lugar de un campo para un `paramType` que no sea `NUMBER`, `DAYS_SELECTOR`, `DAYS_HOURS_SELECTOR` ni `TEACHER_SELECTOR`, y MUST impedir guardar la regla mientras haya un parámetro no soportado.

#### Scenario: Tipo desconocido

- **WHEN** el tipo de regla elegido tiene un parámetro con un `paramType` desconocido
- **THEN** ese parámetro muestra el aviso "Tipo de parámetro no soportado"
- **AND** el envío no llama a la API

### Requirement: Alta de regla

El sistema SHALL enviar la nueva regla con `POST /scenarios/{idScenario}/rules`, con el `ruleId` elegido y un elemento de `params` por parámetro, con su `paramId` y su `value`.

#### Scenario: Envío válido

- **WHEN** el usuario elige un tipo de regla, completa todos los campos y pulsa "Guardar regla"
- **THEN** el drawer permanece abierto hasta recibir la respuesta de la API
- **AND** se llama a `createScenarioRule` con el `ruleId` y los `params`
- **AND** al terminar con éxito el drawer se cierra y la caché de reglas del escenario se invalida

#### Scenario: Sin tipo de regla

- **WHEN** el usuario envía sin haber elegido un tipo de regla
- **THEN** se muestra un error en el desplegable y no se llama a la API

#### Scenario: Error al crear

- **WHEN** falla `POST /scenarios/{idScenario}/rules`
- **THEN** se muestra un mensaje de error visible
- **AND** el drawer permanece abierto con los datos introducidos
