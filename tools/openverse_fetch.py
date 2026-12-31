"""Fetch a small batch of Freesound CC0 sound effects through the Openverse API.

Usage: python -I openverse_fetch.py <out_dir> "whoosh" "paper rustle" ... [--n 5]
Anonymous API (about 20 requests/min, 200/day): small targeted batches only, no bulk scraping.
Writes <out_dir>/<query>/NN_<title>.<ext> and <out_dir>/manifest.json with licence, creator and Freesound page.
Openverse does not verify licences: check each file's Freesound page before monetised use.
Made using Openverse; not endorsed or certified by Openverse.
"""
import json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

API = "https://api.openverse.org/v1/audio/"
UA = {"User-Agent": "local-sfx-fetch/0.1"}


def get(url, timeout=30):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout)


def main():
    args = sys.argv[1:]
    n = 5
    if "--n" in args:
        i = args.index("--n"); n = int(args[i + 1]); del args[i:i + 2]
    out, queries = Path(args[0]), args[1:]
    out.mkdir(parents=True, exist_ok=True)
    mpath = out / "manifest.json"
    manifest = json.loads(mpath.read_text(encoding="utf-8")) if mpath.exists() else []
    for q in queries:
        params = {"q": q, "source": "freesound", "license": "cc0", "page_size": 20}
        data = json.load(get(API + "?" + urllib.parse.urlencode(params)))
        results = [r for r in data.get("results", []) if r.get("license") == "cc0" and r.get("url")]
        print(f"## {q}: {data.get('result_count')} found, taking {min(n, len(results))}")
        qdir = out / re.sub(r"\W+", "-", q).strip("-")
        qdir.mkdir(exist_ok=True)
        for k, r in enumerate(results[:n], 1):
            ext = (r.get("filetype") or Path(urllib.parse.urlparse(r["url"]).path).suffix.lstrip(".") or "mp3").lower()
            name = f"{k:02d}_{re.sub(r'[^a-z0-9]+', '-', (r.get('title') or 'sound').lower()).strip('-')[:40]}.{ext}"
            dest = qdir / name
            try:
                dest.write_bytes(get(r["url"], timeout=60).read())
            except Exception as e:
                print("  skip", r.get("title"), e); continue
            dur = (r.get("duration") or 0) / 1000
            print(f"  {dest.name}  {dur:.1f}s  by {r.get('creator')}")
            manifest.append({"query": q, "file": str(dest.relative_to(out)).replace("\\", "/"), "title": r.get("title"),
                             "duration_s": dur, "license": r.get("license"), "license_version": r.get("license_version"),
                             "creator": r.get("creator"), "freesound_page": r.get("foreign_landing_url"),
                             "openverse_id": r.get("id"), "licence_checked_on_freesound": False})
            time.sleep(1)
        time.sleep(4)
    mpath.write_text(json.dumps(manifest, indent=1, ensure_ascii=False), encoding="utf-8")
    print("manifest:", mpath)


if __name__ == "__main__":
    main()
