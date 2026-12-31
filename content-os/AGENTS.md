# Content OS

Content OS owns the production calendar, tracker, channel metrics and Telegram connection. Take the route for the requested operation.

| Task | First stop |
|---|---|
| Send something to the owner's Telegram or phone | [Telegram delivery](TELEGRAM.md) |
| Check today's slots, find a tracked reel or inspect posting status | Open the running app at `http://127.0.0.1:8765`. Use Tonight, Calendar or Library for the selected channel. The [calendar export](CALENDAR.md) is a dated snapshot. |
| Refresh the Instagram stats sheet | [Daily sheet run](../ig-sheet/DAILY_RUN.md) consumes the Content OS snapshots. |
| Set up a platform or channel | [Instagram](instagram-setup.md), [YouTube](youtube-setup.md) or [add a channel](add-a-channel.md) |
| Diagnose an app action | [HTTP routes](app/server.py) name the handler and its module. Search for that action. Use [history](memory.md) for past decisions. |

The normal server entry is `python -m app.server` from `D:\cluade-animations\content-os`. Starting the server also starts its configured background jobs. One-off Telegram delivery works directly.
