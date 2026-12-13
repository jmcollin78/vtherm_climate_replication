"""Tests for the distribution archive produced by the release workflow.

HACS installs the integration from the zip the release job uploads. That zip is
built from the integration directory itself, so its members sit at the archive
root - there is no ``custom_components/`` prefix. The compiled UI module must be
part of it, otherwise the dashboard would declare a plugin it cannot fetch.
"""

from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import zipfile
from pathlib import Path

INTEGRATION_DIR = Path("custom_components/vtherm_climate_replication")
HACS_PATH = Path("hacs.json")
RELEASE_WORKFLOW_PATH = Path(".github/workflows/release.yml")
UI_BUNDLE_RELATIVE_PATH = Path("www") / "vtherm-climate-replication.js"


def _build_archive(workdir: Path) -> Path:
    """Reproduce the release job: zip the integration directory contents from inside it."""
    packaged = workdir / INTEGRATION_DIR.name
    shutil.copytree(INTEGRATION_DIR, packaged, ignore=shutil.ignore_patterns("__pycache__"))
    archive = packaged / f"{INTEGRATION_DIR.name}.zip"
    subprocess.run(["zip", "-r", archive.name, "./"], cwd=packaged, check=True, capture_output=True)
    return archive


def _sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def test_release_workflow_packs_the_integration_directory_contents() -> None:
    """The archive layout asserted below must be the one the release job produces."""
    workflow = RELEASE_WORKFLOW_PATH.read_text(encoding="utf-8")

    assert str(INTEGRATION_DIR) in workflow, "Release job no longer packs the integration directory"
    assert "zip vtherm_climate_replication.zip -r ./" in workflow, "Release job no longer zips the directory contents"


def test_archive_name_matches_hacs_declaration() -> None:
    """HACS downloads the asset named in hacs.json."""
    hacs = json.loads(HACS_PATH.read_text(encoding="utf-8"))

    assert hacs["zip_release"] is True
    assert hacs["filename"] == f"{INTEGRATION_DIR.name}.zip"


def test_archive_contains_the_compiled_module_at_the_root(tmp_path: Path) -> None:
    """The compiled module must be a member, at the root, byte-identical to the committed one."""
    archive = _build_archive(tmp_path)
    shipped = (INTEGRATION_DIR / UI_BUNDLE_RELATIVE_PATH).read_bytes()

    with zipfile.ZipFile(archive) as zf:
        members = set(zf.namelist())
        # zip stores the directory walk from "./", so members look like "./www/...".
        member = next((name for name in members if Path(name).as_posix().lstrip("./") == UI_BUNDLE_RELATIVE_PATH.as_posix() and not name.endswith("/")), None)
        assert member is not None, f"{UI_BUNDLE_RELATIVE_PATH} missing from the archive; members: {sorted(members)}"
        assert zf.read(member) == shipped, "Archived module differs from the committed one"
        # The integration is installed from the archive root, not from a custom_components/ prefix.
        assert not any(name.startswith(("custom_components/", "./custom_components/")) for name in members)


def test_archive_contains_everything_the_integration_loads(tmp_path: Path) -> None:
    """A member missing from the zip only shows up as a broken install on the user's instance."""
    archive = _build_archive(tmp_path)
    required = {path.name for path in INTEGRATION_DIR.glob("*.py")} | {"manifest.json", "strings.json"}

    with zipfile.ZipFile(archive) as zf:
        roots = {Path(name).as_posix().lstrip("./").split("/")[0] for name in zf.namelist()}

    missing = required - roots
    assert not missing, f"Integration files missing from the archive: {sorted(missing)}"
    assert "translations" in roots, "translations/ missing from the archive"
    assert "www" in roots, "www/ missing from the archive"
    assert "brand" in roots, "brand/ missing from the archive"


def test_archive_module_hash_is_stable(tmp_path: Path) -> None:
    """Two packs of the same sources must yield the same module, so releases are reproducible."""
    first = _build_archive(tmp_path / "a")
    second = _build_archive(tmp_path / "b")

    hashes = []
    for archive in (first, second):
        with zipfile.ZipFile(archive) as zf:
            member = next(name for name in zf.namelist() if Path(name).as_posix().lstrip("./") == UI_BUNDLE_RELATIVE_PATH.as_posix() and not name.endswith("/"))
            hashes.append(_sha256(zf.read(member)))

    assert hashes[0] == hashes[1]
    assert hashes[0] == _sha256((INTEGRATION_DIR / UI_BUNDLE_RELATIVE_PATH).read_bytes())
