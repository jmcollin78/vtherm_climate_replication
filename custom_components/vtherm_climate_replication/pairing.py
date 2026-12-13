"""Validation and application of a replication pair.

A replication is a pair of climates: a physical thermostat to mirror and the
Versatile Thermostat climate to drive. The physical climate is frozen once the
entry exists; only the target may change. Both write paths - the options flow
and the dashboard's WebSocket command - go through this module, so the pair is
validated once and the entry is updated the same way whichever surface asked.
"""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send

from .const import DATA_PHYSICAL_CLIMATE, DATA_TARGET_CLIMATE, DOMAIN
from .entity import replication_state_signal

#: The requested target is the physical climate of the same replication.
ERROR_SAME_CLIMATE = "same_climate"

#: Another replication already drives the requested target.
ERROR_TARGET_IN_USE = "target_in_use"


def pair_title(physical_climate: str, target_climate: str) -> str:
    """Return the config entry title describing a pair."""
    return f"{physical_climate} -> {target_climate}"


def target_in_use(
    hass: HomeAssistant,
    target_climate: str,
    *,
    exclude_entry_id: str | None = None,
) -> bool:
    """Return whether another entry already replicates towards this target.

    A target receives one replication: two entries writing the same VTherm would
    fight over it, each event of one undoing the last write of the other.
    """
    return any(entry.data.get(DATA_TARGET_CLIMATE) == target_climate for entry in hass.config_entries.async_entries(DOMAIN) if entry.entry_id != exclude_entry_id)


def validate_target(
    hass: HomeAssistant,
    *,
    physical_climate: str,
    target_climate: str,
    exclude_entry_id: str | None = None,
) -> str | None:
    """Return the error key refusing this target, or ``None`` when it is usable."""
    if target_climate == physical_climate:
        return ERROR_SAME_CLIMATE
    if target_in_use(hass, target_climate, exclude_entry_id=exclude_entry_id):
        return ERROR_TARGET_IN_USE
    return None


def apply_target_climate(hass: HomeAssistant, entry: ConfigEntry, target_climate: str) -> None:
    """Persist a new target and redirect the running replication to it.

    The entry keeps its identity: ``unique_id`` and the entities' ``entity_id``
    do not depend on the pair, so only the title and the displays derived from
    it change. The running controller reads the target from the runtime data on
    every event, so overwriting it there is enough for the next state change of
    the physical climate to reach the new target and only it.

    Re-applying the target already in use is a no-op, so resubmitting the
    options form never renames anything.
    """
    if entry.data.get(DATA_TARGET_CLIMATE) == target_climate:
        return

    physical_climate = entry.data[DATA_PHYSICAL_CLIMATE]
    title = pair_title(physical_climate, target_climate)
    hass.config_entries.async_update_entry(
        entry,
        data={**entry.data, DATA_TARGET_CLIMATE: target_climate},
        title=title,
    )

    # The device carries the entry title and every entity name is composed from
    # it, so renaming it is what makes all of them follow the new pair at once.
    _async_rename_device(hass, entry, title)

    runtime_data = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    if runtime_data is not None:
        runtime_data[DATA_TARGET_CLIMATE] = target_climate

    # The platforms derive their names and attributes from the entry, so they
    # are told to redraw rather than reloaded.
    async_dispatcher_send(hass, replication_state_signal(entry))


@callback
def _async_rename_device(hass: HomeAssistant, entry: ConfigEntry, title: str) -> None:
    """Rename the replication device to the entry title.

    The device only exists once the platforms are set up, so this is skipped
    when nothing has been added to the registry yet: the next setup registers it
    under the current title anyway.
    """
    registry = dr.async_get(hass)
    device = registry.async_get_device_by_identifier((DOMAIN, entry.entry_id), entry.entry_id)
    if device is not None:
        registry.async_update_device(device.id, name=title)
