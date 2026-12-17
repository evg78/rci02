#!/usr/bin/env python3
"""Сборка Assistant без исходников Java: берётся classes.dex/res/resources.arsc из 1.28.1,
подменяются assets/www, в бинарном манифесте меняются versionCode/versionName (той же длины)."""
import sys, os, zipfile, struct, subprocess, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # 1.65.0: корень — рядом со скриптом (работает из любой папки, в т. ч. из клона GitHub)
code, name = int(sys.argv[1]), sys.argv[2]
out = sys.argv[3] if len(sys.argv) > 3 else ROOT + '/build/RCi02-Assistant.apk'
man = bytearray(open(ROOT + '/base/AndroidManifest.xml', 'rb').read())
# versionName: строка UTF-16 в пуле строк
old = '1.28.1'
assert len(name) == len(old), 'versionName должен быть длины 6'
ob, nb = old.encode('utf-16-le'), name.encode('utf-16-le')
assert man.count(ob) == 1, man.count(ob)
man = man.replace(ob, nb)
# versionCode: Res_value {size=8,res0=0,type=0x10,data=41} сразу после rawValue=-1 атрибута versionCode
pat = struct.pack('<IHBBI', 0xffffffff, 8, 0, 0x10, 41)
assert man.count(pat) >= 1
i = man.find(pat)
man[i:i+12] = struct.pack('<IHBBI', 0xffffffff, 8, 0, 0x10, code)
os.makedirs(os.path.dirname(out), exist_ok=True)
tmp = out + '.unsigned'
with zipfile.ZipFile(tmp, 'w') as z:
    z.writestr(zipfile.ZipInfo('AndroidManifest.xml'), bytes(man), zipfile.ZIP_DEFLATED)
    # Java: smali/ (из baksmali 1.28.1, правки — в smali) → classes.dex; строка версии подставляется
    import shutil, tempfile
    tmpd = tempfile.mkdtemp(); shutil.copytree(ROOT + '/smali', tmpd + '/s')
    bp = tmpd + '/s/ru/rci02/assistant/MainActivity$Bridge.smali'
    t = open(bp, encoding='utf8').read(); t = re.sub(r'"\d+\.\d+\.\d+ \(Android "', '"' + name + ' (Android "', t); open(bp, 'w', encoding='utf8').write(t)
    subprocess.check_call(['smali', 'a', tmpd + '/s', '-o', tmpd + '/classes.dex'], stderr=subprocess.DEVNULL)
    z.write(tmpd + '/classes.dex', 'classes.dex', zipfile.ZIP_DEFLATED)
    shutil.rmtree(tmpd)
    z.write(ROOT + '/base/resources.arsc', 'resources.arsc', zipfile.ZIP_STORED)
    for d, _, fs in os.walk(ROOT + '/base/res'):
        for f in sorted(fs):
            p = os.path.join(d, f); z.write(p, os.path.relpath(p, ROOT + '/base'), zipfile.ZIP_STORED if f.endswith('.png') else zipfile.ZIP_DEFLATED)
    for d, _, fs in os.walk(ROOT + '/www'):
        for f in sorted(fs):
            p = os.path.join(d, f); arc = 'assets/www/' + os.path.relpath(p, ROOT + '/www')
            z.write(p, arc, zipfile.ZIP_STORED if re.search(r'\.(png|jpg|jpeg|webp|wasm|gz)$', f) else zipfile.ZIP_DEFLATED)
al = out + '.aligned'
subprocess.check_call(['zipalign', '-f', '-p', '4', tmp, al])
# пароль ключа подписи не хранится в коде: переменная RCI02_KS_PASS или файл keystore/pass.txt (оба вне репозитория)
KS_PASS = os.environ.get('RCI02_KS_PASS') or os.environ.get('RCI_KEYSTORE_PASSWORD') or open(ROOT + '/keystore/pass.txt').read().strip()
subprocess.check_call(['apksigner', 'sign', '--ks', ROOT + '/keystore/assistant2.jks', '--ks-pass', 'env:RCI02_KS_PASS_RUN', '--out', out, al], env=dict(os.environ, RCI02_KS_PASS_RUN=KS_PASS))
os.remove(tmp); os.remove(al)
print('OK', out, os.path.getsize(out))
