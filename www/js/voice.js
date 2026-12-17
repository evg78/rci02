/* Голосовой ввод и озвучка ответа. Распознавание речи выполняет системная служба Android (RecognizerIntent), озвучку — системный синтезатор (TextToSpeech):
   приложение звук не записывает и никому не передаёт. Но сама служба распознавания (обычно «Google») может отправлять звук на свои серверы — перед первым
   использованием это показывается пользователю. Кнопки видны только в приложении на телефоне. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var V = RC.Voice = {};
  var A = g.Android || null, speaking = false, onState = null;

  V.available = function () { return !!(A && A.speechStart); };
  V.ttsAvailable = function () { return !!(A && A.ttsSpeak); };
  V.enabled = function () { return S.settings.voice !== false && (V.available() || V.ttsAvailable()); };

  g.__native = g.__native || {};
  // события озвучки из Android: start | done | error
  g.__native.onTts = function (state, msg) {
    speaking = state === 'start';
    if (state === 'error') RC.toast(msg || 'Озвучка не удалась', 4200);
    if (onState) { try { onState(state); } catch (e) { } }
  };

  // текст ответа → то, что удобно произнести: без разметки, ссылок и служебных знаков
  V.speakable = function (text) {
    var t = String(text || '');
    t = t.replace(/```[\s\S]*?```/g, ' ').replace(/`([^`]*)`/g, '$1');
    t = t.replace(/\[(?:стр\.?|страница|p\.|page)\s*(\d+(?:\s*[,–-]\s*\d+)*)\]/gi, function (m, n) { return ', страница ' + n + ', '; });
    t = t.replace(/\[([^\]]+)\]\((?:https?:[^)]*)\)/g, '$1').replace(/https?:\/\/\S+/g, ' ');
    t = t.replace(/^\s{0,3}#{1,6}\s*/gm, '').replace(/^\s*[-*•]\s+/gm, '').replace(/(\*\*|__|\*|_)/g, '').replace(/\|/g, ', ').replace(/^\s*[-=—]{3,}\s*$/gm, ' ');
    t = t.replace(/[⚠️✅❌🔧🩺📄🔍]/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '.\n').replace(/\n/g, ' ').trim();
    t = t.replace(/\s+([,.;:])/g, '$1').replace(/,(\s*,)+/g, ',').replace(/\s{2,}/g, ' ').replace(/^[,.\s]+/, '');
    return t.slice(0, 24000);
  };

  V.speak = function (text, cb) {
    if (!V.ttsAvailable()) { RC.toast('Озвучка доступна только в приложении на телефоне', 3200); return false; }
    var t = V.speakable(text); if (!t) { RC.toast('Нечего озвучивать'); return false; }
    onState = cb || null; speaking = true;
    try { A.ttsSpeak(t, 'ru'); } catch (e) { speaking = false; RC.toast('Озвучка не удалась: ' + (e && e.message || e), 4200); return false; }
    return true;
  };
  V.stop = function () { try { if (A && A.ttsStop) A.ttsStop(); } catch (e) { } speaking = false; if (onState) { try { onState('done'); } catch (e) { } } };
  V.isSpeaking = function () { return speaking; };

  // однократное согласие: объясняет, что распознаёт речь системная служба
  function consent() {
    if (S.settings.voiceOk) return Promise.resolve(true);
    return RC.confirm('Голосовой ввод', 'Речь распознаёт системная служба Android (обычно «Google»). Приложение звук не записывает и не передаёт, но сама служба может отправлять звук на свои серверы. Не диктуйте ключи и конфиденциальные сведения. Продолжить?', 'Понятно, говорить')
      .then(function (ok) { if (ok) { S.settings.voiceOk = true; RC.saveSettings(); } return ok; });
  }

  // распознать речь → текст; null при отмене
  V.listen = function () {
    if (!V.available()) { RC.toast('Голосовой ввод доступен только в приложении на телефоне', 3200); return Promise.resolve(null); }
    return consent().then(function (ok) {
      if (!ok) return null;
      return RC.native.bk.call(function (id) { A.speechStart(id, 'ru-RU'); }).then(function (r) { return r && r.cancel ? null : { text: String(r.text || '').trim(), alts: r.alts || [] }; });
    }).catch(function (e) { RC.toast(String(e && e.message || e), 4200); return null; });
  };
})(window);
