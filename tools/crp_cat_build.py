# Пересборка каталога сообщений CRP (www/js/data/crp_catalog.js) из русского руководства (pdftotext -layout).
# python3 tools/crp_cat_build.py manual_RU.pdf old_catalog.js out.js
import re, sys, json, subprocess
pdf, old, out = sys.argv[1:4]
txt = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout.split('\f')
FOOT = re.compile(r'^\s*\d\d/\d\d/\d\d\s+(\d+)\s*$'); HEAD = re.compile(r'^\s*Руководство по эксплуатации операторского терминала')
TITLE = re.compile(r'^(\d{1,5})\s+(\S.*)$')
def upper_ratio(s):
    L = [c for c in s if c.isalpha()]; return sum(c.isupper() for c in L) / len(L) if L else 0
lines = []  # (text, printed page) ; '' = blank
for p in txt:
    ls = p.split('\n'); pg = None
    for l in ls:
        m = FOOT.match(l)
        if m: pg = int(m.group(1))
    if pg is None or pg < 175 or pg > 286: continue
    for l in ls:
        if FOOT.match(l) or HEAD.match(l): continue
        lines.append((l.rstrip(), pg))
    lines.append(('', pg))
# entries
ents = []; cur = None
def bal(s): return s.count('(') - s.count(')')
for l, pg in lines:
    s = l.strip()
    m = TITLE.match(l) if l[:1].strip() else None
    if m and upper_ratio(' '.join(m.group(2).split()[:4])) > 0.75 and len(m.group(2)) > 3:
        cur = {'code': int(m.group(1)), 'title': m.group(2).strip(), 'page': pg, 'body': []}; ents.append(cur); continue
    if cur is None: continue
    if s and not cur['body'] and (bal(cur['title']) > 0 or (upper_ratio(s) > 0.85 and len(re.findall(r'[А-ЯA-Z]', s)) >= 4 and not TITLE.match(s))): cur['title'] += ' ' + s; continue
    cur['body'].append(s)
# группы: заголовки подряд без текста делят текст следующего
for i in range(len(ents) - 2, -1, -1):
    if not any(ents[i]['body']):
        j = i + 1
        ents[i]['shared'] = ents[j].get('shared', ents[j]['body'])
IMP = re.compile(r'(ите|йте|ьте)$', re.I)
START = re.compile(r'^(Необходимо|Следует|Нужно|Для устранения|Для отключения|При необходимости|Обратитесь|Сообщите)', re.I)
ABBR = re.compile(r'(см\.|напр\.|т\.е\.|т\.д\.|т\.п\.|стр\.|рис\.|\d+\.\d+\.?)$', re.I)
def logical(body):
    out = []; prev_blank = True
    for s in body:
        if not s: prev_blank = True; out.append(None); continue
        bullet = bool(re.match(r'^[-•–]\s', s))
        if out and out[-1] is not None and not prev_blank and not bullet:
            p = out[-1]
            if (not re.search(r'[.!?:;]$', p)) or ABBR.search(p) or bal(p) > 0 or s[:1].islower():
                out[-1] = p + ' ' + s; continue
        out.append(s); prev_blank = False
    return out
def is_act(s):
    if START.match(s): return True
    ws = re.findall(r'[А-Яа-яЁё]+', s)[:6]
    return any(IMP.search(w) and len(w) > 4 for w in ws[:3])
recs = []
for e in ents:
    lg = logical(e.get('shared') or e['body'])
    desc = []; acts = []; mode = 'd'
    for s in lg:
        if s is None:
            continue
        if mode == 'd' and is_act(s): mode = 'a'
        (desc if mode == 'd' else acts).append(re.sub(r'^[-•–]\s+', '', s))
    recs.append((e['code'], re.sub(r'\s+', ' ', e['title']), e['page'], ' '.join(desc), acts))
# флаги из старого каталога
src = open(old).read(); j = json.loads(src[src.rindex('Sim.CRPCAT = ') + 13: src.rindex('};') + 1])
flag = {r[0]: r[5] for r in j['r']}
S = []; ix = {}
def si(x):
    if x not in ix: ix[x] = len(S); S.append(x)
    return ix[x]
R = [[c, t, p, si(d) if d else -1, [si(a) for a in acts], flag.get(c, 0)] for c, t, p, d, acts in recs]
head = src[:src.rindex('Sim.CRPCAT = ') + 13]
open(out, 'w').write(head + json.dumps({'s': S, 'r': R}, ensure_ascii=False, separators=(',', ':')) + '; })();\n')
print(len(R), 'records; old', len(j['r']), '; missing', sorted(set(flag) - set(c for c, *_ in recs))[:20], '; new', sorted(set(c for c, *_ in recs) - set(flag))[:20])
