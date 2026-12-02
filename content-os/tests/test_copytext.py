from app import copytext
from tests.conftest import make_item
from tests.helpers_b import engines, probe_cache  # noqa: F401


def fs_item(folder, copy_file="caption.txt", channel="felt-sense"):
    it = {"channel": channel, "source": {"dir": str(folder), "copy_file": copy_file}}
    return it


def write(folder, name, text):
    folder.mkdir(parents=True, exist_ok=True)
    (folder / name).write_text(text, encoding="utf-8")
    return folder


def fields(res):
    return {f["key"]: f["text"] for f in res["fields"]}


def test_instagram_fields_have_no_sources(engines):
    _, studio_root, _ = engines
    res = copytext.get_fields(fs_item(studio_root / "videos/new/2026-11-14_alpha-one"), "instagram")
    f = fields(res)
    assert list(f) == ["title", "caption"] and res["problem"] is None
    assert f["title"] == "People Can Only Give You What They Have"
    assert f["caption"].startswith("People can only give you what they have")
    assert f["caption"].endswith("#feltsense #empath #selfworth")
    assert "Sources" not in f["caption"] and "example.com" not in f["caption"]
    assert "\n\nSave this for the day" in f["caption"]  # paragraphs kept


def test_sources_block_is_returned_as_reference(engines):
    _, studio_root, _ = engines
    res = copytext.get_fields(fs_item(studio_root / "videos/new/2026-11-14_alpha-one"), "instagram")
    assert res["reference"].startswith("Sources:") and "https://example.com/a" in res["reference"]


def test_sources_heading_ignores_case_and_spaces(tmp_path):
    folder = write(tmp_path / "x", "caption.txt", "T\n\nBody\n\n  SOURCES:  \n- a\n")
    res = copytext.get_fields(fs_item(folder), "instagram")
    assert fields(res)["caption"] == "Body" and "- a" in res["reference"]


def test_a_line_that_only_starts_with_sources_is_not_the_block(tmp_path):
    folder = write(tmp_path / "x", "caption.txt", "T\n\nSources: my own thoughts\nmore\n")
    assert "Sources: my own thoughts" in fields(copytext.get_fields(fs_item(folder), "instagram"))["caption"]


def test_no_sources_block_reference_is_none(tmp_path):
    folder = write(tmp_path / "x", "caption.txt", "\n\nTitle Here\n\n\nBody text\n\n\n")
    res = copytext.get_fields(fs_item(folder), "instagram")
    assert res["reference"] is None and fields(res) == {"title": "Title Here", "caption": "Body text"}


def test_youtube_fields_and_title_cut_at_word_boundary(tmp_path):
    long_title = " ".join(["word"] * 40)  # 199 characters
    folder = write(tmp_path / "x", "caption.txt", f"{long_title}\n\nThe body\n")
    res = copytext.get_fields(fs_item(folder), "youtube")
    f = fields(res)
    assert list(f) == ["title", "description"] and f["description"] == "The body"
    assert len(f["title"]) <= 100 and f["title"] == " ".join(["word"] * 20)
    assert not f["title"].endswith(" ")


def test_short_title_is_not_cut(tmp_path):
    folder = write(tmp_path / "x", "caption.txt", "x" * 100 + "\n\nbody")
    assert len(fields(copytext.get_fields(fs_item(folder), "youtube"))["title"]) == 100


def test_missing_caption_gives_problem(tmp_path):
    res = copytext.get_fields(fs_item(tmp_path, copy_file=None), "instagram")
    assert res == {"fields": [], "reference": None, "problem": "No caption file in this folder"}
    res = copytext.get_fields(fs_item(tmp_path, copy_file="caption.txt"), "instagram")  # named but not on disk
    assert res["problem"] == "No caption file in this folder" and res["fields"] == []


def test_upload_md_fields(engines):
    _, _, nw = engines
    res = copytext.get_fields(fs_item(nw / "videos/shorts/S01-one", "upload.md", "next-word"), "youtube")
    f = fields(res)
    assert list(f) == ["title", "description", "pinned_comment", "related_video"]
    assert f["title"] == "First Short Title #shorts"  # the (brand names...) note is cut
    assert f["pinned_comment"] == "What would you do? 🔥"
    assert f["related_video"] == ""  # "none"
    assert res["reference"] is None


def test_upload_md_multi_paragraph_description(engines):
    _, _, nw = engines
    f = fields(copytext.get_fields(fs_item(nw / "videos/shorts/S01-one", "upload.md", "next-word"), "youtube"))
    assert f["description"] == ("First paragraph of the description.\n\n"
                                "Second paragraph with a link: https://example.com\n"
                                "- a bullet that is part of the text\n\n"
                                "#nextword #shorts")  # indent removed, blank lines kept, stops at the next label


def test_upload_md_related_video_and_none_any_case(tmp_path):
    folder = write(tmp_path / "x", "upload.md", "- **Title:** T\n- **Related video:** S13, S14\n")
    assert fields(copytext.get_fields(fs_item(folder, "upload.md", "next-word"), "youtube"))["related_video"] == "S13, S14"
    folder = write(tmp_path / "y", "upload.md", "- **Title:** T\n- **Related video:** NONE\n")
    assert fields(copytext.get_fields(fs_item(folder, "upload.md", "next-word"), "youtube"))["related_video"] == ""


def test_upload_md_missing_labels_give_empty_fields(tmp_path):
    folder = write(tmp_path / "x", "upload.md", "# just a heading\n\nnothing else\n")
    res = copytext.get_fields(fs_item(folder, "upload.md", "next-word"), "youtube")
    assert res["problem"] is None and set(fields(res).values()) == {""}


def test_upload_md_plain_label_shape_without_bullets(tmp_path):
    text = ("**Title:** Plain Title #shorts\n\n**Description:**\nLine one\nLine two\n\nLine four\n\n"
            "**Pinned comment:** pin me\n")
    folder = write(tmp_path / "x", "upload.md", text)
    f = fields(copytext.get_fields(fs_item(folder, "upload.md", "next-word"), "youtube"))
    assert f["title"] == "Plain Title #shorts" and f["pinned_comment"] == "pin me"
    assert f["description"] == "Line one\nLine two\n\nLine four"


def test_upload_md_missing_file_problem(tmp_path):
    res = copytext.get_fields(fs_item(tmp_path, copy_file=None, channel="next-word"), "youtube")
    assert res["fields"] == [] and "upload.md" in res["problem"]
