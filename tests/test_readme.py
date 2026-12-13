"""Tests ensuring the README documents the panel surfaces and the development environment."""

from __future__ import annotations

import json
import re
from pathlib import Path

README_PATH = Path("README.md")
HACS_PATH = Path("hacs.json")
PANEL_HEADING = "## The VTherm Dashboard panel"
DEVELOPMENT_HEADING = "## Development"


def _readme() -> str:
    return README_PATH.read_text(encoding="utf-8")


def _section(heading: str) -> str | None:
    """Return the raw body of the level-two ``heading`` section, sub-sections included."""
    lines = _readme().split("\n")
    start = None
    for index, line in enumerate(lines):
        if line.strip() == heading:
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


def _prose(text: str) -> str:
    """Collapse the Markdown line wrapping so a sentence can be matched across lines."""
    return " ".join(text.split())


def test_readme_announces_the_hacs_home_assistant_floor() -> None:
    """The Home Assistant floor the README announces must be the one HACS enforces."""
    declared = json.loads(HACS_PATH.read_text(encoding="utf-8"))["homeassistant"]

    match = re.search(r"Home Assistant `(\d+\.\d+\.\d+)` or newer", _prose(_readme()))
    assert match is not None, "README.md does not announce the minimum Home Assistant version"
    assert match.group(1) == declared, f"README.md announces {match.group(1)!r} but hacs.json declares {declared!r}"


def test_readme_documents_the_three_panel_surfaces() -> None:
    """The panel section must describe the widget, the configuration card and the global Overview widget."""
    section = _section(PANEL_HEADING)
    assert section is not None, f"README.md has no {PANEL_HEADING!r} section"

    lowered = _prose(section).lower()
    for surface in ("widget", "configuration card", "global overview widget"):
        assert surface in lowered, f"README.md does not document the {surface!r} surface"


def test_readme_documents_the_read_only_consultation_surfaces() -> None:
    """Readers must know both widgets do not write anything but the activation."""
    section = _section(PANEL_HEADING)
    assert section is not None

    lowered = _prose(section).lower()
    assert "read-only" in lowered, "README.md does not state that the consultation surfaces are read-only"
    assert "administrator" in lowered, "README.md does not state that writes are reserved to administrators"


def test_readme_documents_the_absence_of_central_configuration() -> None:
    """No central configuration page exists: the README must say so."""
    assert "no central configuration page" in _prose(_readme()).lower()


def test_readme_documents_the_frozen_physical_climate() -> None:
    """The physical climate identifies the entry and cannot be changed."""
    section = _section("## Changing an existing configuration")
    assert section is not None, "README.md does not document how to change an existing configuration"

    lowered = _prose(section).lower()
    assert "cannot be changed" in lowered, "README.md does not state that the physical climate is immutable"
    assert "delete the entry and create a new one" in lowered, "README.md does not document the only supported way of changing the physical climate"


def test_readme_documents_the_change_of_target_and_its_refusal() -> None:
    """The target stays modifiable, unless another entry already targets it."""
    section = _section("## Changing an existing configuration")
    assert section is not None

    lowered = _prose(section).lower()
    assert "target thermostat" in lowered
    assert "options" in lowered, "README.md does not cite the entry's options"
    assert "already the target of another entry" in lowered, "README.md does not document the refusal of an already targeted climate"


def test_readme_documents_a_container_free_environment() -> None:
    """The development environment is rebuilt without a container and without a live instance."""
    section = _section(DEVELOPMENT_HEADING)
    assert section is not None, f"README.md has no {DEVELOPMENT_HEADING!r} section"

    lowered = _prose(section).lower()
    assert "devcontainer" in lowered
    assert "no container" in lowered, "README.md does not state that no container is involved"
    assert "simulated" in lowered, "README.md does not state that the tests run against a simulated environment"


def test_readme_cites_existing_paths() -> None:
    """Every repository path the development section cites must exist."""
    section = _section(DEVELOPMENT_HEADING)
    assert section is not None

    path_pattern = re.compile(r"^[A-Za-z0-9_.][A-Za-z0-9_./-]*$")
    cited = set(re.findall(r"`([^`\n]+)`", section))
    repo_paths = {token for token in cited if path_pattern.fullmatch(token) and not token.startswith("/") and ("/" in token or token.endswith((".txt", ".toml", ".json", ".js")))}

    assert repo_paths, "Expected the development section to cite repository paths"
    missing = sorted(path for path in repo_paths if not Path(path).exists())
    assert not missing, f"README.md cites paths that do not exist: {missing}"


def test_readme_cites_the_interface_scripts() -> None:
    """The commands the development section documents must be the ones the project declares."""
    package = json.loads(Path("ui/package.json").read_text(encoding="utf-8"))
    section = _section(DEVELOPMENT_HEADING)
    assert section is not None

    for script in ("build", "typecheck", "test"):
        assert script in package["scripts"], f"ui/package.json declares no {script!r} script"
        prose = _prose(section)
        documented = f"npm run {script}" in prose or f"npm {script}" in prose
        assert documented, f"README.md does not document how to run the {script!r} script"
