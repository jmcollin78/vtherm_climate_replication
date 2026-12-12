"""vtherm_climate_replication integration."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

import homeassistant.helpers.config_validation as cv
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from vtherm_api.vtherm_api import VThermAPI

from .climate_replication import ClimateReplication
from .const import (
    DASHBOARD_DOMAIN,
    DASHBOARD_VERSION,
    DATA_ENABLED,
    DATA_LOADED_ENTRIES,
    DATA_PHYSICAL_CLIMATE,
    DATA_REPLICATION,
    DATA_TARGET_CLIMATE,
    DOMAIN,
    PLATFORMS,
    STATIC_URL,
    UI_BUNDLE_NAME,
    WWW_DIR,
)
from .websocket_api import async_setup_commands, async_unregister_commands

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

_LOGGER = logging.getLogger(__name__)

#: Key in ``hass.data[DOMAIN]`` recording that the dashboard module was declared.
DATA_UI_PLUGIN_REGISTERED = "ui_plugin_registered"

#: Key in ``hass.data[DOMAIN]`` recording that the WebSocket commands exist.
DATA_COMMANDS_REGISTERED = "commands_registered"


def _manifest_version() -> str:
    """Read the integration version from the shipped manifest.

    The version is part of the module URL, so the browser loads the new bundle
    after an update instead of a cached one.
    """
    try:
        manifest = Path(__file__).parent / "manifest.json"
        return str(json.loads(manifest.read_text(encoding="utf-8"))["version"])
    except OSError, KeyError, ValueError:
        return "0"


#: Version of the module, used to bust the browser cache.
_VERSION = _manifest_version()


def _dashboard_is_loaded(hass: HomeAssistant) -> bool:
    """Whether the Versatile Thermostat dashboard is loaded in this instance."""
    return DASHBOARD_DOMAIN in hass.config.components


async def _async_register_ui_plugin(hass: HomeAssistant) -> None:
    """Serve and declare the UI module, only when the dashboard is loaded.

    The dashboard is an optional companion, never a requirement: when it is
    absent nothing is served, nothing is declared, and no error nor warning is
    logged. A dashboard installed later is picked up on the next reload of this
    integration.
    """
    if not _dashboard_is_loaded(hass):
        return

    data = _ensure_domain_data(hass)
    if data.get(DATA_UI_PLUGIN_REGISTERED) is True:
        return

    try:
        await hass.http.async_register_static_paths([StaticPathConfig(STATIC_URL, str(WWW_DIR), cache_headers=False)])
    except RuntimeError:
        # The path is already served: a reload of an entry must not fail here.
        _LOGGER.debug("%s - static path %s already registered", DOMAIN, STATIC_URL)

    api = VThermAPI.get_vtherm_api(hass)
    if api is None:
        return
    try:
        api.register_ui_plugin(
            DOMAIN,
            f"{STATIC_URL}/{UI_BUNDLE_NAME}?v={_VERSION}",
            DASHBOARD_VERSION,
        )
    except ValueError as error:
        # A dashboard that refuses the declaration is not allowed to take the
        # replication down with it: report it and keep running without the panel.
        _LOGGER.error("%s - the dashboard refused the UI plugin: %s", DOMAIN, error)
        return
    data[DATA_UI_PLUGIN_REGISTERED] = True


def _async_unregister_ui_plugin(hass: HomeAssistant) -> None:
    """Withdraw the UI declaration, so a reloaded integration declares it again."""
    data = _ensure_domain_data(hass)
    if data.pop(DATA_UI_PLUGIN_REGISTERED, None) is None:
        return
    api = VThermAPI.get_vtherm_api(hass)
    if api is not None:
        api.unregister_ui_plugin(DOMAIN)


async def _async_register_commands(hass: HomeAssistant) -> None:
    """Register the WebSocket commands the dashboard cards write through.

    They are registered with the first loaded entry and removed with the last,
    for the same reason as the UI declaration: a card must never reach a
    command of an integration that holds no entry any more.
    """
    data = _ensure_domain_data(hass)
    if data.get(DATA_COMMANDS_REGISTERED) is True:
        return
    await async_setup_commands(hass)
    data[DATA_COMMANDS_REGISTERED] = True


def _async_unregister_commands(hass: HomeAssistant) -> None:
    """Remove the WebSocket commands, so a reloaded integration registers them."""
    data = _ensure_domain_data(hass)
    if data.pop(DATA_COMMANDS_REGISTERED, None) is None:
        return
    async_unregister_commands(hass)


def _ensure_domain_data(hass: HomeAssistant) -> dict[str, Any]:
    """Return the plugin data storage in hass."""
    return hass.data.setdefault(DOMAIN, {})


def _loaded_entries(hass: HomeAssistant) -> set[str]:
    """Return the config entries currently loaded."""
    return _ensure_domain_data(hass).setdefault(DATA_LOADED_ENTRIES, set())


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up vtherm climate replication from a config entry."""
    data = _ensure_domain_data(hass)
    data[entry.entry_id] = {
        DATA_ENABLED: True,
        DATA_PHYSICAL_CLIMATE: entry.data[DATA_PHYSICAL_CLIMATE],
        DATA_TARGET_CLIMATE: entry.data[DATA_TARGET_CLIMATE],
    }
    replication = ClimateReplication(hass, entry)
    data[entry.entry_id][DATA_REPLICATION] = replication
    await replication.async_setup()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    _loaded_entries(hass).add(entry.entry_id)
    # A reload unloads then reloads the entry, which withdraws the dashboard
    # declaration: it is restored here so the cards never disappear on reload.
    await _async_register_ui_plugin(hass)
    await _async_register_commands(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if not unloaded:
        return False

    data = _ensure_domain_data(hass)
    replication = data[entry.entry_id][DATA_REPLICATION]
    await replication.async_unload()
    data.pop(entry.entry_id, None)

    loaded_entries = _loaded_entries(hass)
    loaded_entries.discard(entry.entry_id)
    if not loaded_entries:
        _async_unregister_ui_plugin(hass)
        _async_unregister_commands(hass)
    return True
