[![GitHub Release][releases-shield]][releases]
[![GitHub Activity][commits-shield]][commits]
[![License][license-shield]](LICENSE)
[![hacs][hacs_badge]][hacs]
[![BuyMeCoffee][buymecoffeebadge]][buymecoffee]

<div> <br> </div>
<p align="center">
<img src="https://github.com/jmcollin78/versatile_thermostat/blob/main/images/icon.png" />
</p>

# VTherm Climate Replication

VTherm Climate Replication is a Home Assistant custom integration for [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat).

It links a physical thermostat entity to a Versatile Thermostat climate entity and forwards the physical thermostat state changes to the target VTherm. The goal is to use a real thermostat as a physical remote control for a VTherm.

## What the integration does

For each configured pair, the integration listens to the selected physical climate entity and updates the selected Versatile Thermostat climate entity.

The integration currently replicates:

- HVAC mode
- Target temperature
- Preset mode when the target VTherm supports presets

Each replication entry also creates a switch entity. This switch can be used to temporarily disable replication without removing the configuration entry. When the switch is turned on again, the target VTherm is resynchronized with the current state of the physical thermostat if that state is readable.

While the physical thermostat reports `unavailable` or `unknown`, no updates are sent to the target. When the thermostat reconnects, its first usable state becomes the baseline without changing the VTherm. Replication resumes on subsequent changes.

## Requirements

Before installing this integration, make sure that:

- Home Assistant `2026.12.0` or newer is installed
- Versatile Thermostat is already installed in Home Assistant
- the physical thermostat you want to mirror is available as a climate entity
- the target Versatile Thermostat is already created and available as a climate entity

The `vtherm_api` dependency is installed automatically; it must be `0.15.0` or newer.

The VTherm Dashboard is optional, and `0.4.0` or newer is needed when it is present. It then adds
the panel surfaces described below. Without it the replication behaves exactly the same and no
warning is logged; the plugin registers itself the next time Home Assistant restarts after the
dashboard is installed.

## Changelog

Release notes, including breaking changes and the minimum supported versions, are
published in [CHANGELOG.md](CHANGELOG.md).

## Installation

### Option 1: Install with HACS

1. Open HACS in Home Assistant.
2. Add this repository as a custom repository.
3. Select the Integration category.
4. Install VTherm Climate Replication.
5. Restart Home Assistant.

### Option 2: Manual installation

1. Copy the `custom_components/vtherm_climate_replication` folder into your Home Assistant `custom_components` directory.
2. Restart Home Assistant.

## Configuration

This integration is configured from the Home Assistant user interface. There is no YAML configuration.

1. Go to Settings > Devices & Services.
2. Select Add Integration.
3. Search for VTherm Climate Replication.
4. Choose the physical thermostat climate entity.
5. Choose the Versatile Thermostat climate entity to update.
6. Confirm the configuration.

The two selected climate entities must be different.

You can create multiple replication entries, but the same physical climate and target climate pair cannot be configured twice.

## How to use it

After the integration is configured:

- change the HVAC mode on the physical thermostat to update the VTherm
- change the target temperature on the physical thermostat to update the VTherm
- change the preset on the physical thermostat to update the VTherm when presets are supported
- use the replication switch entity to enable or disable forwarding at runtime

## The VTherm Dashboard panel

When the VTherm Dashboard is installed, the integration contributes three surfaces to it. They are
all scoped to a single replication: there is no central configuration page, and no replication
setting is offered anywhere else than in the tab of the thermostat it targets.

### The read-only widget, in the target thermostat's tab

A widget is added to the configuration tab of every Versatile Thermostat that is the target of at
least one replication. It shows, per replication writing to that thermostat:

- the source and target thermostats
- the HVAC mode and the preset of both thermostats
- the target setpoint and the current temperature
- whether the replication is enabled

A thermostat that no replication targets shows no widget at all — no empty slot is drawn. Two
replications to the same target are both listed.

### The configuration card, in the target thermostat's tab

A card in the same tab lets you act on that replication:

- enable or disable it, with the same effect as the replication switch entity; enabling triggers a
  full resynchronization from the physical thermostat
- change the target thermostat without deleting and recreating the configuration entry, unless the
  chosen thermostat is already the target of another replication

The card draws its own framed `ha-card`, in every state — loading, empty, error and success — and
writes immediately. With several replications targeting the same thermostat, each one gets its own
card.

### The global Overview widget

A widget in **Dashboard > Overview** lists every replication in a table: source thermostat, target
thermostat, target setpoint, target current temperature, source mode and target mode. The
activation of each replication can be toggled from its row; nothing else is editable there. With no
replication configured, the widget states it explicitly instead of drawing an empty table.

### Reading the surfaces

- A value that cannot be read — an entity that is `unavailable` or `unknown` — is shown as not
  available. It is never shown as `0`, as `false` or as a default value.
- A replication whose target thermostat is missing or unavailable is left unchanged: a write that
  cannot be applied does not modify the replication.
- A refused input — for example a target thermostat that already belongs to another replication —
  is reported with an explicit message and the value you typed is kept so you can correct it.
- Writes are reserved to administrators. A non-administrator still sees both widgets, read-only,
  and the write controls are absent or inactive.

The panel module is served by the integration itself, from
`/vtherm_climate_replication_static/vtherm-climate-replication.js`, with a query string carrying the
integration version so that a Home Assistant upgrade reloads the new module instead of a cached one.
The module bundles its dependencies and requests nothing from a third party.

## Changing an existing configuration

The physical thermostat is the identity of a configuration entry: it cannot be changed. The only
documented way to move a replication to another physical thermostat is to delete the entry and
create a new one.

The target thermostat, on the other hand, can be changed on a live entry, either from the
configuration card or from the entry's options, without losing the replication or its activation
state. The change is refused when the chosen thermostat is already the target of another entry; both
entries are then left untouched.

## Notes

- The integration adds a switch platform and a sensor platform. The sensor publishes the replication pair and its activation state.
- Replication is enabled by default when a configuration entry is created.
- Turning replication back on triggers a full resynchronization only if the physical thermostat reports a usable state at that time. Otherwise, replication waits for changes after recovery.

## Development

The development environment is a local virtual environment built from the metadata declared in the
repository. No container and no devcontainer is involved, and no Home Assistant instance has to be
started: the whole test suite runs against a simulated Home Assistant environment, and the panel
surfaces are exercised against a simulated dashboard host.

Python `3.14.2` or newer is required, matching `requires-python` in `pyproject.toml`.

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
```

Then the same checks the CI runs:

```bash
.venv/bin/python -m pytest -q                       # Python test suite
.venv/bin/black --check custom_components tests     # formatting, read-only
```

The interface project under `ui/` is a separate Node project, requiring Node `20.19` or newer:

```bash
cd ui
npm ci
npm run typecheck   # tsc --noEmit
npm test            # vitest run
npm run build       # writes the bundle into custom_components/.../www/
```

`npm run build` regenerates the committed bundle
`custom_components/vtherm_climate_replication/www/vtherm-climate-replication.js`; it is built from
`ui/` sources and checked in, so a change in the interface sources has to be followed by a rebuild
and the resulting artifact has to be committed with it.

# Contributions are welcome!

If you wish to contribute, feel free to open an issue or submit a pull request on [GitHub](https://github.com/jmcollin78/vtherm_climate_replication).

# 🍻 Thanks for the beers 🍻
[!["Buy Me A Coffee"](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://www.buymeacoffee.com/jmcollin78)

***

[vtherm_climate_replication]: https://github.com/jmcollin78/vtherm_climate_replication
[buymecoffee]: https://www.buymeacoffee.com/jmcollin78
[buymecoffeebadge]: https://img.shields.io/badge/Buy%20me%20a%20beer-%245-orange?style=for-the-badge&logo=buy-me-a-beer
[commits-shield]: https://img.shields.io/github/commit-activity/y/jmcollin78/vtherm_climate_replication.svg?style=for-the-badge
[commits]: https://github.com/jmcollin78/vtherm_climate_replication/commits/main
[hacs]: https://github.com/custom-components/hacs
[hacs_badge]: https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge
[forum-shield]: https://img.shields.io/badge/community-forum-brightgreen.svg?style=for-the-badge
[forum]: https://community.home-assistant.io/
[license-shield]: https://img.shields.io/github/license/jmcollin78/vtherm_climate_replication.svg?style=for-the-badge
[maintenance-shield]: https://img.shields.io/badge/maintainer-Joakim%20Sørensen%20%40ludeeus-blue.svg?style=for-the-badge
[releases-shield]: https://img.shields.io/github/release/jmcollin78/vtherm_climate_replication.svg?style=for-the-badge
[releases]: https://github.com/jmcollin78/vtherm_climate_replication/releases
