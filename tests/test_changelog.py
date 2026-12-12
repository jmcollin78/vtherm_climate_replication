"""Tests ensuring the changelog announces the version and floors the manifest declares."""

from __future__ import annotations

import json
import re
from pathlib import Path

MANIFEST_PATH = Path("custom_components/vtherm_climate_replication/manifest.json")
CHANGELOG_PATH = Path("CHANGELOG.md")
README_PATH = Path("README.md")


def _manifest() -> dict:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def _changelog() -> str:
    return CHANGELOG_PATH.read_text(encoding="utf-8")


def _version_section(version: str) -> str | None:
    """Return the changelog body of the section announcing ``version``."""
    lines = _changelog().split("\n")
    start = None
    for index, line in enumerate(lines):
        if re.fullmatch(rf"##\s+\[{re.escape(version)}\]\s*", line):
            start = index + 1
            break
    if start is None:
        return None

    body: list[str] = []
    for line in lines[start:]:
        if line.startswith("## "):
            break
        body.append(line)
    return "\n".join(body)


def test_changelog_exists() -> None:
    """The project must document its changes."""
    assert CHANGELOG_PATH.is_file()


def test_changelog_announces_manifest_version() -> None:
    """The announced release version must match the manifest version."""
    version = _manifest()["version"]

    assert _version_section(version) is not None, f"CHANGELOG.md has no section announcing version {version}"


def test_changelog_documents_breaking_changes() -> None:
    """The announced release must document its breaking changes."""
    version = _manifest()["version"]
    section = _version_section(version)

    assert section is not None
    assert "Breaking changes" in section


def test_changelog_documents_vtherm_api_floor() -> None:
    """The announced release must state the vtherm_api dependency floor."""
    version = _manifest()["version"]
    section = _version_section(version)
    assert section is not None

    floors = [req for req in _manifest()["requirements"] if req.startswith("vtherm_api")]
    assert len(floors) == 1
    match = re.fullmatch(r"vtherm_api>=(\S+)", floors[0])
    assert match is not None, floors[0]
    assert match.group(1) in section, f"CHANGELOG.md does not document the declared dependency floor {match.group(1)!r}"


def test_readme_links_to_changelog() -> None:
    """Readers must be able to reach the changelog from the README."""
    assert "CHANGELOG.md" in README_PATH.read_text(encoding="utf-8")
