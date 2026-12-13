"""Tests for the vtherm_climate_replication config flow."""

from __future__ import annotations

import voluptuous as vol
from homeassistant import config_entries, data_entry_flow
from pytest_homeassistant.common import MockConfigEntry

from custom_components.vtherm_climate_replication.const import (
    DATA_PHYSICAL_CLIMATE,
    DATA_TARGET_CLIMATE,
    DOMAIN,
)


async def test_user_flow_creates_entry(hass) -> None:
    """The user flow should create a config entry."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={"source": config_entries.SOURCE_USER},
    )

    assert result["type"] is data_entry_flow.FlowResultType.FORM
    assert result["step_id"] == "user"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )

    assert result["type"] is data_entry_flow.FlowResultType.CREATE_ENTRY
    assert result["title"] == "climate.physical -> climate.vtherm"
    assert result["data"] == {
        DATA_PHYSICAL_CLIMATE: "climate.physical",
        DATA_TARGET_CLIMATE: "climate.vtherm",
    }


async def test_user_flow_rejects_same_climate(hass) -> None:
    """The user flow should reject identical climate entities."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={"source": config_entries.SOURCE_USER},
    )

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            DATA_PHYSICAL_CLIMATE: "climate.same",
            DATA_TARGET_CLIMATE: "climate.same",
        },
    )

    assert result["type"] is data_entry_flow.FlowResultType.FORM
    assert result["errors"] == {"base": "same_climate"}


async def test_user_flow_aborts_when_pair_already_configured(hass) -> None:
    """The user flow should abort when the exact climate pair is already configured."""
    existing = MockConfigEntry(
        domain=DOMAIN,
        title="climate.physical -> climate.vtherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    existing.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={"source": config_entries.SOURCE_USER},
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )

    assert result["type"] is data_entry_flow.FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def test_user_flow_allows_same_physical_to_different_target(hass) -> None:
    """The user flow should allow reusing a physical climate with a different target."""
    existing = MockConfigEntry(
        domain=DOMAIN,
        title="climate.physical -> climate.vtherm",
        data={
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm",
        },
    )
    existing.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={"source": config_entries.SOURCE_USER},
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            DATA_PHYSICAL_CLIMATE: "climate.physical",
            DATA_TARGET_CLIMATE: "climate.vtherm2",
        },
    )

    assert result["type"] is data_entry_flow.FlowResultType.CREATE_ENTRY
    assert result["title"] == "climate.physical -> climate.vtherm2"


def _suggested_target(schema: vol.Schema) -> str | None:
    """Return the target climate a form offers, read from its suggested value."""
    key = next(iter(schema.schema))
    return key.description.get("suggested_value")


def _add_entry(hass, physical: str, target: str, title: str | None = None) -> MockConfigEntry:
    """Add a replication entry without setting it up."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=title or f"{physical} -> {target}",
        data={DATA_PHYSICAL_CLIMATE: physical, DATA_TARGET_CLIMATE: target},
    )
    entry.add_to_hass(hass)
    return entry


async def test_options_flow_shows_the_current_target(hass) -> None:
    """The options flow should offer the target of the entry, and nothing else."""
    entry = _add_entry(hass, "climate.physical", "climate.vtherm")

    result = await hass.config_entries.options.async_init(entry.entry_id)

    assert result["type"] is data_entry_flow.FlowResultType.FORM
    assert result["step_id"] == "init"
    schema = result["data_schema"].schema
    key = next(iter(schema))
    assert isinstance(key, vol.Required)
    assert key.schema == DATA_TARGET_CLIMATE
    assert _suggested_target(result["data_schema"]) == "climate.vtherm"


async def test_options_flow_changes_the_target(hass) -> None:
    """A successful change should rewrite the entry data and the entry title."""
    entry = _add_entry(hass, "climate.physical", "climate.vtherm")

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {DATA_TARGET_CLIMATE: "climate.vtherm2"},
    )

    assert result["type"] is data_entry_flow.FlowResultType.CREATE_ENTRY
    assert entry.data == {
        DATA_PHYSICAL_CLIMATE: "climate.physical",
        DATA_TARGET_CLIMATE: "climate.vtherm2",
    }
    assert entry.title == "climate.physical -> climate.vtherm2"


async def test_options_flow_rejects_the_physical_climate(hass) -> None:
    """The physical climate is frozen, so it cannot become the target."""
    entry = _add_entry(hass, "climate.physical", "climate.vtherm")

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {DATA_TARGET_CLIMATE: "climate.physical"},
    )

    assert result["type"] is data_entry_flow.FlowResultType.FORM
    assert result["step_id"] == "init"
    assert result["errors"] == {"base": "same_climate"}
    assert entry.data[DATA_TARGET_CLIMATE] == "climate.vtherm"
    assert entry.title == "climate.physical -> climate.vtherm"


async def test_options_flow_rejects_a_target_used_by_another_entry(hass) -> None:
    """A target already driven by another replication must be refused."""
    entry = _add_entry(hass, "climate.physical", "climate.vtherm")
    other = _add_entry(hass, "climate.physical2", "climate.vtherm2")

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {DATA_TARGET_CLIMATE: "climate.vtherm2"},
    )

    assert result["type"] is data_entry_flow.FlowResultType.FORM
    assert result["step_id"] == "init"
    assert result["errors"] == {"base": "target_in_use"}
    assert entry.data[DATA_TARGET_CLIMATE] == "climate.vtherm"
    assert other.data[DATA_TARGET_CLIMATE] == "climate.vtherm2"


async def test_options_flow_keeps_the_input_after_a_refusal(hass) -> None:
    """A refused input should be offered again instead of discarded."""
    entry = _add_entry(hass, "climate.physical", "climate.vtherm")

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {DATA_TARGET_CLIMATE: "climate.physical"},
    )

    assert _suggested_target(result["data_schema"]) == "climate.physical"


async def test_options_flow_accepts_the_current_target(hass) -> None:
    """Submitting the unchanged target should be a harmless no-op."""
    entry = _add_entry(hass, "climate.physical", "climate.vtherm")

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {DATA_TARGET_CLIMATE: "climate.vtherm"},
    )

    assert result["type"] is data_entry_flow.FlowResultType.CREATE_ENTRY
    assert entry.data[DATA_TARGET_CLIMATE] == "climate.vtherm"
