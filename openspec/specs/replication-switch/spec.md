# replication-switch Specification

## Purpose

Provides, for each configuration entry, a single switch that enables or suspends replication live and forces a full resynchronization of the target Versatile Thermostat climate entity upon re-enabling.

## Requirements

### Requirement: One switch per entry

The system SHALL create a single switch per configuration entry, bound to that entry with a unique identifier equal to the entry's `entry_id`, named after the entry title followed by the `replication` suffix, and given the `mdi:content-copy` icon. The switch SHALL be attached to a device dedicated to the entry, distinct from the target Versatile Thermostat's device, so that replication is discoverable independently of any thermostat known to the dashboard.

#### Scenario: Switch created on entry load

- **GIVEN** an entry titled `Physical -> VTherm`
- **WHEN** the entry is loaded
- **THEN** a switch `switch.physical_vtherm_replication` exists with the `mdi:content-copy` icon and a unique identifier equal to `entry_id`

#### Scenario: Switch removed on unload

- **WHEN** the entry is unloaded
- **THEN** the switch for that entry is no longer active in the platform

#### Scenario: Dedicated device per entry

- **GIVEN** a loaded replication entry
- **WHEN** the device registry is inspected
- **THEN** a device identified by the integration domain and the entry's `entry_id` exists and hosts the entry's switch

#### Scenario: Device distinct from the target thermostat

- **GIVEN** a replication entry targeting `climate.vtherm`
- **WHEN** the device registry is inspected
- **THEN** the replication device is distinct from the target Versatile Thermostat's device and the target device hosts no entity of this integration

#### Scenario: Switch name after target change

- **GIVEN** an entry whose title mentions the previous target
- **WHEN** the entry's target climate changes
- **THEN** the entry title and the switch name reflect the new target while the unique identifier remains unchanged

### Requirement: Replication active by default

The switch SHALL be on when the configuration entry is created, and replication SHALL be active as long as it remains on.

#### Scenario: New entry

- **WHEN** a configuration entry is created and loaded
- **THEN** the switch is in the `on` state and changes from the physical thermostat are forwarded to the target VTherm

### Requirement: Immediate suspension

Turning off the switch SHALL disable replication immediately, without unloading the configuration entry.

#### Scenario: Turning off then physical thermostat change

- **GIVEN** replication is active
- **WHEN** the switch is turned off and the physical thermostat then changes mode, preset, and setpoint
- **THEN** no action is called on the target VTherm

### Requirement: Re-enabling and resynchronization

Turning on the switch SHALL enable replication and immediately request a full resynchronization of the target VTherm. If the physical thermostat has no usable state at that time, no resynchronization SHALL be deferred until recovery. Re-enabling SHALL replicate to the entry's current target climate, including after a target change.

#### Scenario: Turning off then back on

- **GIVEN** the switch was turned off after active replication
- **AND** the physical thermostat reports a usable state
- **WHEN** the switch is turned back on
- **THEN** the physical thermostat's current HVAC mode, preset (if supported), and setpoint are applied to the target VTherm

#### Scenario: Turn-on called on already-on switch

- **GIVEN** the switch is already in the `on` state
- **WHEN** the turn-on command is invoked on the switch
- **THEN** a full resynchronization of the target VTherm is triggered

#### Scenario: Re-enabling after target change

- **GIVEN** the entry's target climate changed and replication is suspended
- **WHEN** the switch is turned back on
- **THEN** resynchronization applies to the new target climate and no longer to the previous target

### Requirement: Switch state restoration

The switch SHALL restore its last known state on Home Assistant restart, so that a replication left suspended stays suspended. Only a last state of `on` SHALL re-enable replication; any other last known state (`off`, `unknown`, `unavailable`) SHALL leave replication inactive. Restoration SHALL set the logical replication state without triggering resynchronization.

#### Scenario: Restart with suspended replication

- **GIVEN** the switch was in the `off` state before Home Assistant stopped
- **WHEN** Home Assistant restarts and loads the entry
- **THEN** the switch is in the `off` state and replication remains inactive

#### Scenario: Restart with unavailable or unknown last state

- **GIVEN** the switch's last recorded state was `unavailable` or `unknown`
- **WHEN** Home Assistant restarts and loads the entry
- **THEN** the switch is in the `off` state and replication remains inactive without resynchronization

#### Scenario: Restart with active replication

- **GIVEN** the switch was in the `on` state before Home Assistant stopped
- **WHEN** Home Assistant restarts and loads the entry
- **THEN** the switch is in the `on` state and replication is active without triggering resynchronization

### Requirement: Synchronous commands refused

The switch entity SHALL refuse synchronous `turn_on` and `turn_off` calls by raising an explicit error, as the integration requires asynchronous operations.

#### Scenario: Synchronous call

- **WHEN** a caller invokes `turn_on` or `turn_off` synchronously
- **THEN** an error is raised and the replication state remains unchanged
