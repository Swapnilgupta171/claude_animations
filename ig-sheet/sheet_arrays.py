import json
R = json.load(open('rows.json', encoding='utf-8'))
H = ['Media ID', 'Title', 'Type', 'Posted (IST)', 'Day', 'Hour', 'Views', 'Reach', 'Likes', 'Comments', 'Saves', 'Shares', 'Reposts',
     'Avg watch (s)', 'Skip rate', 'Total watch (h)', 'Engagement rate', 'Save rate', 'Share rate', 'Views at 1-2 days', 'Views at 3-4 days', 'Views at 7-9 days',
     'Length (s)', 'Watch % of length', 'Hook method', 'Script method', 'Engine', 'Notes', 'Last fetched (IST)', 'Age at fetch (days)', 'Link']
def ms(lo, hi): return f'=MAP(A2:A,LAMBDA(id,IF(id="",,IFERROR(INDEX(FILTER(Snapshots!F:F,Snapshots!B:B=id,Snapshots!E:E>={lo},Snapshots!E:E<{hi}),1),""))))'
F = {4: '=ARRAYFORMULA(IF(LEN(A2:A),TEXT(D2:D,"ddd"),))', 5: '=ARRAYFORMULA(IF(LEN(A2:A),HOUR(D2:D),))',
     16: '=ARRAYFORMULA(IF(LEN(A2:A),IF(H2:H=0,0,(I2:I+J2:J+K2:K+L2:L)/H2:H),))',
     17: '=ARRAYFORMULA(IF(LEN(A2:A),IF(H2:H=0,0,K2:K/H2:H),))', 18: '=ARRAYFORMULA(IF(LEN(A2:A),IF(H2:H=0,0,L2:L/H2:H),))',
     19: ms(1, 2), 20: ms(3, 5), 21: ms(7, 10),
     23: '=ARRAYFORMULA(IF(LEN(A2:A),IF(W2:W="","",N2:N/W2:W),))', 29: '=ARRAYFORMULA(IF(LEN(A2:A),AC2:AC-D2:D,))'}
reels = [H] + R['reels']
for c, f in F.items(): reels[1][c] = f
SH = ['Fetched (IST)', 'Media ID', 'Title', 'Type', 'Age (days)', 'Views', 'Reach', 'Likes', 'Comments', 'Saves', 'Shares', 'Reposts', 'Avg watch (s)', 'Skip rate']
snaps = [SH] + R['snaps']
snaps[1][4] = '=ARRAYFORMULA(IF(LEN(B2:B),IFERROR(A2:A-XLOOKUP(B2:B,Reels!A2:A,Reels!D2:D)),))'
json.dump(reels, open('reels_arr.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(snaps, open('snaps_arr.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(reels), len(snaps))
