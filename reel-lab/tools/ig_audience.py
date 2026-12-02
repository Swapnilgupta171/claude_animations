"""Read-only Instagram audience pull for Reel Lab personas: account, follower/engaged/reached demographics,
per-reel insights and comment text. Never prints the token.
Usage: python ig_audience.py <out.json> [token.json]   (token.json = Content OS data/instagram/<page>.json)"""
import json, sys, urllib.parse, urllib.request, urllib.error
TOKEN_FILE = sys.argv[2] if len(sys.argv) > 2 else r"D:\cluade-animations\content-os\data\instagram\felt-sense.json"
rec = json.load(open(TOKEN_FILE, encoding="utf-8"))
TOK, IG = rec["token"], rec["ig_user_id"]
API = "https://graph.facebook.com/v24.0"
out = {}

def get(path, **p):
    p["access_token"] = TOK
    url = f"{API}/{path}?{urllib.parse.urlencode(p)}"
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read().decode()).get("error", {}).get("message", str(e))
        except Exception:
            msg = str(e)
        return {"_error": msg.replace(TOK, "***")}

out["account"] = get(IG, fields="username,followers_count,follows_count,media_count,biography")
demo = {}
for metric in ["follower_demographics", "engaged_audience_demographics", "reached_audience_demographics"]:
    for bd in ["age", "gender", "city", "country"]:
        params = dict(metric=metric, period="lifetime", metric_type="total_value", breakdown=bd)
        if metric != "follower_demographics":
            params["timeframe"] = "this_month"
        demo[f"{metric}:{bd}"] = get(f"{IG}/insights", **params)
# age x gender
demo["follower_demographics:age,gender"] = get(f"{IG}/insights", metric="follower_demographics", period="lifetime",
                                               metric_type="total_value", breakdown="age,gender")
out["demographics"] = demo
out["online_followers"] = get(f"{IG}/insights", metric="online_followers", period="lifetime")
out["account_30d"] = get(f"{IG}/insights", metric="reach,views,accounts_engaged,total_interactions,follows_and_unfollows,profile_links_taps",
                         period="day", metric_type="total_value", since="1761955200", until="1763683200")

media = get(f"{IG}/media", fields="id,caption,timestamp,media_product_type,is_shared_to_feed,comments_count,like_count,permalink", limit=100)
items = []
for m in media.get("data", []):
    ins = get(f"{m['id']}/insights", metric="views,reach,likes,comments,saved,shares,total_interactions,ig_reels_avg_watch_time")
    com = get(f"{m['id']}/comments", fields="text,timestamp,like_count,replies{text}", limit=100)
    items.append({"m": m, "ins": ins, "comments": com})
out["media"] = items
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("ok", len(items))
