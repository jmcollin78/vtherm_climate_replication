# Design

## Context

See `proposal.md` - Why for motivation. The technical constraints shaping the approach are as follows.

The existing integration currently creates only a `switch` platform and attaches its entity to no device. The dashboard therefore cannot discover it: its only sanctioned discovery path is matching a Versatile Thermostat against entities grouped under a device in the registry.

The dashboard exposes three contribution families useful here, with very different hosting properties:

- `thermostat_widget` and `global_widget` receive `hass` and a placement context, with no configuration properties: a contribution on those hooks cannot ask the dashboard to save anything.
- `thermostat_config` additionally receives configuration properties (values, errors, propose changes, draft), but those properties only concern settings owned by the dashboard. The dashboard never persists third-party plugin options.

In other words: the dashboard provides the frame and slots, never persistence of a plugin's settings. Any write must therefore be handled by the integration itself.

Three compatibility constraints frame the work: the currently declared `vtherm_api` version (`>=0.2.0`) does not provide UI plugin registration, which has only been available since `0.11.0`; the Home Assistant floor must move to `2026.12.0` (D11), above the Core version of the current dev environment; and no CI workflow installs Node or rebuilds JavaScript. The shipped bundle is therefore the sole distributed source of truth.

The dev tooling also fails to satisfy the target floor: the test environment is defined by a container that no repository check depends on, and by dependencies that do not resolve against Core `2026.12`. It is therefore overhauled in this change (D12, D13) before verifying any added code.

No Home Assistant instance is started by the repository: neither by the workspace nor by CI. All verification goes through the automated test suite, which simulates Home Assistant using the core-published harness.

## Goals / Non-Goals

**Goals:**

- Make every replication discoverable from the dashboard without knowing any thermostat in advance.
- Keep the dashboard optional at every level: installed, absent, loaded after the integration, removed after load.
- Keep exposed writes to the strict minimum: an activation toggle, already carried by the existing switch, and changing the target climate.
- Ensure a UI module update reaches the browser without manual cache clearing.
- Declare uniform Core compatibility across HACS metadata and development metadata.

**Non-Goals:**

- No central configuration: no `general_config` contribution, no setting shared across entries.
- No JavaScript recomputation of regulation, modes, or presets: the dashboard only displays what climates publish.
- No modification to the dashboard, its SDK, or the regulation engine.
- No data migration: existing pairs remain valid and their entries retain their identity.
- No Node step added to CI in this change.

## Decisions

### D1 - Dedicated device per entry rather than attaching to the target thermostat's device

Each entry creates its own device in the Home Assistant registry, identified by the pair (integration domain, `entry_id`). Both the switch and the new state entity are attached to it.

**Why:** the global widget in `Dashboard > Overview` must enumerate all replications without knowing any thermostat. Enumeration can only start from a set of devices bearing the integration's mark. If entities were attached to the target thermostat's device, no such dedicated set would exist: one would have to start from all Versatile Thermostat devices and guess which ones host a replication, which is neither exhaustive nor robust.

**Rejected alternatives:**

- *Attach to the target thermostat*: no dedicated device, hence no reliable enumeration; makes the global widget unfeasible. Rejected.
- *Enumerate from entities rather than devices*: entities do not carry a reliably queryable domain mark and matching back to the thermostat remains indirect. Rejected.
- *Query the server*: would introduce an async call inside a visibility predicate, which must remain pure and synchronous. Rejected.

**Consequence:** the replication's device is distinct from the target thermostat's device. This is an intentional choice, not a side effect: it surfaces each replication as a first-class entity in Home Assistant, at the cost of one extra device per entry.

### D2 - State entity carrying the climate pair

One entity on the `sensor` platform is added per entry. It publishes the physical climate, the target climate, and the activation state.

**Why:** this is the matching surface. The dashboard receives a thermostat identifier, resolves it to a climate entity, then looks for the replication device whose target climate is that entity. Without an entity publishing that value, matching does not exist and the widget cannot be scoped to the right thermostat.

The entity's own state remains secondary: the exposed values carry the contract. The entity's technical key must therefore be stable, as it is the UI lookup key.

**Rejected alternatives:**

- *Reuse the switch*: a switch can carry attributes, but it already carries activation semantics; grafting identity onto it mixes two responsibilities and complicates registry lookup. Rejected.
- *Publish the pair only in the entry title*: a title is user-editable and is not a queryable datum. Rejected.

### D3 - Pure synchronous discovery, with explicit fallback

Thermostat-to-replications matching and full enumeration read the device and entity registries already present in the dashboard context, with no server call.

**Why:** a visibility predicate is evaluated on every context change; it must be pure, synchronous, and cheap. A network call there would be both expensive and non-deterministic.

**Real constraint:** the dashboard context may omit the registries. This case is already handled elsewhere in the dashboard, where missing registries are treated explicitly. The consequence is accepted and made visible: when registries are missing, the global widget shows an explicit empty state rather than a partial or misleading table, and the thermostat widget does not render.

**Rejected alternatives:**

- *Guess by display name or `entity_id` suffix*: fragile, and broken as soon as a user renames an entity. Rejected.
- *Partial table filled later*: a half-table reads like an exact answer. Rejected.

### D4 - Immediate writes, with no draft

Both action surfaces write directly: the thermostat tab card and the global widget toggle.

**Why:** on `global_widget`, the dashboard provides no configuration properties, so no draft and no save actions can be drawn. A form with Save/Cancel there would be an illusion. On `thermostat_config`, a shared draft would belong to the dashboard and would not persist plugin options.

Consistency therefore requires the same model on both surfaces: the gesture is the write. This implies there is no Cancel button and any refusal must be explicit and leave the previous value in place.

**Consequence:** changing the target climate is not reversible via a Cancel button. It remains reversible by re-selecting the old value, which is sufficient for a low-frequency, non-destructive action.

**Rejected alternatives:**

- *Local draft in the card + Save action drawn by the component*: technically possible, but creates two different mental models between the card and the global widget, and the draft would not survive switching tabs. Rejected for lack of benefit.
- *Use the dashboard's configuration properties*: the dashboard does not persist third-party plugin options. Inapplicable.

### D5 - Write channel: Home Assistant services for activation, dedicated WebSocket commands for configuration

Enabling and suspending use the switch services already exposed by Home Assistant. Changing the target climate uses a dedicated WebSocket command owned by the integration and restricted to administrators.

**Why:** activation is already a Home Assistant service; reusing it guarantees identical behavior regardless of trigger (UI, automation, dashboard) and avoids maintaining a second write path. Target change, by contrast, must validate the pair, refuse duplicates, and regenerate the title: that logic belongs to the integration and must not be duplicated. A dedicated command carries it once, with structured per-field responses.

Restricting to administrators is consistent with modifying a configuration entry, and the dashboard already exposes the corresponding flag.

**Rejected alternatives:**

- *Two write paths for activation*: guaranteed divergence over time. Rejected.
- *Write options directly via a generic service*: would bypass validation and title regeneration. Rejected.

### D6 - Title regeneration on target change

The entry title is rebuilt from the current pair, and the switch name follows.

**Why:** the current title already encodes the pair. After a target change, an unchanged title names a target that no longer applies, and the switch name — derived from the title — becomes wrong. Leaving a wrong name is worse than automatic renaming, because nothing signals the discrepancy.

**Accepted consequence:** a custom user title would be overwritten. No free-form title field exists today, so no custom title can exist at the time of change; the question only arises if such a field is added later, at which point it should be revisited.

**Constraint:** the switch's unique identifier remains `entry_id` and does not change. Only the display name updates, so existing history and automations are unaffected.

### D7 - Plugin registration counted per entry, unregistered on the last one

Registration happens on first entry load and unregistration on last entry unload.

**Why:** a single entry can be reloaded on its own. Registering on every load would produce a refused duplicate; unregistering on every unload would make surfaces vanish while another entry is still active.

**Rejected alternatives:**

- *Register at Home Assistant startup*: would depend on startup order between integrations even though the dashboard is optional. Rejected.
- *Register without ever unregistering*: would leave an orphaned plugin after all entries are deleted. Rejected.

### D8 - Static asset serving and cache invalidation

The module is served from the component under a domain-scoped URL, with the integration version as a query parameter and cache headers disabled.

**Why:** without a version in the URL, a browser can keep the old module indefinitely after an upgrade, leaving the user with an obsolete UI and no obvious cue. Including the version turns each upgrade into a new resource URL.

**Constraint:** the module must bundle its dependencies, as there is no import map for bare imports in the dashboard context.

### D9 - Bundle committed alongside its sources

The compiled JavaScript is shipped in the repository next to its source project, in the same change.

**Why:** no workflow installs Node or rebuilds. A bundle absent from the repository would therefore be absent from the distributed package, and surfaces would never load for users. Conversely, shipping a bundle without its sources would make fixes impossible without reconstructing the project.

**Required verification:** build, inspect the expected bundle diff, rebuild and verify stability, then check that the distribution archive contains the module.

### D10 - No new mandatory dependency

`http` and the dashboard are declared as optional startup dependencies, and the `vtherm_api` floor is raised to the version providing UI registration.

**Why:** a mandatory dependency on the dashboard would contradict the independence requirement and prevent the integration from starting for users who do not use the dashboard. The previous floor was misleading: it allowed versions unable to run the code.

**Accepted side effect:** installations with an older `vtherm_api` must upgrade it. That is the cost of an honest floor, and it is announced as a breaking change in the proposal.

### D11 - Home Assistant floor at `2026.12.0`

The minimum Home Assistant version moves to `2026.12.0` in `hacs.json`, and the same constraint is applied to dev metadata (`requirements-dev.txt` and the `dev` extra of `pyproject.toml`).

**Why:** HACS only enforces `hacs.json`, but a user floor contradicted by dev metadata means nothing: the environment used to verify the integration would run on an older Core than the one claimed to be supported. Both values are therefore raised together instead of left divergent.

**Accepted consequences:**

- An installation running Core earlier than `2026.12.0` can no longer install or upgrade the integration. That is the purpose of a floor, and it is announced as a breaking change.
- The floor becomes higher than `versatile_thermostat`'s (`2026.11.0`), so the integration cannot be installed on a Core that still hosts VTherm on `2026.11`. This is intentional: the floor describes the Core actually tested, not the lowest theoretical Core.
- Previously available test environments (repo `.venv` on `2026.10.4`, external test server on `2026.11.0`) no longer satisfy the floor. Verification therefore requires a `2026.12.0` environment; even so, no Home Assistant instance is started: everything runs through the in-process harness rebuilt from declared metadata.

**Blocker lifted — correction of an earlier conclusion.** An initial analysis concluded that `pytest-homeassistant-custom-component` had published no `2026.12` release, leaving the test suite unrunnable. **That conclusion was wrong and is corrected here**: Home Assistant now publishes its own harness, `pytest-homeassistant`, whose `2026.12.2` release pins `homeassistant==2026.12.2`. Resolving `homeassistant>=2026.12.0` with `pytest-homeassistant>=2026.12.0` succeeds without conflict. The raised floor and a working test environment are therefore compatible; this change migrates to that harness rather than deferring verification. The decision is detailed in D12.

**Rejected alternative:** raise only the HACS floor while leaving the dev pin at `2026.4.1`. It keeps tests runnable, but declares support the verification environment cannot prove and leaves a silent divergence between two files describing the same compatibility. This alternative loses its purpose once the core-published harness follows the floor.

### D12 - Test environment: no container, no local instance, no legacy harness

The devcontainer is removed and replaced with a reproducible local virtual environment. The workspace task starting a local Home Assistant instance is removed along with the runtime state it wrote. The `pytest-homeassistant-custom-component` harness is replaced with `pytest-homeassistant`, the harness published with Core.

**Why remove the local instance:** it proves nothing verifiable here. No test connects to it, it requires a free port and separately maintained config, and it proves nothing the suite does not already prove: tests simulate Home Assistant in-process with Core's device registry, entity registry, and event bus. Keeping it suggests manual verification is needed when the entire verification is expressed as automated tests. Removing it also removes the corresponding runtime state from version control exclusions, now obsolete.

**Why remove the container:** it no longer serves any verifiable purpose. It was invoked by only a single workspace task, mentioned by no repository doc, and bundled a parallel Python interpreter and installation. It therefore added a second environment definition to maintain without being the source of truth for tests: CI does not depend on it either. Removing it leaves a single environment definition, that of the dependency metadata.

**Why the virtual environment:** it is rebuildable solely from declared metadata, follows the Home Assistant floor, and is the only place where the interpreter version is genuinely constrained. It is excluded from version control to remain a local artifact rather than repository content.

**Why the core-published harness:** the old package is a third-party package that re-pins a single Core version per release and lags behind monthly releases — which is precisely what caused the apparent blocker in D11. The package published with Core has no such lag by construction. Replacing it is mechanical for imports, but shifts three responsibilities that must be handled explicitly.

**Accepted consequences:**

- **Test configuration directory.** The old package bundled its own test config directory, resolved relative to the package. The new one resolves it relative to the repository and bundles none: the test directory must therefore be provided by the repository or its path declared. Without this, the suite runs against a missing directory. This is a migration prerequisite, not a tuning detail.
- **Test command options.** The old package brought extra plugins, including the one providing the timeout option used by CI. The new one does not: every invoked option must therefore correspond to a declared dependency, or the test command fails on an unknown argument.
- **Minimum Python version.** The new harness requires a newer Python version than previously declared. The floor is raised accordingly, consistent with Core `2026.12`.
- **CI tools.** The formatter is invoked by CI but was declared nowhere, while another tool was declared without ever being invoked. Both are aligned so an environment rebuilt from metadata is sufficient to replay all checks.

**Rejected alternative:** keep the old harness and an older dev Core. It avoids migration, but the verification environment would no longer run on the Core the integration claims to support, making D11's floor unverifiable.

### D13 - Component version alignment

Version constraints are brought to the latest published versions, and a given constraint carries the same value everywhere it is declared.

**Why:** three files previously described the `vtherm_api` version, two advertising a floor far below what the code required and the third pinning a dev branch. A floor lower than reality does not protect users: it shifts failure from install time to startup time. Similarly, a formatter invoked by CI without being declared leaves a rebuilt environment unable to replay the checks.

**Accepted consequences:**

- **Runtime dependency.** Raising the `vtherm_api` constraint is a breaking change for existing installations, already announced in the proposal.
- **Dev tools.** Tools invoked by CI are declared. Tools declared for local workstation use remain declared; removing them is out of scope for this change.
- **Formatting.** A newer formatter may reformat existing code. Alignment covers the declared version, not a mass rewrite: formatting existing code is a repository check, not a mechanical consequence of the version bump. Furthermore, the CI check is made **read-only**: a check that rewrites code cannot report deviations, therefore cannot fail, and proves nothing. Observation: four repository files were already non-compliant under both old and new formatter versions — that pre-existing drift belongs to the repository.

**Rejected alternative:** let each file carry its own constraint and only align the manifest. That avoids touching dev metadata, but perpetuates the exact divergence this change fixes and leaves a test environment built on a constraint the manifest forbids.

## Risks / Trade-offs

- **One extra device per entry** → accepted and justified by D1: it is the prerequisite for enumeration. The device name follows the entry title to stay readable.
- **Dashboard context may lack registries** → explicit fallback (D3): empty state for the global widget, hidden widget for the thermostat. No partial table.
- **Target change cannot be cancelled** → refusals are explicit and write nothing; the previous value stays in place and the old target can be re-selected.
- **A custom title would be overwritten by regeneration** → no free-form title field exists (D6); noted for future evolution.
- **Bundle may diverge from sources** → the bundle is committed in the same change and build stability is verified before delivery.
- **An older `vtherm_api` prevents startup** → intended behavior of an honest floor; breaking change announced in the proposal and release notes.
- **The `2026.12.0` floor excludes older users** → accepted (D11): HACS refuses install and upgrade on earlier Core versions. Breaking change announced explicitly rather than discovered during upgrade.
- **Test harness package changes** → accepted (D12): import replacement is mechanical, and the two non-mechanical consequences are handled in the same change — providing the test config directory and declaring dependencies for test command options.
- **New harness requires a newer Python version** → accepted (D12): Python floor raised accordingly, consistent with Core `2026.12` and affecting only development, not integration users.
- **Newer formatter might reformat existing code** → out of scope (D13): alignment covers declared version; formatting existing code remains a repository check and is not modified by this change. The check is also made read-only so it can actually report deviations.
- **CI quality check unable to fail** → the formatting check previously rewrote code instead of checking it. Made read-only, it reports deviations instead of masking them; the four pre-existing non-compliant files become visible and are handled at the repository level.
- **Registration refused due to dashboard version incompatibility** → logged without blocking entry loading or replication: impact is limited to consultation surfaces.
- **A global widget that writes on its own may surprise** → writing is limited to an activation toggle already familiar elsewhere, and each row acts only on its own replication.

## Migration Plan

1. Raise the `vtherm_api` floor, add optional dependencies, and bump the manifest version, keeping consistency with the Python package. Simultaneously raise the minimum Home Assistant version to `2026.12.0` (D11), then align component constraints to the latest published versions (D13).
2. Remove the devcontainer, remove the workspace task starting a local Home Assistant instance and the runtime state it wrote, rewrite the test task to target the local virtual environment, exclude that environment from version control, and replace the test harness with the core-published one along with its dependencies and test config directory (D12). The test suite must pass before adding new code.
3. Add the dedicated device and state entity. No registry migration is needed: the switch keeps its unique identifier and simply gains a device.
4. Add static asset serving and per-entry counted registration, with silent fallback when the dashboard is absent. At this stage the integration behaves identically to before when the dashboard is absent.
5. Add the options flow and target climate write command. Existing entries remain valid: no data is reinterpreted.
6. Deliver UI contributions and the bundle, verifying the read-only widget via rendering tests before enabling write surfaces.

**Rollback:** removing the module and registration, then restoring the previous dependency floor, suffices to return to prior behavior. Created devices remain in the registry as removable orphans; no replication state is stored on the new device, so there is no functional loss.

**Compatibility:** no existing entry changes identity, no `entity_id` is renamed, and no configured pair is invalidated.
