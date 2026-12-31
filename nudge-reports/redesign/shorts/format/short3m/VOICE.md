# Voice script for ElevenLabs (same voice as Shorts 1 to 5)

Save as `shorts/voice/03-expedia-manners.mp3`. The tags in square brackets are acting notes.

## 03-expedia-manners.mp3
[curious] IShowSpeed. ... The most well-mannered streamer on earth.

[laughs] Okay, nobody said that.

But Expedia did say they picked him for his "extreme curiosity" about other cultures. ... [sarcastic] This guy.

So they make him their official travel partner, and send him island hopping across the Caribbean, live, for twelve hours. With no script.

[curious] Were they worried? Their communications boss said, quote, "We know who he is."

[whispers] They also built a war room. That's their word. People watching the stream, picking out the safest moments to post.

Because the stream isn't the ad. The stream is the mine. The clips are the gold.

He gets to be chaos for twelve hours. They only need the good bits.

[curious] So that clip of him on vacation? ... [mischievously] That was the ad.

## Swap the voice in
From `shorts/format/short3m`: `src/retime.py`, `src/shots_json.py`, `src/ghosts.py`, `src/mix.py --audio`; then in `shorts/collage`: `kit/pack.py short3m --30`, `kit/render.py short3m 4`. retime.py uses the mp3 above as soon as it exists.

## Sources
- "extreme curiosity" about other cultures and "We know who he is" (Lauri Metrose, SVP global communications): Marketing Brew, 30 Apr 2026.
- No script, war room for the most brand-safe moments: Digiday, 11 May 2026.
- Official Travel Partner, 12-hour stream, Caribbean: Hotel Dive, 5 May 2026.
- The "well-mannered" line is Nudge's joke and is taken back in the next line. Never credit it to Expedia.
