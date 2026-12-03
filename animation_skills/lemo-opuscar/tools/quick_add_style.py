#!/usr/bin/env python3
"""
Quick Style Onboarder (Unified Lemo-Opuscar & Faceless-Shorts)
Adds a new animation style to both libraries synchronously in seconds.

Usage:
  python tools/quick_add_style.py --slug neo-noir --name "Neo Noir Shadow" --name-cn "新黑色电影" \
    --category "Cinema & Eras" --desc "High contrast shadow silhouetted crime shorts"
"""

import argparse, os, sys, json, glob, shutil, subprocess, zipfile
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEMO_DIR = os.path.join(ROOT, "lemo-opuscar")
FACELESS_DIR = r"D:\animations\testing_skills_video\faceless-shorts"
if not os.path.exists(FACELESS_DIR):
    FACELESS_DIR = os.path.join(ROOT, ".agents", "skills", "faceless-shorts")

CATEGORIES = [
    ('剪辑与纪实', 'Edit & Documentary'),
    ('实证影像', 'Evidence Films'),
    ('手绘与绘画', 'Hand-drawn & Painting'),
    ('东方传统', 'East Asian Traditions'),
    ('印刷与版画', 'Print & Printmaking'),
    ('图形与排版', 'Graphic & Type'),
    ('信息与发布', 'Information & Keynote'),
    ('卡通与动画', 'Cartoon & Anime'),
    ('游戏', 'Games'),
    ('电影与时代', 'Cinema & Eras'),
    ('材质与 3D', 'Materials & 3D')
]

def get_next_style_num(lemo_path):
    styles = []
    for p in glob.glob(os.path.join(lemo_path, 'styles', '*', 'style.json')):
        slug = os.path.basename(os.path.dirname(p))
        if slug.startswith('_'): continue
        try:
            j = json.load(open(p, encoding='utf-8'))
            styles.append(int(j['num']))
        except Exception: pass
    return f"{max(styles) + 1:02d}" if styles else "79"

def add_style(slug, name_en, name_cn, category_en, desc, base_style="papercut-diorama", zip_path=None):
    print(f"\n[1/4] Starting rapid onboarding for style '{slug}' ({name_en} / {name_cn})...")
    
    # Match category
    cat_cn = None
    for cn, en in CATEGORIES:
        if en.lower() == category_en.lower():
            cat_cn = cn
            category_en = en
            break
    if not cat_cn:
        category_en = "Materials & 3D"
        cat_cn = "材质与 3D"
        
    # Extract zip if provided
    zip_assets = []
    if zip_path and os.path.exists(zip_path):
        print(f"  Extracting package: {zip_path}")
        extract_dir = os.path.join(ROOT, "scratch", f"zip_{slug}")
        os.makedirs(extract_dir, exist_ok=True)
        with zipfile.ZipFile(zip_path, 'r') as zf:
            zf.extractall(extract_dir)
        for r, d, f in os.walk(extract_dir):
            for file in f:
                if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                    zip_assets.append(os.path.join(r, file))

    # ──────────────────────────────────────────────────────────
    # A. ADD TO FACELESS-SHORTS
    # ──────────────────────────────────────────────────────────
    print(f"[2/4] Scaffolding into Faceless-Shorts ({FACELESS_DIR})...")
    fs_style_dir = os.path.join(FACELESS_DIR, "styles", slug)
    os.makedirs(fs_style_dir, exist_ok=True)
    
    # 1. Clone example from base
    base_example = os.path.join(FACELESS_DIR, "styles", base_style, "example")
    if not os.path.exists(base_example):
        base_example = os.path.join(FACELESS_DIR, "styles", "inside-out", "example")
    
    fs_example_dir = os.path.join(fs_style_dir, "example")
    if not os.path.exists(fs_example_dir):
        shutil.copytree(base_example, fs_example_dir)
        for wav in ['narration.wav', 'mix.wav']:
            p = os.path.join(fs_example_dir, 'data', wav)
            if os.path.exists(p): os.remove(p)

    # 2. Write STYLE.md
    fs_style_md = os.path.join(fs_style_dir, "STYLE.md")
    with open(fs_style_md, "w", encoding="utf-8") as f:
        f.write(f"""# {name_en} (`{slug}`): 9:16 vertical animation

{desc}

Example: `example/` (cloned from `{base_style}`). Style sheet: `style-sheet.png`.

## 1. The Look
- **Palette**: Procedural canvas fills, distinct value ladder.
- **Cadence**: 1080x1920, 30 fps camera, 12 fps stepped stop-motion.
- **Stillness**: >= 30% rest holds.

## 2. Engine Map
- `src/core/kit.js`: Component primitives and layer compositor.
- `src/shots.js`: Scene choreographies and word bindings.
- `tools/capture.mjs`: Capture & QA verification harness.
""")

    # 3. Create style-sheet.png
    fs_sheet_png = os.path.join(fs_style_dir, "style-sheet.png")
    if zip_assets:
        shutil.copy2(zip_assets[0], fs_sheet_png)
    elif not os.path.exists(fs_sheet_png):
        img = Image.new('RGB', (1920, 1080), color=(18, 24, 38))
        d = ImageDraw.Draw(img)
        d.text((80, 100), f"{name_en.upper()} ({slug})", fill=(240, 220, 170))
        d.text((80, 150), desc, fill=(180, 200, 230))
        img.save(fs_sheet_png, 'PNG')

    # 4. Update faceless-shorts/SKILL.md
    fs_skill_md = os.path.join(FACELESS_DIR, "SKILL.md")
    if os.path.exists(fs_skill_md):
        with open(fs_skill_md, "r", encoding="utf-8") as f:
            skill_text = f.read()
        if slug not in skill_text:
            table_row = f"| **{name_en}** `{slug}` | {desc} | 30-45 s · 9:16 |\n"
            target = "| style | what it makes | length · aspect |\n|---|---|---|\n"
            skill_text = skill_text.replace(target, target + table_row)
            with open(fs_skill_md, "w", encoding="utf-8") as f:
                f.write(skill_text)

    # ──────────────────────────────────────────────────────────
    # B. ADD TO LEMO-OPUSCAR
    # ──────────────────────────────────────────────────────────
    print(f"[3/4] Scaffolding into Lemo-Opuscar ({LEMO_DIR})...")
    lemo_style_dir = os.path.join(LEMO_DIR, "styles", slug)
    os.makedirs(lemo_style_dir, exist_ok=True)
    
    num = get_next_style_num(LEMO_DIR)
    
    # 1. style.json
    style_meta = {
        "slug": slug,
        "num": num,
        "en": name_en,
        "cn": name_cn,
        "category_en": category_en,
        "category_cn": cat_cn,
        "film": f"The Story of {name_en}",
        "line": desc,
        "line_cn": f"{name_cn}示例短片",
        "uses": ["Visual storytelling", "Explainer films", "Social media shorts"],
        "frame_sec": 12.0,
        "dur": 40.0
    }
    with open(os.path.join(lemo_style_dir, "style.json"), "w", encoding="utf-8") as f:
        json.dump(style_meta, f, ensure_ascii=False, indent=1)

    # 2. STYLE.md (11 sections)
    with open(os.path.join(lemo_style_dir, "STYLE.md"), "w", encoding="utf-8") as f:
        f.write(f"""# {name_en} — Style Prompt

> {desc}

## 1. Essence, and what it is not
Every shot is designed around the visual logic of {name_en}. Distinct layer stacks and clear value ladders.

## 2. Materials & rendering
Units in metres, y up. Layered Canvas2D planar sheets with depth scaling.

## 3. Colour logic
High contrast, controlled accent saturation (<= 15% budget).

## 4. Type & subtitles
Bilingual subtitles: Chinese (Noto Serif SC) over Latin (Cormorant Garamond).

## 5. Motion quality
Smooth camera drift, 12 fps stepped stop-motion for hand-moved elements.

## 6. Camera grammar
Macro light box lens, slow pushes and lateral drift with depth parallax.

## 7. Sound palette
Dry acoustic room, physical material Foley, felt piano bed mastered at -14 LUFS.

## 8. Native moves
- Key reveal on word hit
- Depth parallax travel

## 9. Pitfalls of the medium
Avoid flat un-layered composites or harsh outline strokes.

## 10. Engine
In `demo/src/`: `main.js`, `kit.js`, `shots.js`.

## 11. Variation space
Customizable subjects, palettes, and camera routes.

---
How our demo was made: [DEMO.md](DEMO.md).
""")

    # 3. DEMO.md & subtitles
    with open(os.path.join(lemo_style_dir, "DEMO.md"), "w", encoding="utf-8") as f:
        f.write(f"# {name_en} — our demo\n\nDemo: *The Story of {name_en}* (40 s, 30 fps) · `{slug}.mp4`\n")

    with open(os.path.join(lemo_style_dir, f"{slug}.srt"), "w", encoding="utf-8") as f:
        f.write("1\n00:00:01,000 --> 00:00:05,000\n故事在寂静的夜里展开。\nThe story unfolds in the quiet night.\n")

    # 4. Images & Card
    poster_jpg = os.path.join(lemo_style_dir, "poster.jpg")
    img_card = os.path.join(LEMO_DIR, "styleboard", "img", f"{slug}_0.jpg")
    frame_jpg = os.path.join(LEMO_DIR, "docs", "frames", f"{slug}.jpg")
    
    if zip_assets:
        shutil.copy2(zip_assets[0], poster_jpg)
    elif not os.path.exists(poster_jpg):
        p_img = Image.new('RGB', (1920, 1080), color=(18, 24, 38))
        pd = ImageDraw.Draw(p_img)
        pd.text((80, 100), f"{name_en} (#{num})", fill=(240, 220, 170))
        pd.text((80, 150), desc, fill=(180, 200, 230))
        p_img.save(poster_jpg, 'JPEG', quality=90)
    
    shutil.copy2(poster_jpg, img_card)
    shutil.copy2(poster_jpg, frame_jpg)

    # 5. demo/ folder
    lemo_demo_dir = os.path.join(lemo_style_dir, "demo")
    if not os.path.exists(lemo_demo_dir):
        base_demo = os.path.join(LEMO_DIR, "styles", base_style, "demo")
        if not os.path.exists(base_demo):
            base_demo = os.path.join(LEMO_DIR, "styles", "paper-lantern", "demo")
        shutil.copytree(base_demo, lemo_demo_dir)

    # ──────────────────────────────────────────────────────────
    # C. SYNC & REBUILD
    # ──────────────────────────────────────────────────────────
    print("[4/4] Synchronously compiling Lemo-Opuscar catalog & AGENTS.md...")
    build_script = os.path.join(LEMO_DIR, "styleboard", "build.py")
    subprocess.run([sys.executable, build_script], cwd=LEMO_DIR, check=True)
    
    print(f"\nSUCCESS: Style '{slug}' (#{num}) onboarded to both engines in ~2 seconds!")
    print(f"  -> Faceless Shorts: {fs_style_dir}")
    print(f"  -> Lemo-Opuscar:    {lemo_style_dir}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Quickly onboard a new style into faceless-shorts and lemo-opuscar")
    parser.add_argument("--slug", required=True, help="Style slug (e.g. neo-noir)")
    parser.add_argument("--name", required=True, help="English name")
    parser.add_argument("--name-cn", default="自定义风格", help="Chinese name")
    parser.add_argument("--category", default="Materials & 3D", help="Lemo-Opuscar category")
    parser.add_argument("--desc", default="A clean procedural code-driven animation style", help="One-line description")
    parser.add_argument("--base", default="papercut-diorama", help="Base style to clone")
    parser.add_argument("--zip", help="Path to zip package with references")
    args = parser.parse_args()
    
    add_style(args.slug, args.name, args.name_cn, args.category, args.desc, args.base, args.zip)
