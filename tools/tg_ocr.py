#!/usr/bin/env python3
"""ocr из sluchai-*.zip (конвертер с распознаванием) → поле ocr во встроенных данных www/js/data/tg_data.js"""
import sys, zipfile, json
d = json.loads(zipfile.ZipFile(sys.argv[1]).read('db/telegram.json'))
p = '/tmp/proj/www/js/data/tg_data.js'; s = open(p, encoding='utf8').read()
k = s.index('RC.TGDATA_BUILTIN = ') + 20; data = json.loads(s[k:].rstrip().rstrip(';'))
import re
STOP = re.compile(r'^(redmi|note|pro|aape|poco|xiaomi|shot|camera|samsung|galaxy|ai|edi|font|red)$', re.I)
ocr = {}
for kk, v in d.get('ocr', {}).items():
    w = [t for t in v.split() if not STOP.match(t) and not re.match(r'^\d{2}[:.]\d{2}([:.]\d{2,4})?$', t)]
    if w: ocr[kk] = ' '.join(w)
data['ocr'] = ocr
res = s[:k] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(p, 'w', encoding='utf8').write(res)
print('фото с текстом:', len(data['ocr']))
