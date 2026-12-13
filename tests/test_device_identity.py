"""Tests for the per-entry device identity of the replication."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers import device_registry as dr, entity_registry as er
from pytest_homeassistant.common import MockConfigEntry

from custom_components.vtherm_climate_replication.const import (
    DATA_PHYSICAL_CLIMATE,
    DATA_TARGET_CLIMATE,
    DOMAIN,
)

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


async def test_setup_creates_one_device_per_entry(hass) -> None:
    """Setting up an entry should create the device identified by the entry."""
    entry = _entry()
    entry.add_to_hass(hass)

    await _async_setup(hass, entry)

    registry = dr.async_get(hass)
    device = registry.async_get_device_by_identifier((DOMAIN, entry.entry_id), entry.entry_id)
    assert device is not None
    assert device.name == entry.title
    assert device.config_entry_id == entry.entry_id

    assert len(dr.async_entries_for_config_entry(registry, entry.entry_id)) == 1


async def test_switch_is_attached_to_the_replication_device(hass) -> None:
    """The switch should belong to the per-entry device and keep its identity."""
    entry = _entry()
    entry.add_to_hass(hass)

    await _async_setup(hass, entry)

    device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, entry.entry_id), entry.entry_id)
    entity_entry = er.async_get(hass).async_get(SWITCH_ENTITY_ID)
    assert entity_entry is not None
    assert entity_entry.device_id == device.id
    assert entity_entry.unique_id == entry.entry_id
    assert hass.states.get(SWITCH_ENTITY_ID).attributes["icon"] == "mdi:content-copy"


async def test_two_entries_never_share_a_device(hass) -> None:
    """Two replication entries should expose two distinct devices."""
    first = _entry("First replication")
    second = MockConfigEntry(
        domain=DOMAIN,
        title="Second replication",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.other_physical",
            DATA_TARGET_CLIMATE: "climate.other_target",
        },
    )
    first.add_to_hass(hass)
    second.add_to_hass(hass)

    await _async_setup(hass, first)
    await _async_setup(hass, second)

    registry = dr.async_get(hass)
    first_device = registry.async_get_device_by_identifier((DOMAIN, first.entry_id), first.entry_id)
    second_device = registry.async_get_device_by_identifier((DOMAIN, second.entry_id), second.entry_id)
    assert first_device is not None
    assert second_device is not None
    assert first_device.id != second_device.id


async def test_replication_device_is_distinct_from_the_target_thermostat_device(hass) -> None:
    """The replication must not graft its entities onto the target device."""
    target_entry = MockConfigEntry(domain="demo", title="Target thermostat")
    target_entry.add_to_hass(hass)
    target_device = dr.async_get(hass).async_get_or_create(
        config_entry_id=target_entry.entry_id,
        identifiers={("demo", "target_thermostat")},
        name="Target thermostat",
    )
    entry = _entry()
    entry.add_to_hass(hass)

    await _async_setup(hass, entry)

    replication_device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, entry.entry_id), entry.entry_id)
    assert replication_device.id != target_device.id
    assert replication_device.name == entry.title

    integration_entities = [item for item in er.async_get(hass).entities.values() if item.platform == DOMAIN]
    assert integration_entities
    assert all(item.device_id != target_device.id for item in integration_entities)
