# Электросхема RCi02 — ИИ-помощник (Android)

Отвечай пользователю только по-русски. «страница» = номер страницы PDF, «лист/page» = номер, напечатанный в документе.

## Устройство
- `www/` — приложение (WebView, ES5): `index.html`, `js/*.js`, данные `js/data`, OCR `js/ocr`, картинки `img/`, миниатюры канала `tg/`.
- `smali/` — Android-часть (MainActivity, мост `MainActivity$Bridge`, службы). `java/` — исходники Java для PasteService/PasteHelper/PrintHelper (javac → dalvik-exchange → baksmali → smali).
- `manifest_src/` — исходный AndroidManifest.xml и ресурсы; компиляция: `aapt package -M manifest_src/AndroidManifest.xml -S manifest_src/res -I android-23/android.jar` → `base/AndroidManifest.xml`, `base/resources.arsc`, `base/res`.
- `base/` — основа APK.
- `tools/build.py CODE NAME` — сборка APK в `build/RCi02-Assistant.apk` (нужны smali, zipalign, apksigner). Ключ подписи `keystore/assistant2.jks` и его пароль (`RCI02_KS_PASS` или `keystore/pass.txt`) в репозиторий НЕ входят — их хранит владелец; без этого ключа обновления не ставятся поверх установленной версии.
- `tests/tNN.js` — тесты в Chromium через Playwright (`node tests/t83.js`).
- История версий — в `README.md` и `www/js/about.js`.
