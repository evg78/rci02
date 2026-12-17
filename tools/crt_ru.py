# 1.60.0 — схема CRT83 по переводу пользователя «CRT_Электросхемы и перечни (станки 3, 6, 11, 12) RU (восстановленный).pdf»:
# русские названия позиций (перечень компонентов, стр. 12–36 перевода), уточнённые обозначения (три прочтения OCR — голосование),
# русские названия листов, «перевод надписей» листов, ссылки на строку перечня. Правит www/js/data/loc_data.js на месте (идемпотентно:
# исходные значения хранятся в полях n0 / i0 / pg0). Данные — tools/crt_ru_data.json (собраны из PDF: текстовый слой + Tesseract).
# Запуск: python3 tools/crt_ru.py
import json, re, os, collections
D0 = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(D0, '..', 'www', 'js', 'data', 'loc_data.js')
X = json.load(open(os.path.join(D0, 'crt_ru_data.json'), encoding='utf-8'))
s = open(P, encoding='utf-8').read(); head = s[:s.index('.LOC=') + 5]; L = json.loads(s[len(head):].rstrip().rstrip(';'))
PM = X['pmap']; INV = {ru: o + 1 for o, ru in enumerate(PM)}
it = [x for x in L['items'] if x.get('s') == 'crt83']
for x in it:  # откат прежнего прогона
    if 'i0' in x: x['i'] = x.pop('i0')
    if 'n0' in x: x['n'] = x.pop('n0')
    if 'd0' in x: x['d'] = x.pop('d0')
    if 'pg0' in x: x['pg'] = x.pop('pg0')
    x.pop('ru', None)
L['items'] = [x for x in L['items'] if not x.get('add')]
it = [x for x in L['items'] if x.get('s') == 'crt83']
VAL = re.compile(r'^[A-Z][A-Z0-9_\-./()+]*$')
for x in it:  # мусор распознавания перед обозначением («Nf A30-PLATE3», «& A83_X4»)
    t = x['i'].split(' ')
    tl = t[-1].replace('Xx', 'X').upper() if len(t) > 1 else ''
    if tl and VAL.match(tl) and len(tl) >= 2 and not tl.startswith('(') and re.search(r'[\d\-]', tl): x['i0'] = x['i']; x['i'] = tl
    elif VAL.match(x['i'].replace('Xx', 'X').upper()) and x['i'] != x['i'].upper() and re.search(r'\d', x['i']): x['i0'] = x['i']; x['i'] = x['i'].replace('Xx', 'X').upper()
# в переводе часть обозначений написана по-русски (ШИНА, СИРЕНА…) — распознаются латиницей как мусор; соответствие оригиналу
CYR = {'LUMNHA': 'BUSBAR', 'CUPEHA': 'HORN', 'OUNITP': 'FILTER', 'TEPMUHAN': 'TERMINAL', 'VB': 'UPS', 'KOJIOHHAJ1': 'KOLOM L', 'KOJIOHHAT1': 'KOLOM R', '3AKUM1': 'CLAMP1', '3AKUM2': 'CLAMP2'}
def norm(t):
    t = (t or '').strip().replace(' ', '').rstrip('.')
    t = re.sub(r'(?<=[A-Z])[li|](?=[\d.])', '1', t); t = re.sub(r'(?<=\d)[li|]', '1', t); t = re.sub(r'(?<=[X\-])OV', '0V', t)
    t = re.sub(r'(?<=\d)O|O(?=\d)', '0', t); t = re.sub(r'^XOV', 'X0V', t); t = re.sub(r'^([A-Z])[iIl]$', r'\g<1>1', t); t = re.sub(r'^([A-Z])[iIl](?=[A-Z]{2}$)', r'\g<1>1', t)
    t = re.sub(r'^AS(?=[A-Z\d_\-.]|$)', 'A5', t)
    if re.fullmatch(r'8\d{2,3}', t): t = 'S' + t[1:]
    if re.fullmatch(r'[sS]\d+', t): t = 'S' + t[1:]
    if re.fullmatch(r'\d{2,3}', t): t = 'S' + t
    return t
def ed(a, b):
    a = a.upper(); b = b.upper(); dp = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        prev = dp[0]; dp[0] = i
        for j in range(1, len(b) + 1):
            cur = dp[j]; dp[j] = min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] != b[j - 1])); prev = cur
    return dp[len(b)]
byA = collections.defaultdict(list)
for x in it:
    for a in x.get('a', []): byA[a].append(x)
ZN = {}
for x in it: ZN.setdefault(x['z'], x.get('zr', ''))
def place(z):
    z = (z or '').split(' ')[0].replace('AS', 'A5').replace('O', '0')
    return z if re.fullmatch(r'(MC|A\d{1,2}|JQ|A5\w?)', z) else ''
used = set(); nm = nupd = nadd = 0
EX = {}
for x in it: EX.setdefault(norm(x['i']), x)
pre = {}
for k, r in enumerate(X['rows']):  # 1-й проход: точные совпадения
    for c in (norm(r['i2']), norm(r['i'])):
        x = EX.get(CYR.get(c, c))
        if x and x['id'] not in used: pre[k] = x; used.add(x['id']); break
for k, r in enumerate(X['rows']):
    c1, c2 = norm(r['i2']), norm(r['i'])
    if k in pre: best = pre[k]; dist = 0; used.discard(best['id'])
    else:
        sameA = [x for x in (byA.get(r['a'], []) if r['a'] not in ('0.00.00000', '1.97.00244', '0.30.70600', '0.30.70603') else []) if x['id'] not in used]
        cands = sameA or [x for x in it if x['id'] not in used] or it
        best = min(cands, key=lambda x: (min(ed(c1, norm(x['i'])), ed(c2, norm(x['i']))), x['id'] in used))
        dist = min(ed(c1, norm(best['i'])), ed(c2, norm(best['i'])))
        if sameA and dist <= max(2, len(c1) // 2): dist = 0
    ru = r['n'].strip(); ru = ru[:1].upper() + ru[1:]
    orig_list = INV.get(r['p'])
    if dist <= max(1, len(c1) // 3) and not (best['id'] in used and dist > 0):
        used.add(best['id']); nm += 1; x = best
        # обозначение: голосование «прежнее чтение / 300 dpi / 400 dpi»
        if c1 in CYR or c2 in CYR: c1 = c2 = x['i']
        v = collections.Counter([norm(x['i']), c2, c1]); cand = [q for q, _ in v.most_common() if VAL.match(q)]
        fin = cand[0] if cand and v[cand[0]] >= 2 else (x['i'] if VAL.match(x['i']) else (c1 if VAL.match(c1) else x['i']))
        if fin != x['i']: x.setdefault('i0', x['i']); x['i'] = fin; nupd += 1
        x['n0'] = x['n']; x['d0'] = x.get('d', [])
        x['n'] = ru; x['d'] = [ru] + ([x['en']] if x.get('en') else [])
        x['ru'] = 1
    else:
        des = c1 if VAL.match(c1) else (c2 if VAL.match(c2) else '')
        if des in CYR or not re.search(r'\d', des): continue
        if not des or any(y['i'] == des for y in it): continue
        z = place(r['z']) or 'MC'
        x = {'id': 'ct|' + des, 's': 'crt83', 'i': des, 'z': z, 'zr': ZN.get(z, z), 'k': 'other', 'n': ru, 'd': [ru], 'a': [r['a']] if r['a'] and r['a'] != '0.00.00000' else [], 'ar': ZN.get(z, z), 'pg': [], 'ru': 1, 'add': 1}
        L['items'].append(x); it.append(x); nadd += 1
    # строка перечня компонентов — ссылка на лист
    if orig_list:
        x['pg0'] = x.get('pg', []); x['pg'] = list(x['pg0']) + [['Перечень', orig_list, 'Перечень компонентов (стр. %d перевода)' % r['p']]]
# русские названия листов
for x in it:
    pg = x.get('pg') or []
    if not pg: continue
    if 'pg0' not in x: x['pg0'] = pg
    x['pg'] = [[p[0], p[1], (X['titles'][PM[p[1] - 1] - 1] or p[2]) if p[0] != 'Перечень' and p[1] and 0 < p[1] <= len(PM) else p[2]] for p in pg]
# перевод надписей листов: по странице оригинала
L['ctGloss'] = {str(INV[int(k)]): v for k, v in X['gloss'].items() if int(k) in INV and v}
L['sources'] = [[k, (v if k != 'crt83' else 'CRT83 — схема станка (скан, заказ G6557), станки 3, 6, 11, 12; русские названия — по вашему переводу (RU)')] for k, v in L['sources']]
open(P, 'w', encoding='utf-8').write(head + json.dumps(L, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('строк перечня', len(X['rows']), 'сопоставлено', nm, 'обозначений исправлено', nupd, 'добавлено позиций', nadd, 'листов с переводом надписей', len(L['ctGloss']))
