"""Sensor platform for vtherm_climate_replication."""

from __future__ import annotations

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_OFF, STATE_ON
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DATA_ENABLED, DATA_PHYSICAL_CLIMATE, DATA_TARGET_CLIMATE, DOMAIN
from .entity import replication_device_info, replication_state_signal

TRANSLATION_KEY = "replication"
"""Stable technical key: the dashboard reads the entity through it."""


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the single state entity of a config entry."""
    async_add_entities([ReplicationStateSensor(hass, entry)])


class ReplicationStateSensor(SensorEntity):
    """Publish the replication pair and its activation state."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_translation_key = TRANSLATION_KEY

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        """Initialize the state entity."""
        self.hass = hass
        self._entry = entry
        self._attr_unique_id = f"{entry.entry_id}_state"
        self._attr_device_info = replication_device_info(entry)

    @property
    def _runtime_data(self) -> dict:
        """Return the runtime data of this entry."""
        return self.hass.data[DOMAIN][self._entry.entry_id]

    @property
    def native_value(self) -> str:
        """Return the activation state of the replication."""
        return STATE_ON if self._runtime_data[DATA_ENABLED] else STATE_OFF

    @property
    def extra_state_attributes(self) -> dict:
        """Return the replication identity published by this entity."""
        return {
            DATA_PHYSICAL_CLIMATE: self._runtime_data[DATA_PHYSICAL_CLIMATE],
            DATA_TARGET_CLIMATE: self._runtime_data[DATA_TARGET_CLIMATE],
        }

    async def async_added_to_hass(self) -> None:
        """Refresh the exposed values whenever the replication state changes."""
        await super().async_added_to_hass()
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass,
                replication_state_signal(self._entry),
                self._handle_state_updated,
            )
        )

    @callback
    def _handle_state_updated(self) -> None:
        """Write the refreshed state."""
        self.async_write_ha_state()
