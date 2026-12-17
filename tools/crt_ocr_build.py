# 1.60.0 — www/js/data/sch_ocr.js: текст со сканов листов CRT83 (обозначения, номера проводов, разъёмы), распознанный Tesseract
# на 300 dpi (обычный и повёрнутый на 90° — вертикальные подписи). Нумерация — по страницам перевода (RU); для оригинала — через RUMAP в where.js.
# Вход: ocr_pages.json / ocr_pages_rot.json (словарь «страница → текст»). Запуск: python3 tools/crt_ocr_build.py a.json b.json
import json, re, sys, os
A = json.load(open(sys.argv[1])); B = json.load(open(sys.argv[2]))
def toks(t):
    for w in re.findall(r"[A-Za-z0-9][A-Za-z0-9_./\-+()]{1,24}", t):
        w = w.strip('.-()/+_')
        if len(w) < 2: continue
        d = bool(re.search(r'\d', w)); up = w.upper() == w
        if d and re.search('[A-Za-z]', w) and (up or re.fullmatch(r'[A-Z]+\d+[a-zA-Z]?', w)): yield w
        elif not d and up and len(w) >= 3 and re.fullmatch(r'[A-Z][A-Z0-9_\-]+', w): yield w
out = []
for k in range(1, len(A) + 1):
    seen = []; 
    for w in list(toks(A.get(str(k), ''))) + list(toks(B.get(str(k), ''))):
        if w not in seen: seen.append(w)
    out.append(' '.join(seen))
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'www', 'js', 'data', 'sch_ocr.js')
open(D, 'w', encoding='utf-8').write('/* Текст со сканов листов CRT83 (обозначения, провода, разъёмы) для поиска — распознано заранее (tools/crt_ocr_build.py). */\n(window.RC=window.RC||{}).SCHOCR=' + json.dumps({'crt83': {'ru': out}}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), sum(len(x) for x in out))
