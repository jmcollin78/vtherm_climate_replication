# replication-identity Specification

## Purpose

Describes the identification surface that each replication exposes in Home Assistant so that a UI can find the replications targeting a given thermostat and enumerate all replications without knowing any identifier in advance.

## Requirements

### Requirement: Dedicated device per replication entry

Each configuration entry SHALL expose its own device, identified by the integration domain and the entry identifier, to which the entry's entities are attached. This device SHALL be distinct from the target Versatile Thermostat's device.

#### Scenario: Device created with the entry

- **WHEN** a replication entry is loaded
- **THEN** a device identified by the integration domain and the entry identifier exists and hosts the entry's entities

#### Scenario: Device distinct from target thermostat

- **GIVEN** an entry replicating `climate.physical` to `climate.vtherm`
- **WHEN** devices are inspected
- **THEN** the replication device is distinct from the device of `climate.vtherm`

#### Scenario: Multiple entries

- **WHEN** multiple replication entries are loaded
- **THEN** each has its own device and no device is shared between two entries

### Requirement: Replication state entity

Each entry SHALL expose exactly one replication state entity, attached to its device, whose attributes publish the physical climate and the target climate of the entry. This entity SHALL be identifiable by a stable translation key, independent of the displayed name and user language.

#### Scenario: Published attributes

- **GIVEN** an entry carrying `climate.physical` and `climate.vtherm`
- **WHEN** the entry's state entity is read
- **THEN** its attributes expose `climate.physical` as the physical climate and `climate.vtherm` as the target climate

#### Scenario: Stable identification

- **WHEN** an entry's state entity is looked up on its device
- **THEN** it is found by its translation key, regardless of the displayed name and user language

#### Scenario: Single state entity per entry

- **WHEN** an entry is loaded
- **THEN** its device hosts a single replication state entity

### Requirement: Identity preserved on unload, removed on deletion

Unloading an entry SHALL remove the state entity from the state machine without destroying its identity: the entity becomes unavailable and its device is retained, so that a reload finds the exact same entity and device. Deleting the entry SHALL, on the other hand, remove both the state entity and its device, leaving neither orphaned entity nor leftover device.

#### Scenario: Entry unloaded

- **GIVEN** a loaded replication entry
- **WHEN** the entry is unloaded
- **THEN** its state entity is unavailable while its device and entity registry entry are retained

#### Scenario: Entry deleted

- **GIVEN** a loaded replication entry
- **WHEN** the entry is deleted
- **THEN** its state entity and its device are no longer present

#### Scenario: Entry reloaded

- **GIVEN** a loaded replication entry
- **WHEN** the entry is reloaded
- **THEN** it reuses its device and state entity without duplicates
