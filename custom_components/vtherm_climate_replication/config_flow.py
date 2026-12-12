"""Config flow for the vtherm_climate_replication integration."""

from __future__ import annotations

from typing import Any, Self

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.components.climate import DOMAIN as CLIMATE_DOMAIN
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import DATA_PHYSICAL_CLIMATE, DATA_TARGET_CLIMATE, DOMAIN
from .pairing import apply_target_climate, validate_target


def _climate_selector() -> selector.EntitySelector:
    """Return the selector both steps use to pick a climate."""
    return selector.EntitySelector(selector.EntitySelectorConfig(domain=CLIMATE_DOMAIN))


def _build_schema() -> vol.Schema:
    """Build the user step schema, asking for the whole pair."""
    return vol.Schema(
        {
            vol.Required(DATA_PHYSICAL_CLIMATE): _climate_selector(),
            vol.Required(DATA_TARGET_CLIMATE): _climate_selector(),
        }
    )


def _build_target_schema() -> vol.Schema:
    """Build the options step schema, asking for the target only."""
    return vol.Schema({vol.Required(DATA_TARGET_CLIMATE): _climate_selector()})


class VthermClimateReplicationConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for vtherm_climate_replication."""

    VERSION = 1

    def is_matching(self, other_flow: Self) -> bool:
        """Return whether another flow matches this flow."""
        return False

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: config_entries.ConfigEntry) -> VthermClimateReplicationOptionsFlow:
        """Return the flow used to change the target of an existing entry."""
        return VthermClimateReplicationOptionsFlow()

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        """Handle the initial step."""
        errors: dict[str, str] = {}

        if user_input is not None:
            if user_input[DATA_PHYSICAL_CLIMATE] == user_input[DATA_TARGET_CLIMATE]:
                errors["base"] = "same_climate"
            elif any(
                entry.data.get(DATA_PHYSICAL_CLIMATE) == user_input[DATA_PHYSICAL_CLIMATE] and entry.data.get(DATA_TARGET_CLIMATE) == user_input[DATA_TARGET_CLIMATE]
                for entry in self._async_current_entries()
            ):
                return self.async_abort(reason="already_configured")
            else:
                return self.async_create_entry(
                    title=(f"{user_input[DATA_PHYSICAL_CLIMATE]} -> " f"{user_input[DATA_TARGET_CLIMATE]}"),
                    data=user_input,
                )

        return self.async_show_form(
            step_id="user",
            data_schema=_build_schema(),
            errors=errors,
        )


class VthermClimateReplicationOptionsFlow(config_entries.OptionsFlow):
    """Change the target climate of an existing replication.

    The physical climate is frozen: it identifies the entry, and the only way to
    change it is to delete the entry and create a new one. Only the target is
    asked here, and it is applied as soon as it is submitted.
    """

    async def async_step_init(self, user_input: dict[str, Any] | None = None):
        """Handle the target climate step."""
        errors: dict[str, str] = {}
        entry = self.config_entry
        target_climate = user_input[DATA_TARGET_CLIMATE] if user_input is not None else entry.data[DATA_TARGET_CLIMATE]

        if user_input is not None:
            error = validate_target(
                self.hass,
                physical_climate=entry.data[DATA_PHYSICAL_CLIMATE],
                target_climate=target_climate,
                exclude_entry_id=entry.entry_id,
            )
            if error is None:
                apply_target_climate(self.hass, entry, target_climate)
                return self.async_create_entry(title="", data={})
            errors["base"] = error

        # The rejected input is offered again so only the wrong field is fixed.
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                _build_target_schema(),
                {DATA_TARGET_CLIMATE: target_climate},
            ),
            errors=errors,
        )
