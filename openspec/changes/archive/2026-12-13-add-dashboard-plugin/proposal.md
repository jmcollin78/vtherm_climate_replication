# Proposal

## Why

The integration is currently invisible from the Versatile Thermostat Dashboard: no UI surface, no way to view a replication's state or enable it without going through Home Assistant settings. Yet that panel is precisely where Versatile Thermostat users monitor and configure their thermostats.

Furthermore, the manifest declares `vtherm_api>=0.2.0`, whereas the UI plugin registration API has only existed since `0.11.0`: the current constraint guarantees nothing and would let the integration fail silently for any user whose installed version is too old.

Finally, changing the target climate is only possible by deleting and recreating the entry, which loses the switch state and forces rebuilding a replication from scratch.

## What Changes

- Register a UI plugin with `vtherm_dashboard`: serve the component's static assets, register on first entry load and unregister on last entry unload, with a silent fallback when the dashboard is not installed.
- Expose, for each entry, a dedicated device owned by the plugin and a state entity carrying the physical climate and the target climate, so the UI can match a Versatile Thermostat to the replications targeting it and enumerate all replications.
- Add a read-only widget in the target thermostat's tab: source-to-target pair, mode and preset of both climates, setpoint and current temperature, replication state.
- Add a configuration card in the target thermostat's tab: activation toggle and target climate selector. The source remains immutable.
- Add a global widget in `Dashboard > Overview` listing all replications in a table (source, target, setpoint, current temperature, source and target modes), with a per-row activation toggle.
- Add an options flow allowing the target of an existing entry to be changed without recreating it.
- **BREAKING**: raise the dependency floor to `vtherm_api>=0.14.1` and declare `after_dependencies` on `http` and `vtherm_dashboard`. Any installation running an older `vtherm_api` will need to upgrade it.
- Replace the `pytest-homeassistant-custom-component` harness with `pytest-homeassistant`, now published with Core, and remove the devcontainer in favor of a reproducible local virtual environment.

## Capabilities

### New Capabilities

- `dashboard-plugin`: declaration and registration of the UI plugin with the dashboard, static asset serving, registration lifecycle across entries, and behavior when the dashboard is absent or incompatible.
- `replication-identity`: dedicated device per replication entry and state entity exposing the climate pair, providing the identification surface the UI needs to find a thermostat's replications and enumerate all of them.
- `replication-overview`: read-only consultation surfaces — the widget in the target thermostat's tab and the global widget in `Dashboard > Overview` listing all replications with, for each, source, target, setpoint, current temperature, and modes of both climates.
- `replication-dashboard-controls`: dashboard action surfaces — the configuration card in the target thermostat's tab (activation toggle and target change) and the per-row activation toggle in the global widget, both writing immediately without a draft.

### Modified Capabilities

- `integration-lifecycle`: add startup dependencies, static asset serving, raise the minimum Home Assistant version to `2026.12.0`, require the declared `vtherm_api` floor to be genuinely compatible with the APIs used, and replace the devcontainer with a reproducible local virtual environment using the core-published test harness.
- `replication-configuration`: add target modification on an existing entry and immutability of the physical climate once the entry is created.
- `replication-switch`: attach the switch to the entry's device and regenerate its name when the target changes.

## Impact

- Manifest: `requirements`, `after_dependencies`, version bump, consistency with the Python package.
- `custom_components/vtherm_climate_replication/__init__.py`: static asset serving, plugin registration and unregistration, loaded entry counting.
- New `sensor` platform exposing the state entity per entry, alongside the `switch` platform.
- `switch.py`: attachment to the entry's device.
- `config_flow.py`: new options flow for changing the target, with title regeneration.
- New administrator-only WebSocket surface for reading and writing editable settings.
- New `ui/` project (TypeScript, Vite, Vitest) and compiled bundle shipped in `custom_components/vtherm_climate_replication/www/`. No Node step exists in CI: the bundle is committed alongside its sources.
- French and English translations for the widgets, card, and error messages.
- External dependency: `vtherm_api>=0.14.1` and `vtherm_dashboard` (optional at runtime).
- Home Assistant floor raised to `2026.12.0` in `hacs.json`, `pyproject.toml`, and `requirements-dev.txt`, with a manifest test checking the exact value rather than only key presence.
- Development tooling: removal of the devcontainer, addition of a local virtual environment excluded from version control, removal of the workspace task launching a local Home Assistant instance and the runtime state it wrote, replacement of `pytest-homeassistant-custom-component` with `pytest-homeassistant`, raising the minimum Python version to what that harness requires, and declaration of tools invoked by CI that were missing from dev dependencies.
- Validation via automated tests against a simulated Home Assistant environment: no local Home Assistant instance is started by either the workspace or CI.

## Breaking Changes

- **Installation on Home Assistant earlier than `2026.12.0` is not supported.** HACS refuses installation and upgrades when the floor exceeds the installed Core version. Users on older versions must upgrade Home Assistant first.
- **Mandatory test harness migration.** `pytest-homeassistant-custom-component` is replaced by `pytest-homeassistant`, now published with Core. The replacement is mechanical for imports, but changes two things: utilities come from the new harness's `common` module, and the test config directory is no longer bundled in the package. Test files and dev dependencies must therefore be updated in the same change.
- **`vtherm_api` older than the required floor** prevents the integration from starting, as with any unsatisfied mandatory dependency.
