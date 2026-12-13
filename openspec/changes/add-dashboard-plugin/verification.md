# Verification report — add-dashboard-plugin

Every line of the verification grid is answered by the automated suite, run on the
simulated Home Assistant environment. No Home Assistant instance is started, no
server is contacted; `design.md` D12 records that decision.

## 1. Environment the grid was executed on

| Item | Value |
|---|---|
| Python | 3.14.10 (`.venv`) |
| Home Assistant | 2026.12.2 |
| pytest | 9.2.0 |
| pytest-homeassistant | 2026.12.2 |
| vtherm_api | 0.14.1 |
| black | 26.12.0 |
| Node | v26.14.0 |
| vitest | 3.x (`ui/package.json`) |

## 2. Suites providing the evidence

| Suite | Command | Result |
|---|---|---|
| Python package | `.venv/bin/python -m pytest -q` | **115 passed**, 71 warnings |
| UI project | `cd ui && npx vitest run` | **159 passed**, 7 files |

## 3. Verification grid

The grid below follows the lines listed in `tasks.md` task 8.1, in order. Each line
cites the test that produces the proof, and the specification scenario the line
exercises.

| # | Grid line | Result | Evidence produced by the tests | Specification anchor |
|---|---|---|---|---|
| 1 | dashboard plugin absent | pass | `tests/test_ui_plugin.py::test_dashboard_absence_is_reported`; `::test_nothing_is_declared_without_the_dashboard`; `::test_nothing_is_declared_or_logged_without_the_dashboard` (captures the integration's own records at `DEBUG` and asserts none); `::test_module_is_not_served_without_the_dashboard`; `::test_reload_without_the_dashboard_is_silent` | `dashboard-plugin` — *Indépendance vis-à-vis du dashboard* / *Dashboard absent* |
| 2 | cold direct access to the served module | pass | `tests/test_ui_plugin.py::test_module_is_served_as_javascript`; `::test_module_is_served_without_cache_headers`; `ui/test/bundle.test.ts` (3 tests: the shipped bundle loads standalone with a literal specifier, defines every custom element, and registers each contribution) | `dashboard-plugin` — *Ressources d'interface servies par l'intégration* / *Module servi* |
| 3 | compatible thermostat, panel present | pass | `ui/test/config-card.test.ts` — *what the card reads* (5) and *choosing a new target* (5); `ui/test/plugin.test.ts` — *draws the widget on the thermostat a replication writes to*, *places the widget last in the configuration tab of the thermostat* | `replication-dashboard-controls` — *Carte présente pour un thermostat ciblé*; `replication-overview` — *Thermostat ciblé par une réplication* |
| 4 | thermostat with no compatible target | pass | `ui/test/plugin.test.ts` — *draws no widget on a thermostat no replication writes to*, *draws no widget when the replication writes to another climate*, *draws no section on a thermostat no replication writes to*; `ui/test/config-card.test.ts` — *says so when no replication writes to the thermostat*, *draws the same card when no replication writes to the thermostat* | `replication-dashboard-controls` — *Carte absente pour un thermostat non ciblé*; `replication-overview` — *Thermostat sans réplication* |
| 5 | reload of one entry, then of the last one | pass | `tests/test_ui_plugin.py::test_declaration_survives_a_single_entry_reload`; `::test_partial_unload_keeps_the_declaration`; `::test_declaration_is_restored_after_a_full_reload` | `dashboard-plugin` — *Désenregistrement à la dernière entrée* / *Déchargement partiel*, *Déchargement complet puis rechargement* |
| 6 | several UI plugins present | pass | `tests/test_ui_plugin.py::test_registration_is_idempotent` (registering twice leaves exactly one declaration); `::test_withdrawal_without_declaration_is_quiet`; `::test_refused_declaration_does_not_block_replication` | `dashboard-plugin` — *Enregistrement à la première entrée* / *Une seule entrée*; *Désenregistrement à la dernière entrée* |
| 7 | diagnostics | pass — resolved as the state entity | `tests/test_sensor_identity.py::test_state_entity_publishes_the_three_values`; `::test_state_entity_has_a_stable_translation_key`; `::test_state_entity_follows_the_activation_state`; `::test_state_entity_shares_the_switch_device` | `replication-identity` — *Entité d'état de la réplication* / *Attributs publiés*, *Identification stable* |
| 8 | valid edit | pass | `tests/test_websocket_api.py::test_set_applies_a_valid_target`; `::test_set_target_really_drives_the_new_target` (the new target is actually driven, not merely stored); `ui/test/config-card.test.ts` — *writes the new target once it is confirmed* | `replication-dashboard-controls` — *Changement du climat cible* / *Changement accepté* |
| 9 | invalid edit | pass | `tests/test_websocket_api.py::test_set_rejects_the_physical_climate`; `::test_set_rejects_a_target_another_entry_drives`; `::test_set_refuses_an_unknown_entry`; `ui/test/config-card.test.ts` — *a refusal of the integration* (4 tests, including "keeps the refused input in place, with the reason next to it") | `replication-dashboard-controls` — *Cible égale à la source*, *Cible déjà utilisée*, *Climat source figé*, *Refus explicite et saisie conservée* |
| 10 | successful save | pass | `tests/test_config_flow.py::test_options_flow_changes_the_target`; `tests/test_websocket_api.py::test_set_applies_a_valid_target` | `replication-configuration` — *Saisie de la paire de climates* / *Modification du climate cible d'une entrée existante* |
| 11 | pre-existing options | pass | `tests/test_config_flow.py::test_options_flow_shows_the_current_target`; `::test_options_flow_accepts_the_current_target`; `tests/test_websocket_api.py::test_set_accepts_the_target_it_already_holds`; `ui/test/config-card.test.ts` — *asks for no confirmation when the choice is the target already in place* | `replication-configuration` — *Modification du climate cible d'une entrée existante*; `replication-dashboard-controls` — *Écriture immédiate sans brouillon* |
| 12 | non-administrator account | pass | `tests/test_websocket_api.py::test_get_refuses_a_non_admin`; `::test_set_refuses_a_non_admin`; `ui/test/config-card.test.ts` — *an account that may not write* (2); `ui/test/replications-page.test.ts` — *dissuades a non administrator, and draws the controls as inactive* | `replication-dashboard-controls` — *Restriction aux administrateurs* / *Compte non administrateur* |
| 13 | deactivate, then reactivate the feature | pass | `tests/test_ui_plugin.py::test_declaration_is_withdrawn_on_removal`; `::test_plugin_is_declared_when_the_dashboard_is_loaded`; `::test_declaration_is_restored_after_a_full_reload`; `ui/test/config-card.test.ts` — *enabling the replication* (3); `ui/test/replications-page.test.ts` — *the activation of a row* (5) | `replication-dashboard-controls` — *Activation et désactivation depuis la carte* / *Désactivation depuis la carte*, *Activation depuis la carte*; `replication-switch` — *Extinction puis rallumage* |
| 14 | language change | pass | `ui/test/config-card.test.ts` — *the catalogs* (6); `ui/test/replications-page.test.ts` and `ui/test/widgets.test.ts` — *draws the French labels of a French dashboard*; `tests/test_manifest.py::test_translations_share_the_same_keys`, `::test_strings_json_is_the_source_of_the_english_translations`, `::test_translation_values_are_never_blank`, `::test_every_message_the_config_flows_can_raise_is_translated` | `replication-overview` — *Ergonomie et traduction* / *Changement de langue*; `replication-configuration` — *Messages traduits* / *Utilisateur francophone* |
| 15 | desktop and mobile | pass | `ui/test/replications-page.test.ts` — *the page on a narrow screen* (3: values stacked and each still named by its column, nothing hidden to fit, and the same table on a wide screen); `ui/test/widgets.test.ts` — *stacks the labels above their values on a narrow screen* | `replication-overview` — *Ergonomie et traduction* / *Écran étroit* |
| 16 | Home Assistant restart | pass | `tests/test_ui_plugin.py::test_declaration_is_restored_after_a_full_reload`; `tests/test_init.py::test_switch_restores_inactive_state_without_resync[off\|unavailable\|unknown]`; `::test_switch_restores_on_state_without_resync`; `tests/test_sensor_identity.py::test_unload_keeps_the_entry_device_available_for_reload` | `dashboard-plugin` — *Déchargement complet puis rechargement*; `replication-identity` — *Entrée rechargée* |
| 17 | update from a version without the card | pass | `tests/test_distribution.py::test_release_workflow_packs_the_integration_directory_contents`; `::test_archive_name_matches_hacs_declaration`; `::test_archive_contains_the_compiled_module_at_the_root`; `::test_archive_contains_everything_the_integration_loads`; `::test_archive_module_hash_is_stable` | `dashboard-plugin` — *Compatibilité de version déclarée* / *Dépendance facultative déclarée*; `integration-lifecycle` — *Compatibilité déclarée* / *Manifeste cohérent* |
| 18 | bundle update | pass | `tests/test_ui_plugin.py::test_module_url_follows_the_integration_version` (the declared URL carries `?v=<version>`, so a bump busts the browser cache); `tests/test_distribution.py::test_archive_module_hash_is_stable` | `dashboard-plugin` — *Ressources d'interface servies par l'intégration* / *Version dans l'URL* |

Every line passes. No line is answered by a manual observation.

### Note on line 7 ("diagnostics")

The line name was inherited from the verification grid of the sibling
`vtherm_pellet_stove` change, where *diagnostics* denotes that plugin's own
diagnostic sensor. In this integration there is no `diagnostics.py` and no separate
diagnostics surface: `diagnostic` appears exactly once in the repository — in this
very grid line of `tasks.md` — and never in `openspec/specs/`. The report therefore
records what the integration actually exposes as its diagnostic surface, and does
not claim an untested feature.

That surface is the state entity described by requirement *Entité d'état de la réplication*: `sensor.replication`, whose `native_value` follows the activation state
and whose attributes publish the physical and target climates, refreshed through a
dispatcher signal. It is the entity the dashboard uses to match a Versatile
Thermostat with the replications targeting it, and it is the only place where the
running state of a replication can be inspected. The three tests cited above prove
its published values, its stable identity and its reaction to activation, which is
what the line is meant to check.

## 4. Repository controls

Task 8.2 replays the four controls the repository defines — formatter check, Python
test suite, UI typecheck and UI test suite — on an environment rebuilt from the
declared metadata only, and establishes that the formatter check *reports* the state
of the code instead of silently rewriting it.

### 4.1 The controls on the working environment

| Control | Command | Exit | Result |
|---|---|---|---|
| Formatter check | `black --check .` | 0 | 24 files would be left unchanged |
| Python tests | `.venv/bin/python -m pytest -q` | 0 | 115 passed, 71 warnings |
| UI typecheck | `cd ui && npm run typecheck` | 0 | no errors |
| UI tests | `cd ui && npm test` | 0 | 159 passed, 7 files |

`git status --short` is empty before and after each of them, so none of the controls
writes to the tree.

### 4.2 The formatter check reports, it does not rewrite

A check that rewrote the code could never fail, so it would prove nothing; `design.md`
D13 records that reasoning, and two tests encode it:
`tests/test_manifest.py::test_formatter_reports_compliance_and_deviation` and
`tests/test_manifest.py::test_repository_is_formatter_conformant`.

The behaviour was also demonstrated directly. A formatting deviation was introduced
in `custom_components/vtherm_climate_replication/pairing.py` (an unformatted
`X=1` assignment following the imports) and the control replayed:

| Step | Command | Exit | Output |
|---|---|---|---|
| Deviation introduced | `black --check .` | **1** | `would reformat …/pairing.py` — 1 file would be reformatted, 23 left unchanged |
| Deviation still in the file afterwards | `git status --short` | 0 | `M …/pairing.py` — the check had not touched it |
| Deviation reverted | `black --check .` | 0 | 24 files would be left unchanged |

The failing run names the offending file and leaves its content exactly as it found
it, which is what makes the control able to fail.

### 4.3 Rebuilt from the declared metadata

The environment was rebuilt from `requirements-dev.txt` and `pyproject.toml` alone —
a fresh virtual environment, no reuse of the existing `.venv` — and the UI
dependencies from `ui/package-lock.json` after `ui/node_modules` was removed. The
controls were then replayed there.

| Step | Command | Result |
|---|---|---|
| Python environment | `python3 -m venv /tmp/replay82/.venv` | Python 3.14.7 |
| Python dependencies | `/tmp/replay82/.venv/bin/pip install -r requirements-dev.txt` | exit 0 — Home Assistant 2026.12.2, pytest 9.2.0, black 26.12.0, vtherm_api 0.14.1, pytest-homeassistant 2026.12.2 |
| Python tests | `…/replay82/.venv/bin/python -m pytest -q` | **115 passed**, 71 warnings |
| Formatter check | `…/replay82/.venv/bin/black --check .` | exit 0 — 24 files would be left unchanged |
| UI dependencies | `rm -rf ui/node_modules && cd ui && npm ci` | exit 0 |
| UI typecheck | `cd ui && npm run typecheck` | exit 0 — no errors |
| UI tests | `cd ui && npm test` | **159 passed**, 7 files |
| Bundle | `cd ui && npm run build` | 67.64 kB, gzip 18.94 kB |

The rebuilt toolchain also reproduces the shipped bundle byte for byte:
`www/vtherm-climate-replication.js` hashes to
`f441b7d3358172f8e1e552ea1b6e5a6e862774109d09ba423573dfdfbdf9534e` (67 644 bytes),
the same digest as the committed file, and `git status --short` stays empty
afterwards. The build is therefore a function of the declared metadata and the
sources, not of the machine state that happened to produce the committed file.

### 4.4 Recorded environment limitation

The declared dependencies do not pin a patch-level Python for development: the
working environment runs 3.14.10 while the rebuilt one runs 3.14.7, both satisfying
`requires-python = ">=3.14.2"`. Every control returns the same result on either, so
the difference is immaterial to the grid, and it is recorded here rather than
silenced.
