"""Vytáhne YouTube komentáře stažené přes vidIQ (vidiq_video_comments) z přepisu konverzace a uloží CSV.
Použití: python3 nastroje/yt_komentare.py VIDEO_ID hra/komentare/dil-XX-yt.csv [konverzace.jsonl ...]"""
import json, csv, glob, sys
vid, out = sys.argv[1], sys.argv[2]
soubory = sys.argv[3:] or glob.glob('/root/.claude/projects/*/*.jsonl')
kom = {}
def walk(x):
    if isinstance(x, dict):
        for v in x.values(): yield from walk(v)
    elif isinstance(x, list):
        for v in x: yield from walk(v)
    elif isinstance(x, str) and x.lstrip().startswith('{"videoId":"' + vid + '"'):
        yield x
for f in soubory:
    for line in open(f, encoding='utf-8'):
        if vid not in line or 'topComment' not in line: continue
        for s in walk(json.loads(line)):
            try: j = json.loads(s)
            except Exception: continue
            for c in j['comments']:
                t = c['topComment']; kom[c['commentId']] = (t['publishedAt'], t['author'], t['text'].replace('<br>', ' '))
                for r in c.get('replies', []): kom[r['commentId']] = (r['publishedAt'], r['author'], r['text'])
rows = sorted(kom.values())
with open(out, 'w', newline='', encoding='utf-8') as fo:
    w = csv.writer(fo); w.writerow(['autor', 'text']); [w.writerow([a, t]) for _, a, t in rows]
print(len(rows), 'komentářů,', len({a for _, a, _ in rows}), 'lidí →', out)
