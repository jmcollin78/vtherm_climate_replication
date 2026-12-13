"""Tests for the UI plugin declared to the Versatile Thermostat dashboard.

The dashboard is an optional companion: when it is not loaded the integration
leaves no trace at all - nothing is declared, nothing is served, and no error
nor warning is logged.
"""

from __future__ import annotations

import logging
from pathlib import Path
from unittest.mock import patch

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.typing import ClientSessionGenerator
from vtherm_api.vtherm_api import VThermAPI

from custom_components.vtherm_climate_replication import _VERSION, _dashboard_is_loaded
from custom_components.vtherm_climate_replication.const import (
    DASHBOARD_DOMAIN,
    DASHBOARD_VERSION,
    DATA_PHYSICAL_CLIMATE,
    DATA_TARGET_CLIMATE,
    DOMAIN,
    STATIC_URL,
    UI_BUNDLE_NAME,
)


@pytest.fixture(autouse=True)
async def http_ready(hass: HomeAssistant) -> None:
    """Set up the HTTP component, needed to serve and declare the module."""
    assert await async_setup_component(hass, "http", {})


@pytest.fixture
def api(hass: HomeAssistant) -> VThermAPI:
    """Return the VTherm API attached to this Home Assistant instance."""
    instance = VThermAPI.get_vtherm_api(hass)
    assert instance is not None
    return instance


@pytest.fixture
def with_dashboard(hass: HomeAssistant) -> None:
    """Pretend the Versatile Thermostat dashboard is loaded."""
    hass.config.components.add(DASHBOARD_DOMAIN)


def _add_entry(hass: HomeAssistant, *, title: str, target: str = "climate.vtherm") -> MockConfigEntry:
    """Create a config entry for the given target thermostat."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=title,
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: target,
        },
    )
    entry.add_to_hass(hass)
    return entry


async def _setup_all(hass: HomeAssistant, first: MockConfigEntry) -> None:
    """Load every entry of the domain, as the component does on first setup."""
    assert await hass.config_entries.async_setup(first.entry_id)
    await hass.async_block_till_done()


def _integration_records(caplog: pytest.LogCaptureFixture) -> list[logging.LogRecord]:
    """Return the captured records emitted by this integration only."""
    return [record for record in caplog.records if record.name.startswith("custom_components.vtherm_climate_replication")]


# --- Presence of the dashboard -------------------------------------------------


async def test_dashboard_absence_is_reported(hass: HomeAssistant) -> None:
    """The dashboard presence is read from the loaded components."""
    assert _dashboard_is_loaded(hass) is False

    hass.config.components.add(DASHBOARD_DOMAIN)

    assert _dashboard_is_loaded(hass) is True


# --- Registration -------------------------------------------------------------


@pytest.mark.usefixtures("with_dashboard")
async def test_plugin_is_declared_when_the_dashboard_is_loaded(
    hass: HomeAssistant,
    api: VThermAPI,
) -> None:
    """Loading the first entry declares the UI module, shaped as documented."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    declarations = api.get_ui_plugins()
    assert len(declarations) == 1

    declaration = declarations[0]
    assert declaration.id == DOMAIN
    assert declaration.dashboard_version == DASHBOARD_VERSION
    assert declaration.js_url.startswith(f"{STATIC_URL}/{UI_BUNDLE_NAME}")
    assert f"?v={_VERSION}" in declaration.js_url


async def test_nothing_is_declared_without_the_dashboard(hass: HomeAssistant, api: VThermAPI) -> None:
    """An entry loads normally and declares nothing when the dashboard is absent."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert api.get_ui_plugins() == []
    assert hass.states.get("switch.physical_vtherm_replication") is not None


async def test_nothing_is_declared_or_logged_without_the_dashboard(
    hass: HomeAssistant,
    api: VThermAPI,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """The absence of the dashboard is silent, errors and warnings included."""
    caplog.set_level(logging.DEBUG, logger="custom_components.vtherm_climate_replication")
    entry = _add_entry(hass, title="Physical -> VTherm")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert api.get_ui_plugins() == []
    assert _integration_records(caplog) == []


@pytest.mark.usefixtures("with_dashboard")
async def test_registration_is_idempotent(hass: HomeAssistant, api: VThermAPI) -> None:
    """A second entry does not declare the module a second time."""
    first = _add_entry(hass, title="First -> VTherm", target="climate.first")
    second = _add_entry(hass, title="Second -> VTherm", target="climate.second")

    await _setup_all(hass, first)
    assert second.state is ConfigEntryState.LOADED

    assert len(api.get_ui_plugins()) == 1


# --- Withdrawal ---------------------------------------------------------------


@pytest.mark.usefixtures("with_dashboard")
async def test_declaration_is_withdrawn_on_removal(hass: HomeAssistant, api: VThermAPI) -> None:
    """Unloading the last entry withdraws the declaration."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert len(api.get_ui_plugins()) == 1

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert api.get_ui_plugins() == []


async def test_withdrawal_without_declaration_is_quiet(
    hass: HomeAssistant,
    api: VThermAPI,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Unloading an entry that never declared anything logs nothing."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    caplog.set_level(logging.DEBUG, logger="custom_components.vtherm_climate_replication")
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert api.get_ui_plugins() == []
    assert _integration_records(caplog) == []


@pytest.mark.usefixtures("with_dashboard")
async def test_partial_unload_keeps_the_declaration(hass: HomeAssistant, api: VThermAPI) -> None:
    """Unloading one of two entries keeps the module declared."""
    first = _add_entry(hass, title="First -> VTherm", target="climate.first")
    second = _add_entry(hass, title="Second -> VTherm", target="climate.second")

    await _setup_all(hass, first)
    assert second.state is ConfigEntryState.LOADED

    assert await hass.config_entries.async_unload(first.entry_id)
    await hass.async_block_till_done()

    assert len(api.get_ui_plugins()) == 1


@pytest.mark.usefixtures("with_dashboard")
async def test_declaration_survives_a_single_entry_reload(hass: HomeAssistant, api: VThermAPI) -> None:
    """Reloading one entry of two withdraws then restores nothing but itself."""
    first = _add_entry(hass, title="First -> VTherm", target="climate.first")
    second = _add_entry(hass, title="Second -> VTherm", target="climate.second")

    await _setup_all(hass, first)
    assert second.state is ConfigEntryState.LOADED

    assert await hass.config_entries.async_reload(first.entry_id)
    await hass.async_block_till_done()

    assert [plugin.id for plugin in api.get_ui_plugins()] == [DOMAIN]


@pytest.mark.usefixtures("with_dashboard")
async def test_declaration_is_restored_after_a_full_reload(hass: HomeAssistant, api: VThermAPI) -> None:
    """Unloading the last entry withdraws it, loading it again declares it again."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert api.get_ui_plugins() == []

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert len(api.get_ui_plugins()) == 1


@pytest.mark.usefixtures("with_dashboard")
async def test_module_url_follows_the_integration_version(hass: HomeAssistant, api: VThermAPI) -> None:
    """A version bump changes the declared URL, so the browser cache is busted."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    with patch("custom_components.vtherm_climate_replication._VERSION", "99.0.0"):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    declaration = api.get_ui_plugins()[0]
    assert declaration.js_url.endswith("?v=99.0.0")
    assert f"?v={_VERSION}" not in declaration.js_url


# --- Module served by the integration -------------------------------------------


@pytest.fixture
def served_module(tmp_path: Path) -> Path:
    """Stand in for the build output, so the route has a real file to serve."""
    (tmp_path / UI_BUNDLE_NAME).write_text("export {};\n", encoding="utf-8")
    return tmp_path


@pytest.mark.usefixtures("with_dashboard")
async def test_module_is_served_as_javascript(hass: HomeAssistant, hass_client: ClientSessionGenerator, served_module: Path) -> None:
    """The declared URL is served by this integration, as a JavaScript module."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    with patch("custom_components.vtherm_climate_replication.WWW_DIR", served_module):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    client = await hass_client()
    response = await client.get(f"{STATIC_URL}/{UI_BUNDLE_NAME}")

    assert response.status == 200
    assert "javascript" in response.headers["Content-Type"]
    assert await response.text() == "export {};\n"


@pytest.mark.usefixtures("with_dashboard")
async def test_module_is_served_without_cache_headers(hass: HomeAssistant, hass_client: ClientSessionGenerator, served_module: Path) -> None:
    """The browser must revalidate the module, since its URL only tracks the version."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    with patch("custom_components.vtherm_climate_replication.WWW_DIR", served_module):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    client = await hass_client()
    response = await client.get(f"{STATIC_URL}/{UI_BUNDLE_NAME}")

    assert response.status == 200
    assert "Cache-Control" not in response.headers


async def test_module_is_not_served_without_the_dashboard(hass: HomeAssistant, hass_client: ClientSessionGenerator, served_module: Path) -> None:
    """Nothing is exposed when the companion is absent."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    with patch("custom_components.vtherm_climate_replication.WWW_DIR", served_module):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    client = await hass_client()
    response = await client.get(f"{STATIC_URL}/{UI_BUNDLE_NAME}")

    assert response.status == 404


# --- Companion removed after load -----------------------------------------------


@pytest.mark.usefixtures("with_dashboard")
async def test_reload_without_the_dashboard_is_silent(
    hass: HomeAssistant,
    api: VThermAPI,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Withdrawing the dashboard afterwards leaves the replication running quietly."""
    entry = _add_entry(hass, title="Physical -> VTherm")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert len(api.get_ui_plugins()) == 1

    hass.config.components.remove(DASHBOARD_DOMAIN)
    caplog.set_level(logging.DEBUG, logger="custom_components.vtherm_climate_replication")

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get("switch.physical_vtherm_replication") is not None
    assert _integration_records(caplog) == []


# --- Refused declaration --------------------------------------------------------


@pytest.mark.usefixtures("with_dashboard")
async def test_refused_declaration_does_not_block_replication(
    hass: HomeAssistant,
    api: VThermAPI,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """An incompatible dashboard is reported, and replication carries on."""
    caplog.set_level(logging.ERROR, logger="custom_components.vtherm_climate_replication")
    entry = _add_entry(hass, title="Physical -> VTherm")

    with patch.object(api, "register_ui_plugin", side_effect=ValueError("unsupported dashboard version")):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get("switch.physical_vtherm_replication") is not None
    assert [record.getMessage() for record in _integration_records(caplog) if record.levelno >= logging.ERROR and "unsupported dashboard version" in record.getMessage()]
