## MODIFIED Requirements

### Requirement: Pestañas del detalle

El sistema SHALL mostrar en el detalle un grupo de pestañas con "Grupos" y "Reglas". "Grupos" es la pestaña activa por defecto.

#### Scenario: Pestaña por defecto

- **WHEN** el usuario abre el detalle de un escenario
- **THEN** la pestaña "Grupos" aparece seleccionada y se muestra su contenido

#### Scenario: Cambiar a Reglas

- **WHEN** el usuario pulsa la pestaña "Reglas"
- **THEN** la pestaña "Reglas" aparece seleccionada y se muestra su contenido
