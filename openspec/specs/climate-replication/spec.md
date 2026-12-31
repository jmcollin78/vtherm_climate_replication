# climate-replication Specification

## Purpose

Describes how a configuration entry links a physical thermostat to a Versatile Thermostat climate entity and forwards changes in HVAC mode, preset mode, and target temperature observed on the physical thermostat.

## Requirements

### Requirement: Physical thermostat state event processing

The system SHALL forward changes between two usable source states in this order: HVAC mode, preset mode, then target temperature. Events with a missing, `unavailable`, or `unknown` previous or new state SHALL NOT write to the target. The first usable state after an outage SHALL be the baseline for subsequent changes, with no pending preset setpoint carried over from before the outage.

#### Scenario: First state or removal of the physical thermostat

- **WHEN** a state-change event is received with no previous state or no new state
- **THEN** no action is called on the target VTherm

#### Scenario: Forwarding order on simultaneous changes

- **GIVEN** an active replication between `climate.physical` and `climate.vtherm` which supports `PRESET_MODE`
- **WHEN** `climate.physical` changes both HVAC mode and preset mode simultaneously
- **THEN** `climate.set_hvac_mode` is called before `climate.set_preset_mode`

#### Scenario: Source thermostat is unavailable or unknown

- **WHEN** the new source state is `unavailable` or `unknown`
- **THEN** no action is called on the target VTherm, even if source attributes are present

#### Scenario: Source thermostat returns to a usable state

- **GIVEN** replication is enabled and the source thermostat is `unavailable` or `unknown`
- **WHEN** the source returns to a usable state
- **THEN** no action is called on the target VTherm
- **AND** subsequent changes are forwarded by comparing consecutive usable states

### Requirement: HVAC mode forwarding

The system SHALL forward any HVAC mode change of the physical thermostat to the target Versatile Thermostat climate entity. The mode used is the `hvac_mode` attribute when present, otherwise the state of the physical entity. Forwarding uses the `climate.set_hvac_mode` action with the new mode.

#### Scenario: Mode change from heat to cool

- **GIVEN** an active replication between `climate.physical` and `climate.vtherm`
- **WHEN** `climate.physical` transitions from `heat` to `cool`
- **THEN** `climate.set_hvac_mode` is called on `climate.vtherm` with `hvac_mode: cool`

#### Scenario: Unchanged HVAC mode

- **WHEN** the physical thermostat's HVAC mode is identical to the previous usable state during normal change forwarding
- **THEN** no mode action is called on the VTherm

#### Scenario: Missing HVAC mode

- **WHEN** the new HVAC mode value is null
- **THEN** no mode action is called on the VTherm

### Requirement: Preset mode forwarding

The system SHALL forward preset mode changes from the physical thermostat to the target VTherm only when the target VTherm declares the `PRESET_MODE` feature. Forwarding uses the `climate.set_preset_mode` action, with the physical thermostat's preset or `none` when the physical thermostat exposes no preset.

#### Scenario: Preset supported by the VTherm

- **GIVEN** a target VTherm that supports `PRESET_MODE`
- **WHEN** the physical thermostat's preset changes from `eco` to `boost`
- **THEN** `climate.set_preset_mode` is called on the target VTherm with `preset_mode: boost`

#### Scenario: Preset not supported by the VTherm

- **GIVEN** a target VTherm that does not declare `PRESET_MODE`
- **WHEN** the physical thermostat's preset changes
- **THEN** no `climate.set_preset_mode` action is called on the target VTherm

#### Scenario: Physical thermostat with no preset

- **GIVEN** a target VTherm that supports `PRESET_MODE`
- **WHEN** the physical thermostat exposes an empty preset after previously having one
- **THEN** `climate.set_preset_mode` is called with `preset_mode: none`

### Requirement: Target temperature forwarding

The system SHALL forward any change to the `temperature` setpoint of the physical thermostat to the target VTherm via the `climate.set_temperature` action. When a preset change is applied to the target VTherm, the setpoint exposed at that moment SHALL be remembered until the next setpoint or preset change, in order to ignore once the identical setpoint induced by that preset.

#### Scenario: Manually changed setpoint

- **GIVEN** an active replication with an unchanged preset
- **WHEN** the physical thermostat's setpoint changes from 21.5 °C to 22.0 °C
- **THEN** `climate.set_temperature` is called on the target VTherm with `temperature: 22.0`

#### Scenario: Setpoint induced by a preset change

- **GIVEN** the preset changes from `eco` to `boost` and the setpoint changes from 19.0 °C to 21.5 °C in the same event
- **WHEN** the replication processes this event
- **THEN** only `climate.set_preset_mode` is called, without `climate.set_temperature` for 21.5 °C

#### Scenario: Subsequent setpoint unrelated to the preset

- **GIVEN** a 21.5 °C setpoint was already ignored after a preset change
- **WHEN** the physical thermostat's setpoint changes to 22.0 °C
- **THEN** `climate.set_temperature` is called with `temperature: 22.0`

#### Scenario: Setpoint accompanying an unsupported preset

- **GIVEN** a target VTherm that does not declare `PRESET_MODE`
- **WHEN** the physical thermostat's preset and setpoint change in the same event
- **THEN** the setpoint is forwarded via `climate.set_temperature`, since no setpoint is absorbed by the preset

#### Scenario: Missing setpoint

- **WHEN** the new setpoint value is null
- **THEN** no `climate.set_temperature` action is called

### Requirement: Binding to the target VTherm

The system SHALL bind the replication to the target climate identified by its `entity_id`, and SHALL retry this binding on each physical thermostat event or resynchronization that processes a usable source state as long as the target entity is not available in the `climate` domain.

#### Scenario: Target entity available at startup

- **GIVEN** `climate.vtherm` exists in the `climate` domain
- **WHEN** the configuration entry is loaded and the physical thermostat changes state
- **THEN** the changes are forwarded to `climate.vtherm`

#### Scenario: Target entity unavailable then available

- **GIVEN** `climate.vtherm` does not exist yet when the entry is loaded
- **WHEN** the physical thermostat changes state while `climate.vtherm` is absent
- **THEN** no action is called and binding succeeds on a subsequent state change once `climate.vtherm` becomes available

### Requirement: Suspended replication

When replication is disabled for the configuration entry, the system SHALL ignore changes from the physical thermostat without calling any action on the target VTherm.

#### Scenario: Event received while replication is disabled

- **GIVEN** replication for the entry is disabled
- **WHEN** the physical thermostat changes mode, preset, and setpoint
- **THEN** no action is called on the target VTherm

### Requirement: Full resynchronization

When full resynchronization is requested, the system SHALL apply the current HVAC mode, preset (if supported), and setpoint in that order, without comparing against the previous state or absorbing the setpoint. It SHALL ignore missing values and skip resynchronization if the source is absent, `unavailable`, or `unknown`, or if binding to the target fails.

#### Scenario: Resynchronization of a complete state

- **GIVEN** the physical thermostat is in `heat` mode, `eco` preset, 19.0 °C setpoint, and the target VTherm supports `PRESET_MODE`
- **WHEN** a full resynchronization is requested
- **THEN** `climate.set_hvac_mode`, `climate.set_preset_mode`, and `climate.set_temperature` are called in that order with those values

#### Scenario: Resynchronization without preset support

- **GIVEN** the physical thermostat is in `heat` mode, `eco` preset, 19.0 °C setpoint, and the target VTherm does not declare `PRESET_MODE`
- **WHEN** a full resynchronization is requested
- **THEN** `climate.set_hvac_mode` then `climate.set_temperature` are called, without `climate.set_preset_mode`

#### Scenario: Resynchronization without physical state

- **GIVEN** the physical thermostat has no state or reports `unavailable` or `unknown`
- **WHEN** a full resynchronization is requested
- **THEN** no action is called
