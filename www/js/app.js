/* Запуск приложения */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$;

  function start() {
    [].forEach.call(document.querySelectorAll('#tabs button[data-tab]'), function (b) {
      b.onclick = function () { RC.go(b.getAttribute('data-tab')); };
    });
    RC.loadSettings().then(function () {
      RC.applyTheme();
      return RC.loadDocs();
    }).then(function () {
      // 1.62.0: временные документы и папки прошлого сеанса удаляются при запуске
      return RC.DocAdd ? RC.DocAdd.purge().then(function (n) { if (n) setTimeout(function () { RC.toast('⏳ Удалены временные документы прошлого сеанса: ' + n, 3500); }, 800); }, function () { }) : null;
    }).then(function () {
      RC.initViewer();
      var tab = S.settings.tab && RC.tabs[S.settings.tab] ? S.settings.tab : 'docs';
      if (!S.docs.length) tab = 'docs';
      if (S.settings.homeStart && RC.tabs.home) tab = 'home'; // 1.66.0: «Главная» при запуске — по желанию
      RC.go(tab);
      if (RC.folders().some(function (f) { return f.auto; })) RC.syncAll(false);
      if (RC.Backup && RC.Backup.auto) setTimeout(function () { RC.Backup.auto(); }, 20000); // 1.72.0: еженедельная копия
      if (RC.onShared) setTimeout(RC.onShared, 400); // приложение запущено через «Отправить»/меню выделения
    }).catch(function (e) {
      $('#view').innerHTML = '<div class="warnbox">Ошибка запуска: ' + RC.esc(e && e.message || e) + '</div>';
    });
  }
  g.addEventListener('error', function (e) { try { RC.toast('Ошибка: ' + (e.message || '').slice(0, 120), 4000); } catch (x) { } });
  g.addEventListener('unhandledrejection', function (e) { try { RC.toast('Ошибка: ' + ((e.reason && e.reason.message) || e.reason || '').toString().slice(0, 120), 4000); } catch (x) { } });
  // возвращение в приложение: если папка назначена, проверяем её не чаще раза в 5 минут
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && !S.syncing) RC.folders().forEach(function (f) { if (f.auto && (!f.last || Date.now() - f.last.ts > 300000)) RC.syncFolder(false, f.uri); });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);
