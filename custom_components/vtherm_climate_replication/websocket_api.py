"""WebSocket commands serving the dashboard configuration card.

The dashboard does not persist the options of a third-party plugin, so the
configuration card of a thermostat tab reads the pair through
:data:`const.WS_GET_TARGET` and writes a new target through
:data:`const.WS_SET_TARGET`.

Only the target is writable: the physical climate is frozen once the entry
exists, so the card never offers to change it and no command accepts it.

Both commands are reserved to administrators, like the modification of the
config entry they end up performing. Reading the pair is not needed by a
non-administrator: the consultation surface of the widget reads the attributes
of the sensor entity, which Home Assistant already exposes to every account.

The commands never hold the semantics of the pair themselves: they validate and
apply through :mod:`pairing`, which the options flow also uses, so both
surfaces refuse and write exactly the same way. A refused request is answered
with a per-field ``errors`` map and ``saved: false`` rather than with an error
message, which holds a single text the card could not place next to the field
it belongs to. Nothing is written when one field is refused.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.components.websocket_api.decorators import (
    async_response,
    require_admin,
    websocket_command,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.setup import async_setup_component

from . import pairing
from .const import (
    DATA_PHYSICAL_CLIMATE,
    DATA_TARGET_CLIMATE,
    DOMAIN,
    ERR_NO_ENTRY,
    WS_GET_TARGET,
    WS_SET_TARGET,
)

#: Field of both commands naming the replication entry.
ATTR_ENTRY_ID = "entry_id"

#: Field of both commands carrying the Versatile Thermostat climate.
ATTR_TARGET_CLIMATE = DATA_TARGET_CLIMATE

#: Field of both commands carrying the physical thermostat climate.
ATTR_PHYSICAL_CLIMATE = DATA_PHYSICAL_CLIMATE

#: Key of the answer mapping a field name to the code refusing its value.
ATTR_ERRORS = "errors"

#: Key of the answer telling whether the request was written.
ATTR_SAVED = "saved"


def _entry_of(hass: HomeAssistant, entry_id: str) -> ConfigEntry | None:
    """Return the replication entry named by a request, if there is one."""
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.entry_id == entry_id:
            return entry
    return None


def _payload(entry: ConfigEntry) -> dict[str, Any]:
    """Return the pair a card draws, taken from what the entry really holds."""
    return {
        ATTR_ENTRY_ID: entry.entry_id,
        ATTR_PHYSICAL_CLIMATE: entry.data.get(DATA_PHYSICAL_CLIMATE),
        ATTR_TARGET_CLIMATE: entry.data.get(DATA_TARGET_CLIMATE),
    }


@require_admin
@websocket_command(
    {
        vol.Required("type"): WS_GET_TARGET,
        vol.Required(ATTR_ENTRY_ID): str,
    }
)
@callback
def ws_get_target(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Answer with the pair of an existing replication.

    The physical climate is part of the answer even though nothing can change
    it: the card presents it as the fixed side of the pair.
    """
    entry = _entry_of(hass, msg[ATTR_ENTRY_ID])
    if entry is None:
        # The card translates the code; this text only reaches a developer
        # reading the WebSocket traffic or the logs.
        connection.send_error(
            msg["id"],
            ERR_NO_ENTRY,
            "No replication of this integration owns this config entry",
        )
        return

    connection.send_result(msg["id"], _payload(entry))


@require_admin
@websocket_command(
    {
        vol.Required("type"): WS_SET_TARGET,
        vol.Required(ATTR_ENTRY_ID): str,
        vol.Required(ATTR_TARGET_CLIMATE): str,
    }
)
@async_response
async def ws_set_target(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Change the target climate of an existing replication.

    The whole request is validated before anything is written: a refused target
    leaves the entry, its title and the running replication untouched, so the
    card can keep the input in place for correction.
    """
    entry = _entry_of(hass, msg[ATTR_ENTRY_ID])
    if entry is None:
        connection.send_error(
            msg["id"],
            ERR_NO_ENTRY,
            "No replication of this integration owns this config entry",
        )
        return

    target_climate: str = msg[ATTR_TARGET_CLIMATE]
    error = pairing.validate_target(
        hass,
        physical_climate=entry.data[DATA_PHYSICAL_CLIMATE],
        target_climate=target_climate,
        exclude_entry_id=entry.entry_id,
    )
    if error is not None:
        connection.send_result(
            msg["id"],
            {
                # The pair is repeated as it still stands, so the card redraws
                # the field it holds rather than the refused value.
                **_payload(entry),
                ATTR_ERRORS: {ATTR_TARGET_CLIMATE: error},
                ATTR_SAVED: False,
            },
        )
        return

    pairing.apply_target_climate(hass, entry, target_climate)
    connection.send_result(
        msg["id"],
        {**_payload(entry), ATTR_ERRORS: {}, ATTR_SAVED: True},
    )


# ---------------------------------------------------------------------------
# Registration
# ---------------------------------------------------------------------------


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    """Register the two commands of the integration.

    Registration is idempotent: a reload of a config entry does not register
    them twice, and a second registration replaces the first.
    """
    websocket_api.async_register_command(hass, ws_get_target)
    websocket_api.async_register_command(hass, ws_set_target)


async def async_setup_commands(hass: HomeAssistant) -> None:
    """Set up the WebSocket API component, then register the commands.

    A Home Assistant instance started normally loads the component before any
    custom integration, but a test or a minimal configuration may not. Set it
    up explicitly so the commands always land in the registry the component
    serves.
    """
    await async_setup_component(hass, "websocket_api", {})
    async_register_commands(hass)


@callback
def async_unregister_commands(hass: HomeAssistant) -> None:
    """Remove the commands, so a reloaded integration registers them afresh."""
    handlers: dict[str, Any] = hass.data.get(websocket_api.const.DOMAIN, {})
    for command in (WS_GET_TARGET, WS_SET_TARGET):
        handlers.pop(command, None)
