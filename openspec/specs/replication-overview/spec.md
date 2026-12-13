# replication-overview Specification

## Purpose

Describes the read-only consultation surfaces that the integration adds to the Versatile Thermostat Dashboard: a widget in the target thermostat's tab and a global widget in `Dashboard > Overview` listing all replications. These surfaces are read-only; they write no configuration.

## Requirements

### Requirement: Widget in the target thermostat tab

The integration SHALL add a consultation widget to the configuration tab of every Versatile Thermostat that is the target of at least one replication. For each replication targeting that thermostat, the widget SHALL display the physical-to-target climate pair, the mode and preset of both climates, the temperature setpoint, the current temperature, and the activation state of the replication.

#### Scenario: Thermostat targeted by a replication

- **GIVEN** `climate.vtherm` is the target of a replication from `climate.physical`
- **WHEN** the consultation widget is rendered in the tab of `climate.vtherm`
- **THEN** it displays `climate.physical` as source, `climate.vtherm` as target, the mode and preset of both climates, the temperature setpoint, the current temperature, and the activation state

#### Scenario: Thermostat with no replication

- **GIVEN** `climate.other` is not the target of any replication
- **WHEN** the tab of `climate.other` is opened
- **THEN** the widget does not appear and no empty slot is drawn

#### Scenario: Multiple replications to the same target

- **GIVEN** two distinct replications target `climate.vtherm`
- **WHEN** the widget is rendered in the tab of `climate.vtherm`
- **THEN** it displays both replications

### Requirement: Global replications widget in Overview

The integration SHALL add a global widget in `Dashboard > Overview` listing all replications in a table. Each row SHALL display the source thermostat, the target thermostat, the target's temperature setpoint and current temperature, the source thermostat's mode, and the target thermostat's mode. The table SHALL not display source preset or target preset columns.

#### Scenario: Multiple replications

- **GIVEN** multiple replications are configured to different thermostats
- **WHEN** the global widget in `Dashboard > Overview` is rendered
- **THEN** each replication appears on a row with its two thermostats, the target setpoint and temperature, and its two modes, without preset columns

#### Scenario: No replication

- **GIVEN** no replication is configured
- **WHEN** the global widget is rendered
- **THEN** an explicit empty state is displayed and the table is not drawn

#### Scenario: Incomplete enumeration

- **GIVEN** the dashboard does not provide the registries needed to enumerate replications
- **WHEN** the global widget is rendered
- **THEN** an explicit state is displayed and no partial table is shown

### Requirement: Explicit states and missing values

Each consultation surface SHALL distinguish a missing datum from zero, from `false`, and from an unavailable or unknown entity. An unavailable or unknown datum SHALL be displayed as not available and never as zero or a default value.

#### Scenario: Unavailable climate

- **GIVEN** the physical climate of a replication is `unavailable`
- **WHEN** the widget is rendered
- **THEN** values from that climate are displayed as not available

#### Scenario: Missing attribute

- **GIVEN** the target thermostat does not publish a current preset
- **WHEN** the widget is rendered
- **THEN** the preset value is displayed as not available and not as an empty value that could look like a preset

### Requirement: Regulation data not recomputed

Consultation surfaces SHALL display the values published by entities and SHALL not recompute any regulation or temperature. Every displayed value SHALL come from an existing state or attribute.

#### Scenario: Displayed setpoint

- **WHEN** a temperature setpoint is displayed
- **THEN** it matches the value published by the target entity, without transformation

### Requirement: Ergonomics and translation

Consultation surfaces SHALL remain readable on a narrow screen, SHALL translate their labels, units, and states in French and English, and SHALL follow user language changes without reloading the page.

#### Scenario: Language change

- **WHEN** the user changes the UI language
- **THEN** consultation surface labels are displayed in the new language

#### Scenario: Narrow screen

- **WHEN** the global widget is displayed on a narrow screen
- **THEN** content remains readable and accessible without horizontal page overflow

#### Scenario: Loading and error states

- **WHEN** the data required by a surface is not yet available or reading it fails
- **THEN** an explicit loading or error state is displayed within the same frame as the content
