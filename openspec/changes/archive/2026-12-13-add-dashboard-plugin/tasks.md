# Tasks

## 1. Manifest and dependency floor

- [x] 1.1 Raise the `vtherm_api` constraint to the floor providing UI plugin registration, add `http` and `vtherm_dashboard` as optional startup dependencies, and bump the manifest version; verify that `pytest tests/test_manifest.py` passes and the manifest stays consistent with the Python package version
- [x] 1.2 Add a manifest test verifying that the `vtherm_api` floor excludes versions without UI plugin registration and that `vtherm_dashboard` does not appear in mandatory dependencies; verify that `pytest tests/test_manifest.py` fails if either assertion is inverted
- [x] 1.3 Document breaking changes in the release notes and changelog, including the dependency floor and the Home Assistant floor; verify that the announced version matches the manifest
- [x] 1.4 Raise the minimum Home Assistant version to `2026.12.0` in `hacs.json`, `requirements-dev.txt`, and the `dev` extra of `pyproject.toml`, then strengthen `test_hacs_declares_min_homeassistant_version` to check the exact value and consistency across all three files rather than only key presence; verify that `pytest tests/test_manifest.py` passes and fails if any of the three values is lowered below `2026.12.0`
- [x] 1.5 Replace the `pytest-homeassistant-custom-component` test harness with `pytest-homeassistant` in `requirements-dev.txt`, raise `requires-python` to the minimum version required by that harness, update test utility imports in `tests/test_climate_replication.py`, `tests/test_config_flow.py`, and `tests/test_init.py` to use the new harness's `common` module, declare in dev dependencies the plugins required by the CI test command that are no longer bundled by the harness, and provide the test config directory that the new harness does not ship; verify that `pip install -r requirements-dev.txt` resolves without conflict, `pytest -q` passes the same tests as before migration, and no file references the old package
- [x] 1.6 Remove the devcontainer directory, remove the workspace task starting a local Home Assistant instance — no test may depend on a manually started instance — and point the project's default Python interpreter to the local virtual environment rather than a system interpreter; verify that no workspace file references the removed container and no workspace task starts Home Assistant
- [x] 1.7 Add the local virtual environment to version control exclusions, then rebuild it solely from declared metadata; verify that `git status` remains clean after rebuild and the environment's interpreter satisfies the Home Assistant floor, with no Home Assistant instance started
- [x] 1.8 Align `vtherm_api` constraints on the latest published version across all declaring files, and declare the formatter invoked by CI in dev dependencies; make that formatting check read-only, since an invocation that rewrites code cannot report deviations and therefore always succeeds; verify that `pytest tests/test_manifest.py` passes, no divergent constraint remains across manifest, dev metadata, and package metadata, and the formatting check passes on compliant code and fails on intentionally unformatted code

## 2. Replication identity

- [x] 2.1 Attach the existing switch to a device dedicated to the entry, identified by the domain and entry ID pair, preserving its unique ID and icon; verify via a unit test of the simulated device registry that one device is created per entry and hosts the switch
- [x] 2.2 Add the `sensor` platform and per-entry state entity publishing physical climate, target climate, and activation state, with a stable technical name and French/English translations; verify that `pytest tests/test_sensor_identity.py` passes and the entity exposes all three expected values
- [x] 2.3 Attach the state entity to the same device as the switch and verify that unloading the entry leaves no orphaned entity; verify with `pytest tests/test_sensor_identity.py` on the simulated Home Assistant environment
- [x] 2.4 Verify that the replication device remains distinct from the target thermostat's device and that its name follows the entry title; verify via a unit test of the simulated device registry

## 3. Plugin registration and static assets

- [x] 3.1 Register the plugin with `vtherm_api` on first entry load and unregister it on last entry unload, using per-entry counting resilient to single-entry reloads; verify with `pytest tests/test_ui_plugin.py` covering load, reload, and partial unload
- [x] 3.2 Serve the UI module from the component under a domain-scoped URL, with the integration version as a query parameter and cache headers disabled; verify via a unit test that the route returns 200 with the expected content type and cache headers, and that the URL changes after a version bump
- [x] 3.3 Make dashboard absence non-blocking and silent, including when the dashboard is removed after load; verify with `pytest tests/test_ui_plugin.py` on a simulated Home Assistant environment without the dashboard, asserting no error or warning in captured logs
- [x] 3.4 Verify that a version incompatibility declared by the dashboard prevents neither entry loading nor replication; verify via a unit test covering registration failure and checking captured logs and replication entity state

## 4. UI project and read-only widget

- [x] 4.1 Create the UI project with its sources, build config, tests, and dependency lockfile; verify that dependency installation, typechecking, and tests pass
- [x] 4.2 Write the pure synchronous discovery module: resolving a thermostat to its replications, enumerating all replications, and strictly distinguishing missing value, zero, false, and unavailable; verify via unit tests covering each case, including missing registries
- [x] 4.3 Register the UI plugin with the same identifier as in Python, and declare the widget in the target thermostat's tab with a visibility predicate based on the target climate; verify via a registration test with a fake host and a rendering test on a configured thermostat
- [x] 4.4 Render the widget: source-to-target pair, mode and preset of both climates, setpoint, current temperature, and replication state, with a dash for any unavailable or unknown value and labels translated in French and English; verify via rendering tests covering both languages
- [x] 4.5 Verify that the widget draws no frame and adds no wrapper element around its contribution; verify via a rendering test that the contribution is limited to its content, with no container or frame styling of its own

## 5. Target climate write path

- [x] 5.1 Add an options flow allowing the target climate of an existing entry to be changed, with pair validation, refusal when source equals target, refusal when target is already used by another entry, and non-editable physical climate; verify with `pytest tests/test_config_flow.py` covering every refusal and success
- [x] 5.2 Regenerate the entry title and switch name after a target change, without changing the unique ID or `entity_id`; verify via a unit test checking entry title, switch name, and preserved identity
- [x] 5.3 Expose the administrator-only WebSocket command for reading and writing the target climate, validating the whole request before any write and returning per-field errors without partial mutation; verify with `pytest tests/test_websocket_api.py` covering non-admin refusal, invalid payload without write, and valid payload applied
- [x] 5.4 Verify that a successful target change is actually applied to the running instance and not merely persisted, by checking effective replication to the new target; verify via a unit test that, after a successful write, changes the physical climate state and observes propagation to the new target and no longer to the old one

## 6. Configuration card and global widget

- [x] 6.1 Add the configuration card in the target thermostat's tab: activation toggle and target climate change, immediate write without draft or save action, explicit refusal leaving input in place; verify via component unit tests covering input, immediate write, and refusal
- [x] 6.2 Draw the configuration card's surface — background, border, rounded corners, inner padding, max width — and right-align actions, applying the same frame to all states (loading, empty, error with retry button, and success); verify via a rendering test covering every state and checking the common frame
- [x] 6.3 Add the global widget in `Dashboard > Overview` listing all replications in a table: source thermostat, target thermostat, setpoint, current temperature, mode of both climates (without preset columns), and per-row activation toggle; verify via component unit tests on multiple replications
- [x] 6.4 Display an explicit empty state when device or entity registries are absent rather than a partial table, and adapt the table to narrow screens; verify via unit tests covering missing registries and narrow screen width
- [x] 6.5 Verify that the global widget's activation toggle acts only on its row's replication, without page reload, and reports failures; verify via a component unit test with at least two replications
- [x] 6.6 Verify that no write surface is exposed outside the thermostat tab and the global widget, and that no central configuration or global menu page exists; verify by inspecting declared contributions in the UI module

## 7. Distribution and documentation

- [x] 7.1 Build the UI bundle into the directory served by the component, bundle its dependencies, then rebuild and verify stability; verify that the second build produces zero diff
- [x] 7.2 Verify that the distribution archive contains the compiled module and that the module is served with the right content type and no 404; verify by building a local archive and running a unit test that loads the compiled module in a simulated UI test environment and confirms error-free execution
- [x] 7.3 Verify that the shipped bundle matches the sources in the repository; verify by rebuilding from a clean tree and comparing the output to the committed file
- [x] 7.4 Document dashboard usage — available surfaces, version prerequisites including minimum Home Assistant version `2026.12.0`, absence of central configuration, physical climate immutability, and target change — in the integration documentation, along with how to rebuild the dev environment and replay the test suite without a container; verify that cited commands and paths exist, documented commands run on an environment rebuilt from declared metadata, and the announced version matches `hacs.json`
- [x] 7.5 Verify that French and English translations cover all labels, statuses, and errors of the new surfaces; verify via a key-parity test between both translation catalogs

## 8. Verification through automated tests

- [x] 8.1 Execute the verification grid on the simulated Home Assistant environment, with no live instance or test server — dashboard absent, cold direct access, compatible thermostat, thermostat without compatible target, single-entry then last-entry reload, multiple UI plugins present, diagnostics, valid edit, invalid edit, successful save, pre-existing options, non-administrator account, deactivate then reactivate feature, language change, desktop and mobile, Home Assistant restart, update from a version without card, bundle update — and record for each line the result and test evidence
- [x] 8.2 Execute repository controls — formatting check, Python test suite, and UI test suite — on an environment rebuilt from declared metadata, and record their results; verify that all commands pass, that the formatting check reports actual code state instead of silently rewriting it, and that an intentionally introduced formatting deviation makes it fail

## Workflow follow-up

- Archive the change after review and validation of the automated verification grid.
- Verify the archived result: modified requirements replace base requirements and new capabilities appear in the main specs.
- Verify that the dev environment rebuilds from declared metadata and the test suite stays green, with non-regression proven by automated tests rather than manual verification on a local instance.
