import json
def rgb(h): h = h.lstrip('#'); return {'red': round(int(h[0:2], 16) / 255, 3), 'green': round(int(h[2:4], 16) / 255, 3), 'blue': round(int(h[4:6], 16) / 255, 3)}
NAVY, GOLD, YEL, GREY, LIGHT, WHITE = '#1C2A4A', '#9C6B00', '#FFF2CC', '#F1F3F6', '#DCE3EF', '#FFFFFF'
R = []
def rng(s, r0, r1, c0, c1):
    g = {'sheetId': s, 'startRowIndex': r0, 'startColumnIndex': c0, 'endColumnIndex': c1}
    if r1 is not None: g['endRowIndex'] = r1
    return g
def fmt(s, r0, r1, c0, c1, **f):
    cell, fields, tf = {}, [], {}
    if 'bold' in f: tf['bold'] = f['bold']; fields.append('userEnteredFormat.textFormat.bold')
    if 'italic' in f: tf['italic'] = f['italic']; fields.append('userEnteredFormat.textFormat.italic')
    if 'size' in f: tf['fontSize'] = f['size']; fields.append('userEnteredFormat.textFormat.fontSize')
    if 'font' in f: tf['fontFamily'] = f['font']; fields.append('userEnteredFormat.textFormat.fontFamily')
    if 'fg' in f: tf['foregroundColorStyle'] = {'rgbColor': rgb(f['fg'])}; fields.append('userEnteredFormat.textFormat.foregroundColorStyle')
    if tf: cell['textFormat'] = tf
    if 'bg' in f: cell['backgroundColorStyle'] = {'rgbColor': rgb(f['bg'])}; fields.append('userEnteredFormat.backgroundColorStyle')
    if 'num' in f:
        t = 'DATE_TIME' if 'yy' in f['num'] else 'NUMBER'
        cell['numberFormat'] = {'type': t, 'pattern': f['num']}; fields.append('userEnteredFormat.numberFormat')
    if 'wrap' in f: cell['wrapStrategy'] = f['wrap']; fields.append('userEnteredFormat.wrapStrategy')
    if 'valign' in f: cell['verticalAlignment'] = f['valign']; fields.append('userEnteredFormat.verticalAlignment')
    R.append({'repeatCell': {'range': rng(s, r0, r1, c0, c1), 'cell': {'userEnteredFormat': cell}, 'fields': ','.join(fields)}})
def width(s, c0, c1, px): R.append({'updateDimensionProperties': {'range': {'sheetId': s, 'dimension': 'COLUMNS', 'startIndex': c0, 'endIndex': c1}, 'properties': {'pixelSize': px}, 'fields': 'pixelSize'}})
def height(s, r0, r1, px): R.append({'updateDimensionProperties': {'range': {'sheetId': s, 'dimension': 'ROWS', 'startIndex': r0, 'endIndex': r1}, 'properties': {'pixelSize': px}, 'fields': 'pixelSize'}})
def freeze(s, rows, cols=0): R.append({'updateSheetProperties': {'properties': {'sheetId': s, 'gridProperties': {'frozenRowCount': rows, 'frozenColumnCount': cols}}, 'fields': 'gridProperties.frozenRowCount,gridProperties.frozenColumnCount'}})
def header(s, r, c0, c1, bg=NAVY): fmt(s, r, r + 1, c0, c1, bold=True, fg=WHITE if bg in (NAVY, GOLD) else NAVY, bg=bg, wrap='WRAP', valign='MIDDLE')
def dv(c, opts): R.append({'setDataValidation': {'range': rng(0, 1, 1000, c, c + 1), 'rule': {'condition': {'type': 'ONE_OF_LIST', 'values': [{'userEnteredValue': o} for o in opts]}, 'strict': False, 'showCustomUi': True}}})
def grad(s, c, low_good):
    g, r_ = rgb('#D9EAD3'), rgb('#F4CCCC')
    R.append({'addConditionalFormatRule': {'rule': {'ranges': [rng(s, 1, 1000, c, c + 1)], 'gradientRule': {
        'minpoint': {'colorStyle': {'rgbColor': g if low_good else r_}, 'type': 'MIN'},
        'midpoint': {'colorStyle': {'rgbColor': rgb('#FFFFFF')}, 'type': 'PERCENTILE', 'value': '50'},
        'maxpoint': {'colorStyle': {'rgbColor': r_ if low_good else g}, 'type': 'MAX'}}}, 'index': 0}})
def note(s, r, c, text): R.append({'updateCells': {'rows': [{'values': [{'note': text}]}], 'fields': 'note', 'start': {'sheetId': s, 'rowIndex': r, 'columnIndex': c}}})

for s, cols in [(0, 31), (1, 14), (2, 12), (3, 3), (4, 11)]: fmt(s, 0, None, 0, cols, font='Arial', size=10)
# Reels
header(0, 0, 0, 31); height(0, 0, 1, 42); freeze(0, 1, 2)
for c in (22, 24, 25, 26, 27): header(0, 0, c, c + 1, GOLD); fmt(0, 1, 1000, c, c + 1, bg=YEL)
for c0, c1 in ((4, 6), (16, 22), (23, 24), (29, 30)): fmt(0, 1, 1000, c0, c1, bg=GREY)
for c0, c1, n in ((3, 4, 'dd mmm yyyy hh:mm'), (6, 13, '#,##0'), (13, 14, '0.0'), (14, 15, '0.0%'), (15, 16, '0.0'), (16, 19, '0.0%'), (19, 22, '#,##0'),
                  (22, 23, '0.0'), (23, 24, '0%'), (28, 29, 'dd mmm yyyy hh:mm'), (29, 30, '0.0')):
    fmt(0, 1, 1000, c0, c1, num=n)
for c0, c1, px in ((0, 1, 140), (1, 2, 320), (2, 3, 60), (3, 4, 130), (4, 6, 50), (6, 22, 85), (22, 23, 75), (23, 24, 85), (24, 25, 85),
                   (25, 26, 100), (26, 27, 80), (27, 28, 260), (28, 29, 130), (29, 30, 85), (30, 31, 290)):
    width(0, c0, c1, px)
dv(24, ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7']); dv(25, ['open-loop', 'classic']); dv(26, ['studio', '3D lab', 'plate'])
R.append({'setBasicFilter': {'filter': {'range': rng(0, 0, 1000, 0, 31)}}})
grad(0, 14, True); grad(0, 13, False)
note(0, 0, 0, 'Source: Instagram Graph API v24.0 (media + insights), 36 reels, run 2026-11-30 17:33 IST. Run by Claude with a read-only script. Details on the Data Sources tab.')
# Snapshots
header(1, 0, 0, 14); height(1, 0, 1, 32); freeze(1, 1, 0)
fmt(1, 1, None, 4, 5, bg=GREY)
for c0, c1, n in ((0, 1, 'dd mmm yyyy hh:mm'), (4, 5, '0.0'), (5, 12, '#,##0'), (12, 13, '0.0'), (13, 14, '0.0%')): fmt(1, 1, None, c0, c1, num=n)
for c0, c1, px in ((0, 1, 130), (1, 2, 140), (2, 3, 320), (3, 4, 60), (4, 14, 85)): width(1, c0, c1, px)
note(1, 0, 0, 'Source: Instagram Graph API v24.0 (media + insights), one row per reel per fetch. First fetch 2026-11-30 17:33 IST, run by Claude. Rows are only added, never changed.')
# Dashboard
fmt(2, 0, 1, 0, 1, bold=True, size=15, fg=NAVY)
R.append({'mergeCells': {'range': rng(2, 1, 2, 0, 11), 'mergeType': 'MERGE_ALL'}})
fmt(2, 1, 2, 0, 11, italic=True, wrap='WRAP', valign='TOP', fg='#555555'); height(2, 1, 2, 38)
for r, c in ((3, 0), (12, 0), (17, 0), (22, 0), (28, 0), (38, 0), (3, 8), (12, 8), (20, 8), (28, 8), (38, 8), (56, 0)):
    fmt(2, r, r + 1, c, c + 1, bold=True, size=11, fg=NAVY)
for r in (13, 18, 23, 29): header(2, r, 0, 7, LIGHT)
for r in (4, 13, 21, 29): header(2, r, 8, 11, LIGHT)
header(2, 39, 0, 5, LIGHT); header(2, 39, 8, 12, LIGHT)
fmt(2, 4, 11, 0, 1, bold=True)
for r0, r1, c0, c1, n in ((4, 7, 1, 2, '#,##0'), (7, 8, 1, 2, '0.0'), (8, 11, 1, 2, '0.0%'), (14, 37, 2, 3, '#,##0'), (14, 37, 3, 4, '0.0'), (14, 37, 4, 7, '0.0%'),
                          (5, 10, 10, 11, '#,##0'), (14, 19, 10, 11, '0.0'), (22, 27, 10, 11, '0.0%'), (30, 35, 10, 11, '0.0%'),
                          (40, 56, 2, 3, '#,##0'), (40, 56, 3, 4, '0.0'), (40, 56, 4, 5, '0.0%'), (40, 56, 10, 11, '0.0'), (40, 56, 11, 12, '0.0%')):
    fmt(2, r0, r1, c0, c1, num=n)
for c0, c1, px in ((0, 1, 200), (1, 7, 115), (7, 8, 30), (8, 9, 330), (9, 10, 70), (10, 12, 110)): width(2, c0, c1, px)
def line_chart(title, col, anchor_col, axis):
    return {'addChart': {'chart': {'spec': {'title': title, 'basicChart': {'chartType': 'LINE', 'legendPosition': 'NO_LEGEND', 'headerCount': 1,
        'axis': [{'position': 'BOTTOM_AXIS', 'title': 'Posted (IST)'}, {'position': 'LEFT_AXIS', 'title': axis}],
        'domains': [{'domain': {'sourceRange': {'sources': [rng(0, 0, 1000, 3, 4)]}}}],
        'series': [{'series': {'sourceRange': {'sources': [rng(0, 0, 1000, col, col + 1)]}}, 'targetAxis': 'LEFT_AXIS'}]}},
        'position': {'overlayPosition': {'anchorCell': {'sheetId': 2, 'rowIndex': 57, 'columnIndex': anchor_col}, 'widthPixels': 620, 'heightPixels': 320}}}}}
R.append(line_chart('Avg watch per reel over time', 13, 0, 'Avg watch (s)'))
R.append(line_chart('Skip rate per reel over time', 14, 8, 'Skip rate'))
# How it updates
fmt(3, 0, 1, 0, 1, bold=True, size=15, fg=NAVY)
fmt(3, 0, None, 0, 1, valign='TOP'); fmt(3, 0, None, 1, 2, wrap='WRAP', valign='TOP')
for r in (2, 8, 15, 22): fmt(3, r, r + 1, 0, 2, bold=True, bg=LIGHT, fg=NAVY)
for r in list(range(3, 7)) + list(range(9, 14)) + list(range(16, 21)) + list(range(23, 28)): fmt(3, r, r + 1, 0, 1, bold=True)
width(3, 0, 1, 220); width(3, 1, 2, 720)
# Data Sources
header(4, 0, 0, 11); fmt(4, 1, None, 0, 11, wrap='WRAP', valign='TOP'); width(4, 0, 11, 170); freeze(4, 1, 0)
json.dump(R, open('fmt_requests.json', 'w'), separators=(',', ':'))
print(len(R), 'requests', len(json.dumps(R)), 'bytes')
