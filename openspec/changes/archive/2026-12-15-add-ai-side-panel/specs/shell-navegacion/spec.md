## MODIFIED Requirements

### Requirement: Área de contenido principal

El sistema SHALL renderizar el contenido de la ruta dentro de un `Paper` con fondo `#F5F7FA` y borde, desplazado 64 px por la barra superior. Cuando el panel del asistente está abierto, el área principal SHALL reducir su alto para dejar sitio al panel inferior, sin quedar por debajo de él. La única ruta con contenido es `/academic-offer/courses`, que renderiza `CoursesPage`, y `/academic-offer/teachers`, que renderiza `TeachersPage`.

#### Scenario: Ruta de cursos

- **WHEN** el usuario accede a `/academic-offer/courses`
- **THEN** se renderiza `CoursesPage` dentro del área principal

#### Scenario: Área principal con el panel abierto

- **WHEN** el panel del asistente está abierto
- **THEN** el área principal se reduce en altura por el alto del panel
- **AND** no hay contenido de la página por debajo del panel
- **AND** el contenido es desplazable dentro del área reducida

#### Scenario: Área principal con el panel cerrado

- **WHEN** el panel del asistente está cerrado
- **THEN** el área principal ocupa toda la altura disponible bajo la topnav
