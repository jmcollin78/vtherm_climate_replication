"""Switch platform for vtherm_climate_replication."""

from __future__ import annotations

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .const import DATA_ENABLED, DATA_REPLICATION, DOMAIN
from .entity import replication_device_info, replication_state_signal

TRANSLATION_KEY = "replication"
"""Stable technical key: the name follows the entry title through it."""


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the switch for a config entry."""
    async_add_entities([ReplicationEnabledSwitch(hass, entry)])


class ReplicationEnabledSwitch(RestoreEntity, SwitchEntity):
    """Switch controlling whether climate replication is enabled."""

    _attr_icon = "mdi:content-copy"
    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_translation_key = TRANSLATION_KEY

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        """Initialize the switch."""
        self.hass = hass
        self._entry = entry
        self._attr_unique_id = entry.entry_id
        self._attr_device_info = replication_device_info(entry)
        self._attr_is_on = hass.data[DOMAIN][entry.entry_id][DATA_ENABLED]

    async def async_added_to_hass(self) -> None:
        """Restore the previous switch state and follow the entry title."""
        await super().async_added_to_hass()
        if (last_state := await self.async_get_last_state()) is not None:
            self._set_enabled(last_state.state == "on")
        self.async_on_remove(async_dispatcher_connect(self.hass, replication_state_signal(self._entry), self._handle_entry_updated))

    async def async_turn_on(self, **kwargs) -> None:
        """Turn the switch on."""
        self._set_enabled(True)
        replication = self.hass.data[DOMAIN][self._entry.entry_id][DATA_REPLICATION]
        await replication.async_resync_target_climate_state()
        self.async_write_ha_state()

    def turn_on(self, **kwargs) -> None:
        """Turn the switch on synchronously."""
        raise HomeAssistantError("Synchronous turn_on is not supported")

    async def async_turn_off(self, **kwargs) -> None:
        """Turn the switch off."""
        self._set_enabled(False)
        self.async_write_ha_state()

    def turn_off(self, **kwargs) -> None:
        """Turn the switch off synchronously."""
        raise HomeAssistantError("Synchronous turn_off is not supported")

    @callback
    def _handle_entry_updated(self) -> None:
        """Redraw after the entry changed; the name follows the device's."""
        self.async_write_ha_state()

    def _set_enabled(self, enabled: bool) -> None:
        """Persist the enabled flag in runtime data."""
        self._attr_is_on = enabled
        self.hass.data[DOMAIN][self._entry.entry_id][DATA_ENABLED] = enabled
        async_dispatcher_send(self.hass, replication_state_signal(self._entry))
