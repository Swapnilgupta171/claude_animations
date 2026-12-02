# Content OS: look and feel (direction.md)

The design system of the web app. Rewritten on 15 Nov 2026 (the redesign); it replaces the first "calm night-studio" direction, which the owner found flat ("only purple gradient, no emoji, nothing"). Chosen with the ui-ux-pro-max skill (style: flat, content-first; palette: its "habit tracker" profile, streak amber + habit green; motion: its `motion.csv` presets; typography adapted to local Windows fonts).

## 1. The idea: two moods, one desk
A warm ink desk where **real pictures** do the talking and the 100-day challenge plays like a game.
- **The desk** is warm charcoal (dark) or warm paper (light), never blue-grey, never one big gradient.
- **The accent is ember** (`--accent`), the colour of the streak fire. It marks the one thing to do next.
- **Each channel has its own mood.** Felt Sense is peach and pink, soft and paper-like. Next Word is blood red on black with faint scanlines. Picking a channel in the top bar turns the accent and the hero into that channel's mood (`html[data-mood]`).
- **Posters everywhere.** Every video shows its cover, or a frame grabbed from the video (`/media/<id>/poster`), or a designed placeholder in the channel's mood. Grey boxes are not allowed.
- **Emoji are markers, not decoration.** One per meaning, always next to a word, hidden from screen readers (`.em`, `aria-hidden`).

## 2. Principles
1. One next action per post, and it is the brightest thing near the post.
2. Status is always a word + an emoji + a colour; never colour alone.
3. Real content: real posters, real titles, real numbers. No fake charts.
4. Dense where it matters (the calendar, the library), roomy on the hero.
5. Motion marks a change of state and is gone in under half a second. Everything is off under `prefers-reduced-motion`.
6. Text contrast at least 4.5:1 in both themes (3:1 for large numerals).

## 3. Tokens (`web/css/tokens.css`)
Dark is the default; light follows Windows, or the owner's choice (rail button: Auto / Light / Dark, `html[data-theme]`, remembered in `localStorage`).

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` / `--sunken` | `#121012` / `#0c0a0c` | `#fbf6f1` / `#f3ebe4` | page, wells |
| `--surface` / `--raised` / `--hover` | `#1b181b` / `#262125` / `#2f2a2e` | `#fff` / `#f6efe9` / `#efe6df` | cards, inner tiles |
| `--line` / `--line-strong` | `#352e33` / `#4a4146` | `#e8ddd4` / `#d5c7bc` | borders |
| `--text` / `--muted` / `--faint` | `#f7f0eb` / `#b9aca8` / `#847875` | `#1f1719` / `#6a5d5a` / `#978a86` | ink |
| `--accent` / `--accent-2` | `#ff7a45` / `#ffb547` | `#c2410c` / `#b86e00` | ember: next action, today, streak |

| Status | Dark | Light | Word · emoji |
|---|---|---|---|
| `--st-making` | `#8f8487` | `#786d70` | Making · 🛠️ |
| `--st-ready` | `#3fd0cc` | `#0a7773` | Ready · 🎞️ |
| `--st-planned` | `#f7c548` | `#8a5a00` | Planned · 📝 |
| `--st-scheduled` | `#62adff` | `#1d6ad0` | Scheduled / On YouTube · ⏰ |
| `--st-posted` | `#3ddc97` | `#0b7a4d` | Posted ✅ / Live 🟢 |
| `--st-skipped` | `#5d5459` | `#a69a9d` | Skipped · 💤 |
| `--danger` | `#ff5a5f` | `#d42b3a` | errors, overdue · ⚠️ ⛔ |

Channels: Felt Sense `--fs #ff8fb1` + `--fs-2 #ffb38a` (light `#d23f76` / `#e9784a`), emoji 🌸. Next Word `--nw #e5383b` + `--nw-2 #8b0d12` on `--nw-black #0a0607` (light `#c1121f`), emoji 👁️. Platforms: 📸 Instagram, ▶️ YouTube. Other markers: 🔥 streak, 🏆 best, 🎬 posted, 🎯 milestone ahead, 🏅 milestone reached, 📍 today, 🎉 posted moment, 🤖 fetched numbers, ✍️ numbers by hand.

Radius 20 (hero, boards), 14 (cards), 10 (buttons, inputs), 8 (chips), pill. Shadows only on hover lifts, the drawer, modals and toasts.

## 4. Type (local fonts only)
- UI: `"Segoe UI Variable Text", "Segoe UI", system-ui`, 14 px, line height 1.5.
- Headings: `"Segoe UI Variable Display"`, 700.
- Numbers and small caps labels: **Bahnschrift** (a scoreboard feel), tabular numerals.
- Mono (ids, folders): Cascadia Mono / Consolas.
- No web fonts, nothing from the internet.

## 5. Components
- **Poster** (`ui/poster.js`): 9:16 (16:9 for long videos), or `fill` to cover a box. The designed placeholder (`.poster.is-ph`): Felt Sense = peach-pink paper circles; Next Word = black with a red eye ring and scanlines; both carry the channel name and the title.
- **Status control** (`ui/status.js`), one per post:
  - *Large* (upload card): the road `📝 Planned → ⏰ Scheduled/On YouTube → ✅ Posted/🟢 Live` as an ordered list (`aria-current="step"`), one sentence, one big next-action button, and undo links (`↩ Back to planned`, `↩ Not live yet`), plus "I already scheduled it in YouTube Studio" for YouTube.
  - *Mini* (home rows, calendar cards, library cards): the state word, then the next action (`📅 Plan`, `▶️ Schedule`, `⏰ Scheduled it`, `✅ It's live`). In cards the state sits on the poster and only the action shows.
  - Next actions: Ready → Pick a slot; Planned → Schedule on YouTube (YouTube channels with sending on) or Mark scheduled; Scheduled → Mark posted / Mark live; Skipped → Unskip.
- **Buttons**: primary (ember fill), go (mint, for posted), YouTube (red gradient), default, ghost, link. 34 px (30 small, 44 large).
- **Channel badge**: tinted pill with the channel emoji.
- **Segmented switch**, **count pill**, **toast** (inverted ink), **tooltip** (inverted ink).

## 6. Screens
- **Home**: hero (DAY + giant Bahnschrift number + a one-line quest sentence; a ring of today's posts, mint = live and blue = lined up; four stat tiles 🔥 🏆 🎬 🎯 with a progress bar to the next milestone; the 100-segment track with 🎯/🏅 flags) → "Did this go live?" → today's plan with poster rows → the 100 days board (tiles show the day's poster behind a scrim; done = mint ring + ✅, today = ember ring + 📍, missed = struck-through number; weeks with nothing yet fold to slim rows) → Needs you + Ready shelf of posters.
- **Calendar**: lanes per channel · platform · kind; poster cards for planned/scheduled/posted; dashed compact `+ 9:00 AM` empty slots; past empty slots are a faint dash; lanes with nothing lined up and sending off (or no slots) fold to one line. Ready tray of posters to drag. Month: up to four posters per day ringed in their status colour.
- **Library**: group tabs (Ready to plan, Planned, Scheduled, Posted, Making, Skipped, Folder not found), kind switch, sort, Show old, board or list. Cards: poster with channel emoji, kind and length; title; made date and folder id; one line per platform; the next action and a folder button.
- **Posted**: channel totals in each channel's mood; the YouTube numbers bar (last fetch, next allowed, Refresh numbers); cards with poster, platform, when it went live, link, 👁️ ❤️ 💬, a views sparkline (single series, 2 px line, last point marked, tooltip with the values) and the change since the last check.
- **Upload card** (500 px drawer, channel-coloured top edge): compact poster with Play and file buttons → platform tabs → status control → text to copy → when → checklist, link, notes, numbers, engine → skip.

## 7. Motion (from ui-ux-pro-max `motion.csv`, done in CSS)
| Moment | Preset | Here |
|---|---|---|
| Hover on cards, tiles, posters | Hover micro-interaction, standard | lift 2-4 px + shadow, 240 ms ease-out |
| Buttons | Hover micro-interaction, subtle | colour 160 ms; press = 1 px down, scale .98 |
| View change | Page transition, subtle | fade + 8 px rise, 240 ms |
| Home load | Stagger list, subtle | the 100 segments grow in waves (25 ms steps); ring draws in 900 ms; day number rises |
| Drawer | — | slides 320 ms ease-out; its sections rise in |
| Modal, popover, toast | — | 240 ms; toasts pop with a small overshoot |
| Posted | — | confetti burst + 🎉 from the button (≤1.2 s); toast; a new streak day toasts 🔥 |
| Milestone | — | banner rises with 🏅 confetti, once per milestone |
| Refused drop | — | one 220 ms shake |
All of it is removed under `prefers-reduced-motion: reduce` (`ui/fx.js` skips confetti; CSS sets every duration to 1 ms). Nothing loops except the loading skeleton shimmer.

## 8. Avoid
- One gradient for everything; purple; blue-grey dashboards.
- Emoji without a word next to them (except decorative ones hidden from screen readers), emoji as buttons' only label.
- Grey poster boxes; spinners in the main area (skeletons instead).
- Two controls for one status (the old pill + two tick boxes).
- Words that scold. A missed day reads "Nothing went out", never "failed".

## 9. Wording
Plain and short. Buttons are verbs ("Pick a slot", "Schedule on YouTube", "Mark posted"), confirmations are short ("It's live", "Scheduled it"). Dates `Mon 16 Nov`; times `Mon 16 Nov, 9:00 AM IST`, the platform's zone after it in muted ink.
