"""Shared helpers for the Job B tests: a writable copy of the fake engine trees."""
import copy
import json
import shutil
from pathlib import Path

import pytest

from app import probe

FIXTURES = Path(__file__).resolve().parent / "fixtures"


@pytest.fixture(autouse=True)
def probe_cache(tmp_path, monkeypatch):
    """Keep the ffprobe cache out of the real data folder."""
    monkeypatch.setattr(probe, "CACHE_PATH", tmp_path / "probe-cache" / "probe.json")


@pytest.fixture
def engines(tmp_path, cfg):
    """(config, studio_root, nextword_root): a private copy of tests/fixtures, config pointed at it."""
    base = tmp_path / "fx"
    studio, nw = base / "studio", base / "ytvideos"
    shutil.copytree(FIXTURES / "studio", studio)
    shutil.copytree(FIXTURES / "ytvideos", nw)
    c = copy.deepcopy(cfg)
    c["channels"]["felt-sense"]["root"] = str(studio)
    c["channels"]["next-word"]["root"] = str(nw)
    return c, studio, nw


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))
