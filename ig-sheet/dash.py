import json
G = [None] * 11  # A..K
rows = [[None] * 11 for _ in range(50)]
def put(r, c, v): rows[r - 1][c] = v
put(1, 0, 'Felt Sense reels: which reels hold viewers')
put(2, 0, 'Every number here is a formula over the Reels tab. Medians are used because one 156K reel would distort averages. On Reels, the yellow columns (Length, Hook method, Script method, Engine, Notes) are filled in by hand.')
put(4, 0, 'Overview'); 
ov = [('Reels tracked', '=COUNTA(Reels!A2:A)'), ('Total views', '=SUM(Reels!G2:G)'), ('Median views per reel', '=MEDIAN(Reels!G2:G)'),
      ('Median avg watch (s)', '=MEDIAN(Reels!N2:N)'), ('Median skip rate', '=MEDIAN(Reels!O2:O)'), ('Median save rate', '=MEDIAN(Reels!R2:R)'), ('Median share rate', '=MEDIAN(Reels!S2:S)')]
for k, (a, f) in enumerate(ov): put(5 + k, 0, a); put(5 + k, 1, f)
HDR = ['Reels', 'Median views', 'Median avg watch (s)', 'Median skip rate', 'Median save rate', 'Median share rate']
COLS = ['G', 'N', 'O', 'R', 'S']
def section(r, title, key, groups):
    put(r, 0, title); put(r + 1, 0, 'Group')
    for j, h in enumerate(HDR): put(r + 1, 1 + j, h)
    for g_i, g in enumerate(groups):
        rr = r + 2 + g_i; put(rr, 0, g)
        put(rr, 1, f'=COUNTIF(Reels!${key}$2:${key},$A{rr})')
        for j, c in enumerate(COLS):
            put(rr, 2 + j, f'=IFERROR(MEDIAN(FILTER(Reels!${c}$2:${c},Reels!${key}$2:${key}=$A{rr})),"")')
section(13, 'By type', 'C', ['Main', 'Trial'])
section(18, 'By script method', 'Z', ['classic', 'open-loop'])
section(23, 'By engine', 'AA', ['studio', '3D lab', 'plate'])
section(29, 'By hook method', 'Y', ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7'])
put(39, 0, 'By posting hour (IST)')
put(40, 0, "=QUERY(Reels!A1:AE,\"select F, count(A), avg(G), avg(N), avg(O) where A <> '' group by F order by F label F 'Hour', count(A) 'Reels', avg(G) 'Avg views', avg(N) 'Avg watch (s)', avg(O) 'Avg skip rate'\",1)")
put(39, 8, 'By day')
put(40, 8, "=QUERY(Reels!A1:AE,\"select E, count(A), avg(N), avg(O) where A <> '' group by E label E 'Day', count(A) 'Reels', avg(N) 'Avg watch (s)', avg(O) 'Avg skip rate'\",1)")
tops = [(4, 'Top 5 by views', 'G', 'Views', 'FALSE'), (13, 'Top 5 by avg watch', 'N', 'Avg watch (s)', 'FALSE'),
        (21, 'Lowest 5 skip rates', 'O', 'Skip rate', 'TRUE'), (29, 'Top 5 by save rate', 'R', 'Save rate', 'FALSE')]
for r, t, c, h, asc in tops:
    put(r, 8, t); put(r + 1, 8, 'Title'); put(r + 1, 9, 'Type'); put(r + 1, 10, h)
    put(r + 2, 8, f'=SORTN(FILTER({{Reels!B2:B,Reels!C2:C,Reels!{c}2:{c}}},Reels!A2:A<>""),5,0,3,{asc})')
while rows and all(v is None for v in rows[-1]): rows.pop()
json.dump(rows, open('dash_arr.json', 'w'), separators=(',', ':'))
print(len(rows))
