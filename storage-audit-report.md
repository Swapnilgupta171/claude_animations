# Windows Storage, Security and Organization Audit

**Machine:** Lenovo laptop, Windows 11 Home Single Language (build 26300), 15.7 GB RAM, one 477 GB NVMe SSD (WD PC SN740)
**Source data:** WinDirStat export `D:\downloads\st1.csv` (3.28 M rows, snapshot taken 2026-12-21 12:03 UTC) plus read-only live checks run on 2026-12-21
**Mode:** read-only audit. Nothing was deleted, moved, changed or executed. Every action below is a proposal that needs your approval.

Legend: **[V]** verified on the live machine or exactly in the CSV. **[E]** estimate. **[A]** assumption or not verifiable from the data I have.

---

## 1. Executive summary

1. **The urgent problem is drive C:, not D:.** C: has **7.8 GB free of 181.7 GB (4.3%)** [V]. Windows needs roughly 10-15 GB of headroom for cumulative updates, servicing and pagefile growth. This is the item most likely to cause update failures and slowdowns.
2. **Your Telegram cleanup worked and is verified.** The live folder now holds 294 files / 16.34 GB with 0 files over 1 GB. That equals the CSV's "files under 1 GB" portion exactly (16.34 GB), so 60.55 GB was removed [V]. D: went from about 1 GB free at scan time (D: used 291.88 GB in the CSV) to **61.2 GB free (20.9%)** [V]. I will not recommend deleting those files again.
3. **About 17 GB can be recovered on C: with low-risk (GREEN) actions**, which would lift free space from 7.8 GB to roughly 25 GB [E]. Another 15-20 GB is available behind manual decisions (YELLOW/ORANGE).
4. **C: and D: are two partitions of the same physical SSD** [V]. They share one drive's failure risk. **You currently have no backup that I can see** [A]; partitions are not backups.
5. **Security: nothing is confirmed malicious**, and I did not declare any file malicious. Real, fixable exposures: 5 `.env` files inside OneDrive-synced Desktop folders (secrets likely uploaded to the cloud), `.codex\auth.json` and similar token stores, 9 Chrome profiles plus 123 leftover automation-browser temp profiles, an unsolicited `.apk` in the Telegram folder, about 10 GB of old installers whose signatures should be checked, and no full Defender scan on record.
6. **D: is healthy but holds heavy regenerable data** (about 17.7 GB of `node_modules`, 10 GB of virtual environments, 16.5 GB of `.cache` under `cluade-animations`) and several duplicate project copies.

---

## 2. Current storage health assessment

| Item | Finding | Status |
|---|---|---|
| Physical disk | WD PC SN740 512 GB NVMe, Windows reports Healthy / OK [V] | Good |
| SMART detail (wear, errors, temperature) | Needs an elevated session; access was denied [V] | **Not verified** |
| TRIM | Enabled for NTFS and ReFS [V] | Good |
| C: free space | 7.8 GB of 181.7 GB (4.3%) [V] | **Critical** |
| D: free space | 61.2 GB of 293 GB (20.9%) [V] | Acceptable |
| Pagefile | 10.0 GB, system-managed, currently using 114 MB [V] | Fine; see Phase 3 option |
| Hibernation | `hiberfil.sys` is absent from the report [V] | Already off, nothing to reclaim |
| Defender | Real-time protection on, signatures updated 2026-12-21, quick scan done today, **no full scan recorded** [V] | Run a full scan |
| BitLocker / device encryption | Needs admin to query [V] | **Not verified** |
| Startup entries (Run keys) | Edge auto-launch x2, OneDrive, Lenovo Vantage toolbar, Notion Calendar, SecurityHealth [V] | Nothing suspicious in these keys |

Performance note: a nearly full C: causes slower Windows Update, failed servicing and a pagefile that cannot grow. It is **not** evidence of malware or drive failure. Do not read the 4% figure as either.

---

## 3. Drive-wise and folder-wise breakdown (snapshot values, physical size)

### C: 177.85 GB used at scan (174 GB used now)

| Folder | Size | Notes |
|---|---|---|
| `C:\Users\Lenovo` | 90.37 GB | See below |
| `C:\Windows` | 34.59 GB | WinSxS 16.74, System32 8.48, SystemApps 1.59, Installer 1.48, assembly 1.21, SoftwareDistribution 1.20 |
| `C:\Program Files` | 27.93 GB | WindowsApps 16.44, Microsoft Office 4.16, Common Files (Adobe) 1.76, Brave 1.04 |
| `C:\pagefile.sys` | 10.02 GB | System-managed |
| `C:\Program Files (x86)` | 9.62 GB | Microsoft Edge/EdgeCore/Copilot/WebView 7.95 |
| `C:\ProgramData` | 2.67 GB | Lenovo 1.54, Defender 0.44 |
| `C:\Drivers` | 2.44 GB | Lenovo factory driver set, dated 2023-08-30 |

Inside `C:\Users\Lenovo` (90.37 GB):

| Folder | Size | Main contents |
|---|---|---|
| `AppData` | 70.80 GB | Local ≈ 58.5, Roaming ≈ 7, rest in other sub-folders |
| `AppData\Local\Google` | 12.68 GB | Chrome: 9 profiles, 3.98 GB on-device AI model, about 5 GB of Cache/Code Cache |
| `AppData\Local\Packages` | 8.74 GB | Clipchamp 4.19, Telegram 1.07, Teams 0.91, Codex 0.58 |
| `AppData\Local\Claude-Data` | 8.65 GB | Claude app VM bundle (7.8 GB) |
| `AppData\Local\Programs` | 7.08 GB | Ollama 2.76, VS Code 2.02, Antigravity IDE 1.12 |
| `AppData\Local\Temp` | 6.23 GB | 123 `fs-chrome-*` folders = 4.44 GB, loose files 0.70 GB |
| `AppData\Local\hermes`, `uv` | 3.64 / 3.50 GB | An agent app with its own git/venv/node_modules; the uv package cache |
| `AppData\Roaming\npm` | 3.06 GB | `omniroute` 2.62, `@openai/codex` 0.42 |
| `OneDrive` | 4.00 GB | 169,595 files; Desktop alone has 165,712 files |
| `.gemini` | 3.90 GB | Antigravity data, browser recordings, backups |
| `.cache`, `.gradle`, `.codex`, `.claude` | 2.42 / 1.81 / 1.37 / 1.36 GB | Tool caches and tool state |

### D: 291.88 GB used at scan (231.8 GB used now)

| Folder | Size at scan | Character |
|---|---|---|
| `D:\cluade-animations` | 106.28 GB | **Active work** (changed today): brand-channel videos 37.2, insta-animation 21.2, `.cache` 16.5, studio 11.4, tools 4.7 |
| `D:\downloads` | 100.21 GB | Telegram 76.89 (now 16.34), loose files 22.51, 2 projects with `node_modules` |
| `D:\search it , filter it` | 34.47 GB | Old personal/academic archive: phone gallery backup 9.5, `old\video` 6.0, duplicate chatbot projects 3.65 |
| `D:\ytvideos` | 27.96 GB | Active video pipeline: videos 11.9, `.cache` 4.6, engine3d 4.3, archive 4.3 |
| `D:\music`, `development`, `animations`, `tmp`, `testing_ytideos`, `Felt-Sense-Designs`, `sih`, others | 2.0-2.8 GB each | Mixed |

Current D:\downloads is about 39.7 GB [E: 100.21 − 60.55].

Caveat on all size numbers: WinDirStat counts hard-linked files once per link unless "Ignore hard links" is on. Edge/EdgeCore/Copilot, uv-cache-to-venv copies and some WinSxS entries are likely hard links, so "duplicate" totals there are **not** recoverable space [A].

---

## 4. Assessment of the Telegram cleanup already performed

| Check | Result |
|---|---|
| Original `Telegram Desktop` folder | 76.89 GB, 321 files in the CSV [V] |
| Live folder now | 294 files, 16.34 GB, 0 files over 1 GB [V] |
| Space removed | 60.55 GB [V] |
| Effect on D: | about 1 GB free → 61.2 GB free [V] |

**What remains (live):** 23 `.mkv` (12.05 GB), 18 `.mp4` (3.17 GB), 133 PDFs (1.07 GB), plus small documents. 197 files / 15.84 GB are older than 90 days [V]. Oldest file: May 2024. No `.exe`, `.msi`, `.scr`, `.bat` or `.lnk` files are present [V].

**Remaining Telegram storage elsewhere**

| Location | Size | Type |
|---|---|---|
| `D:\downloads\Telegram Desktop` | 16.34 GB | Downloaded files (yours; Telegram will not recreate them) |
| `C:\Users\Lenovo\AppData\Local\Packages\TelegramMessengerLLP.TelegramDesktop_t4vj0pshhgkwm\...\Telegram Desktop UWP\tdata\user_data\media_cache` | 0.99 GB, 176 files | **Cache**: streamed media chunks. Safe to clear from inside Telegram |
| `...\tdata` (other files) | ≈ 0.08 GB | **Application data and authentication data** |
| `C:\Program Files\WindowsApps\TelegramMessengerLLP.TelegramDesktop_7.4.7.0...` | 0.24 GB | The app itself |

The many 8.0 MB files that look like duplicates in `media_cache` are chunks of different media; identical size does not mean identical content.

**The four kinds of Telegram data**

| Kind | What it is | Safe to delete? |
|---|---|---|
| Downloaded files | Files you saved to `D:\downloads\Telegram Desktop` | Your call; you are the only copy holder on this PC (Telegram's servers may still have them, but not forever) |
| Cached media | Temporary copies kept so chats load fast | Yes; re-downloaded on demand |
| Application data | Settings, emoji, drafts, local chat index in `tdata` | Not by hand; use the app's own clear-cache |
| Authentication data | Key files in `tdata` that equal a logged-in session | **Never delete or copy by hand**; never zip, upload or send `tdata`. Anyone with it can take over the account |

**Recommended Telegram settings** (labels may differ slightly in v7.4.7)
- *Settings → Advanced → Manage local storage*: cache limit 1-3 GB; keep media for 1 week to 1 month; clear cache now (this clears only `media_cache`).
- *Settings → Advanced → Automatic media download*: turn off auto-download of videos and files in all chat types, or cap at 10 MB; keep small photos only.
- *Settings → Advanced → Download path*: keep `D:\downloads\Telegram Desktop`, but treat it as an inbox with a 30-day sweep (Phase 5).
- Turn on Telegram's two-step verification and review *Settings → Privacy → Active sessions*.

**Hardening against what caused the 60 GB build-up:** large video files arrived automatically or by habit and were never reviewed. A monthly 10-minute sweep and a 30-day rule prevent a repeat.

---

## 5. Top storage optimization opportunities (no double counting)

Totals are grouped by drive. Items are listed once.

| # | Opportunity | Drive | Est. recoverable | Category |
|---|---|---|---|---|
| 1 | Temp folder (123 `fs-chrome-*` dirs, loose `.tmp` files) | C | 5-6 GB | GREEN |
| 2 | uv package cache | C | 3.5 GB | GREEN |
| 3 | Browser caches (Chrome ≈ 4.9 GB, Brave ≈ 0.65, Edge ≈ 0.5) | C | 5-6 GB (regrows) | GREEN |
| 4 | Left-over updater installers in `AppData\Local\*-updater` | C | ≈ 1.3 GB | GREEN |
| 5 | Raspberry Pi Imager download cache | C | 1.28 GB | GREEN |
| 6 | Windows Update download cache (Disk Cleanup) | C | 1.15 GB | GREEN |
| 7 | Crash dumps | C | 0.64 GB | GREEN |
| **Subtotal GREEN on C:** | | | **≈ 17 GB** | |
| 8 | Chrome on-device AI model `weights.bin` | C | 3.98 GB | YELLOW |
| 9 | Clipchamp local data (app reset) | C | 3.7-4.2 GB | ORANGE |
| 10 | Unused dev tools: `hermes` 3.64, global `omniroute` 2.62, Ollama 2.76 | C | up to 9 GB | ORANGE |
| 11 | OneDrive "Free up space" on Desktop/Camera Roll | C | up to 4 GB | YELLOW |
| 12 | `.gemini` browser recordings and `antigravity-backup` | C | 1.5-2 GB | ORANGE |
| 13 | DISM component cleanup | C | 1-3 GB [A] | GREEN (run analysis first) |
| 14 | Old GitHub Desktop version `app-3.4.9`, `.gradle` | C | 0.4 + 1.8 GB | YELLOW |
| 15 | Old installers in `D:\downloads` (exe/msi ≈ 10.05 GB, ISOs 9.86 GB) | D | 8-15 GB | YELLOW |
| 16 | `D:\search it , filter it` duplicates and old copies | D | 4-8 GB | YELLOW |
| 17 | Regenerable `node_modules`/venvs in inactive projects | D | 5-10 GB | YELLOW |
| 18 | Duplicate Antigravity IDE installs (2 extra on D:) | D | 2.16 GB | YELLOW |
| 19 | `D:\tmp`, `testing_ytideos`, `Felt-Sense-Designs\...\temp` | D | ≈ 4-5 GB | YELLOW |
| 20 | Old CSV scan exports in Downloads (`disc_cleaning.csv`, `stoarage_division map.csv`, and `st1.csv` after this audit) | D | 1.3 GB | GREEN once audit is done |

The Hugging Face model cache (`D:\cluade-animations\.cache\hf`, 6.74 GB) is only recoverable if you stop using those voice and speech models; I did not count it.

---

## 6. File and folder safety classification

Categories: GREEN safe with validated methods · YELLOW inspect first · ORANGE possibly important data · RED do not touch manually.

| Path | Size | Purpose | Cat. | Recommended action | Recoverable | Risk |
|---|---|---|---|---|---|---|
| `C:\Users\Lenovo\AppData\Local\Temp\fs-chrome-*` (123 dirs) | 4.44 GB | Leftover Chrome temp profiles from automation tools | GREEN | Close browsers/tools, delete folders older than 24 h (preview with `-WhatIf` first) | ≈ 4 GB | Low |
| `...\Local\Temp` loose files, `scoped_dir*` | ≈ 1.6 GB | General temp | GREEN | Same | ≈ 1.5 GB | Low |
| `C:\Users\Lenovo\AppData\Local\uv\cache` | 3.50 GB | Python package cache | GREEN | `uv cache clean` | 3.5 GB | Low (re-downloads) |
| `D:\cluade-animations\.cache\uv` | 3.04 GB | Same, on D: | GREEN | `uv cache clean` with that cache dir | 3.0 GB | Low |
| Chrome `Cache` and `Code Cache` (9 profiles) | ≈ 4.9 GB | Web cache | GREEN | Chrome → Clear browsing data → cached images and files | 4-5 GB | Low (slower first loads) |
| `AppData\Local\Raspberry Pi\Raspberry Pi Imager\cache` | 1.28 GB | `lastdownload.cache` OS image cache | GREEN | Delete | 1.28 GB | Low |
| `AppData\Local\*-updater\installer.exe`, `pending\` | ≈ 1.3 GB | Downloaded app installers | GREEN | Delete after confirming the apps run | 1.3 GB | Low |
| `C:\Windows\SoftwareDistribution\Download` | 1.15 GB | Windows Update download cache | GREEN | Settings → System → Storage → Temporary files → Windows Update Cleanup | 1.15 GB | Low |
| `AppData\Local\CrashDumps` | 0.64 GB | Premiere Pro, SnippingTool, OneDrive dumps | GREEN | Delete (dumps can contain memory contents) | 0.64 GB | Low |
| `C:\Windows\WinSxS` | 16.74 GB | Component store | **RED** | Never delete by hand. Run `DISM /AnalyzeComponentStore`, then `/StartComponentCleanup` | 1-3 GB [A] | Low if done with DISM |
| `C:\Windows\Installer` | 1.48 GB | MSI patch cache | **RED** | Leave alone; breaks uninstall/repair | 0 | High |
| `C:\Windows\System32\DriverStore` | 3.82 GB | Driver packages | **RED** | Leave alone | 0 | High |
| `C:\pagefile.sys` | 10.02 GB | Virtual memory | RED | Do not delete; see Phase 3 for a supported resize | 0-9 GB | Medium |
| `C:\Program Files\WindowsApps` | 16.44 GB | Store/MSIX apps | RED | Never touch folders; uninstall apps in Settings only | see below | High if manual |
| `...\WindowsApps\Claude_19.28495.1.0` and `19.39161.1.0` (older Claude packages) | 1.55 GB | Superseded versions | RED | Windows removes them itself; do not delete by hand | 0 | High |
| Store apps you may not use: Power Automate 1.23, Whiteboard 0.58, Gaming App 0.35, Lenovo Companion 0.35 | ≈ 2.5 GB | Optional apps | YELLOW | Uninstall in Settings → Apps if unused | ≈ 2.5 GB | Low |
| `C:\Drivers` | 2.44 GB | Lenovo factory driver set (2023) | ORANGE | Copy to D: or external, verify, then optionally remove from C: | 2.4 GB | Medium |
| `C:\Users\Lenovo\AppData\Local\Claude-Data\...\vm_bundles\claudevm.bundle` | 7.80 GB | Claude app VM image | ORANGE | Leave; app-managed (this app is using it) | 0 | Medium |
| `Chrome\User Data\OptGuideOnDeviceModel\...\weights.bin` | 3.98 GB | Chrome on-device AI model | YELLOW | Disable the feature in `chrome://flags` or `chrome://on-device-internals`, then let Chrome remove it | 3.98 GB | Low |
| `Packages\Clipchamp...\EBWebView\...\IndexedDB blob` | 4.19 GB | Two 1.86 GB blobs equal in size to `OneDrive\Pictures\Camera Roll\WIN_20250915_...mp4` | ORANGE | Confirm the OneDrive original plays, then Settings → Apps → Clipchamp → Advanced → Reset | 3.7-4.2 GB | Medium (loses local drafts) |
| `AppData\Local\hermes` | 3.64 GB | Agent app (git + venv + node_modules), last changed 2026-11 | ORANGE | Uninstall if unused | 3.6 GB | Medium |
| `AppData\Roaming\npm\node_modules\omniroute` | 2.62 GB | Global npm tool | ORANGE | `npm uninstall -g omniroute` if unused (also removes `C:\Users\Lenovo\.omniroute\.env` risk) | 2.6 GB | Medium |
| `AppData\Local\Programs\Ollama` | 2.76 GB | Local LLM runtime; no models found on disk | ORANGE | Uninstall if unused | 2.76 GB | Low |
| `C:\Users\Lenovo\.gemini` | 3.90 GB | Antigravity conversations, brain, **browser recordings** (1.09 GB), `antigravity-backup` (0.39 GB, duplicate recordings) | ORANGE | Keep conversations; remove old recordings and the backup after review | 1.5-2 GB | Medium |
| `C:\Users\Lenovo\.codex`, `.claude`, `.config`, `.ollama` | 1.37 / 1.36 GB / small | Tool state, sessions, tokens | ORANGE | Do not delete; protect (see section 7) | 0 | High |
| Chrome profiles `Profile 3`, `4`, `5`, `10` (cache folders untouched since 2025-08 to 2026-11; may be unused) | 0.59 / 0.86 / 0.24 / 1.07 GB | Browser profiles (cookies, logins) | ORANGE | Check that nothing is needed, then remove through Chrome's profile menu | ≈ 2.8 GB | Medium |
| `C:\Users\Lenovo\OneDrive\Desktop\chatbot\project-bolt...` | 1.39 GB | Old project | ORANGE | Move to `D:\10_Work`, then Free up space | 1.39 GB | Low |
| `D:\downloads\kali-linux-2024.4...iso`, `linuxmint-22.3...iso`, `ubuntu-26.04.1...iso` | 4.07 / 2.83 / 2.73 GB | OS installer images | YELLOW | Keep only ISOs you plan to flash; re-downloadable | up to 9.6 GB | Low |
| `D:\downloads\flstudio_win64_*.exe` (4 versions, 1 GB each) | 4.1 GB | FL Studio installers 25.1.1, 25.1.6, 25.2.3, 26.1.3 | YELLOW | Verify signature, keep latest only | 3.1 GB | Low |
| `D:\downloads` other installers (Anaconda, Docker, Postgres, Obsidian, Antigravity ×4, Cursor ×3, VS Code ×2, node ×3, Zoom, Notion, etc.) | ≈ 6 GB | Setup files, 2024-2026 | YELLOW | Delete installed/outdated ones; keep nothing you can re-download | 5-6 GB | Low |
| `D:\downloads\disc_cleaning.csv`, `stoarage_division map.csv`, `st1.csv` | 0.32 / 0.37 / 0.60 GB | Earlier WinDirStat exports (full path inventory of your PC) | GREEN | Delete after you finish this audit | 1.3 GB | Low |
| `D:\Antigravity IDE`, `D:\softwares\Antigravity IDE` | 1.07 / 1.09 GB | Extra copies of an app also installed in `C:\...\Programs\Antigravity IDE` (same 201 MB exe size) | YELLOW | Delete if the C: install is the one you launch | 2.16 GB | Low |
| `D:\search it , filter it\medibot` vs `End-to-end-Medical-Chatbot-...` | 1.78 / 1.87 GB | Two copies of the same repo, each with its own venv | YELLOW | Keep one; delete the venv of the other | ≈ 1.9 GB | Low |
| `D:\search it , filter it\old\phone gallery backup` | 9.51 GB | Personal photos/videos | ORANGE | Do not delete; back up to external/cloud, then decide | 0 | High |
| `D:\search it , filter it\old\video` (e.g. `Yomovies-...`, `Prmovies-...` files) | 6.01 GB | Entertainment video | YELLOW | Your call: archive or delete | up to 6 GB | Low |
| `D:\cluade-animations\.cache\hf` | 6.74 GB | Hugging Face model cache (voice/speech models) | ORANGE | Keep if the voice pipeline is in use | 0 | Medium |
| `D:\cluade-animations\brand-channel\videos` | 37.2 GB | Active video projects and renders (many versioned intermediates, e.g. `build\loop1`, `edit-b…e` each with `mix.wav`) | ORANGE | Archive finished projects; prune intermediates inside finished projects only | 5-10 GB [E] | Medium |
| `D:\ytvideos\archive\Next-Word-005-...zip` | 3.86 GB | Export archive, 2026-12-18 | YELLOW | Move to external/cloud archive | 3.86 GB | Low |
| `D:\tmp`, `D:\testing_ytideos`, `D:\Felt-Sense-Designs\2026-12-19\temp` | 2.26 / 2.16 / 0.99 GB | Temporary and test copies (`testing_ytideos\ytvideos` mirrors `D:\ytvideos`) | YELLOW | Review, then delete what is not needed | 3-5 GB | Low |
| `node_modules` in inactive projects (e.g. `D:\downloads\sift-frontend-main`, `CS-main`, `D:\whatsapp_iteration_one\backend`, `D:\tmp\what-if-animation`) | ≈ 3-5 GB | Regenerable with `npm install` | YELLOW | Delete in projects you are not working on | 3-5 GB | Low |
| `.venv`/`venv` in old projects (`D:\search it , filter it\...`, `D:\sih\...`) | ≈ 5 GB | Regenerable Python environments | YELLOW | Delete in inactive projects | ≈ 5 GB | Low |
| `.git` packs `onetake` duplicated 4× (125.6 MB each) | 0.5 GB | Copies of the same repo | YELLOW | Keep one | 0.37 GB | Low |

---

## 7. Cybersecurity and privacy findings

Nothing here is a verdict that a file is malicious. These are exposures and verification tasks.

| # | Finding | Evidence | Severity | Safe next step |
|---|---|---|---|---|
| 1 | **API keys likely synced to the cloud.** Five `.env` files sit under `C:\Users\Lenovo\OneDrive\Desktop\` (`kartik shreekumar\...\backend\.env`, `frontend 3\.env`, `kartikaayuish\sift-frontend-main\.env`, `SIFTLEDGER-Backend-main\.env`, `saathiapp\.env`) and `D:\downloads\SIFTLEDGER-Backend-main\...\.env` | Paths in the CSV [V]; contents not read [A] | **High** | Move projects out of OneDrive; rotate any real keys that were in them; add `.env` to `.gitignore` |
| 2 | Token and key stores in the profile: `C:\Users\Lenovo\.codex\auth.json`, `.omniroute\.env`, `hermes\.env`, `.config\last30days\.env`, `.ollama\id_ed25519` | Paths in the CSV [V] | Medium | Keep out of OneDrive and backups that are not encrypted; never zip or share these folders |
| 3 | **Unsolicited APK in Telegram folder:** `🏏 Watch IPL Live.apk` (1.68 MB). APKs of this kind are a common malware and scam lure | Live listing [V]; contents not inspected [A] | Medium | Do not install or forward it. Delete after your OK. No Windows executables exist in that folder |
| 4 | Two extension-less documents in Telegram: `DOC-20260902-WA0003 (1)._` and `(1) (2)._` | Live listing [V] | Low | Check file type by magic bytes (command below), do not open |
| 5 | **Old installers kept for years** (about 10 GB of `.exe`/`.msi`, dated 2024-2026), several with multiple versions and `(1)` duplicates | CSV [V] | Medium | Check Authenticode signatures and SHA-256; delete outdated builds. I cannot tell from the CSV whether the FL Studio and other installers are official builds; the signature check answers that |
| 6 | **Stale app copies:** two extra Antigravity IDE copies on D:, old GitHub Desktop `app-3.4.9`, old Cursor/VS Code/Notion installers | CSV [V] | Low-Medium | Old Electron builds miss security patches; remove the unused copies |
| 7 | **Browser exposure:** 9 Chrome profiles under `AppData\Local\Google\Chrome\User Data` (profiles 3, 4, 5 and 10 show no cache activity since Aug 2025 to Nov 2026, so they may be unused); 123 automation temp profiles (`fs-chrome-*`), `D:\cluade-animations\.cache\chprof_*`, `.gemini\antigravity-browser-profile` | CSV [V] | Medium | Each profile stores cookies/session tokens. Remove idle profiles; delete automation profiles when not running |
| 8 | **Screen recordings of browser sessions** in `.gemini\...\browser_recordings` (about 1.1 GB) and `antigravity-backup` | CSV [V] | Medium | They can show logged-in pages. Review and delete old ones |
| 9 | Crash dumps (e.g. a 540 MB Premiere Pro dump) | CSV [V] | Low | Delete; memory dumps can contain document or credential fragments |
| 10 | Old CSV exports of your full file inventory in Downloads | Live [V] | Low | They expose your username, project names and folder layout. Delete after the audit; do not upload |
| 11 | Honeypot project (`D:\iot\honeypot\.env`) and a local LLM gateway (`omniroute`) | CSV [V] | Info | If these run services, confirm they listen on localhost only: `Get-NetTCPConnection -State Listen` |
| 12 | Release-group-named video files (YTS, RARBG, WEB-DL tags) received via Telegram, and `Yomovies-`/`Prmovies-` named files in the archive | Names only [V] | Info | Media files are not executable, and none of the remaining Telegram files are executables. I cannot judge licensing from names. Scan with Defender, and never install "codec packs" or "players" such as the APK above |
| 13 | No full Defender scan on record; BitLocker state unknown | Live [V] | Medium | Run a full scan; check Settings → Privacy & security → Device encryption |
| 14 | One-disk, two-partition layout with no visible backup | Live [V] | **High** | See section 11 |

**Safe verification, read-only (run in an ordinary PowerShell window):**

```powershell
# 1. Digital signature of every installer in Downloads (Status should be 'Valid')
Get-ChildItem D:\downloads -Include *.exe,*.msi -File | Get-AuthenticodeSignature |
  Select-Object Status, @{n='Signer';e={$_.SignerCertificate.Subject}}, @{n='File';e={Split-Path $_.Path -Leaf}} | Format-Table -Auto

# 2. What a file really is (first bytes). 'PK' = zip/apk/docx, 'MZ' = Windows executable
$b = [IO.File]::ReadAllBytes('D:\downloads\Telegram Desktop\<file name>')[0..3]; [Text.Encoding]::ASCII.GetString($b)

# 3. SHA-256 of a file, for lookup on a reputable site by hash only (do not upload the file)
Get-FileHash 'D:\downloads\<file>' -Algorithm SHA256
```

Never run an unknown file to inspect it. For files you want a second opinion on, look the **hash** up on a reputable service rather than uploading the file; upload nothing private.

**Defender scan of the folders of concern** (this is a scan, not a change):

```powershell
Start-MpScan -ScanType CustomScan -ScanPath 'D:\downloads'
Start-MpScan -ScanType CustomScan -ScanPath 'C:\Users\Lenovo\OneDrive\Desktop'
```

**Hardening recommendations:** turn on device encryption/BitLocker and store the recovery key in your Microsoft account; keep Windows Update current; use Chrome Safe Browsing "Enhanced"; use a password manager instead of saved browser logins for sensitive accounts; encrypt any external backup drive.

---

## 8. Prioritized cleanup recommendations (five phases)

Execution rule for every phase: close the related apps first, run the preview, then act, then re-check free space.

### Phase 1: Immediate safe cleanup (GREEN, C: first)

| Action | Location | Est. recovery | Risk | Backup | Rollback |
|---|---|---|---|---|---|
| 1.1 Preview, then delete old automation temp folders | `%TEMP%\fs-chrome-*` | 4 GB | Low | None | Not recoverable; folders are recreated on demand |
| 1.2 Clear the rest of Temp from Settings | Settings → System → Storage → Temporary files | 1-2 GB | Low | None | None |
| 1.3 `uv cache clean` (C: and D: caches) | `%LOCALAPPDATA%\uv\cache`, `D:\cluade-animations\.cache\uv` | 6.5 GB | Low | None | Re-downloads on next install |
| 1.4 Clear browser cached files | Chrome (each profile), Brave, Edge | 5-6 GB | Low | None | Regrows |
| 1.5 Windows Update Cleanup | Settings → Temporary files | 1.15 GB | Low | None | None |
| 1.6 Delete updater installers, Raspberry Pi Imager cache, crash dumps | `AppData\Local\*-updater`, `Raspberry Pi`, `CrashDumps` | 3.2 GB | Low | None | Re-download |

Preview for 1.1 (read-only, shows what would be removed and how big it is):

```powershell
Get-ChildItem $env:TEMP -Directory -Filter 'fs-chrome-*' | Where-Object LastWriteTime -lt (Get-Date).AddDays(-1) |
  ForEach-Object { [pscustomobject]@{Name=$_.Name; MB=[math]::Round((Get-ChildItem $_.FullName -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum/1MB,1)} } | Sort-Object MB -Desc | Format-Table -Auto
```

Expected result: free space on C: from 7.8 GB to about 25 GB [E]. Verify with `Get-Volume C`.

### Phase 2: Manual inspection (YELLOW/ORANGE decisions)

1. **Installers in `D:\downloads`** (≈ 20 GB incl. ISOs): run the signature check, keep latest only. Verify afterward with the folder size.
2. **Clipchamp**: confirm `OneDrive\Pictures\Camera Roll\WIN_20250915_13_38_43_Pro.mp4` plays; if Clipchamp has no drafts you need, reset the app (3.7-4.2 GB).
3. **Dev tools**: decide for `hermes`, `omniroute`, Ollama (about 9 GB together).
4. **`D:\search it , filter it`**: review `old\video`, the duplicate chatbot projects and the `old\phone gallery backup` (back up first).
5. **Chrome profiles**: close idle profiles 3, 4, 5, 10 if unneeded.
6. **Inactive projects**: delete `node_modules` and `.venv` only where you are not currently working.
7. **`.gemini`**: keep conversations; review recordings.

### Phase 3: Advanced optimization (system settings)

| Action | Detail | Recovery | Risk | Rollback |
|---|---|---|---|---|
| 3.1 DISM analysis, then cleanup | Elevated PowerShell: `Dism.exe /Online /Cleanup-Image /AnalyzeComponentStore` (read-only), then `Dism.exe /Online /Cleanup-Image /StartComponentCleanup`. Do **not** use `/ResetBase`; it makes installed updates permanent | 1-3 GB [A] | Low | Updates cannot be uninstalled after cleanup of superseded components |
| 3.2 Storage Sense | Settings → System → Storage → Storage Sense: run weekly; delete Recycle Bin items after 14 days; Downloads folder rule **off** for `D:\downloads` (it only manages the default Downloads) | Prevents regrowth | Low | Toggle off |
| 3.3 Uninstall unused apps | Settings → Apps → Installed apps (Power Automate, Whiteboard, Gaming App, Ollama, hermes) | ≈ 2.5 GB + 9 GB | Low-Medium | Reinstall from Store/vendor |
| 3.4 Move heavy tool caches to D: | Set user environment variables `UV_CACHE_DIR`, `HF_HOME`, `npm_config_cache`, `GRADLE_USER_HOME`, `PIP_CACHE_DIR` to `D:\caches\...`. This edits `HKCU\Environment`; export that key first (`reg export HKCU\Environment env-backup.reg`) | Stops C: from refilling by 5-8 GB | Low | Delete the variables |
| 3.5 Move OneDrive Desktop projects off the sync | Move code projects to `D:\10_Work`; use OneDrive "Free up space" on Camera Roll | up to 4-5 GB | Low | Move back |
| 3.6 **Pagefile (optional, trade-off)** | It is 10 GB on C:. Both partitions are on the same SSD, so putting a larger pagefile on D: costs no speed. Keep a small one (e.g. 2 GB) on C: so crash dumps still work. Settings → System → About → Advanced system settings → Performance → Advanced → Virtual memory | up to 8 GB on C: | Medium | Set back to system-managed |
| 3.7 Partition resize (only if still short) | D: sits directly after C: with the Recovery partition after D:, so Disk Management cannot give C: space from D:. Moving data from C: to D: is simpler than re-partitioning | n/a | High | Avoid unless necessary |
| 3.8 `C:\Drivers` | Copy to `D:\30_Library\Lenovo-Drivers`, check the copy, then remove from C: | 2.4 GB | Medium | Restore the copy |

### Phase 4: Security and privacy hardening

1. Rotate any real API key that lived in an OneDrive-synced `.env`; move those projects off OneDrive (3.5).
2. Delete the APK after your approval; scan the Telegram folder and `D:\downloads` with Defender (commands in section 7).
3. Run a Defender **full** scan.
4. Check BitLocker/device encryption; save the recovery key.
5. Prune stale Chrome profiles and automation profiles; delete old browser recordings.
6. Enable Telegram two-step verification; review active sessions.
7. Delete the old CSV exports in `D:\downloads` after this audit.

### Phase 5: Long-term organization and maintenance
See sections 10, 11 and 13.

---

## 9. Estimated recoverable storage

| Scope | Estimate | Confidence |
|---|---|---|
| **C: Phase 1 (GREEN only)** | **≈ 17 GB** → free ≈ 25 GB | Moderate; Temp and browser caches vary with what is open |
| C: Phase 2/3 additional | 15-22 GB (Chrome model 4, Clipchamp 4, dev tools up to 9, OneDrive 4 if used, DISM 1-3, drivers 2.4, apps 2.5, pagefile up to 8 if moved) | Lower; depends on your decisions |
| D: after Phase 2 | 25-40 GB (installers/ISOs 8-15, old archive 4-8, venv/node_modules 5-10, duplicates and tmp 5-8) | Moderate |
| Already achieved | 60.55 GB from Telegram | Verified |

Overlaps are counted once: uv cache is in Phase 1, not repeated in dev-tool totals; Chrome profile removal overlaps the Chrome cache number, so I did not add it to the GREEN total. Treat these as estimates until you run each step and re-measure.

---

## 10. Recommended professional directory structure

Principle: keep Windows, Program Files and `AppData` where they are. Move only **data** and tool caches.

```
D:\
├─ 00_Inbox\            # where downloads land; swept every 30 days
│   ├─ Telegram\        # (your current "Telegram Desktop" path)
│   └─ Browser\
├─ 10_Work\
│   ├─ Active\<project-name>\      # animations, video pipeline, apps (one folder per project)
│   └─ Experiments\                # throwaway; review quarterly
├─ 20_Media\
│   ├─ Photos\YYYY\YYYY-MM-event
│   ├─ Video-Source\
│   └─ Exports\<project>\
├─ 30_Library\
│   ├─ Installers\      # one latest version each, with a short _README of source and SHA-256
│   ├─ Reference\       # PDFs, notes, academic material
│   └─ Drivers\
├─ 40_Archive\YYYY\     # finished work, compressed or moved to an external drive
├─ 50_Backups\          # local copy of backups (mirror of the external)
└─ 90_Caches\           # UV, Hugging Face, npm, Gradle, pip (safe to delete any time)
```

Conventions:
- Folder and file names: `YYYY-MM-DD_project_description_v02` (no spaces, no `(1)` copies).
- Keep project dependencies (`node_modules`, `.venv`) out of archives and out of OneDrive.
- Retention: Inbox 30 days; Experiments 90 days; Archive kept; Installers only the latest version; Caches may be deleted any time.
- One source of truth per project: if two copies exist (`medibot` / `End-to-end-Medical-Chatbot`), keep one.

---

## 11. Backup and recovery strategy

Current state [V/A]: C: and D: are on one SSD and I could not see any external or cloud backup. The only cloud copy is OneDrive for Desktop/Pictures, which syncs deletions too.

| Data | Value | Recommended protection |
|---|---|---|
| Phone gallery backup (9.5 GB), photos, documents, academic work | Irreplaceable | Two copies: external drive **and** cloud, encrypted |
| Active projects (`cluade-animations`, `ytvideos`) | High | Git for code and scripts (private remote), external drive for renders |
| Installers, caches, `node_modules`, venvs | Replaceable | No backup |
| System | Medium | Windows "Create a recovery drive" USB; Windows Update keeps the OS reproducible |

Rule: **3-2-1** (3 copies, 2 media, 1 off-site). Protect backup drives with BitLocker To Go. Restore-test one file per quarter.

Rollback of cleanup actions: GREEN items regenerate; for YELLOW/ORANGE, **back up first** or move to `D:\40_Archive` for 30 days before deleting.

---

## 12. Step-by-step implementation roadmap

| Day | Step | Done when |
|---|---|---|
| 1 | Approve the list in section 15; run Phase 1 steps 1.1-1.6, one at a time | `Get-Volume C` shows ≥ 20 GB free |
| 1 | Defender full scan; delete APK after approval | Scan completes with no detections |
| 2 | Installer signature check; delete outdated installers and the old CSV exports | `D:\downloads` loose files drop below 8 GB |
| 3 | Back up phone gallery and documents to an external drive | Restore test of 3 files succeeds |
| 4 | Move OneDrive Desktop projects to `D:\10_Work`; rotate exposed keys | No `.env` under OneDrive |
| 5 | Decide on dev tools, Clipchamp, Chrome profiles; uninstall | C: ≥ 30 GB free |
| Week 2 | DISM analysis → cleanup; tool caches moved with environment variables | Free space stable after a week |
| Week 2-3 | Reorganize D: into the structure above; archive finished renders | D: ≥ 90 GB free |
| Week 4 | Enable Storage Sense; set Telegram limits; schedule the monthly sweep | Calendar reminders set |

After each major step, re-measure and compare to the estimate in this report.

---

## 13. Weekly, monthly and quarterly maintenance

| Frequency | Tasks |
|---|---|
| **Weekly** (5 min) | Storage Sense runs; check C: free space (≥ 20 GB); empty `%TEMP%\fs-chrome-*` if automation tools are in use; Windows and Defender updates |
| **Monthly** (15 min) | Sweep `D:\00_Inbox` and Telegram folder (30-day rule); `uv cache prune`; review `D:\tmp`; Telegram cache clear; update or remove unused apps |
| **Quarterly** (1 hour) | Archive finished projects; delete `node_modules`/venvs of inactive projects; full Defender scan; check SMART/health (CrystalDiskInfo or Lenovo Vantage); restore-test the backup; review browser profiles; rotate keys |
| **Yearly** | Review installed apps and startup items; check device encryption and recovery key |

---

## 14. Expected post-optimization condition [E]

| | Now | After Phase 1 | After all phases |
|---|---|---|---|
| C: free | 7.8 GB (4.3%) | ≈ 25 GB (14%) | 35-45 GB (19-25%) |
| D: free | 61.2 GB (20.9%) | 61.2 GB | 90-100 GB (31-34%) |
| Backups | none visible | none | external + cloud, encrypted |

Not verified: drive wear and SMART (needs elevation), BitLocker, actual DISM savings. The estimates will tighten as you run each step.

---

## 15. Checklist of actions that need your approval

Nothing below has been done. Tell me which you want, and I will do them in preview-first mode.

**Phase 1 (low risk)**
- [ ] Delete `fs-chrome-*` temp folders older than 24 h and clear other Temp files
- [ ] `uv cache clean` on C: and D:
- [ ] Clear browser cached files (Chrome/Brave/Edge)
- [ ] Windows Update Cleanup
- [ ] Delete updater installers, Raspberry Pi Imager cache, crash dumps

**Needs your decision (data or apps you may want)**
- [ ] Chrome on-device model (3.98 GB)
- [ ] Reset Clipchamp (after you confirm the OneDrive video)
- [ ] Uninstall `hermes`, `omniroute`, Ollama
- [ ] Delete duplicate Antigravity IDE copies on D:
- [ ] Delete outdated installers and ISOs in `D:\downloads` (I will give you a list first)
- [ ] Delete `🏏 Watch IPL Live.apk`
- [ ] Remove idle Chrome profiles 3, 4, 5, 10
- [ ] Delete old `.gemini` browser recordings and `antigravity-backup`
- [ ] Remove `node_modules`/venvs from named inactive projects
- [ ] Delete old CSV exports (after you finish with this audit)
- [ ] Review `D:\search it , filter it\old` (back up first)

**System changes (need elevation)**
- [ ] DISM `/AnalyzeComponentStore` (read-only) and `/StartComponentCleanup`
- [ ] Move pagefile partly to D:
- [ ] Set tool-cache environment variables (backs up `HKCU\Environment` first)
- [ ] Turn on device encryption / BitLocker

**What I need from you (only what affects accuracy)**
1. Are `hermes`, `omniroute`, Ollama, Clipchamp, Power Automate and Whiteboard in use?
2. Is there an external drive or cloud space (other than OneDrive) for backups?
3. Which of `cluade-animations`, `ytvideos`, `testing_ytideos`, `animations` and `tmp` are active versus finished?
4. Can I run an **elevated** PowerShell (or will you run the diagnostic commands) so I can check SMART, BitLocker and DISM savings?
