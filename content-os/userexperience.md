# Content OS: screens and flows (userexperience.md)

What the owner sees and does. Looks are in `direction.md`; behaviour in `logic.md`; route names in `production.md`.

## 1. The owner's day (the flows the app must make easy)

**Morning, 2 minutes**
1. Double-click `start.bat`. The home screen opens on today: "DAY 3 of 100 · Sunday, 15 November 2026".
2. "Today's plan" shows three panels. Instagram: 9:00 AM empty, 6:00 PM filled. The empty tile says "Nothing picked".
3. Click "Pick a video" → the picker lists ready reels → choose one → the tile fills; status Planned.

**Uploading, under 15 seconds to reach everything**
1. Click the tile → the upload card slides in from the right.
2. "Show in folder" on the video row → Explorer opens with the file selected → drag it into Instagram or YouTube Studio.
3. Same for the cover.
4. Click **Copy** beside the caption → paste.
5. Press the card's one next action: **▶️ Schedule on YouTube** (Next Word; uploads and schedules for real) or **⏰ Mark scheduled** (Instagram, after scheduling it there by hand). Once it is live, **✅ Mark posted** (or **Mark live**), and paste the link. (Redesign 15 Nov 2026: one status control replaced the two tick boxes.)

**Planning ahead, once or twice a week**
1. Open Calendar. Drag reels from the Ready tray onto empty slots.
2. The 100-day grid on the home screen turns those days from empty to lined up.

**Checking in**
- Home answers at a glance: what day it is, what goes out today, whether it is done, how long the streak is.
- A past post still marked Scheduled appears under "Did this go live?" with one tick to settle it.

## 2. Frame
(Redesigned 15 Nov 2026; the look is in `direction.md`.)
- **Left rail, 84 px:** the flame logo (home), 100 Days, Calendar, Library, Posted (icon above a short label; the current view has an ember pill), and at the bottom the theme button (Auto / Light / Dark, remembered).
- **Top bar, 60 px:**
  - channel chips: ✨ All · 🌸 Felt Sense · 👁️ Next Word (filter every view; remembered). Choosing a channel also switches the app to that channel's mood (its accent colour, its hero);
  - search box (filters Library; from other views it jumps to Library);
  - ▶️ YouTube (accounts dialog) and a Check YouTube icon button, when sending is on for a channel;
  - ⚠️ warnings counter with a popover list;
  - **Sync** with "synced 4 min ago";
  - the clock (hidden below 1200 px).
- **Main area:** the current view; it fades in when the view changes.
- **Drawer, 500 px, right:** the upload card, with a top edge in the channel's colour. Esc or the close button shuts it; the hash keeps it open across a reload.
- Minimum width 1100 px; below that the page scrolls sideways.

## 3. Home: 100 Days
### 3.1 Hero
- Left: "📍 Sunday, 15 November 2026", a vertical DAY label, the day number in very large numerals with "/100", and one quest sentence: "📝 1 slot still empty today. Fill it to keep the 2-day streak going." / "⏰ Everything is lined up." / "✅ Today is done."
- Centre: today's ring: posts live today out of today's need (mint), lined up (blue), with "0 live · 2 lined up · 1 empty" under it.
- Right: four tiles: 🔥 Streak (glows from 3 days), 🏆 Best streak, 🎬 Videos posted, 🎯 Next milestone ("Day 7, in 4 days", with a bar).
- Under it: "2 of 100 days done" and the 100-segment track with 🎯 (ahead) / 🏅 (reached) flags at 7, 30, 50, 75, 100. Hover a segment: "Day 12 · Tue 24 Nov · done".
- A reached milestone shows a banner once ("🏅 Day 7 done. One week straight.") with confetti.
- Before 13 Nov or after day 100 the hero says so.

### 3.2 Today's plan
- Heading "🗓️ Today's plan · Sun 15 Nov · 1/5 out" (or "Day 9 · Sat 21 Nov" with "📍 Back to today").
- **👀 Did this go live?** above the panels when a past post is still scheduled: poster, title, "was due …", **✅ Yes, it's live** and **Not yet** (opens the card).
- One panel per daily target (📸 Instagram · 🌸 Felt Sense, ▶️ YouTube Shorts · 🌸 Felt Sense, ▶️ YouTube · 👁️ Next Word), plus "Long videos this week". Header: "1/2 posted", ✅ when met.
- **Filled slot:** the poster (76 px, its status emoji on it), the time ("6:00 PM IST · 5:00 PM Sun New York"), the title, "Was due 2 h ago" when overdue (overdue rows first, red edge), and the status control (state + next action).
- **Empty slot:** a compact dashed row "+ 9:00 AM IST · Pick a video"; a past empty slot: "– 9:00 AM IST · Nothing went out".

### 3.3 The 100 days
- A board of 100 tiles, Monday to Sunday, month labels at the left, a "LONG 1/2" marker per week.
- A tile shows its day number, date, milestone badge (🎯/🏅), one row of pips per target, and **the poster of that day's first posted (or lined-up) video** behind a dark scrim. Done = mint ring + ✅; today = ember ring + 📍; missed = struck-through number + ✖; partial ◐.
- Weeks that are still empty fold to slim rows (day number and date only), so the board stays short.
- Hover: the day's titles and statuses. Click: that day's plan.

### 3.4 Needs you
The warnings (⛔ error, ⚠️ warn, 💡 info), each a full sentence. Clicking one opens the card or the calendar. None: "🧘 Nothing needs you right now."

### 3.5 Ready, no slot
Counts per channel and the 8 newest ready videos as posters with **📅 Plan** (picker in slot mode). "See all" opens Library on "Ready to plan".

## 4. Calendar
- Header: previous, **📍 This week**, next; the range; a status legend; Week | Month; **🎞️ Ready tray** with its count (remembered open or closed).
- **Week:** 7 day columns (IST days; today tinted ember with "📍 Today"); one **lane** per channel · platform · kind (Felt Sense · Instagram, Felt Sense · YouTube Shorts, Next Word · Long videos, Next Word · Shorts). The lane label shows the channel, the platform, its slot times (IST; the platform's time on hover) and "3 lined up · 11 open".
  - In each day: the lane's slots and off-slot posts, in time order. **A planned/scheduled/posted video is a poster card**: the poster with its time and its status (emoji + word) on it, the title, and its next action (▶️ Schedule, ⏰ Scheduled it, ✅ It's live). Click → upload card.
  - **An empty future slot** is a compact dashed "+ 9:00 AM" (click → picker, or drop target). **A past empty slot** is a faint "9:00 AM –".
  - **Folded lanes:** a lane with nothing lined up this week whose sending is switched off (Felt Sense YouTube) or that has no slots folds to one line ("YouTube sending is off for this channel · 14 open slots", **Show the slots**). The chevron folds or unfolds any lane (remembered).
- **Ready tray** (right, 272 px): a filter box and the ready videos as posters in two columns, grouped by channel, with the platforms still needed (📸 ▶️). Drag a poster onto a slot, or press it to pick a slot.
- **Drag and drop:** unchanged rules (tray → empty slot plans it; a card → another empty slot of its lane moves it, asking first when it is scheduled; posted cards do not move; a refused drop shakes once). Valid slots light up mint while dragging.
- **Month:** one cell per day with the date, "Day n" (✅ when done) and up to four posters ringed in their status colour, "+2" for more. Click a day → that week.

## 5. Library
- Header: "🎬 Library · 34 videos · 22 ready to plan · 1 planned · 4 scheduled · 2 posted".
- Group tabs with counts: ✨ All · 🎞️ Ready to plan · 📝 Planned · ⏰ Scheduled · ✅ Posted · 🛠️ Making · 💤 Skipped · ⚠️ Folder not found. A video sits in the group of its most actionable post (ready before planned before scheduled before posted).
- Tools: All / Reels / Shorts / Long, sort (Newest made, Next date, Title, Length), Show old, the search term with Clear, Board | List.
- **Board:** a section per group with a grid of cards: poster (channel emoji, kind, length on it), title, "Made 14 Nov" and the folder id, one line per platform ("📸 Planned · Mon 16 Nov, 9:00 AM"), the next action and a 📁 folder button. Click → upload card.
- **List:** the compact table (poster, title, channel, length, platform lines, when, folder).

## 6. Posted
- **Totals per channel** in that channel's mood: this week, in the challenge, 👁️ views, ❤️ likes, 💬 comments (sums of each post's latest numbers).
- **YouTube numbers bar:** "🤖 YouTube numbers: last fetched 2 h ago · next refresh from 6:30 PM IST · at most 2 a day, 6 hours apart. 📸 Instagram numbers are added by hand." and **Refresh numbers** (refused politely when the limit says no; the toast says when the next refresh is allowed).
- Filters: All / Instagram / YouTube; Newest / Most views.
- **Cards:** poster (with "🟢 Live"), platform, title, when it went live (IST and the platform's zone), the link (or "Add link"), 👁️ ❤️ 💬 of the latest row, "▲ +476" since the previous row, a small views trend line, where the numbers came from ("🤖 from YouTube 2 h ago" / "✍️ added by hand"), and **Add numbers** (the form opens in the card; every field optional).
- YouTube numbers arrive by themselves: at server start when allowed and from an hourly check, at most twice a day (IST), 6 hours apart (`app/ytstats.py`, runs recorded in `data/cache/stats-runs.json`). Each run adds one row per posted YouTube video with `by: "youtube"`.

## 7. The upload card (drawer)
Top to bottom (fast to use):
1. **Head:** a compact poster (120 px; 180 px wide for long videos) with ▶ Play (the video plays in the card; ✕ closes it), the channel badge, kind, length, the title, the folder name, and file buttons 🎬 Video · 🖼️ Cover · 📁 Folder (each opens Explorer with it selected). Alerts for a missing folder or video.
2. **Platform tabs** when the video has two posts, each with its status emoji.
3. **Status control:** the road Planned → Scheduled/On YouTube → Posted/Live, one sentence ("On YouTube as Private. It goes public by itself at …"), one big next action (Pick a slot / ▶️ Schedule on YouTube / ⏰ Mark scheduled / ✅ Mark posted or Mark live / Unskip), undo links (↩ Back to planned, ↩ Not live yet), and "I already scheduled it in YouTube Studio". Under it, for YouTube: upload progress, the video link and "goes public …", "Upload again", or Connect YouTube. All the old confirm dialogs and questions (needs a time, move it on YouTube too, remove the schedule, reconnect) still come up.
4. **📋 Text to paste:** Title, Caption/Description (and Pinned comment, Related video for Next Word), each with **Copy**; long text clipped to 8 lines with "Show all"; Sources collapsed.
5. **📅 When:** the time, the date-time picker in the platform's zone, the IST equivalent, "Clear time", and the next free slots.
6. **☑️ Checklist**, **🔗 Link** and **🗒️ Notes**, **📈 Numbers** (when posted), **⚙️ From the engine** (Next Word).
7. "💤 Skip this video" / "Unskip".

## 8. Picker
A centred modal, two modes:
- **Pick a video for this slot:** the heading names the slot ("Instagram · Mon 16 Nov, 9:00 AM IST"); a list of ready items of the right channel and kind, newest first, each with thumb, title, length. A search box. Empty list → "No ready videos for this channel. Make or sync one."
- **Pick a slot for this video:** the next 12 free slots as buttons, grouped by day, plus "Another time…" which shows a date-time picker.
Choosing sets Planned and closes the modal with a toast.

## 9. States every view must handle
- **Loading:** grey skeleton blocks in the shape of the content; no spinners in the main area.
- **Empty:** a plain sentence and the one useful action (for example "No videos yet. Press Sync.").
- **Error:** a red toast with the server's sentence; the screen keeps its last good data.
- **Saving:** the control that was clicked shows a busy state and is disabled until the reply; on failure it returns to its old value.

## 10. Keyboard and access
- Tab reaches every control in a sensible order; focus is always visible.
- Esc closes the picker, then the drawer.
- `1` `2` `3` `4` switch views when no field has focus. `T` jumps to today.
- The status control is a labelled group with an ordered list of steps (`aria-current="step"`) and real buttons whose labels name the video and platform ("Mark posted: <title>, Instagram"). Checklist boxes are real checkboxes. Icon-only buttons have `aria-label`. Status is always a word as well as a colour and an emoji (emoji are hidden from screen readers).
- Everything that moves stops under `prefers-reduced-motion`.
- Drag and drop always has a click alternative (the picker).
