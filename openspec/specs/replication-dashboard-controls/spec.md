# replication-dashboard-controls Specification

## Purpose

Describes the action surfaces that the integration adds to the Versatile Thermostat Dashboard: a configuration card in the target thermostat's tab and a per-row activation toggle in the global widget on `Dashboard > Overview`. These surfaces write immediately, with no draft, and remain owned by the integration.

## Requirements

### Requirement: Configuration card in the target thermostat tab

The integration SHALL add a configuration card to the tab of every Versatile Thermostat that is the target of at least one replication, and SHALL present only the settings of that replication: its activation and its target climate. The card SHALL present no global setting and no setting of another replication.

#### Scenario: Card shown for a targeted thermostat

- **GIVEN** `climate.vtherm` is the target of a replication
- **WHEN** the tab of `climate.vtherm` is opened
- **THEN** the configuration card for that replication is shown and exposes only its own settings

#### Scenario: Card absent for a non-targeted thermostat

- **GIVEN** `climate.other` is not the target of any replication
- **WHEN** the tab of `climate.other` is opened
- **THEN** the replication card does not appear

#### Scenario: No central configuration

- **WHEN** the integration's surfaces are browsed
- **THEN** no replication setting is offered anywhere other than in the tab of the thermostat targeted by that replication, except the per-row activation toggle in the global widget on `Dashboard > Overview`

### Requirement: Enabling and disabling from the card

The configuration card SHALL allow enabling and disabling the replication, with the same effect as the entry's switch. Enabling SHALL request an immediate resynchronization, which applies only if the physical climate currently reports a usable state.

#### Scenario: Disabling from the card

- **GIVEN** an active replication
- **WHEN** the user disables it from the card
- **THEN** the replication stops forwarding changes from the physical climate and the entry's switch appears off

#### Scenario: Enabling from the card

- **GIVEN** a disabled replication whose target has diverged from the physical climate
- **AND** the physical climate reports a usable state
- **WHEN** the user enables it from the card
- **THEN** the target is resynchronized to the physical climate's current state and the switch appears on

#### Scenario: Effect visible on other surfaces

- **GIVEN** the global widget on `Dashboard > Overview` is open on another view of the dashboard
- **WHEN** a replication's activation changes from the card
- **THEN** the global widget displays the updated activation state

### Requirement: Changing the target climate

The configuration card SHALL allow selecting another target climate for an existing replication, without deleting and recreating the entry. The change SHALL be refused, without modifying anything, if the chosen climate is identical to the physical climate or is already the target of another replication.

#### Scenario: Accepted change

- **GIVEN** a replication from `climate.physical` to `climate.vtherm_a`
- **WHEN** the user selects `climate.vtherm_b` as target
- **THEN** the entry now replicates to `climate.vtherm_b`, its current activation state is preserved, and the previous target is no longer modified by this replication

#### Scenario: Target equal to source

- **GIVEN** a replication from `climate.physical` to `climate.vtherm_a`
- **WHEN** the user selects `climate.physical` as target
- **THEN** the change is refused with an explicit message and the replication remains unchanged

#### Scenario: Target already in use

- **GIVEN** `climate.vtherm_b` is already the target of another replication
- **WHEN** the user selects `climate.vtherm_b` as target
- **THEN** the change is refused with an explicit message and both replications remain unchanged

#### Scenario: Frozen source climate

- **WHEN** the configuration card of an existing replication is displayed
- **THEN** the physical climate is shown as non-editable and no control to change it is offered

### Requirement: Immediate write without draft

Action surfaces SHALL apply each change immediately, with no save step and no draft to discard. A destructive or hard-to-undo action SHALL request confirmation before being applied.

#### Scenario: No save step

- **WHEN** the user acts on a setting in the card or on a toggle in the global widget
- **THEN** the change is applied without requiring any save or cancel button

#### Scenario: Confirmation before a hard-to-undo action

- **WHEN** an action in the card cannot be undone by an obvious reverse action
- **THEN** confirmation is requested before applying it, and cancelling leaves the replication unchanged

### Requirement: Explicit refusal and preserved input

When a write is refused, the integration SHALL display an explicit error message, SHALL modify no setting, and SHALL keep the user's input so they can correct it.

#### Scenario: Refused write

- **GIVEN** an invalid write from the card
- **WHEN** the integration refuses it
- **THEN** an explicit error message is displayed, settings remain unchanged, and the entered value stays in place for correction

#### Scenario: Impossible write

- **GIVEN** the chosen target climate does not exist or is unavailable
- **WHEN** the write is attempted
- **THEN** an explicit error message is displayed and the replication remains unchanged

### Requirement: Per-row toggle in the global widget

The global widget in `Dashboard > Overview` SHALL allow enabling and disabling each replication from its row, with the same effect as the entry's switch and the configuration card. No other setting of a replication SHALL be editable from the global widget.

#### Scenario: Toggle from the global widget

- **GIVEN** multiple replications listed in the global widget
- **WHEN** the user toggles activation on one row
- **THEN** only that replication changes state and the others remain unchanged

#### Scenario: Toggle failure

- **GIVEN** an activation toggle requested from the global widget
- **WHEN** the write fails
- **THEN** an explicit error message is shown and the row reverts to the replication's real state

#### Scenario: No other editable setting

- **WHEN** the global widget is displayed
- **THEN** no target climate, no source climate, and no replication parameter is editable there

### Requirement: Restricted to administrators

Action surfaces and the Home Assistant exchanges they use SHALL be restricted to administrator accounts. A non-administrator account SHALL be able to view read-only surfaces but SHALL be refused any write, with an explicit message.

#### Scenario: Non-administrator account

- **GIVEN** a non-administrator user opens the dashboard
- **WHEN** they attempt to change a setting from the card or toggle a row in the global widget
- **THEN** the write is refused with an explicit message and the replication remains unchanged

#### Scenario: Read allowed without write

- **GIVEN** a non-administrator user
- **WHEN** they open the tab of a targeted thermostat
- **THEN** the consultation widget is displayed and write controls are absent or disabled

### Requirement: Visual consistency with the dashboard

The configuration card SHALL draw its own surface using the dashboard's background, border, and rounded corners, and SHALL apply that frame to all its states, including loading, empty, error, and success. The consultation widget and the global widget SHALL draw no frame of their own.

#### Scenario: Configuration card frame

- **WHEN** the configuration card is displayed
- **THEN** it shows the dashboard's background, border, and rounded corners, with its actions right-aligned

#### Scenario: No frame for consultation surfaces

- **WHEN** the consultation widget or the global widget is displayed
- **THEN** no frame of its own is drawn by the integration and no frame is nested inside another

#### Scenario: Framed error state

- **GIVEN** the configuration card fails to read settings
- **WHEN** it is displayed
- **THEN** the error state appears inside the same frame as the content, with a way to retry
