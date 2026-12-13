"""Tests for the WebSocket commands the dashboard configuration card uses.

The dashboard does not persist the configuration of a third-party plugin, so the
card reads the pair and writes a new target through these commands instead of
going through the options flow. They are the contract the committed bundle
depends on, so the tests pin:

- the read command answers with the pair the entry really holds;
- the write command validates the whole request before writing, and reports a
  refused target as a per-field error without touching anything;
- a valid write is applied to the entry, to its title and to its device, which
  is what the widget draws;
- a valid write really drives the running instance: the next physical climate
  change is replicated to the new target and no longer to the old one;
- both commands refuse a non-administrator.

The traffic goes through the real Home Assistant WebSocket API, so the schemas,
the decorators and the admin check are exercised as in production.
"""

from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock, call, patch

import pytest
from homeassistant.components.climate import ClimateEntityFeature
from homeassistant.components.climate.const import (
    ATTR_HVAC_MODE,
    ATTR_PRESET_MODE,
    SERVICE_SET_HVAC_MODE,
    SERVICE_SET_PRESET_MODE,
    SERVICE_SET_TEMPERATURE,
    HVACMode,
)
from homeassistant.components.climate.const import DOMAIN as CLIMATE_DOMAIN
from homeassistant.const import ATTR_TEMPERATURE
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant.common import MockConfigEntry

from custom_components.vtherm_climate_replication.const import (
    DATA_PHYSICAL_CLIMATE,
    DATA_TARGET_CLIMATE,
    DOMAIN,
    ERR_NO_ENTRY,
    WS_GET_TARGET,
    WS_SET_TARGET,
)
from custom_components.vtherm_climate_replication.pairing import (
    ERROR_SAME_CLIMATE,
    ERROR_TARGET_IN_USE,
)
from custom_components.vtherm_climate_replication.websocket_api import (
    async_register_commands,
)

#: Field of both commands naming the replication entry.
ENTRY_ID_FIELD = "entry_id"


class FakeVtherm:
    """Stand-in for a Versatile Thermostat entity of the climate component."""

    def __init__(
        self,
        entity_id: str,
        supported_features: int = ClimateEntityFeature.PRESET_MODE,
    ) -> None:
        """Record the identity the controller links to."""
        self.entity_id = entity_id
        self.supported_features = supported_features


class FakeClimateComponent:
    """Climate entity component knowing only the VTherm it was given."""

    def __init__(self, entity: FakeVtherm) -> None:
        """Record the single reachable entity."""
        self._entity = entity

    def get_entity(self, entity_id: str):
        """Return the known VTherm, or None for any other identifier."""
        if entity_id == self._entity.entity_id:
            return self._entity
        return None


def _entry(
    physical: str = "climate.physical",
    target: str = "climate.vtherm",
) -> MockConfigEntry:
    """Return an entry pairing a physical climate with a Versatile Thermostat."""
    return MockConfigEntry(
        domain=DOMAIN,
        title=f"{physical} -> {target}",
        data={DATA_PHYSICAL_CLIMATE: physical, DATA_TARGET_CLIMATE: target},
    )


async def _async_setup(hass, *entries: MockConfigEntry) -> None:
    """Set the entries up and let the platforms settle."""
    assert await hass.config_entries.async_setup(entries[0].entry_id)
    await hass.async_block_till_done()


@pytest.fixture(name="ws")
async def ws_fixture(hass, hass_ws_client):
    """An authenticated administrator WebSocket client."""
    async_register_commands(hass)
    return await hass_ws_client()


async def _get(ws, entry_id: str) -> dict:
    """Send the read command and return its answer."""
    await ws.send_json_auto_id({"type": WS_GET_TARGET, ENTRY_ID_FIELD: entry_id})
    return await ws.receive_json()


async def _set(ws, entry_id: str, target_climate: str) -> dict:
    """Send the write command and return its answer."""
    await ws.send_json_auto_id(
        {
            "type": WS_SET_TARGET,
            ENTRY_ID_FIELD: entry_id,
            DATA_TARGET_CLIMATE: target_climate,
        }
    )
    return await ws.receive_json()


# ---------------------------------------------------------------------------
# Reading
# ---------------------------------------------------------------------------


async def test_get_returns_the_pair(hass, ws) -> None:
    """The read command answers with the pair the entry holds."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    response = await _get(ws, entry.entry_id)

    assert response["success"] is True
    result = response["result"]
    assert result[ENTRY_ID_FIELD] == entry.entry_id
    assert result[DATA_PHYSICAL_CLIMATE] == "climate.physical"
    assert result[DATA_TARGET_CLIMATE] == "climate.vtherm"


async def test_get_refuses_an_unknown_entry(ws) -> None:
    """An entry that is not a replication of this integration is refused."""
    response = await _get(ws, "no-such-entry")

    assert response["success"] is False
    assert response["error"]["code"] == ERR_NO_ENTRY


async def test_get_refuses_a_non_admin(hass, hass_ws_client, hass_read_only_access_token) -> None:
    """Reading the pair requires an administrator, like the write does."""
    entry = _entry()
    entry.add_to_hass(hass)

    async_register_commands(hass)
    client = await hass_ws_client(access_token=hass_read_only_access_token)
    await client.send_json_auto_id({"type": WS_GET_TARGET, ENTRY_ID_FIELD: entry.entry_id})
    response = await client.receive_json()

    assert response["success"] is False
    assert response["error"]["code"] == "unauthorized"


# ---------------------------------------------------------------------------
# Writing
# ---------------------------------------------------------------------------


async def test_set_applies_a_valid_target(hass, ws) -> None:
    """A valid target is written to the entry, its title and its device."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    response = await _set(ws, entry.entry_id, "climate.vtherm2")

    assert response["success"] is True
    result = response["result"]
    assert result["saved"] is True
    assert result["errors"] == {}
    assert result[DATA_TARGET_CLIMATE] == "climate.vtherm2"

    title = "climate.physical -> climate.vtherm2"
    assert entry.data[DATA_TARGET_CLIMATE] == "climate.vtherm2"
    assert entry.title == title
    device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, entry.entry_id), entry.entry_id)
    assert device is not None
    assert device.name == title


async def test_set_target_really_drives_the_new_target(hass, ws) -> None:
    """A successful write moves the live replication to the new target."""
    entry = _entry()
    entry.add_to_hass(hass)

    old_vtherm = FakeVtherm("climate.vtherm")
    new_vtherm = FakeVtherm("climate.vtherm2")
    hass.data[CLIMATE_DOMAIN] = FakeClimateComponent(old_vtherm)

    with patch("custom_components.vtherm_climate_replication.climate_replication.PluginClimate") as plugin_climate_cls:
        plugin = plugin_climate_cls.return_value
        plugin.linked_vtherm = None
        plugin.remove_listeners = MagicMock()
        plugin.call_linked_vtherm_action = AsyncMock()

        def _link_to_vtherm(vtherm) -> None:
            plugin.linked_vtherm = vtherm

        plugin.link_to_vtherm.side_effect = _link_to_vtherm

        await _async_setup(hass, entry)
        plugin.link_to_vtherm.assert_called_once_with(old_vtherm)

        hass.states.async_set("climate.physical", HVACMode.HEAT, {ATTR_HVAC_MODE: HVACMode.HEAT})
        await hass.async_block_till_done()
        plugin.call_linked_vtherm_action.reset_mock()

        response = await _set(ws, entry.entry_id, "climate.vtherm2")

        assert response["success"] is True
        assert response["result"]["saved"] is True

        # Only the new VTherm stays reachable: were the replication still bound to
        # the entry data of the previous target, nothing could reach it anymore.
        hass.data[CLIMATE_DOMAIN] = FakeClimateComponent(new_vtherm)

        hass.states.async_set(
            "climate.physical",
            HVACMode.COOL,
            {ATTR_HVAC_MODE: HVACMode.COOL, ATTR_PRESET_MODE: "boost"},
        )
        await hass.async_block_till_done()

        # The replication re-linked on the first event, so mode and preset went
        # to the new target and nothing went to the old one, which no longer
        # exists in the component.
        plugin.link_to_vtherm.assert_called_with(new_vtherm)
        assert plugin.linked_vtherm is new_vtherm
        assert plugin.call_linked_vtherm_action.await_args_list == [
            call(SERVICE_SET_HVAC_MODE, {ATTR_HVAC_MODE: HVACMode.COOL}),
            call(SERVICE_SET_PRESET_MODE, {ATTR_PRESET_MODE: "boost"}),
        ]

        # The link survives to the following event rather than being rebuilt
        # only once.
        plugin.call_linked_vtherm_action.reset_mock()
        hass.states.async_set(
            "climate.physical",
            HVACMode.COOL,
            {
                ATTR_HVAC_MODE: HVACMode.COOL,
                ATTR_PRESET_MODE: "boost",
                ATTR_TEMPERATURE: 19.5,
            },
        )
        await hass.async_block_till_done()

        assert plugin.call_linked_vtherm_action.await_args_list == [
            call(SERVICE_SET_TEMPERATURE, {ATTR_TEMPERATURE: 19.5}),
        ]


async def test_set_rejects_the_physical_climate(hass, ws) -> None:
    """A target equal to the physical climate is refused and nothing is written."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    response = await _set(ws, entry.entry_id, "climate.physical")

    assert response["success"] is True
    result = response["result"]
    assert result["saved"] is False
    assert result["errors"] == {DATA_TARGET_CLIMATE: ERROR_SAME_CLIMATE}
    assert entry.data[DATA_TARGET_CLIMATE] == "climate.vtherm"
    assert entry.title == "climate.physical -> climate.vtherm"


async def test_set_rejects_a_target_another_entry_drives(hass, ws) -> None:
    """A target another replication already drives is refused, nothing written."""
    entry = _entry()
    other = _entry(physical="climate.other", target="climate.vtherm2")
    entry.add_to_hass(hass)
    other.add_to_hass(hass)
    await _async_setup(hass, entry, other)

    response = await _set(ws, entry.entry_id, "climate.vtherm2")

    assert response["success"] is True
    result = response["result"]
    assert result["saved"] is False
    assert result["errors"] == {DATA_TARGET_CLIMATE: ERROR_TARGET_IN_USE}
    assert entry.data[DATA_TARGET_CLIMATE] == "climate.vtherm"
    assert entry.title == "climate.physical -> climate.vtherm"


async def test_set_accepts_the_target_it_already_holds(hass, ws) -> None:
    """Resubmitting the current target is accepted and renames nothing."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    response = await _set(ws, entry.entry_id, "climate.vtherm")

    assert response["success"] is True
    result = response["result"]
    assert result["saved"] is True
    assert result["errors"] == {}
    assert entry.title == "climate.physical -> climate.vtherm"


async def test_set_refuses_an_unknown_entry(ws) -> None:
    """A write aimed at an entry of another integration is refused outright."""
    response = await _set(ws, "no-such-entry", "climate.vtherm2")

    assert response["success"] is False
    assert response["error"]["code"] == ERR_NO_ENTRY


async def test_set_refuses_a_non_admin(hass, hass_ws_client, hass_read_only_access_token) -> None:
    """Writing the pair requires an administrator."""
    entry = _entry()
    entry.add_to_hass(hass)

    async_register_commands(hass)
    client = await hass_ws_client(access_token=hass_read_only_access_token)
    await client.send_json_auto_id(
        {
            "type": WS_SET_TARGET,
            ENTRY_ID_FIELD: entry.entry_id,
            DATA_TARGET_CLIMATE: "climate.vtherm2",
        }
    )
    response = await client.receive_json()

    assert response["success"] is False
    assert response["error"]["code"] == "unauthorized"
    assert entry.data[DATA_TARGET_CLIMATE] == "climate.vtherm"
