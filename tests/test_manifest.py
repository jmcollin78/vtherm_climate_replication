"""Basic repository smoke tests."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import tomllib
from pathlib import Path

# First vtherm_api release exposing VThermAPI.register_ui_plugin/unregister_ui_plugin.
FIRST_VTHERM_API_WITH_UI_PLUGIN = (0, 11, 0)

# Minimum Home Assistant version supported by this integration (design D11).
MIN_HOME_ASSISTANT_VERSION = "2026.12.0"

MANIFEST_PATH = Path("custom_components/vtherm_climate_replication/manifest.json")
HACS_PATH = Path("hacs.json")
REQUIREMENTS_DEV_PATH = Path("requirements-dev.txt")
PYPROJECT_PATH = Path("pyproject.toml")
TESTS_PATH = Path("tests")
CI_WORKFLOW_PATH = Path(".github/workflows/testus.yaml")
STYLE_WORKFLOW_PATH = Path(".github/workflows/push.yml")
CONFIG_FLOW_PATH = Path("custom_components/vtherm_climate_replication/config_flow.py")
PAIRING_PATH = Path("custom_components/vtherm_climate_replication/pairing.py")
STRINGS_PATH = Path("custom_components/vtherm_climate_replication/strings.json")
TRANSLATIONS_DIR = Path("custom_components/vtherm_climate_replication/translations")

# Distribution of the formatter the CI style job invokes.
FORMATTER_DISTRIBUTION = "black"


def _parse_version(text: str) -> tuple[int, ...]:
    """Parse the numeric prefix of a version string, ignoring operators and pre-release suffixes."""
    match = re.match(r"\d+(?:\.\d+)*", text.strip().lstrip("=<>!~^ "))
    assert match, f"Unparseable version: {text!r}"
    return tuple(int(part) for part in match.group(0).split("."))


def _load_manifest() -> dict:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def _flatten(node: dict, prefix: str = "") -> dict[str, object]:
    """Flatten a translation tree into a mapping of dotted keys to their leaves."""
    leaves: dict[str, object] = {}
    for key, value in node.items():
        dotted = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            leaves.update(_flatten(value, dotted))
        else:
            leaves[dotted] = value
    return leaves


def _catalogs() -> dict[str, dict[str, object]]:
    """Return the flattened catalogs, by the name of the file that holds them."""
    sources = {
        "strings.json": STRINGS_PATH,
        "translations/en.json": TRANSLATIONS_DIR / "en.json",
        "translations/fr.json": TRANSLATIONS_DIR / "fr.json",
    }
    return {name: _flatten(json.loads(path.read_text(encoding="utf-8"))) for name, path in sources.items()}


def test_manifest_domain_matches_package() -> None:
    """Ensure the manifest domain matches the integration package name."""
    manifest = _load_manifest()

    assert manifest["domain"] == "vtherm_climate_replication"


def test_manifest_has_version() -> None:
    """Ensure the manifest exposes an explicit version."""
    manifest = _load_manifest()

    assert manifest["version"]


def test_manifest_declares_config_flow_and_vtherm_api() -> None:
    """Ensure the manifest enables config_flow and requires vtherm_api."""
    manifest = _load_manifest()

    assert manifest["config_flow"] is True
    assert any(req.startswith("vtherm_api") for req in manifest["requirements"])


def test_vtherm_api_floor_covers_ui_plugin_registration() -> None:
    """The declared vtherm_api floor must exclude releases lacking UI plugin registration."""
    manifest = _load_manifest()
    floors = [req for req in manifest["requirements"] if req.startswith("vtherm_api")]
    assert len(floors) == 1, f"Expected exactly one vtherm_api requirement, got {floors}"

    match = re.fullmatch(r"vtherm_api>=(\S+)", floors[0])
    assert match, f"vtherm_api must be declared as a '>=' floor, got {floors[0]!r}"

    floor = _parse_version(match.group(1))
    assert floor >= FIRST_VTHERM_API_WITH_UI_PLUGIN, (
        f"vtherm_api floor {match.group(1)} does not guarantee register_ui_plugin, " f"which first appeared in {'.'.join(map(str, FIRST_VTHERM_API_WITH_UI_PLUGIN))}"
    )


def test_vtherm_dashboard_is_not_a_mandatory_dependency() -> None:
    """vtherm_dashboard must be optional so the integration works without the dashboard plugin."""
    manifest = _load_manifest()

    assert "vtherm_dashboard" not in manifest.get("dependencies", []), "vtherm_dashboard must not be a mandatory dependency"
    assert "vtherm_dashboard" in manifest.get("after_dependencies", []), "vtherm_dashboard must be declared in after_dependencies"
    assert "http" in manifest.get("after_dependencies", [])


def test_manifest_version_matches_pyproject() -> None:
    """Ensure the manifest version matches pyproject.toml."""
    manifest = json.loads(Path("custom_components/vtherm_climate_replication/manifest.json").read_text(encoding="utf-8"))
    pyproject = tomllib.loads(Path("pyproject.toml").read_text(encoding="utf-8"))

    assert manifest["version"] == pyproject["project"]["version"]


def test_hacs_declares_min_homeassistant_version() -> None:
    """Ensure hacs.json requires the exact supported Home Assistant floor."""
    hacs = json.loads(HACS_PATH.read_text(encoding="utf-8"))

    assert hacs["homeassistant"] == MIN_HOME_ASSISTANT_VERSION


def _requirement_floor(requirements: list[str], package: str) -> tuple[int, ...]:
    """Return the declared '>=' floor of ``package`` among ``requirements``."""
    floors = [req for req in requirements if re.match(rf"{re.escape(package)}\s*[><=~!]", req)]
    assert len(floors) == 1, f"Expected exactly one {package} requirement, got {floors}"
    match = re.fullmatch(rf"{re.escape(package)}>=(\S+)", floors[0])
    assert match, f"{package} must be declared as a '>=' floor, got {floors[0]!r}"
    return _parse_version(match.group(1))


def test_dev_metadata_declares_same_min_homeassistant_version() -> None:
    """The dev Home Assistant floor must match the HACS floor exactly."""
    expected = _parse_version(MIN_HOME_ASSISTANT_VERSION)

    dev_requirements = [line.strip() for line in REQUIREMENTS_DEV_PATH.read_text(encoding="utf-8").splitlines() if line.strip() and not line.strip().startswith("#")]
    pyproject = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))
    pyproject_dev = pyproject["project"]["optional-dependencies"]["dev"]

    assert _requirement_floor(dev_requirements, "homeassistant") == expected
    assert _requirement_floor(pyproject_dev, "homeassistant") == expected


def test_no_test_file_references_the_old_harness() -> None:
    """The core-published harness is the only one; no residue of the abandoned package."""
    # Split so that this guard does not match itself.
    old_package = "[_-]".join(["pytest", "homeassistant", "custom", "component"])
    pattern = re.compile(old_package)
    candidates = [*TESTS_PATH.rglob("*.py"), REQUIREMENTS_DEV_PATH, PYPROJECT_PATH]
    offenders = [str(path) for path in candidates if path.is_file() and path.resolve() != Path(__file__).resolve() and pattern.search(path.read_text(encoding="utf-8"))]

    assert offenders == [], f"Files still referencing the old test harness: {offenders}"


def test_requires_python_satisfies_the_test_harness() -> None:
    """The harness pins Home Assistant 2026.12.x, which is published for Python >= 3.14.2."""
    pyproject = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))

    assert _parse_version(pyproject["project"]["requires-python"]) >= (3, 14, 2)


def test_test_config_dir_exists() -> None:
    """The harness no longer ships a test config dir, so this project must provide it."""
    pyproject = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))
    config_dir = Path(pyproject["tool"]["pytest"]["ini_options"]["ha_test_config_dir"])

    assert (config_dir / "custom_components" / "__init__.py").is_file()


def test_ci_pytest_plugins_are_declared() -> None:
    """Every plugin the CI test command passes must be a declared dev dependency."""
    command = CI_WORKFLOW_PATH.read_text(encoding="utf-8")
    pyproject_dev = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))["project"]["optional-dependencies"]["dev"]
    declared = {_distribution_name(requirement) for requirement in pyproject_dev}

    # CI options that need a plugin, mapped to the distribution providing it.
    plugin_options = {"--timeout": ("timeout", "pytest-timeout"), "-n auto": ("xdist", "pytest-xdist")}
    required = {option: providers for option, providers in plugin_options.items() if option in command}
    assert required, "Expected the CI test command to use one of the tracked plugins"

    for option, (plugin, distribution) in required.items():
        assert distribution in declared, f"CI passes {option} (-p {plugin}) but {distribution} is not declared"


def _distribution_name(requirement: str) -> str:
    """Return the distribution name of a PEP 508 requirement string."""
    return re.split(r"[<>=!~\[; ]", requirement.strip(), maxsplit=1)[0].lower().replace("_", "-")


def _dev_requirements() -> list[str]:
    """Return the Dev dependency strings, from requirements-dev.txt and pyproject's dev extra."""
    from_file = [line.strip() for line in REQUIREMENTS_DEV_PATH.read_text(encoding="utf-8").splitlines() if line.strip() and not line.strip().startswith("#")]
    pyproject = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))
    return [*from_file, *pyproject["project"]["optional-dependencies"]["dev"]]


def test_vtherm_api_floor_is_identical_in_every_declaration() -> None:
    """The runtime dependency constraint must not diverge between the manifest and dev metadata."""
    manifest_floor = _requirement_floor(_load_manifest()["requirements"], "vtherm_api")

    from_file = [line.strip() for line in REQUIREMENTS_DEV_PATH.read_text(encoding="utf-8").splitlines() if line.strip() and not line.strip().startswith("#")]
    pyproject = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))
    dev_floor = _requirement_floor([*from_file, *pyproject["project"]["optional-dependencies"]["dev"]], "vtherm_api")
    package_floor = _requirement_floor(pyproject["project"]["dependencies"], "vtherm_api")

    assert manifest_floor == dev_floor == package_floor, f"Diverging vtherm_api floors: manifest={manifest_floor}, dev={dev_floor}, package={package_floor}"
    assert manifest_floor >= FIRST_VTHERM_API_WITH_UI_PLUGIN


def test_ci_formatter_is_a_declared_dev_dependency() -> None:
    """The CI style job invokes a formatter; it must be declared instead of installed ad hoc."""
    style_job = STYLE_WORKFLOW_PATH.read_text(encoding="utf-8")

    assert FORMATTER_DISTRIBUTION in style_job, f"Expected the style job to invoke {FORMATTER_DISTRIBUTION}"
    declared = {_distribution_name(requirement) for requirement in _dev_requirements()}
    assert FORMATTER_DISTRIBUTION in declared, f"{FORMATTER_DISTRIBUTION} is used by CI but not declared in the dev dependencies"


def test_ci_formatter_check_is_read_only() -> None:
    """A rewriting formatter invocation always succeeds, so it cannot report a deviation."""
    style_job = STYLE_WORKFLOW_PATH.read_text(encoding="utf-8")
    invocations = [line.strip().lstrip("- ").strip() for line in style_job.splitlines() if re.search(rf"\b{FORMATTER_DISTRIBUTION}\s+\S", line) and "pip install" not in line]

    assert invocations, "Expected the style job to run the formatter"
    for invocation in invocations:
        assert "--check" in invocation or "--diff" in invocation, f"Formatter invocation rewrites files instead of reporting: {invocation!r}"


def test_formatter_reports_compliance_and_deviation(tmp_path: Path) -> None:
    """The read-only check must pass on conformant code and fail on deliberately misformatted code."""
    pyproject = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))
    line_length = pyproject["tool"][FORMATTER_DISTRIBUTION]["line-length"]

    conformant = tmp_path / "conformant.py"
    conformant.write_text("x = 1\n", encoding="utf-8")
    misformatted = tmp_path / "misformatted.py"
    misformatted.write_text("x  =  1\n", encoding="utf-8")

    def check(path: Path) -> subprocess.CompletedProcess:
        return subprocess.run(
            [sys.executable, "-m", FORMATTER_DISTRIBUTION, "--check", "--quiet", f"--line-length={line_length}", str(path)],
            capture_output=True,
            text=True,
        )

    assert check(conformant).returncode == 0, "The formatter check must accept conformant code"
    assert check(misformatted).returncode != 0, "The formatter check must reject misformatted code"
    # The check must not rewrite: the deviation stays in place.
    assert misformatted.read_text(encoding="utf-8") == "x  =  1\n"


def test_repository_is_formatter_conformant() -> None:
    """The read-only check the CI runs must pass on the committed tree."""
    pyproject = tomllib.loads(PYPROJECT_PATH.read_text(encoding="utf-8"))
    line_length = pyproject["tool"][FORMATTER_DISTRIBUTION]["line-length"]

    result = subprocess.run(
        [sys.executable, "-m", FORMATTER_DISTRIBUTION, "--check", "--quiet", f"--line-length={line_length}", "."],
        capture_output=True,
        text=True,
    )

    assert result.returncode == 0, f"Repository is not {FORMATTER_DISTRIBUTION}-clean:\n{result.stderr or result.stdout}"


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
        assert data["entity"]["sensor"]["replication"]["name"]


def test_state_entity_translation_key_is_used_by_the_sensor() -> None:
    """The translated key must be the one the state entity declares."""
    base = Path("custom_components/vtherm_climate_replication")
    data = json.loads((base / "strings.json").read_text(encoding="utf-8"))
    sensor_source = (base / "sensor.py").read_text(encoding="utf-8")

    declared = re.search(r'^TRANSLATION_KEY = "([^"]+)"$', sensor_source, re.MULTILINE)
    assert declared is not None
    assert declared.group(1) in data["entity"]["sensor"]


def test_platforms_match_the_lifecycle_contract() -> None:
    """Only the switch and sensor platforms may be exposed per entry."""
    from custom_components.vtherm_climate_replication.const import PLATFORMS

    assert sorted(PLATFORMS) == ["sensor", "switch"]


def test_translations_share_the_same_keys() -> None:
    """English and French must define exactly the same keys, in every block."""
    catalogs = _catalogs()
    english = set(catalogs["translations/en.json"])
    french = set(catalogs["translations/fr.json"])

    assert french - english == set(), f"French defines keys English does not: {sorted(french - english)}"
    assert english - french == set(), f"French is missing keys defined in English: {sorted(english - french)}"


def test_strings_json_is_the_source_of_the_english_translations() -> None:
    """The integration's strings.json and its generated English catalog must agree."""
    catalogs = _catalogs()

    assert catalogs["strings.json"] == catalogs["translations/en.json"]


def test_translation_values_are_never_blank() -> None:
    """A blank value would ship an empty label instead of a readable one."""
    for name, catalog in _catalogs().items():
        for key, value in catalog.items():
            assert isinstance(value, str), f"{name}: {key} is not a string but {type(value).__name__}"
            assert value.strip(), f"{name}: {key} is blank"


def test_every_message_the_config_flows_can_raise_is_translated() -> None:
    """Each step, error and abort reason the flows produce must have a message."""
    source = CONFIG_FLOW_PATH.read_text(encoding="utf-8")
    config_flow, options_flow = source.split("class VthermClimateReplicationOptionsFlow", 1)

    steps = {
        "config": sorted(set(re.findall(r'step_id="([^"]+)"', config_flow))),
        "options": sorted(set(re.findall(r'step_id="([^"]+)"', options_flow))),
    }
    errors = sorted(set(re.findall(r'errors\["base"\] = "([^"]+)"', config_flow)))
    aborts = sorted(set(re.findall(r'reason="([^"]+)"', config_flow)))
    # The options flow reports whatever validate_target() decided, so its codes are pairing.py's.
    refusal_errors = sorted(set(re.findall(r'^ERROR_[A-Z_]+ = "([^"]+)"$', PAIRING_PATH.read_text(encoding="utf-8"), re.MULTILINE)))

    assert steps["config"] and steps["options"], "The flows declare no step"
    assert errors, "The config flow raises no literal error"
    assert refusal_errors, "The pairing module declares no refusal"
    for name, catalog in _catalogs().items():
        for flow, flow_steps in steps.items():
            for step in flow_steps:
                assert f"{flow}.step.{step}.title" in catalog, f"{name}: no title for the {flow} step {step}"
                assert f"{flow}.step.{step}.description" in catalog, f"{name}: no description for the {flow} step {step}"
                data_prefix = f"{flow}.step.{step}.data."
                assert any(key.startswith(data_prefix) for key in catalog), f"{name}: no field label for the {flow} step {step}"
        for error in errors:
            assert f"config.error.{error}" in catalog, f"{name}: the {error} error is not translated"
        for error in refusal_errors:
            assert f"options.error.{error}" in catalog, f"{name}: the {error} refusal is not translated"
        for abort in aborts:
            assert f"config.abort.{abort}" in catalog, f"{name}: the {abort} abort reason is not translated"
