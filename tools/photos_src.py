# Источник для www/js/data/photos.js — «📸 Фото оборудования» (1.56.0, архив 2 — 1.57.0).
# Фото пользователя (архив 1 — устройства). Каждая «зона» (spot) на фото: x, y, w, h — доли ширины/высоты (от левого верхнего угла),
# n — что это, ds — id записи даташита в «В сети» (net_data.js), i — короткое обозначение по схеме (A263, K36, Q23…),
# m — на каких станках искать это обозначение в «Где что» (если пусто — по всем).
import json, sys
P = []
def ph(id, t, spots, m=None, note=''):
    P.append({'id': id, 'f': 'img/ph/' + id + '.jpg', 't': t, 'm': m or [], 'note': note, 's': spots})
def sp(x, y, w, h, n, ds=None, i=None, m=None):
    return {'x': x, 'y': y, 'w': w, 'h': h, 'n': n, 'ds': ds, 'i': i, 'm': m}
X20 = ['rci02', 'crp92']
ph('a1_Eigj9avdqB', 'B&R X20: контроллер CANopen и модули A250–A259', [
    sp(.08, .10, .30, .85, 'X20BC0043 — контроллер шины CANopen (A250)', 'd-x20-a250', 'A250', X20),
    sp(.39, .11, .14, .62, 'X20PS9400 — модуль питания (A250)', 'd-x20-a250', 'A250', X20),
    sp(.53, .11, .14, .62, 'X20AT2222 — 2 входа PT100 (A257)', 'd-x20-a250', 'A257', X20),
    sp(.67, .11, .14, .62, 'X20AI2622 — аналоговые входы (A258)', 'd-x20-a250', 'A258', X20),
    sp(.81, .11, .16, .62, 'X20BT9400 — передатчик шины (A259)', 'd-x20-a250', 'A259', X20)])
ph('a1_yyX3dVV50u', 'B&R X20 в шкафу (общий вид)', [
    sp(.33, .17, .16, .48, 'X20BC0043 — контроллер шины CANopen (A250)', 'd-x20-a250', 'A250', X20),
    sp(.49, .17, .05, .40, 'X20PS9400 (A250)', 'd-x20-a250', 'A250', X20),
    sp(.54, .17, .05, .40, 'X20AT2222 (A257)', 'd-x20-a250', 'A257', X20),
    sp(.59, .17, .07, .40, 'X20AI2622 (A258)', 'd-x20-a250', 'A258', X20),
    sp(.66, .17, .07, .40, 'X20BT9400 (A259)', 'd-x20-a250', 'A259', X20)])
ph('a1_AYMdZAdvJ0', 'Lütze 716435 — клемма питания LOCC-Box (IC01)', [
    sp(.47, .10, .30, .68, 'Lütze 716435 Supply Terminal 24 В / 40 А (IC01)', 'd-luetze', 'IC01')])
ph('a1_yJWpG0Rb1M', 'Lütze LOCC-Box-FB 7-6401 (716401)', [sp(.03, .05, .94, .9, 'Lütze LOCC-Box-FB 7-6401 — электронный автомат 24 В 1–10 А', 'd-luetze')])
SAM = ['rci02', 'rce2s']
ph('a1_V7FrQriyTg', 'Wieland samos PRO: A260–A266 и K36', [
    sp(.10, .30, .10, .58, 'samos PRO SP-SCON — базовый модуль (A260)', 'c-samos', 'A260', SAM),
    sp(.20, .30, .11, .58, 'samos PRO SP-CANopen — шлюз (A261)', 'c-samos', 'A261', SAM),
    sp(.31, .30, .105, .58, 'samos PRO SP-SDIO (A262)', 'c-samos', 'A262', SAM),
    sp(.415, .30, .105, .58, 'samos PRO SP-SDIO (A263)', 'c-samos', 'A263', SAM),
    sp(.52, .30, .11, .58, 'samos PRO SP-SDIO (A264)', 'c-samos', 'A264', SAM),
    sp(.63, .30, .11, .58, 'samos PRO SP-SDIO (A265)', 'c-samos', 'A265', SAM),
    sp(.74, .30, .11, .58, 'samos PRO SP-SDIO (A266)', 'c-samos', 'A266', SAM),
    sp(.85, .30, .12, .58, 'Wieland: релейный модуль безопасности (K36)', 'c-samos', 'K36', SAM)])
ph('a1_KXwsw1OyRJ', 'Wieland samos PRO SP-SDIO A263–A266 и K36 (крупно)', [
    sp(.00, .22, .19, .62, 'samos PRO SP-SDIO (A263)', 'c-samos', 'A263', SAM),
    sp(.19, .22, .19, .62, 'samos PRO SP-SDIO (A264)', 'c-samos', 'A264', SAM),
    sp(.38, .22, .19, .62, 'samos PRO SP-SDIO (A265)', 'c-samos', 'A265', SAM),
    sp(.57, .22, .18, .62, 'samos PRO SP-SDIO (A266)', 'c-samos', 'A266', SAM),
    sp(.75, .22, .23, .62, 'Wieland: релейный модуль безопасности (K36)', 'c-samos', 'K36', SAM)])
SMX = ['rci02']
ph('a1_syNP3oPtDF', 'BBH SMX: контроллер безопасности RCi02-MLC (A260–A269)', [
    sp(.08, .05, .21, .86, 'SMX 11 — базовый модуль безопасности (A260, VDW 3.97.03027)', 'd-smx', 'A260', SMX),
    sp(.29, .05, .21, .86, 'SMX 31 — модуль расширения (A261)', 'd-smx', 'A261', SMX),
    sp(.50, .05, .21, .86, 'SMX 31 — модуль расширения (A262)', 'd-smx', 'A262', SMX),
    sp(.71, .10, .10, .76, 'SMX 54 — адаптер CANopen (A269)', 'd-smx', 'A269', SMX),
    sp(.82, .26, .12, .58, 'Реле безопасности Siemens (K36)', None, 'K36', SMX)])
ph('a1_08aABUbfii', 'SMX 11 (A260): табличка программы безопасности', [
    sp(.15, .08, .85, .88, 'SMX 11 — Appl_D_MLC_SWF_SWK_Rev2, label 1.97.60480 (A260)', 'd-smx', 'A260', SMX)])
L84 = ['rci02', 'rce2s']
ph('a1_V7OkwltFaA', 'Lenze 8400 StateLine C: приводы товарного регулятора A38T и A38B', [
    sp(.00, .00, .47, .82, 'Lenze 8400 E84AVSCE2512SX0 — верхний товарный регулятор (A38T, VDW 3.97.02368)', 'd-lenze8400', 'A38T', L84),
    sp(.47, .00, .53, .82, 'Lenze 8400 E84AVSCE2512SX0 — нижний товарный регулятор (A38B, VDW 3.97.02369)', 'd-lenze8400', 'A38B', L84)])
LEC = ['crx82', 'crp92']
ph('a1_GzjOpPw9Ur', 'Шкаф A5 (CRX/CRP): ADAM-4520 и приводы Lenze с LECOM A/B', [
    sp(.10, .42, .23, .43, 'Advantech ADAM-4520 — преобразователь RS-232 → RS-485', 'd-lenze-lecom'),
    sp(.36, .18, .30, .62, 'Lenze + модуль LECOM A/B 2102 (A38T — условно)', 'd-lenze-lecom', 'A38T', LEC),
    sp(.66, .18, .30, .62, 'Lenze + модуль LECOM A/B 2102 (A38B, VDW 3.97.23234)', 'd-lenze-lecom', 'A38B', LEC)])
ph('a1_iCXuqR6X33', 'Модули связи Lenze LECOM A/B 2102 (крупно)', [
    sp(.02, .08, .47, .62, 'Lenze LECOM A/B 2102 на приводе A38B', 'd-lenze-lecom', 'A38B', LEC),
    sp(.50, .08, .46, .62, 'Lenze LECOM A/B 2102 (A38T — условно)', 'd-lenze-lecom', 'A38T', LEC)])
ph('a1_y5qa03a3UX', 'Lenze Drive PLC EPL 10200 (A40)', [sp(.05, .05, .9, .9, 'Lenze Drive PLC EPL 10200 — контроллер навойной стойки (A40, VDW 3.97.02575)', 'd-lenze-epl', 'A40', ['rci02'])])
ph('a1_R4pSqZA3Jk', 'Aros LOTUS_C_LO — табличка мотор-привода навоя', [sp(.2, .2, .62, .6, 'Aros Electronics LOTUS_C_LO (VDW 3.97.05023)', 'd-lotus', 'A85', ['rci02'])])
VB = ['crx82', 'crp92']
ph('a1_cM9JJ5eldY', 'Кассета главного привода: IMM3A, IPM2, 2 × PACD', [
    sp(.12, .12, .19, .76, 'Плата IMM3A — интерфейс главного двигателя', 'd-vdwboards', 'IMM3A', VB),
    sp(.31, .12, .19, .76, 'Плата IPM2 — интерфейс PSC & GB & PG', 'd-vdwboards', 'IPM2', VB),
    sp(.50, .12, .19, .76, 'Плата PACD (PACD1)', 'd-vdwboards', 'PACD1', VB),
    sp(.69, .12, .20, .76, 'Плата PACD (PACD2)', 'd-vdwboards', 'PACD2', VB)])
ph('a1_s4rI5qQ0oM', 'Кассета главного привода (светодиоды при работе)', [
    sp(.08, .08, .22, .86, 'Плата IMM3A (по набору светодиодов; табличка снизу — PACD)', 'd-vdwboards', 'IMM3A', VB),
    sp(.30, .08, .20, .86, 'Плата IPM2 (по набору светодиодов)', 'd-vdwboards', 'IPM2', VB),
    sp(.50, .08, .20, .86, 'Плата PACD', 'd-vdwboards', 'PACD1', VB),
    sp(.70, .08, .22, .86, 'Плата PACD', 'd-vdwboards', 'PACD2', VB)], note='На этом фото таблички под платами не совпадают со светодиодами (IMM3A/IPM2 подписаны как PACD) — сверяйте по месту.')
ph('a1_iXyG6Faio9', 'Siemens 3RN1013 — термисторные реле F78, F91, F92, F95, F96', [
    sp(.07, .05, .18, .9, 'Термисторное реле 3RN1013-1BB00 (F78 — двигатель поиска утка)', 'd-3rn1013', 'F78', VB),
    sp(.25, .05, .18, .9, 'Термисторное реле 3RN1013-1BB00 (F91)', 'd-3rn1013', 'F91', VB),
    sp(.43, .05, .18, .9, 'Термисторное реле 3RN1013-1BB00 (F92)', 'd-3rn1013', 'F92', VB),
    sp(.61, .05, .18, .9, 'Термисторное реле 3RN1013-1BB00 (F95)', 'd-3rn1013', 'F95', VB),
    sp(.79, .05, .18, .9, 'Термисторное реле 3RN1013-1BB00 (F96)', 'd-3rn1013', 'F96', VB)])
ph('a1_yC6FO0vdB8', 'Siemens 3TK28: реле аварийного останова K36 и модуль выдержки K37', [
    sp(.00, .12, .34, .76, 'Реле безопасности 3TK2804-0BB4 (K36)', 'd-3tk28', 'K36', VB),
    sp(.36, .12, .60, .76, 'Модуль выдержки 3TK2923 (K37): t4 = 2 с, t3 = 15 с', 'd-3tk28', 'K37', VB)])
ph('a1_r3Xa3lkkkH', 'Табличка 3TK2804-0BB4', [sp(.1, .05, .85, .9, 'Siemens 3TK2804-0BB4: DC 24 В, 4S+1S+1Ö', 'd-3tk28', 'K36', VB)])
ph('a1_rMpqOVT829', 'Табличка 3TK2804-0BB4 (2)', [sp(.1, .05, .85, .9, 'Siemens 3TK2804-0BB4: DC 24 В, 4S+1S+1Ö', 'd-3tk28', 'K36', VB)])
ph('a1_yBKqcNNzjf', 'Реле времени Omron H3DE-M2 (K72)', [
    sp(.13, .20, .30, .62, 'Промежуточное реле (K7…) — обозначение закрыто кабелем', None),
    sp(.46, .18, .50, .72, 'Omron H3DE-M2 — многофункциональное реле времени (K72)', 'd-omron-h3de', 'K72', VB)])
ph('a1_4Wn5F106tq', 'Siemens SIRIUS: пускатель Q23 и автомат Q12', [
    sp(.13, .27, .45, .72, 'Компактный пускатель 3RA6120-2CB32 (Q23)', 'd-3ra6', 'Q23', ['rci02']),
    sp(.62, .33, .36, .34, 'Автомат 3RV2411-1HA20 (Q12)', 'd-sie-3rv2411', 'Q12', ['rci02', 'rce2s'])])
ph('a1_bhRFMkozxh', 'Табличка 3RA6120-2CB32', [sp(.1, .2, .85, .7, 'Siemens 3RA6120-2CB32: Ie 4 А, 1,5 кВт при 400 В', 'd-3ra6', 'Q23', ['rci02'])])
ph('a1_FktEaiX3M4', 'Pilz PSEN cs3.1 M12/8 (541064)', [sp(.12, .15, .78, .75, 'Pilz PSEN cs3.1 — датчик защитного ограждения', 'd-pilz')])
ph('a1_z5gq1T958H', 'Pilz PSEN cs3.1 (541080)', [sp(.1, .2, .8, .65, 'Pilz PSEN cs3.1 (арт. 541080)', 'd-pilz')])
ph('a1_w30PzseYAM', 'Концевой выключатель IBB и датчик Turck NI50U', [
    sp(.08, .10, .33, .80, 'Концевой выключатель IBB (тип по табличке читается неуверенно)', None),
    sp(.58, .14, .37, .76, 'Turck NI50U-CK40-AP6X2-H1141 — индуктивный датчик 50 мм', 'd-turck')])
ph('a1_Y340MSiufL', 'Turck BI4U-M12-AP6X-H1141', [sp(.15, .05, .75, .9, 'Turck BI4U-M12-AP6X-H1141 — индуктивный датчик M12', 'd-turck')])
ph('a1_7dJMqrKVwq', 'Leuze IS 112MM/4NO (50129879)', [sp(.1, .05, .85, .9, 'Leuze IS 112MM/4NO… — индуктивный датчик M12', 'd-turck')])
ph('a1_U36pyrO7Tv', 'IRO X3 для VDW — табличка', [sp(.15, .3, .8, .55, 'IRO AB «VDW X3», 6524.25.21 / VDW 4.97.01314 (по табличке) — нитенакопитель / накопитель утка (условно)', None)])
ph('a1_Rc4d15JOeS', 'Датчик M18 (маркировка не читается)', [sp(.1, .05, .85, .9, 'Цилиндрический датчик M18 — тип по фото не определить', None)])
ph('a1_ja6OAlEac7', 'Датчик с керамическим глазком (тип не указан)', [sp(.1, .1, .85, .85, 'Датчик нити с керамическим глазком и 2 светодиодами — тип и производитель по фото не определить', None)])
# Архив 2 (1.57.0): фото станков, шкафов, клеммников — tools/photos_a2.py (S[номер] = (заголовок, станки, примечание, зоны))
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'photos_a2.py'), encoding='utf-8').read())
for k in sorted(S):
    t, m, note, z = S[k]
    sp_ = []
    for x, y, w, h, n, ds, i, mm in z:
        x, y = max(0, x), max(0, y); w, h = min(w, 1 - x), min(h, 1 - y)
        sp_.append(sp(round(x, 3), round(y, 3), round(w, 3), round(h, 3), n, ds, i, mm))
    ph('a2_' + k, t, sp_, m, note)
out = {'photos': P}
open(sys.argv[1], 'w').write('/* «📸 Фото оборудования» (1.56.0, архив 2 — 1.57.0): фото пользователя с отмеченными устройствами. Сгенерировано tools/photos_src.py. */\nwindow.RC = window.RC || {}; RC.PHOTOS = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print(len(P), sum(len(p['s']) for p in P))
