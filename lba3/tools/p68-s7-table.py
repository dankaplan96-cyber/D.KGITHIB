# #68 stage 7: the played cost before | after as a table (tools/p68-s6-played.mjs's files in captures/p68-s7/): draw calls
# min / avg / max; k triangles min / avg / max. Run from lba3/:   python3 tools/p68-s7-table.py [ready]
import json, os
D = 'captures/p68-s7'
import sys
# (READY: the runs with READY=1, the island's people and kits in before measuring; else the 5 s wait stage 6 measured with)
F = [('played-ready-old.json', '`&p68s7=old` (stage 6)'), ('played-ready-after.json', 'stage 7')] if 'ready' in sys.argv else \
    [('played-baseline-head.json', 'stage 6 (before the merge of stage 7)'), ('played-old.json', '`&p68s7=old`'), ('played-after.json', 'stage 7'), ('played-nofog.json', 'stage 7, `&p68s7fog=old`')]
T = {f: json.load(open(f'{D}/{f}')) for f, _ in F if os.path.exists(f'{D}/{f}')}
cols = [(f, l) for f, l in F if f in T]
print('| place | ' + ' | '.join(l for _, l in cols) + ' |'); print('|---' * (len(cols) + 1) + '|')
AF = cols[-1][0] if 'ready' in sys.argv else 'played-after.json'
sq = T.get(AF, {}).get('Citadel: the square')
for k in T[cols[0][0]]:
    if not isinstance(T[cols[0][0]][k], dict) or 'calls' not in T[cols[0][0]][k]: continue
    cell = lambda v: ' / '.join(map(str, v['calls'])) + '; ' + ' / '.join(map(str, v['ktris'])) if v else '—'
    print(f'| {k} | ' + ' | '.join(cell(T[f].get(k)) for f, _ in cols) + ' |')
if sq and AF in T:
    A = T[AF]; over = [k for k, v in A.items() if isinstance(v, dict) and 'calls' in v and k.startswith('the island') and (v['calls'][1] > sq['calls'][1] or v['calls'][2] > sq['calls'][2] or v['ktris'][1] > sq['ktris'][1] or v['ktris'][2] > sq['ktris'][2])]
    print('\nisland places over the square (avg or max, draws or triangles), stage 7:', over or 'none')
