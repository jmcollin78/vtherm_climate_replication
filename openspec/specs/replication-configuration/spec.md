# replication-configuration Specification

## Purpose

Describes the user-interface configuration flow that creates a replication pair between a physical thermostat and a target Versatile Thermostat climate entity, and the refusals that prevent an unusable or redundant pair.

## Requirements

### Requirement: Climate pair input

The configuration flow SHALL present a single form asking for the physical thermostat climate entity and the target Versatile Thermostat climate entity, both fields being mandatory and restricted to the `climate` domain. The physical thermostat SHALL be frozen after entry creation; only the target climate SHALL remain editable on an existing entry.

#### Scenario: Initial form

- **WHEN** the user starts adding the integration
- **THEN** a `user` form is displayed with the `physical_climate` and `target_climate` fields, both mandatory

#### Scenario: Accepted pairs

- **WHEN** the user submits `climate.physical` as physical thermostat and `climate.vtherm` as target
- **THEN** an entry is created, titled `climate.physical -> climate.vtherm`, with both entities in its data

#### Scenario: Changing the target climate of an existing entry

- **GIVEN** an existing entry for `climate.physical` to `climate.vtherm`
- **WHEN** the user chooses `climate.vtherm2` as the new target
- **THEN** the entry keeps its identity and physical climate, and now replicates to `climate.vtherm2`

#### Scenario: Changing the physical thermostat

- **GIVEN** an existing entry for `climate.physical` to `climate.vtherm`
- **WHEN** the user tries to change the physical thermostat of that entry
- **THEN** no means to do so is offered and the only documented way is to delete and recreate the entry

### Requirement: Refusal of identical entities

The flow SHALL refuse a pair where the physical thermostat and the target climate are the same entity, re-displaying the form with the `same_climate` error.

#### Scenario: Same entity on both sides

- **WHEN** the user selects `climate.same` in both fields
- **THEN** no entry is created and the form re-displays the `same_climate` error

### Requirement: Refusal of already configured pairs

The flow SHALL abort creation when an existing entry carries the exact same pair of physical thermostat and target climate, with the `already_configured` abort reason, and SHALL allow other combinations. Changing the target climate of an existing entry SHALL be refused when the chosen climate is already the target of another entry.

#### Scenario: Pair already present

- **GIVEN** an existing entry for `climate.physical` to `climate.vtherm`
- **WHEN** the user submits that same pair again
- **THEN** the flow aborts with `already_configured` and no additional entry is created

#### Scenario: Same physical thermostat to another target

- **GIVEN** an existing entry for `climate.physical` to `climate.vtherm`
- **WHEN** the user submits `climate.physical` to `climate.vtherm2`
- **THEN** a new entry is created

#### Scenario: Multiple independent pairs

- **WHEN** multiple distinct pairs are configured
- **THEN** each pair creates its entry, its replication controller, and its switch independently of the others

#### Scenario: New target already in use

- **GIVEN** `climate.vtherm2` is already the target of another entry
- **WHEN** the user selects `climate.vtherm2` as the new target of an existing entry
- **THEN** the change is refused with an explicit message and both entries remain unchanged

### Requirement: Translated messages

The form, the `same_climate` error, the `already_configured` abort, and refusals when editing an existing entry SHALL be presented in the user's language, with at least English and French translations.

#### Scenario: French-speaking user

- **WHEN** Home Assistant is configured in French and the user opens the form
- **THEN** labels, errors, and abort reasons are displayed in French
