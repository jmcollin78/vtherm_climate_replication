# dashboard-plugin Specification

## Purpose

Describes how the integration presents itself to the Versatile Thermostat Dashboard: it serves its own UI assets, registers with the dashboard without duplicates and without depending on its presence, and unregisters cleanly when no entry uses it anymore.

## Requirements

### Requirement: Independence from the dashboard

The integration SHALL operate normally when `vtherm_dashboard` is not installed, and SHALL then behave as if no UI surface existed: entry loading, replication, and switch behavior remain unchanged, with no error or warning caused solely by the absence of the dashboard.

#### Scenario: Dashboard absent

- **GIVEN** `vtherm_dashboard` is not installed
- **WHEN** Home Assistant starts with a loaded replication entry
- **THEN** the entry loads, replication is active, and no warning is logged due to the missing dashboard

#### Scenario: Dashboard installed afterwards

- **GIVEN** a replication entry is loaded without the dashboard
- **WHEN** `vtherm_dashboard` is installed and Home Assistant restarts
- **THEN** the UI plugin is registered and its contributions become available

### Requirement: UI assets served by the integration

The integration SHALL serve the UI module it declares itself, under a URL scoped to its domain, with a URL versioned by the integration version so that an upgrade invalidates the browser cache. The module SHALL be served as an ES module and SHALL bundle its dependencies, without third-party requests.

#### Scenario: Module served

- **WHEN** the integration's UI module is requested at its URL
- **THEN** it is returned with a JavaScript content type and loads as an ES module

#### Scenario: Version in URL

- **WHEN** the integration version changes
- **THEN** the declared module URL also changes, so that a browser caching the old module fetches the new one

### Requirement: Registration on first entry

The integration SHALL register its UI plugin when the first replication entry is loaded, and SHALL register it only once even when multiple entries are loaded.

#### Scenario: Single entry

- **WHEN** the first replication entry is loaded
- **THEN** the UI plugin is registered once with the dashboard

#### Scenario: Multiple entries

- **GIVEN** one entry is already loaded
- **WHEN** a second replication entry is loaded
- **THEN** the plugin is not registered a second time and no error is reported

### Requirement: Unregistration on last entry

The integration SHALL unregister its UI plugin only when the last replication entry is unloaded, and SHALL register it again if an entry is subsequently loaded.

#### Scenario: Partial unload

- **GIVEN** two replication entries are loaded
- **WHEN** only one of the two is unloaded
- **THEN** the UI plugin remains registered and its contributions remain available

#### Scenario: Full unload then reload

- **GIVEN** a replication entry is the last loaded entry
- **WHEN** it is unloaded and then loaded again
- **THEN** the plugin is unregistered on unload and registered again on the next load

### Requirement: Declared version compatibility

The integration SHALL declare a `vtherm_api` dependency whose minimum version is the one providing the UI plugin registration actually used, and SHALL declare `vtherm_dashboard` as an optional startup dependency.

#### Scenario: Honest dependency floor

- **WHEN** the manifest is read
- **THEN** the `vtherm_api` constraint excludes versions lacking UI plugin registration

#### Scenario: Optional dependency declared

- **WHEN** the manifest is read
- **THEN** `vtherm_dashboard` appears in optional startup dependencies and not in mandatory dependencies

#### Scenario: Incompatible dashboard version

- **GIVEN** the installed dashboard is outside the version range accepted by the integration
- **WHEN** the integration attempts to register its plugin
- **THEN** the failure is logged without preventing entry loading or replication
