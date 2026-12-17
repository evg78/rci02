#!/usr/bin/env python3
"""Telegram-экспорт (result.json) → www/js/data/tg_data.js (RC.TGDATA).
Сообщения: [id, минуты с 2024-01-01, автор, текст, фото(0/1), reply_to, вид(''|'v' голос|'f' видео|'s' стикер|'a' аудио|'d' файл)]
Сессии (случаи): разрыв > GAP минут или смена дня → новый случай."""
import json, sys, os, re, time
sys.path.insert(0, os.path.dirname(__file__))
src, out = sys.argv[1], sys.argv[2]
GAP = 45
def load(p):
    s = open(p, encoding='utf8').read()
    try: return json.loads(s), True
    except Exception:
        i = s.rfind('\n  },'); s = s[:i] + '\n  }\n ]\n}'
        return json.loads(s), False
def txt(x):
    t = x.get('text', '')
    if isinstance(t, str): return t
    return ''.join(p if isinstance(p, str) else p.get('text', '') for p in t)
d, complete = load(src)
EPOCH = 1704067200  # 2024-01-01 UTC
KIND = {'voice_message': 'v', 'video_message': 'f', 'video_file': 'f', 'sticker': 's', 'audio_file': 'a', 'animation': 'f'}
authors, aidx, msgs = [], {}, []
for x in d['messages']:
    if x.get('type') != 'message': continue
    a = x.get('from') or x.get('author') or '—'
    if a not in aidx: aidx[a] = len(authors); authors.append(a)
    t = txt(x).strip()
    k = KIND.get(x.get('media_type'), '')
    if not k and x.get('file') and not x.get('photo'): k = 'd'
    if x.get('poll'): t = (t + ' Опрос: ' + x['poll'].get('question', '')).strip()
    ph = 1 if x.get('photo') else 0
    if not t and not ph and not k: continue
    msgs.append([x['id'], (int(x['date_unixtime']) - EPOCH) // 60, aidx[a], t, ph, x.get('reply_to_message_id') or 0, k])
# сессии
sess, start = [], 0
for i in range(1, len(msgs) + 1):
    if i == len(msgs) or msgs[i][1] - msgs[i - 1][1] > GAP:
        sess.append([start, i - 1]); start = i
photos = {}
for x in d['messages']:
    if x.get('photo'): photos[x['id']] = x['photo']
meta = {'name': d.get('name', ''), 'chan': d.get('id'), 'built': int(time.time()), 'epoch': EPOCH, 'complete': complete,
        'first': msgs[0][1] if msgs else 0, 'last': msgs[-1][1] if msgs else 0}
js = '/* Сгенерировано tools/tg_build.py из экспорта Telegram «' + meta['name'] + '». Не редактировать вручную. */\n'
js += 'window.RC = window.RC || {}; RC.TGDATA_BUILTIN = ' + json.dumps({'meta': meta, 'authors': authors, 'm': msgs, 's': sess}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(out, 'w', encoding='utf8').write(js)
json.dump(photos, open(out + '.photos.json', 'w'), ensure_ascii=False)
print('сообщений', len(msgs), 'случаев', len(sess), 'авторов', len(authors), 'фото', len(photos), 'байт', len(js.encode()), 'полный' if complete else 'ОБРЕЗАН')
