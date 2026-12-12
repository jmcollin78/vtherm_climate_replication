"""Tests for the per-entry state entity of the replication."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNAVAILABLE
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.entity import EntityStateAttribute
from pytest_homeassistant.common import MockConfigEntry

from custom_components.vtherm_climate_replication.const import (
    DATA_ENABLED,
    DATA_PHYSICAL_CLIMATE,
    DATA_TARGET_CLIMATE,
    DOMAIN,
)
from custom_components.vtherm_climate_replication.sensor import TRANSLATION_KEY

SENSOR_ENTITY_ID = "sensor.physical_vtherm_replication"
SWITCH_ENTITY_ID = "switch.physical_vtherm_replication"


def _entry(title: str = "Physical -> VTherm") -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title=title,
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )


async def _async_setup(hass, entry: MockConfigEntry) -> None:
    """Set the entry up, tolerating an entry already loaded by the domain."""
    if entry.state is ConfigEntryState.NOT_LOADED:
        assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


async def test_setup_creates_one_state_entity_per_entry(hass) -> None:
    """A single state entity should be created for the entry."""
    entry = _entry()
    entry.add_to_hass(hass)

    await _async_setup(hass, entry)

    sensor_entries = [item for item in er.async_get(hass).entities.values() if item.domain == "sensor"]
    assert len(sensor_entries) == 1
    assert sensor_entries[0].entity_id == SENSOR_ENTITY_ID


async def test_state_entity_publishes_the_three_values(hass) -> None:
    """The entity should expose the pair as attributes and activation as its state."""
    entry = _entry()
    entry.add_to_hass(hass)

    await _async_setup(hass, entry)

    state = hass.states.get(SENSOR_ENTITY_ID)
    assert state is not None
    assert state.state == STATE_ON
    assert state.attributes[DATA_PHYSICAL_CLIMATE] == "climate.physical"
    assert state.attributes[DATA_TARGET_CLIMATE] == "climate.vtherm"


async def test_state_entity_has_a_stable_translation_key(hass) -> None:
    """The technical identifier must not depend on the displayed name or language."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    entity_entry = er.async_get(hass).async_get(SENSOR_ENTITY_ID)
    assert entity_entry is not None
    assert entity_entry.translation_key == TRANSLATION_KEY
    assert entity_entry.unique_id is not None
    assert entity_entry.original_name is not None


async def test_state_entity_shares_the_switch_device(hass) -> None:
    """The state entity must belong to the same device as the switch."""
    entry = _entry()
    entry.add_to_hass(hass)

    await _async_setup(hass, entry)

    registry = er.async_get(hass)
    sensor = registry.async_get(SENSOR_ENTITY_ID)
    switch = registry.async_get(SWITCH_ENTITY_ID)
    assert sensor is not None
    assert switch is not None
    assert sensor.device_id is not None
    assert sensor.device_id == switch.device_id

    device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, entry.entry_id), entry.entry_id)
    assert device is not None
    assert sensor.device_id == device.id


async def test_state_entity_follows_the_activation_state(hass) -> None:
    """Toggling the switch must be reflected in the exposed values."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    await hass.services.async_call("switch", "turn_off", {"entity_id": SWITCH_ENTITY_ID}, blocking=True)
    await hass.async_block_till_done()

    assert hass.states.get(SENSOR_ENTITY_ID).state == STATE_OFF
    assert hass.data[DOMAIN][entry.entry_id][DATA_ENABLED] is False


async def test_unload_leaves_no_orphan_entity(hass) -> None:
    """Unloading must leave no live state entity, only an unavailable placeholder."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    state = hass.states.get(SENSOR_ENTITY_ID)
    assert state is not None
    assert state.state == STATE_UNAVAILABLE
    assert state.attributes[EntityStateAttribute.RESTORED] is True
    assert state.attributes.get(DATA_PHYSICAL_CLIMATE) is None
    assert state.attributes.get(DATA_TARGET_CLIMATE) is None
    assert entry.entry_id not in hass.data[DOMAIN]


async def test_unload_keeps_the_entry_device_available_for_reload(hass) -> None:
    """Unloading must not drop the device or the registry row, so a reload finds them again."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    devices_before = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert len(devices_before) == 1
    registry_row_before = er.async_get(hass).async_get(SENSOR_ENTITY_ID)
    assert registry_row_before is not None

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    devices_after = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert [item.id for item in devices_after] == [item.id for item in devices_before]

    registry_row_after = er.async_get(hass).async_get(SENSOR_ENTITY_ID)
    assert registry_row_after is not None
    assert registry_row_after.device_id == registry_row_before.device_id
    assert registry_row_after.unique_id == registry_row_before.unique_id

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    registry = er.async_get(hass)
    state_entities = [item for item in registry.entities.values() if item.device_id == devices_before[0].id and item.domain == "sensor"]
    assert [item.entity_id for item in state_entities] == [SENSOR_ENTITY_ID]
    assert len(dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)) == 1


async def test_removing_the_entry_removes_its_device_and_entities(hass) -> None:
    """Deleting the entry must leave neither entity nor device behind."""
    entry = _entry()
    entry.add_to_hass(hass)
    await _async_setup(hass, entry)

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()

    assert er.async_get(hass).async_get(SENSOR_ENTITY_ID) is None
    assert er.async_get(hass).async_get(SWITCH_ENTITY_ID) is None
    assert dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id) == []
