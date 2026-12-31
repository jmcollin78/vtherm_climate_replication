# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1]

### Breaking changes

- `vtherm_api` now requires version `0.15.0` or newer. The Home Assistant minimum remains `2026.12.0`.

### Fixed

- Skip replication and switch-triggered resynchronization while the source thermostat is `unavailable` or `unknown` (#4, #10).
- Use the first usable source state after recovery as a baseline without overwriting the target VTherm's settings. Replication resumes on subsequent changes (#9, #11).

### Changed

- Rebuilt the dashboard plugin with `@vtherm/dashboard-sdk` 0.5.2 and updated the UI development tooling.

## [1.0.0]

### Breaking changes

- **`vtherm_api` floor raised to `0.14.1`.** Older releases do not provide the
  user interface plugin registration used by this version. Upgrading is
  mandatory; Home Assistant will refuse to start the integration until a
  satisfying `vtherm_api` is installed.
- **Home Assistant floor raised to `2026.12.0`.** The minimum supported Home
  Assistant version now comes from the UI plugin system and from the test
  harness used by this project. Installations running an older Home Assistant
  must upgrade before installing this version.
- **Entities are now grouped under one device per configuration entry.** The
  replication switch moves into a device named after the configuration entry.
  Entity identifiers and unique identifiers are unchanged, so existing
  configurations keep working; only the device grouping is new.
- **The `versatile_thermostat` device no longer hosts any entity of this
  integration.** The replicated thermostat's device stays untouched.

### Added

- A read-only thermostat widget and a configuration card in the VTherm
  Dashboard, plus a global Overview widget listing every replication.
- A state sensor per configuration entry, publishing the replicated thermostat,
  the target thermostat and the activation state.
- The target thermostat can be changed from the configuration card without
  deleting and recreating the configuration entry.

### Changed

- The replication switch keeps its unique identifier when the target thermostat
  is changed; its name follows the new entry title.
- The development environment is a local virtual environment instead of a
  devcontainer.

### Removed

- The devcontainer configuration. The development environment is now rebuilt
  from the declared project metadata.

## [0.2.1]

- Previous release.
