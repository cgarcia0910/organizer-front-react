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

El sistema SHALL mostrar en el panel una cabecera con el título "Asistente" y, en el cuerpo, el mensaje "El asistente estará disponible próximamente." (marcador; no hay integración con IA en este cambio).

#### Scenario: Contenido inicial

- **WHEN** el panel se abre
- **THEN** se muestra el título "Asistente" y el mensaje de marcador
