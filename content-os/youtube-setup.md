# Send to YouTube: one-time setup (for the owner)

The "Send to YouTube" button uploads a video through YouTube's official upload tool (the YouTube Data API) and schedules it. YouTube sees an app that you own and allowed, not a bot. Before the button works, Google needs to know about the app. You do this once, in about 15 minutes, in your own Google account. Claude cannot do it for you: it means creating keys in your account.

## Step 1: make a Google Cloud project
1. Open **console.cloud.google.com**. Sign in with the Google account that manages your YouTube channels.
2. Click the project picker at the top, then **New project**. Name it `Content OS` and click **Create**. Make sure it is selected.

## Step 2: turn on the YouTube API
1. Menu ☰ → **APIs & Services** → **Library**.
2. Search for **YouTube Data API v3**, open it and click **Enable**.

## Step 3: the consent screen
1. Menu ☰ → **Google Auth Platform** (in some accounts it is called **OAuth consent screen**). Click **Get started**.
2. App name: `Content OS`. Support email: your email. Click Next.
3. Audience: **External**. Contact email: your email. Accept and click **Create**.
4. Go to **Audience** and click **Publish app**, so its status reads **In production**.
   - This matters. In "Testing" mode Google signs you out every 7 days, and the button would stop working each week.
   - You do not need Google's verification. Only you will use the app.

## Step 4: the key file
1. Go to **Clients** (or **Credentials** → **Create credentials** → **OAuth client ID**).
2. Application type: **Desktop app**. Name: `Content OS`. Click **Create**.
3. Click **Download JSON**.
4. Rename the file to `client_secret.json` and put it in:
   `D:\cluade-animations\content-os\data\youtube\client_secret.json`
   (create the `youtube` folder if it is not there).
5. Keep this file private. Do not upload it or send it to anyone.

## Step 5: connect Next Word (Felt Sense later)
Only **Next Word** has a YouTube channel for now, so connect only that one. The Felt Sense YouTube button is switched off in `config.json` until that channel exists (see "Adding Felt Sense later" at the end).
1. Double-click **Stop OS** (in `content-os\launch`), then double-click the **OS** icon, so the app reads the new file.
2. Click the **YouTube** button in the top bar (it opens **YouTube accounts**), then click **Connect** next to **Next Word**. (The **Connect YouTube** button in a Next Word post's upload card does the same.)
3. A Google page opens. Choose the Google account that owns the Next Word channel, and the **Next Word** channel itself if Google asks which channel (brand account).
4. Google shows "Google hasn't verified this app". That is expected, because it is your own app. Click **Advanced** -> **Go to Content OS** -> **Continue**. Keep both permission boxes ticked.
5. The tab says "Connected Next Word to YouTube channel '...'". Check that the channel name is right, then close the tab.
6. **Reconnect once to allow moving videos.** Connections made before 15 Nov 2026 lack the permission to change a video that is already on YouTube. If Content OS says "Reconnect once to allow moving videos on YouTube", open **YouTube accounts**, press **Reconnect** and keep every box ticked. Uploads work without it; moving or unscheduling a video needs it.

## Step 6: the first test (important)
1. Pick a **Next Word** Short whose time is at least a day away. Click **Send to YouTube**, read the confirm box and click **Upload and schedule**.
2. When it says done, open **YouTube Studio → Content**. The video should show **Scheduled** with the right date and time.
3. If it shows as **Private** with a lock or a "restricted" note instead, YouTube wants an API audit for your project. Tell Claude: the fix is to fill in YouTube's "API Services audit" form, which is free. Until it is approved, keep uploading by hand.

## Good to know
- **What the button does.** It uploads the video as Private, with "go Public" set for the planned time, using the title and description from the card. Sources lines are never included. It also ticks **Scheduled**; for Next Word, that updates the video's `status.json`.
- **Limit.** YouTube allows 100 uploads a day, far more than you post.
- **Pinned comment and related video.** These still have to be done by hand in YouTube Studio; the API cannot pin comments. The card keeps their Copy buttons.
- **Covers.** No cover or thumbnail is ever uploaded (new channels cannot set custom thumbnails). Set one by hand in YouTube Studio later if you want; the switch `set_thumbnail` in `config.json` stays off.
- **Undo access.** Use **Disconnect** in the app, or remove "Content OS" at **myaccount.google.com/permissions**.

## Adding Felt Sense later
When the Felt Sense YouTube channel exists:
1. Ask Claude to turn on `youtube_upload` for Felt Sense in `config.json` (set `"enabled": true`), then restart with Stop OS and OS.
2. Click **YouTube** in the top bar and **Connect** next to **Felt Sense**, signing in with the account that owns that channel and choosing that channel.
3. No new Google Cloud project is needed. The same `client_secret.json` works for both channels.
