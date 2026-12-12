"""Shared entity helpers for vtherm_climate_replication."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.device_registry import DeviceInfo

from .const import DOMAIN


def replication_device_info(entry: ConfigEntry) -> DeviceInfo:
    """Return the device shared by every entity of a replication entry."""
    return DeviceInfo(
        identifiers={(DOMAIN, entry.entry_id)},
        name=entry.title,
    )


def replication_state_signal(entry: ConfigEntry) -> str:
    """Return the dispatcher signal announcing a change of replication state."""
    return f"{DOMAIN}_{entry.entry_id}_state_updated"
