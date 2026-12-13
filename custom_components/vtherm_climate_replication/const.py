"""Constants for the vtherm_climate_replication integration."""

from __future__ import annotations

from pathlib import Path

# ---------------------------------------------------------------------------
# Integration identity
# ---------------------------------------------------------------------------

DOMAIN = "vtherm_climate_replication"

DATA_ENABLED = "enabled"
DATA_PHYSICAL_CLIMATE = "physical_climate"
DATA_REPLICATION = "replication"
DATA_TARGET_CLIMATE = "target_climate"

#: Config entries currently loaded, so the UI plugin follows the first one in
#: and the last one out.
DATA_LOADED_ENTRIES = "loaded_entries"

PLATFORMS = ["switch", "sensor"]

# ---------------------------------------------------------------------------
# VTherm Dashboard integration
# ---------------------------------------------------------------------------

#: Domain of the Versatile Thermostat dashboard integration.
DASHBOARD_DOMAIN = "vtherm_dashboard"

#: Versions of the dashboard this plugin supports.
#:
#: The lower bound carries the ``-0`` pre-release marker so that a beta of the
#: same version is accepted: the dashboard is published as pre-releases before
#: its first stable. The upper bound keeps the plugin on the 0.x contract, whose
#: SDK is the one bundled in the module.
DASHBOARD_VERSION = ">=0.4.0-0,<1.0"

#: URL under which the built UI module is served. The dashboard imports the
#: module from here, so the path is owned by the plugin.
STATIC_URL = f"/{DOMAIN}_static"

#: Folder where the build in ``ui/`` writes the module served by the dashboard.
WWW_DIR = Path(__file__).parent / "www"

#: File name of the committed bundle, relative to :data:`WWW_DIR`.
UI_BUNDLE_NAME = "vtherm-climate-replication.js"

# ---------------------------------------------------------------------------
# WebSocket commands of the dashboard cards
# ---------------------------------------------------------------------------

#: Read the pair a replication entry holds.
WS_GET_TARGET = f"{DOMAIN}/target/get"

#: Change the target climate of an existing replication entry.
WS_SET_TARGET = f"{DOMAIN}/target/save"

#: Error code returned by :data:`WS_GET_TARGET` and :data:`WS_SET_TARGET` when
#: the requested entry is not a replication of this integration.
ERR_NO_ENTRY = "no_entry"
