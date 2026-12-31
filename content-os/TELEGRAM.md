# Send to the owner's Telegram

Content OS owns the linked private chat for every channel. Choose by what the owner asked to receive.

## One message or one file

Run from PowerShell in any folder. Substitute the requested text or the exact file's full path.

```powershell
python D:\cluade-animations\content-os\send_telegram.py --text 'Your message'
python D:\cluade-animations\content-os\send_telegram.py --file 'D:\path\to\finished.mp4'
```

If `python` is unavailable, use `D:\cluade-animations\tools\earshot\Scripts\python.exe` as the interpreter. Use one command per requested item. The command uses the saved Content OS connection directly. An MP4 arrives as playable video. Other files arrive as documents. The one-off limit is 49 MiB. A successful call prints the Telegram message ID. If delivery is uncertain, check the chat before retrying.

## A day's scheduled Felt Sense reels

Use **Content OS → Tonight → Send to my phone**. Choose the date and preview its filled Instagram slots. Leave auto-posts armed for a delivery-only request. Disarm them only when the owner wants to take over posting.

For an agent using the running app at `http://127.0.0.1:8765`:

1. Read `GET /api/telegram/day?date=YYYY-MM-DD` for the requested date. Check the entries, problems and connection status.
2. Submit `POST /api/telegram/send` with JSON `{"date":"YYYY-MM-DD","cancel_auto":false}` for delivery only.
3. Poll `GET /api/telegram/job` until that day's job shows `done` or `failed`. A failure can follow partial delivery. Check progress before resending.

Connection setup lives in the same phone dialog. It links the owner's bot to their private chat. Keep the saved credentials out of chat and command output.
