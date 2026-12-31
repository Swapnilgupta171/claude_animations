# Random row checks

Five rows selected with PowerShell `Get-Random -Count 5` from the rebuilt CSV. `already_following` is the state immediately before the reel; `follow` records a new follow during or immediately after it. An empty comment means no comment was posted; `?` marks information not stated clearly. Moods come from ROUNDS.md, and rank comes from each report's final ordering.

## Round 5, Nadia, A

- “I stop immediately at the two cups and watch to the end, about 40 seconds.” Supports stopped=y, watch_sec=end, and blank swipe_sec.
- “It's already saved. I look at the profile briefly ... I don't send it to him ... No public comment.” Supports save=y, profile_visit=y, share=n, and blank share_to/comment. The section does not state a like, so like=? is retained.
- “I follow Felt Sense already” and “I look at the profile briefly, then go back to the reel” support already_following=y and follow=n. The order “E, A, B, D, F, C, G” gives rank=2; ROUNDS.md gives Just hurt.

## Round 3, Nadia, C

- “I stop for the felt objects and watch to the end, around 35 seconds.” Supports stopped=y, watch_sec=end, and blank swipe_sec.
- “No comment or share. I have already liked it; I leave that as it is.” Supports like=y, share=n, and blank share_to/comment. The section says nothing about saving or a profile visit: both are ?.
- “I'm following this page now” and no new follow in this section support already_following=y and follow=n. The order “F, E, B, A, D, C, G” gives rank=6; ROUNDS.md gives Calm.

## Round 1, Meera, B

- “I stop at the aunt and watch to the end, roughly 40 seconds.” Supports stopped=y, watch_sec=end, and blank swipe_sec.
- “I like it and save it ... I'm not typing a psychology word in the comments ... No share or follow.” Supports like=y, save=y, share=n, follow=n, and blank share_to/comment. No profile visit is stated, so profile_visit=?; the report says “I wouldn't follow today,” supporting already_following=n.
- The order “A, D, E, B, F, C, G” gives rank=4; ROUNDS.md gives Just hurt.

## Round 4, Nadia, E

- “The stillness makes me pause. I watch to the end, about 25 seconds.” Supports stopped=y, watch_sec=end, and blank swipe_sec.
- “Nothing. It's already saved. I certainly don't comment a number.” Supports like=n, save=y, share=n, profile_visit=n, and blank share_to/comment: no new actions are described.
- “I follow this page” and “I'm already following” support already_following=y; “Nothing” supports follow=n. The order “A, B, E, F, C, D, G” gives rank=3; ROUNDS.md gives Irritated.

## Round 3, Meera, D

- “I stop at the unsent letters and watch to the end, about 35 seconds.” Supports stopped=y, watch_sec=end, and blank swipe_sec.
- “I like it and leave it saved. I open my chat with Ritu to send it again, type ‘me tonight 😭’, then delete it ... No comment, profile visit or follow.” Supports like=y, save=y, share=n, profile_visit=n, follow=n, and blank share_to/comment. The deleted text was a private draft, not a posted comment or share.
- She follows after E, which appears later in the round's feed order, so already_following=n at D. The order “E, A, D, C, B, F, G” gives rank=3; ROUNDS.md gives Lonely 1 AM.
