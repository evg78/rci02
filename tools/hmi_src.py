# 1.58.0 — источник для www/js/data/hmi_data.js: «🖥 Экраны терминала» (фото экранов HMI с разметкой) и справочник сообщений,
# которых нет в каталоге CRP и файлах VDW: коды нового HMI RCi02-MLC (MLC:группа:номер, APP:…), окна загрузки Windows XP HMI,
# CAN-диагностика, журналы. Тексты EN/RU/UZ — как на фото пользователя; пояснения — по смыслу текста и схемам, где не уверены — «условно».
# Запуск: python3 tools/hmi_src.py www/js/data/hmi_data.js [папка с исходными фото → www/img/ph/hm_NNN.jpg]
import json, sys, os
D = os.path.dirname(os.path.abspath(__file__))
H = {}
exec(open(os.path.join(D, 'hmi_screens.py'), encoding='utf-8').read())
M = []
def m(c, en='', ru='', uz='', d='', a=(), cond=0, L='', k=(), an=''):
    M.append({'c': c, 'en': en, 'ru': ru, 'uz': uz, 'd': d, 'a': list(a), 'cond': cond, 'L': L.split(), 'k': [x.lower() for x in k], 'an': an.split()})
DOOR = ['Закройте дверцу.', 'Если дверца закрыта, а сообщение не уходит — проверьте концевой выключатель дверцы и его цепь (раздел «Где что», цепь безопасности).']
m('MLC:50:110', 'POWER CABINET : DOOR : OPEN', 'ЭЛЕКТРОПИТАНИЕ ЭЛЕКТРОШКАФ : ДВЕРЦА : ОТКРЫТЬ', 'ELEKTR TAMINOTI ELEKTROSHKAF : ESHIK : OCHIQ',
  'Открыта дверца силового шкафа (шкафа питания). В русском интерфейсе машинный перевод: «ОТКРЫТЬ» означает «открыта». В старом терминале то же — 7122.', DOOR, 0, '', ['power cabinet : door', 'elektr taminoti elektroshkaf', 'электрошкаф : дверца'], '7122')
m('MLC:51:110', 'ELECTRONICS CABINET : DOOR : OPEN', 'ЭЛЕКТРОШКАФ ЭЛЕКТРОНИКИ : ДВЕРЦА : ОТКРЫТЬ', 'ELEKTR SHKAF : ESHIK : OCHIQ',
  'Открыта дверца шкафа электроники. В старом терминале — 7121.', DOOR, 0, '', ['electronics cabinet : door', 'elektr shkaf : eshik', 'electronicscabinet'], '7121')
m('MLC:115:110', 'SWITCH BOX FRAMES : DOOR : OPEN', 'SwitchBoxFrames ДВЕРЦА : ОТКРЫТЬ', "O'CHIRIB YOQADIGAN QUTI RAMASI : ESHIK : OCHIQ",
  'Открыта дверца коробки коммутации (switch box) приводов ремизных рам.', DOOR, 1, '', ['switch box frames', 'switchboxframes', 'quti ramasi'])
m('MLC:248:83', 'JACQUARD : STARTUP : COMM. : ERROR', 'ЖАККАРДОВЫЙ МЕХАНИЗМ : ЗАПУСК : СВЯЗЬ : ОШИБКА', '',
  'При запуске нет связи с жаккардом. По журналу загрузки нового HMI жаккард подключён через два интерфейса JIF0 / JIF1 (192.168.132.21 и .22).',
  ['Проверьте питание жаккарда и его контроллера.', 'Проверьте сетевые кабели до JIF и свитч; перезапустите станок и посмотрите журнал загрузки («Found … JIF0 / JIF1»).', 'Если вместе с ним «FIRE ZONE TIME-OUT» — см. эту запись.'], 0, 'h:hm_071', ['jacquard : startup : comm', 'жаккардовый механизм : запуск : связь'], '3601')
m('MLC:110:83', 'SERVO KNIFE : STARTUP : MOTION CONTROL COMM. : ERROR', 'SERVO Knife : ЗАПУСК : ДВИЖЕНИЕ УПРАВЛЕНИЕ СВЯЗЬ : ОШИБКА', '',
  'При запуске нет связи с сервоприводом ножа по CAN. На экране CAN-узлов узел «Servo knife» серый, параметры — «Failed to get parameter».',
  ['Проверьте питание сервопривода ножа.', 'Проверьте CAN-кабель и разъёмы до привода ножа, терминаторы шины.', 'Откройте CAN-диагностику: если узел не появляется — привод или его плата.'], 0, 'h:hm_029', ['servo knife : startup', 'servo knife', 'сервонож'], '4451 4476')
m('MLC:76:9', 'CLOTH TAKE-UP BOTTOM : STARTUP : NOT READY', 'ПОЛОТНО TakeUp НИЗ : ЗАПУСК : НЕ ГОТОВ', '',
  'Привод нижнего товарного регулятора не готов при запуске. В старом терминале — 4662.', ['Проверьте привод нижнего товарного регулятора (на RCi02 — Lenze 8400, A38B) и его индикацию.', 'Проверьте питание и сеть / шину привода.'], 1, 'n:d-lenze8400 w:A38B', ['cloth take-up bottom', 'takeup низ'], '4662')
m('MLC:75:9', 'CLOTH TAKE-UP TOP : STARTUP : NOT READY', 'ПОЛОТНО TakeUp ВЕРХНЯЯ ЧАСТЬ : ЗАПУСК : НЕ ГОТОВ', '',
  'Привод верхнего товарного регулятора не готов при запуске. В старом терминале — 4661.', ['Проверьте привод верхнего товарного регулятора (на RCi02 — Lenze 8400, A38T) и его индикацию.', 'Проверьте питание и сеть / шину привода.'], 1, 'n:d-lenze8400 w:A38T', ['cloth take-up top', 'takeup верх'], '4661')
for n in range(1, 7):
    m('MLC:%d:191' % (88 + n), 'FRAME %d : HOMING NECESSARY' % n, 'Frame %d : HOMING НЕОБХОДИМЫЙ' % n, 'RAMKA %d : HOMING KERAK' % n,
      'Ремизной раме %d нужен выход в исходное положение (homing) — обычно после включения питания или ошибки привода рамы.' % n,
      ['Выполните homing рам с терминала; если требуется — провернуть станок толчком вперёд до безопасной зоны (MLC:101:266).', 'Если homing не проходит — CAN-диагностика узлов Servo Frame.'], 0, 'h:hm_038', ['frame %d : homing' % n, 'ramka %d : homing' % n])
for n in range(3, 7):
    m('MLC:%d:18' % (88 + n), 'FRAME %d : STARTUP' % n, 'Frame %d : ЗАПУСК' % n, '', 'Сервопривод рамы %d в процессе запуска / не завершил запуск.' % n, ['Дождитесь окончания; если сообщение висит — CAN-диагностика узла Servo Frame.'], 1, '', ['frame %d : startup' % n])
m('MLC:101:266', 'FRAMES : HOMING : INCH FORWARDS TILL SAFE ZONE', 'Frames : HOMING : толчком вперёд до безопасной зоны', '',
  'Для выхода рам в исходное положение проверните станок толчком (inch) вперёд, пока главный вал не войдёт в безопасную зону.', ['Нажимайте толчок вперёд, следя за баннером; затем повторите homing.'], 0, 'h:hm_033', ['inch forwards till safe zone', 'frames : homing'])
m('MLC:101:18', 'FRAMES : STARTUP', 'Frames : ЗАПУСК', '', 'Приводы рам запускаются.', ['Дождитесь окончания запуска.'], 1, '', ['frames : startup', 'frames : запуск'])
m('MLC:27:74', 'BEAM : NOT ENABLED : PUSH BEAMSTAND RESET', 'Beam : NotEnabled : Push Beamstand УСБРОСИТЬ НАСТРОЙКИ', '',
  'Навои не включены: нажмите кнопку сброса (RESET) на стойке навоев (beamstand).', ['Нажмите RESET на стойке навоев.', 'Если не включается — CAN-диагностика: Beamstand controller / motor (вкладка CBI).'], 0, 'h:hm_099', ['push beamstand reset', 'beamstand'])
m('MLC:27:36', 'BEAM : LEFT : BOTTOM : 1 : TENSION : LOW', 'Beam : ВЛЕВО : НИЗ : 1 : Tension : НИЗКИЙ', 'KATOG : CHAP : OST : 1 : TARANGLIK : PAST',
  'Низкое натяжение основы: навой слева внизу № 1.', ['Проверьте основу и тормоз / привод навоя; датчик натяжения.'], 0, '', ['beam : left : bottom : 1', 'katog : chap : ost : 1'], '2048')
m('MLC:27:37', 'BEAM : LEFT : BOTTOM : 2 : TENSION : LOW', 'Beam : ВЛЕВО : НИЗ : 2 : Tension : НИЗКИЙ', 'KATOG : CHAP : OST : 2 : TARANGLIK : PAST',
  'Низкое натяжение основы: навой слева внизу № 2.', ['Проверьте основу и тормоз / привод навоя; датчик натяжения.'], 0, '', ['beam : left : bottom : 2', 'katog : chap : ost : 2'])
m('MLC:6:45', '', 'СЗАДИ ВПРАВО : НИЗ : Bind 5', '', 'Контроль коренной основы (bind) сзади справа внизу, нить / датчик 5. В старом терминале близкое — 2426 «Сзади верх справа — коренная».', ['Проверьте обрыв коренной нити и датчик.'], 1, '', ['bind 5', 'сзади вправо : низ'], '2426')
m('MLC:12:207', 'CONTROL : RELEASE BUTTON : PROGRAMMED STOP', 'УПРАВЛЕНИЕ : КНОПКА ОТПУСКАНИЯ : ЗАПРОГРАММИРОВАННЫЙ ОСТАНОВ', "BOSHQARISH : BO'SHATISH TUGMA : TO'XTASH PROGRAMMALANDI",
  'Запрограммирован останов: станок остановится в заданной позиции; кнопку нужно отпустить.', ['Отпустите кнопку на пульте; если кнопка не нажата — проверьте её контакт.'], 1, '', ['release button', "bo'shatish tugma", 'programmed stop'])
m('MLC:56:126', 'FEEDER PHOTOCELL : DIRTY', 'Feeder Photocell : ГРЯЗНЫЙ', '', 'Загрязнён фотоэлемент нитенакопителя (питателя утка). В старом терминале — 4373.', ['Очистите фотоэлемент накопителя, при необходимости откалибруйте.'], 0, '', ['feeder photocell', 'photocell : dirty'], '4373')
m('MLC:272:192', 'WEFT RECUPERATOR 3 : HOMING : ERROR : LOOSEN WEFT : PUSH PROGRAMMED STOP', 'WeftRecuperator 3 : HOMING : ОШИБКА : LooseWeft : Push ProgrammedStop', "UTOK REKUPERATOR 3 : HOMING : XATO : BO'SHAGAN UTOK : ITAR TO'XTASH PROGRAMMALANDI",
  'Рекуператор (возвратное устройство) утка 3 не смог выйти в исходное положение. Нужно ослабить уток и нажать «программируемый останов».', ['Ослабьте нить утка у рекуператора 3.', 'Нажмите программируемый останов и повторите homing.', 'Если повторяется — проверьте механику и датчик рекуператора.'], 0, 'h:hm_151', ['weft recuperator', 'weftrecuperator', 'utok rekuperator', 'loosen weft', 'looseweft'])
m('MLC:272:190', 'WEFT RECUPERATOR 3 : HOMING : BUSY', 'WeftRecuperator 3 : HOMING : ЗАНЯТ', '', 'Рекуператор утка 3 выполняет homing.', ['Дождитесь окончания.'], 0, '', ['recuperator 3 : homing : busy'])
m('MLC:10:17', 'MAIN MOTOR : NOT READY', 'ГЛАВНЫЙ ДВИГАТЕЛЬ : НЕ ГОТОВ', '', 'Главный двигатель (его привод) не готов.', ['Проверьте питание привода главного двигателя, DC-шину, цепь безопасности.'], 0, '', ['main motor : not ready', 'главный двигатель : не готов'], '266')
m('MLC:22:31', 'DRM MODULE CANBUS : ERROR : LOCAL', 'МОДУЛЬ DRM CANBUS : ОШИБКА : ЛОКАЛЬНЫЙ', '', 'Ошибка локальной CAN-шины модуля привода DRM (DrvM). В старом терминале близкое — 8024 «Система: ошибка шины CAN (местная)».',
  ['Проверьте разъёмы и кабели локальной CAN модуля DRM, терминаторы.', 'Проверьте узлы на этой шине (B&R X20 узел 40, сервоприводы) — CAN-диагностика.'], 0, 'n:d-drm w:+PK-DRM', ['drm canbus', 'модуль drm canbus'], '8024')
m('MLC:9:17', 'DC POWER SUPPLY : NOT READY', 'DC ЭЛЕКТРОПИТАНИЕ НЕ ГОТОВ', '', 'Питание постоянного тока (DC-шина / буфер) не готово. В старом терминале близкие — 286, 292, 3721.', ['Проверьте ввод питания и выпрямитель / буфер DC.'], 1, '', ['dc электропитание', 'dc power'], '3721 286')
m('APP:2:1', 'PICK REGULATOR : WRONG PICK DENSITY : SCHEDULE', 'PickRegulator : WrongPickDensity : ГРАФИК', 'OTQI REGULATORI : XATO ZICHLIK : JADVAL',
  'Регулятор плотности по утку: заданная плотность не совпадает с графиком (расписанием) рисунка. Это предупреждение программы (APP), а не неисправность.', ['Проверьте плотность (уточин / см) в рисунке и в настройках регулятора.'], 1, '', ['pick regulator', 'pickregulator', 'otqi regulatori', 'wrong pick density'], '4610')
m('APP:1:2', '', '', "TEXNIK XIZMAT KO'RSATISH HISOBLOVCHILAR : UCH", 'Счётчики технического обслуживания: сработал счётчик — пора выполнить ТО.', ['Посмотрите счётчики ТО в настройках, выполните работу и сбросьте счётчик.'], 1, '', ['texnik xizmat', 'hisoblovchilar'])
m('JQ:FIRE', 'JACQUARD 1 : FIRE ZONE TIME-OUT', 'ЖАККАРД 1 : ПОЖАРООПАСНАЯ ЗОНА TIME-OUT', "JAKARTA 1 : YONG'IN XAVFLI HUDUD TIME-OUT",
  '«Fire zone» — окно угла главного вала, в котором жаккард должен получить и отработать команду (а не «пожарная зона», как в машинном переводе). Тайм-аут — жаккард не успел. В журнале: «[Jacquard 1] … Error; Fire zone time out; Fz timeout».',
  ['Проверьте связь с жаккардом (MLC:248:83, JIF0 / JIF1).', 'Проверьте синхронизацию жаккарда со станком (3620) и скорость.'], 1, '', ['fire zone', 'fz timeout', "yong'in", 'пожароопасная зона'], '3620')
m('MLC:BUSY', 'BUSY', 'ЗАНЯТ', '', 'Служебная строка: система выполняет операцию (запуск, homing).', [], 0, '', [])
# ----- Windows XP HMI (CRP/CRX/RCi): загрузка и сбои -----
m('XP:SEQ', 'Startup… Waiting for serviceirmlist… Connect to IRM… Restore backup… Restart IRM… Make connections… Scheme arrived… Start IRM… Form_Load', '', '',
  'Нормальные этапы загрузки HMI. В скобках — сколько раз повторялся этап. «Scheme arrived : 192.168.1.x (n)» — от платы с этим адресом пришла её схема (конфигурация). Обычно платы: CBI .20 и .21, IOR .22, DrvM .23 (на части станков иначе — смотрите вкладки CAN-диагностики и сообщение об ошибке).',
  ['Если загрузка встала на этапе — смотрите окно ошибки (BOOTERRORS, SCHEME, BOARDS CHECK) и плату по адресу.'], 0, 'h:hm_097', ['scheme arrived', 'waiting for serviceirmlist', 'connect to irm', 'start irm', 'form_load'])
m('XP:DRVM', 'BOOTERRORS: Time-out booterrors: DevHwMonitDrvM', '', '',
  'HMI не дождался ответа от DrvM — модуля привода DRM (обычно 192.168.1.23). Пока DrvM не стартовал, остальные платы ждут.',
  ['Проверьте питание DRM и светодиоды на модуле.', 'Проверьте сетевой кабель от DRM до свитча / терминала.', 'Перезапустите станок; если повторяется — CAN-узел 40 (B&R X20) и сам модуль DRM.'], 0, 'n:d-drm w:+PK-DRM', ['devhwmonitdrvm', 'time-out booterrors'])
m('XP:CAN40', 'BOOTERRORS: DrvM - CAN node problem : [BR node 40] [ERROR DETAIL: Expected: X20PS X20AT X20AI X20BT X67AT]', '', '',
  'DrvM не нашёл на своей CAN-шине узел 40 — станцию B&R: X20BC0043 с модулями X20PS9400, X20AT2222, X20AI2622, X20BT9400 и выносной X67AT1322. На экране CAN-диагностики (вкладка DRVM) у не ответивших модулей ID 0x0. CBI / CBISlave / IOR — «Not started yet» — это следствие.',
  ['Проверьте питание станции X20 (A250) и светодиоды модулей.', 'Проверьте CAN-кабель DrvM → X20BC0043 и X20BT9400 → X67AT1322, терминатор.', 'Сравните модули на месте с ожидаемым списком.'], 0, 'n:d-x20-a250 w:A250 h:hm_086', ['can node problem', 'br node 40', 'expected: x20ps'])
m('XP:SCHEME', 'SCHEME: Scheme(s) missing! 192.168.1.x : CBI', '', '',
  'При загрузке от платы с этим адресом не пришла схема (конфигурация). Плата не запустилась или нет связи.', ['Проверьте питание и сеть платы по адресу (CBI / IOR / DrvM).', 'Перезапустите станок; если повторяется — плата или её ПО.'], 0, 'h:hm_095', ['scheme(s) missing', 'schemes missing'])
m('XP:BOARDS', 'BOARDS CHECK: MISSING BOARD(S): DrvM', '', '', 'Проверка плат: не найдена плата DrvM (модуль привода DRM).', ['Как при «Time-out booterrors DevHwMonitDrvM»: питание, сеть, светодиоды DRM.'], 0, 'n:d-drm', ['missing board', 'boards check'])
m('XP:DISCONNECTED', 'DISCONNECTED : 192.168.1.22 : CBI', '', '', 'Во время работы терминал потерял связь с платой (здесь — CBI 192.168.1.22).', ['Проверьте сетевой кабель / свитч и питание платы.', 'Перезапустите терминал.'], 0, '', ['disconnected :'])
m('XP:IRMVER', 'IRM VERSIONS CHECK: SOFTWARE MISMATCH — DIFFERENT SOFTWAREVERSIONS OF CABINETS (IRM). PLEASE INSTALL LOOM SOFTWARE (Press START/UPDATE IRMS)', '', '',
  'В платах (IRM) разные версии ПО. Пустая версия у платы — плата не ответила (на фото — CBI .21 и DrvM .23).', ['Сначала проверьте связь с платами без версии — часто дело в них, а не в ПО.', 'Обновление ПО (START/UPDATE IRMS) — только с резервной копией и по инструкции сервиса VDW.'], 0, 'h:hm_085', ['irm versions check', 'software mismatch', 'update irms'])
m('XP:EWF', 'EWFManager: unable to copy to file : X:\\…', '', '',
  'Windows HMI (XP Embedded с защитой диска EWF) не смог записать файл на диск X — раздел данных станка (error.xls, WARP_MAP.XML, VDW_PROTECTED.LEV, VDW_NO_KEY.LEV). Часто вместе с «HMI_JQ_DATA: Drive X is not a valid drive» — диск X не виден.',
  ['Перезагрузите терминал.', 'Если повторяется — проверьте накопитель терминала (диск / CF-карта) и его разъём.', 'Восстановление образа диска — по инструкции сервиса.'], 1, 'h:hm_040', ['ewfmanager', 'unable to copy to file', 'drive x is not a valid drive', 'hmi_jq_data'])
m('XP:RESTORE', 'Restore backup: Overwrite with : ДДММГГГГ_ччммсс ?', '', '',
  'HMI предлагает восстановить данные станка из резервной копии от указанной даты. «Yes» перезапишет текущие данные копией.', ['Если не уверены, что текущие данные испорчены, — «No».', 'Перед «Yes» убедитесь, что дата копии подходящая.'], 1, 'h:hm_043', ['restore backup', 'overwrite with'])
m('XP:JQ', 'HMIJQCONTROL: -2 / IRM start prog failed / c:\\hjq\\config.xml / WARNING : WRONG NB_FRAMES IN .PDF FILE', '', '',
  'Окна программы связи терминала с жаккардом (HMIJQCONTROL). IRM start prog failed — не запустилась программа в плате; config.xml — проблема файла настроек жаккарда; WRONG NB_FRAMES IN .PDF FILE — число рам в файле рисунка (.PDF — файл рисунка жаккарда, не Adobe) не совпадает с настройкой станка.',
  ['Для NB_FRAMES — проверьте файл рисунка и число рам на станке.', 'Для остальных — перезапуск, проверка связи с жаккардом и файла c:\\hjq\\config.xml.'], 1, 'h:hm_077', ['hmijqcontrol', 'irm start prog failed', 'nb_frames', 'hjq\\config'])
m('XP:AUTOMATION', 'frmHoofdscherm: tmrSysteemTijd_Timer: -2147418105 : Automation error. The callee (server [not server application]) is not available and disappeared', '', '',
  'Главное окно терминала потеряло связь с серверной программой HMI — она закрылась или зависла.', ['Перезапустите терминал.', 'Если часто — посмотрите, нет ли рядом ошибки HMI21SERVER.EXE.'], 0, 'h:hm_081', ['automation error', 'frmhoofdscherm', '-2147418105'])
m('XP:HMI21SERVER', 'DDE Server Window: HMI21SERVER.EXE - Application Error: The instruction at … referenced memory at … The memory could not be "read"', '', '',
  'Сбой серверной программы терминала HMI21SERVER.EXE. После «OK» программа закроется.', ['Нажмите OK и перезапустите терминал.', 'Если повторяется — накопитель терминала / восстановление ПО (сервис).'], 0, 'h:hm_166', ['hmi21server', 'dde server window'])
m('XP:BUSY', 'HMI: This action cannot be completed because the other application is busy. Choose \'Switch To\' to activate the busy application and correct the problem.', '', '',
  'Windows: программа терминала ждёт ответа другой программы, которая занята.', ['Подождите и нажмите Retry; если не помогает — перезапуск терминала.'], 0, 'h:hm_097', ['other application is busy', 'switch to'])
m('XP:REGISTRY', 'Windows - Registry Recovery', '', '', 'Windows восстановила файл реестра из копии — обычно после пропадания питания. «Successful» — всё в порядке.', ['Проверьте ИБП / аккумулятор терминала (сообщение 3716).'], 0, 'h:hm_082', ['registry recovery'], '3716')
m('XP:NOBOOT', 'No option to boot to.', '', '', 'Панель нового HMI не нашла загрузочный носитель.', ['Выключите и включите питание панели.', 'Если повторяется — накопитель панели (сервис VDW).'], 1, 'h:hm_044', ['no option to boot'])
m('XP:JQERR', 'JQ_ERROR 1 comm error at busmaster before init h 1 bk 135', '', '', 'Журнал жаккарда: ошибка связи мастера шины жаккарда до инициализации (h — головка, bk — блок / модуль — условно). Обычно вместе с 3601.', ['Проверьте питание и шину жаккарда, разъёмы модулей.'], 1, 'h:hm_042', ['jq_error', 'comm error at busmaster'], '3601')
# ----- CAN-диагностика -----
m('SDO:NONODE', 'CAN node does not exist [N]', '', '', 'Узел CAN с номером N не отвечает: его нет на шине (не установлен, нет питания, обрыв).', ['Если узел должен быть — проверьте его питание и CAN-кабель.', 'Если такого устройства на станке нет — это нормально.'], 0, '', ['can node does not exist'])
m('SDO:VPOWER', 'V Power Brake Failure', '', '', 'Модуль утка (Weft module): ошибка питания тормоза (V power).', ['Проверьте питание модуля утка и его тормоза.'], 1, 'h:hm_008', ['v power brake'])
m('SDO:PHOTOCELL', 'Uncalibrated photocell C', '', '', 'Накопитель утка (IRO X3): фотоэлемент C не откалиброван. Рядом бывает «weaving machine parameters missing» — накопитель не получил параметры станка.', ['Откалибруйте фотоэлементы накопителя.', 'Для «parameters missing» — перезапуск, связь со станком.'], 0, 'h:hm_010', ['uncalibrated photocell', 'weaving machine parameters missing'])
m('SDO:WINDING', 'Winding Temperature motor', '', '', 'Кромкообразователь (Smart edges): перегрев обмотки двигателя.', ['Дайте остыть, проверьте механику на заедание и вентиляцию.'], 0, 'h:hm_011', ['winding temperature'])
m('SDO:FAILED', 'Failed to get parameter', '', '', 'Узел CAN не ответил на запрос параметра (новый HMI). Нет питания или связи с узлом.', ['Проверьте питание и CAN-кабель узла.'], 0, 'h:hm_029', ['failed to get parameter'])
m('PC:DRVMLOG', 'irmin_DrvM log: OnPrepareMotion takes to long time / RopeTension (microA) … outside allowed interval / OnPowerFailure', '', '',
  'Журнал модуля DrvM. CRITICAL «OnPrepareMotion takes to long time» — устройства долго готовятся к движению; «RopeTension (microA) 65 outside allowed interval 5920 - 8480» — сигнал натяжения шнура ножа вне допуска (в терминале — 4423); «CDevMainMotor OnPowerFailure» — пропадание питания главного привода.',
  ['Сопоставьте время записей с сообщениями терминала.'], 1, 'h:hm_171', ['onpreparemotion', 'ropetension', 'onpowerfailure', 'irmin_drvm'], '4423')
# ---------- экраны ----------
TY = {'crp': 'Терминал CRP / CRX / RCi', 'mlc': 'Новый HMI RCi02-MLC', 'xp': 'Загрузка Windows HMI', 'sdo': 'CAN-диагностика', 'kp': 'Пульт ткача', 'pc': 'Журнал на ПК'}
S = []
for k in sorted(H):
    t, ty, note, sp = H[k]
    ss = []
    for (x, y, w, h, n, d, c, L) in sp:
        x, y = max(0, x), max(0, y); w, h = min(w, 1 - x), min(h, 1 - y)
        o = {'x': round(x, 3), 'y': round(y, 3), 'w': round(w, 3), 'h': round(h, 3), 'n': n}
        if d: o['d'] = d
        if c: o['c'] = 1
        if L: o['L'] = L.split()
        ss.append(o)
    S.append({'id': 'hm_' + k, 'f': 'img/ph/hm_' + k + '.jpg', 't': t, 'm': [], 'note': note, 'ty': ty, 's': ss})
codes = set(x['c'] for x in M)
for p in S:
    for s in p['s']:
        for l in s.get('L', []):
            if l.startswith('e:') and not l[2:].isdigit() and l[2:] not in codes: raise SystemExit('нет записи ' + l + ' (' + p['id'] + ')')
            if l.startswith('h:') and l[2:] not in [q['id'] for q in S]: raise SystemExit('нет экрана ' + l)
out = {'ty': TY, 'screens': S, 'msgs': M}
open(sys.argv[1], 'w', encoding='utf-8').write('/* «🖥 Экраны терминала» (1.58.0): фото экранов HMI пользователя с разметкой и справочник сообщений нового HMI / загрузки. Сгенерировано tools/hmi_src.py. */\nwindow.RC = window.RC || {}; RC.HMIDATA = ' + json.dumps(out, ensure_ascii=False) + ';\n')
if len(sys.argv) > 2:
    from PIL import Image, ImageOps
    for k in H:
        im = ImageOps.exif_transpose(Image.open(os.path.join(sys.argv[2], k + '.jpg'))).convert('RGB')
        im.thumbnail((1000, 1000)); im.save(os.path.join(D, '..', 'www', 'img', 'ph', 'hm_' + k + '.jpg'), quality=64)
print('экранов', len(S), 'зон', sum(len(p['s']) for p in S), 'сообщений', len(M))
