from app import challenge, export, rules
from tests.conftest import NOW, make_item


def build(cfg, ledger, tmp_path):
    path = tmp_path / "CALENDAR.md"
    export.write_calendar(cfg, ledger, challenge.build(cfg, ledger, NOW), rules.compute(cfg, ledger, NOW),
                          path=path, now=NOW)
    return path.read_text(encoding="utf-8")


def section(text, name):
    after = text.split(f"## {name}\n", 1)[1]
    return after.split("\n## ", 1)[0]


def test_sections_in_order_and_header(cfg, ledger, tmp_path):
    text = build(cfg, ledger, tmp_path)
    heads = [l for l in text.splitlines() if l.startswith("## ")]
    assert heads == ["## Challenge", "## Next 7 days", "## Ready, no slot", "## Posted, last 14 days", "## Warnings"]
    assert "Generated Sun 15 Nov, 10:00 AM IST." in text
    assert "Do not edit; change things in the app." in text
    assert "day 3 of 100" in section(text, "Challenge")


def test_next_7_days_table_has_both_times_and_folder(cfg, ledger, tmp_path):
    make_item(ledger, "next-word", "short", "S10-x", status="scheduled", at="2026-11-15T17:00:00-05:00",
              title="The | Short", src_dir="D:/yt/S10-x", confirmed=False)  # Sun 5 PM ET = Mon 16 Nov 3:30 AM IST
    make_item(ledger, "felt-sense", "reel", "2026-11-14_a", status={"instagram": ("planned", "2026-11-15T18:00:00+05:30")},
              title="Reel A", src_dir="D:/studio/a")
    rows = section(build(cfg, ledger, tmp_path), "Next 7 days").strip().splitlines()
    assert rows[0].startswith("| When (IST) | When (platform zone)")
    body = rows[2:]
    assert len(body) == 2
    assert "Sun 15 Nov, 6:00 PM IST" in body[0] and "Reel A" in body[0] and "planned" in body[0]
    assert "Mon 16 Nov, 3:30 AM IST" in body[1] and "ET: " not in body[1]
    assert "Sun 15 Nov, 5:00 PM ET" in body[1]
    assert "The / Short" in body[1] and "(not confirmed)" in body[1] and "D:\\yt\\S10-x" in body[1]


def test_next_7_days_excludes_far_future_and_ready(cfg, ledger, tmp_path):
    make_item(ledger, "felt-sense", "reel", "2026-11-14_far", status="planned", at="2026-12-20T09:00:00+05:30")
    make_item(ledger, "felt-sense", "reel", "2026-11-14_ready", status="ready")
    assert "Nothing planned" in section(build(cfg, ledger, tmp_path), "Next 7 days")


def test_ready_no_slot_per_channel(cfg, ledger, tmp_path):
    make_item(ledger, "felt-sense", "reel", "2026-11-14_r1", status="ready", title="Reel R1", src_dir="D:/s/r1")
    make_item(ledger, "next-word", "short", "S11-r", status="ready", title="Short R", src_dir="D:/n/s11")
    make_item(ledger, "next-word", "short", "S12-making", status="making")
    make_item(ledger, "felt-sense", "reel", "2026-11-14_gone", status="ready", missing=True, title="Gone")
    text = section(build(cfg, ledger, tmp_path), "Ready, no slot")
    assert "### Felt Sense" in text and "### Next Word" in text
    assert "- Reel R1 (Instagram, YouTube Shorts): D:\\s\\r1" in text
    assert "Short R" in text and "S12" not in text and "Gone" not in text


def test_posted_last_14_days_with_link(cfg, ledger, tmp_path):
    it = make_item(ledger, "felt-sense", "reel", "2026-11-12_p", status={"instagram": ("posted", "2026-11-13T17:30:00+05:30")},
                   title="Posted One")
    it["posts"]["instagram"]["url"] = "https://instagram.com/reel/abc"
    make_item(ledger, "felt-sense", "reel", "2026-10-01_old", status={"instagram": ("posted", "2026-10-01T09:00:00+05:30")},
              title="Too Old")
    text = section(build(cfg, ledger, tmp_path), "Posted, last 14 days")
    assert "Posted One" in text and "https://instagram.com/reel/abc" in text and "Too Old" not in text
    assert "Fri 13 Nov, 5:30 PM" in text


def test_warnings_listed_errors_first(cfg, ledger, tmp_path):
    make_item(ledger, "felt-sense", "reel", "2026-11-14_o", status={"instagram": ("scheduled", "2026-11-14T18:00:00+05:30")})
    text = section(build(cfg, ledger, tmp_path), "Warnings")
    lines = [l for l in text.splitlines() if l.startswith("- [")]
    assert lines and lines[0].startswith("- [error]")
    levels = [l.split("]")[0] for l in lines]
    assert levels == sorted(levels, key=lambda l: {"- [error": 0, "- [warn": 1, "- [info": 2}[l])


def test_no_warnings_sentence(cfg, ledger, tmp_path):
    path = tmp_path / "c.md"
    export.write_calendar(cfg, ledger, challenge.build(cfg, ledger, NOW), [], path=path, now=NOW)
    assert "No warnings." in path.read_text(encoding="utf-8")


def test_write_is_atomic_and_overwrites(cfg, ledger, tmp_path):
    path = tmp_path / "CALENDAR.md"
    path.write_text("old", encoding="utf-8")
    build(cfg, ledger, tmp_path)
    assert path.read_text(encoding="utf-8").startswith("# Content calendar")
    assert not (tmp_path / "CALENDAR.md.tmp").exists()


def test_without_a_path_a_test_run_leaves_the_real_file_alone(cfg, ledger):
    before = export.DEFAULT_PATH.read_bytes() if export.DEFAULT_PATH.exists() else None
    export.write_calendar(cfg, ledger, challenge.build(cfg, ledger, NOW), [])
    after = export.DEFAULT_PATH.read_bytes() if export.DEFAULT_PATH.exists() else None
    assert before == after
