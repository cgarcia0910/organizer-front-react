## MODIFIED Requirements

### Requirement: Menú lateral

El sistema SHALL mostrar un menú lateral con las secciones "Dashboard", "Oferta académica" (con subelementos "Cursos" y "Profesores"), "Escenario de cálculo" y "Configuración". "Escenario de cálculo" SHALL estar al mismo nivel que "Dashboard" y "Oferta académica", sin subelementos, y SHALL navegar a `/calculation-scenarios`. En escritorio (`md` o superior) el menú es permanente; en móvil es un cajón temporal que se cierra al seleccionar una opción. Los elementos "Cursos" y "Profesores" SHALL navegar a `/academic-offer/courses` y `/academic-offer/teachers` respectivamente. El elemento resaltado SHALL derivarse de la ruta actual.

#### Scenario: Secciones visibles

- **WHEN** el dashboard está renderizado
- **THEN** el menú muestra Dashboard, Oferta académica (desplegado por defecto), Cursos, Profesores, Escenario de cálculo y Configuración

#### Scenario: Navegación a Cursos

- **WHEN** el usuario selecciona "Cursos"
- **THEN** la URL cambia a `/academic-offer/courses`
- **AND** se renderiza `CoursesPage` en el área principal
- **AND** "Cursos" queda resaltado

#### Scenario: Navegación a Profesores

- **WHEN** el usuario selecciona "Profesores"
- **THEN** la URL cambia a `/academic-offer/teachers`
- **AND** se renderiza `TeachersPage` en el área principal
- **AND** "Profesores" queda resaltado

#### Scenario: Navegación a Escenario de cálculo

- **WHEN** el usuario selecciona "Escenario de cálculo"
- **THEN** la URL cambia a `/calculation-scenarios`
- **AND** se renderiza el listado de escenarios en el área principal
- **AND** "Escenario de cálculo" queda resaltado

#### Scenario: Resaltado en el detalle de escenario

- **WHEN** el usuario está en `/calculation-scenarios/{id}`
- **THEN** "Escenario de cálculo" aparece resaltado
- **AND** "Cursos" y "Profesores" no aparecen resaltados

#### Scenario: Selección según la URL al cargar

- **WHEN** el usuario entra directamente en `/academic-offer/teachers` o recarga esa página
- **THEN** "Profesores" aparece resaltado
- **AND** "Cursos" no aparece resaltado

#### Scenario: Cierre del menú móvil

- **WHEN** el usuario selecciona un elemento con página en el cajón móvil
- **THEN** el cajón se cierra

#### Scenario: Elemento sin página

- **WHEN** el usuario selecciona "Configuración" o "Dashboard"
- **THEN** la URL no cambia y el contenido principal no cambia
- **AND** (incompleto) estos elementos no tienen página asociada en esta versión

#### Scenario: Colapso de Oferta académica

- **WHEN** el usuario pulsa "Oferta académica"
- **THEN** se alterna la visibilidad de sus subelementos
