"""Basic repository smoke tests."""

from __future__ import annotations

import json
import tomllib
from pathlib import Path


def test_manifest_domain_matches_package() -> None:
    """Ensure the manifest domain matches the integration package name."""
    manifest_path = Path("custom_components/vtherm_climate_replication/manifest.json")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    assert manifest["domain"] == "vtherm_climate_replication"


def test_manifest_has_version() -> None:
    """Ensure the manifest exposes an explicit version."""
    manifest_path = Path("custom_components/vtherm_climate_replication/manifest.json")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    assert manifest["version"]


def test_manifest_declares_config_flow_and_vtherm_api() -> None:
    """Ensure the manifest enables config_flow and requires vtherm_api."""
    manifest_path = Path("custom_components/vtherm_climate_replication/manifest.json")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    assert manifest["config_flow"] is True
    assert any(req.startswith("vtherm_api") for req in manifest["requirements"])


def test_manifest_version_matches_pyproject() -> None:
    """Ensure the manifest version matches pyproject.toml."""
    manifest = json.loads(Path("custom_components/vtherm_climate_replication/manifest.json").read_text(encoding="utf-8"))
    pyproject = tomllib.loads(Path("pyproject.toml").read_text(encoding="utf-8"))

    assert manifest["version"] == pyproject["project"]["version"]


def test_hacs_declares_min_homeassistant_version() -> None:
    """Ensure hacs.json declares a minimum Home Assistant version."""
    hacs = json.loads(Path("hacs.json").read_text(encoding="utf-8"))

    assert hacs["homeassistant"]


def test_translations_have_required_keys() -> None:
    """Ensure strings and en/fr translations define form, error, and abort messages."""
    base = Path("custom_components/vtherm_climate_replication")
    for rel_path in ("strings.json", "translations/en.json", "translations/fr.json"):
        data = json.loads((base / rel_path).read_text(encoding="utf-8"))
        user_step = data["config"]["step"]["user"]
        assert "physical_climate" in user_step["data"]
        assert "target_climate" in user_step["data"]
        assert "same_climate" in data["config"]["error"]
        assert "already_configured" in data["config"]["abort"]
