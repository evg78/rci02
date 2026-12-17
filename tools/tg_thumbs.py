#!/usr/bin/env python3
"""sluchai-*.zip (из конвертера, полный режим) → www/tg/p<id>.jpg + www/js/data/tg_hash.js"""
import sys, zipfile, json, base64, os
z = zipfile.ZipFile(sys.argv[1]); d = json.loads(z.read('db/telegram.json'))
out = '/tmp/proj/www/tg'; os.makedirs(out, exist_ok=True)
for k, b in d.get('thumbs', {}).items(): open(f'{out}/p{k}.jpg', 'wb').write(base64.b64decode(b))
open('/tmp/proj/www/js/data/tg_hash.js', 'w').write('window.RC=window.RC||{};RC.TGHASH=' + json.dumps(d.get('hashes', {}), separators=(',', ':')) + ';\n')
print('миниатюр', len(d.get('thumbs', {})), 'хэшей', len(d.get('hashes', {})))
