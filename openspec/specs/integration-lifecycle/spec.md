# integration-lifecycle Specification

## Purpose

Describes how the integration loads and unloads from a configuration entry, isolation between entries, the platforms it exposes, and the compatibility constraints it declares toward Home Assistant and Versatile Thermostat.

## Requirements

### Requirement: UI-only configuration

The integration SHALL refuse any YAML configuration and SHALL initialize solely from configuration entries created through the user interface.

#### Scenario: YAML block in configuration.yaml

- **WHEN** a `vtherm_climate_replication:` block is present in `configuration.yaml`
- **THEN** Home Assistant reports that the integration is configured only through the UI and creates no entry from that block

### Requirement: Scoped platforms and per-entry isolation

When an entry is loaded, the system SHALL expose only the `switch` and `sensor` platforms, and maintain independent activation state and replication per configuration entry. The `sensor` platform SHALL publish only the replication identity and its activation state.

#### Scenario: Entry loaded with replication active by default

- **GIVEN** an entry carrying `climate.physical` and `climate.vtherm`
- **WHEN** the entry is loaded
- **THEN** replication is active by default for that entry and its switch is created on the `switch` platform

#### Scenario: Identity entities created on load

- **GIVEN** an entry carrying `climate.physical` and `climate.vtherm`
- **WHEN** the entry is loaded
- **THEN** an entity on the `sensor` platform is created for that entry and exposes the physical climate, the target climate, and the activation state

#### Scenario: Independent entries

- **WHEN** multiple entries are loaded and one is suspended or unloaded
- **THEN** the other entries continue replicating their own climate entities independently

#### Scenario: No other platform exposed

- **WHEN** the entry is loaded
- **THEN** only the `switch` and `sensor` platforms create entities for that entry

### Requirement: Cleanup on unload

Unloading an entry SHALL unload its `switch` platform and immediately stop all replication for that entry. If platform unloading fails, the entry SHALL remain considered active without losing its state.

#### Scenario: Successful unload

- **GIVEN** a loaded entry tracking `climate.physical` to `climate.vtherm`
- **WHEN** the entry is unloaded and `climate.physical` then changes state
- **THEN** no action is called on `climate.vtherm`

#### Scenario: Platform unload failure

- **GIVEN** a loaded entry whose platform unload fails
- **WHEN** unload is requested
- **THEN** unloading fails and the entry's state remains intact

### Requirement: Declared compatibility

The integration SHALL declare in its manifest its domain `vtherm_climate_replication`, an explicit version, the `vtherm_api` dependency, and use of a config flow, and SHALL declare the minimum targeted Home Assistant version as `2026.12.0` in both HACS and development metadata, with a consistent version between the manifest and the Python package.

#### Scenario: Consistent manifest

- **WHEN** the manifest is read
- **THEN** `domain` is `vtherm_climate_replication`, `version` is set, `config_flow` is `true`, and `vtherm_api` is listed in `requirements`

#### Scenario: Minimum Home Assistant version declared

- **WHEN** HACS metadata is read
- **THEN** the minimum Home Assistant version is `2026.12.0`

#### Scenario: Development floor aligned with HACS floor

- **WHEN** development metadata is read
- **THEN** the Home Assistant version constraint is at least `2026.12.0` and allows no version lower than the one declared for HACS

#### Scenario: Consistent integration version

- **WHEN** the manifest version is compared with the Python package version
- **THEN** both values match

### Requirement: Optional startup dependencies

The manifest SHALL declare the Home Assistant HTTP server and the dashboard integration as optional startup dependencies, and not as mandatory dependencies.

#### Scenario: Optional dependencies declared

- **WHEN** the manifest is read
- **THEN** `http` and `vtherm_dashboard` appear in optional startup dependencies while the mandatory dependencies list does not contain them

### Requirement: Verifiable dependency floor

The version constraint declared on `vtherm_api` SHALL be at least the version that provides UI plugin registration, so that an installation satisfying the manifest cannot fail for lack of that function.

#### Scenario: Honest floor

- **WHEN** the `vtherm_api` version constraint in the manifest is read
- **THEN** it excludes versions lacking UI plugin registration

### Requirement: Local development without container or live instance

The repository SHALL no longer provide a development container and SHALL instead provide the means to run the integration's tests on the local workstation. Any workspace task that invoked that container SHALL be rewritten to use the local environment, and no workspace task SHALL start a Home Assistant instance.

#### Scenario: Development container absent

- **WHEN** the repository tree is inspected
- **THEN** no development container file is present

#### Scenario: No leftover container reference

- **WHEN** workspace files are inspected
- **THEN** no executed command references a script or image of the development container

#### Scenario: No task starts Home Assistant

- **WHEN** workspace tasks are listed
- **THEN** none starts a Home Assistant instance

#### Scenario: Running tests locally

- **WHEN** the test task is executed on the workstation
- **THEN** it runs the suite with the local environment's interpreter, without starting a Home Assistant instance

### Requirement: Reproducible local virtual environment

The repository SHALL provide a reproducible local virtual environment to run tests. This environment SHALL be excluded from version control, SHALL be rebuildable solely from declared dependency metadata, and SHALL install a Home Assistant version satisfying the declared floor.

#### Scenario: Environment excluded from version control

- **WHEN** files tracked by version control are listed
- **THEN** the local virtual environment directory does not appear

#### Scenario: Rebuild from metadata

- **GIVEN** a working tree without a virtual environment
- **WHEN** the environment is recreated from declared dependency metadata
- **THEN** installation succeeds and the resulting Home Assistant version satisfies the declared floor

#### Scenario: Interpreter selected for the workspace

- **WHEN** workspace configuration is read
- **THEN** the Python interpreter configured for the project is that of the local virtual environment, not a system interpreter

### Requirement: Core-published test harness

The integration SHALL use the test harness published with Home Assistant as its sole source of test utilities, with no leftover reference to `pytest-homeassistant-custom-component`. The declared minimum Python version SHALL satisfy that harness, and every option passed by the test command SHALL be provided by a declared dependency.

#### Scenario: No import from the legacy harness

- **WHEN** test files are inspected
- **THEN** none imports `pytest_homeassistant_custom_component` and utilities come from the `common` module of the core-published harness

#### Scenario: Sufficient minimum Python version

- **WHEN** the declared minimum Python version is compared to what the chosen harness requires
- **THEN** it is greater than or equal

#### Scenario: Harness consistent with Home Assistant floor

- **WHEN** development dependencies are resolved against the declared Home Assistant floor
- **THEN** resolution succeeds and the resulting harness pins a Home Assistant version satisfying that floor

#### Scenario: Test configuration directory available

- **WHEN** the test suite runs with the core-published harness
- **THEN** the test configuration directory it uses exists

### Requirement: Aligned component versions

Declared version constraints SHALL match the latest published versions at the time of the change and SHALL be consistent between the manifest and development metadata. Every tool invoked by continuous integration SHALL appear among declared dependencies.

#### Scenario: Identical runtime dependency constraint everywhere

- **WHEN** the manifest and development metadata are read
- **THEN** the `vtherm_api` constraint is identical and allows no version older than the latest published one

#### Scenario: Continuous integration tools declared

- **WHEN** each tool invoked by continuous integration is compared against declared development dependencies
- **THEN** each one is present

#### Scenario: Mutually resolvable constraints

- **WHEN** development dependencies are resolved together
- **THEN** no declared constraint conflicts with another

#### Scenario: Read-only formatting check

- **WHEN** the repository formatting check is run
- **THEN** it reports code conformance without rewriting files, and its exit status reflects code conformance
