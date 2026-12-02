# Instagram connection: one-time setup (for the owner)

Content OS will read your reel numbers (and, in week 2, post reels) through Meta's **official Instagram API**, the same way the YouTube button uses Google's. Instagram sees an app you own and allowed, not a bot. Nothing logs into the Instagram website or app for you.

You do this once, in about 30 minutes. Claude can't do it for you: it means creating an app and a key in your own Meta account.

**Never paste the access token into a chat** (with Claude or anyone). It goes only into Content OS on your PC.

> **What actually worked (2026-11-21):** Meta's newer flow is **Use cases → Customize → API setup with Unified login**. It needed (1) a free business portfolio (a brand-new Facebook account must wait about an hour first), (2) `the_felt.sense_studio` added under **App roles → Instagram Testers** and accepted in the Instagram app, (3) **Create new configuration → Create from template** (a system-user token that never expires; add `instagram_manage_insights`), and (4) **2. Generate access tokens → Generate token**. The token goes into `data\instagramelt-sense-token.txt`, and Content OS imports and deletes it. Ignore the Redirect URL, webhooks and App Review. The steps below are the original plan.

---

## Step 0: check the Instagram account type (2 min)
1. Instagram app → your profile → ☰ → **Settings and activity** → **Account type and tools**.
2. It should say **Professional account** (Creator or Business both work). You see Insights, so it almost certainly already is.
3. Trial reels need a professional account. You already use them, so this is fine.

## Step 1: Meta developer account (5 min)
1. Open **developers.facebook.com** on the PC and click **Get started** / **Log in**.
2. Meta asks for a Facebook login for developer accounts. Use your own. It does **not** have to be linked to the Instagram page.
3. Confirm your email or phone if asked, and pick **Developer** as your role.

## Step 2: create the app (5 min)
1. **My Apps** → **Create app**.
2. Name: `Content OS Felt Sense`. Contact email: yours.
3. Use case: **Manage messaging & content on Instagram** (the wording may vary a little; pick the Instagram one, not "Facebook Login").
4. Business portfolio: **I don't want to connect a business portfolio yet**. Then **Create app**.
   - **Update 2026-11-20:** the newer "API setup with Unified login" page now **requires** a business portfolio before it shows **Generate access tokens**. Click **+ Business portfolio** → **Create** (free; name `Felt Sense Studio`, your name and email). No business verification or documents are needed for an app in Development mode. If token generation then can't find the Instagram account, add it to the portfolio in **business.facebook.com → Settings → Accounts → Instagram accounts → Add**.
5. Leave the app in **Development** mode. Only your own account will use it, so there's **no App Review** and no business verification.

## Step 3: add the Instagram account and make a token (10 min)
1. In the app: **Use cases** → the Instagram use case → **Customize** (or **API setup with Instagram login**).
2. Under **Permissions**, make sure these are added:
   - `instagram_business_basic`
   - `instagram_business_manage_insights` ← week 1 (numbers)
   - `instagram_business_content_publish` ← week 2 (posting); adding it now saves a second login later
3. Section **Generate access tokens** → **Add account** → log in as **@the_felt.sense_studio** → allow everything it lists.
   - If Meta says the account needs a role: **App roles** → **Roles** → **Add people** → **Instagram Tester** → `the_felt.sense_studio`. Then in the Instagram app go to **Settings** → **Website permissions** → **Apps and websites** → **Tester invites** → **Accept**, and try **Add account** again.
4. Next to the account, click **Generate token**, tick the box, and **copy the token**. It's a long string that starts with `IG`. Meta shows it only once; if you lose it, generate a new one.
   - This token lasts **60 days**. Content OS renews it by itself before it runs out, as long as the app is opened at least once every ~50 days.

## Step 4: give the token to Content OS (2 min)
**Once the Instagram feature is built (Job IG-A):**
1. Open Content OS → top bar → **Instagram** → **Connect** next to Felt Sense.
2. Paste the token and press **Save**. Content OS checks it and shows `Connected as @the_felt.sense_studio`.

**If you finish the setup before the feature is built:** paste the token into a new text file at
`D:\cluade-animations\content-os\data\instagram\felt-sense-token.txt` (create the `instagram` folder). Content OS imports it on first start and deletes the file.

## Step 5: first check (1 min)
1. Content OS → **Instagram** → **Fetch numbers now**.
2. Open one posted reel's card. Its stats row should show views, reach, likes, comments, saves, shares and average watch time, marked "from Instagram".
3. Tell Claude whether your **trial reels** showed up too. Meta's media list may only include reels on your grid, and this is the one thing we have to check against your real account.

---

## Week 2: posting (no extra setup if you added the publish permission in Step 3)
- If you skipped `instagram_business_content_publish`, add it in Step 3 and press **Generate token** again, then reconnect in Content OS.
- First test: one trial reel at a slot where a late or failed post wouldn't matter. Check it in the Instagram app before trusting the button.

## What it can't do (so you know what stays manual)
- **Trending sounds** can't be added through the API. Posts go out with the video's own audio.
- **Sharing a winning trial to your followers** (graduation) is done in the Instagram app: open the trial reel → share to profile. Content OS reminds you at 19:30.
- **Skip rate and the retention graph** aren't in the API. Screenshot them when Reel Lab needs them.
- **Posting at an exact time** only works while your PC and Content OS are running at that time. Instagram's API has no "publish later" option.
- **Other people's accounts:** no scraping. Use the ig-viral skill for niche research.

## If something goes wrong
- **"Token expired / invalid":** generate a new token (Step 3.4) and reconnect (Step 4).
- **You changed your Instagram password, or removed the app** under Website permissions → Apps and websites: same fix.
- **To stop everything:** Instagram app → Settings → Website permissions → Apps and websites → remove **Content OS Felt Sense**.
