/* Локальная база (IndexedDB): документы, индексы, чаты, избранное, закладки, настройки */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var NAME = 'rci02_assistant', VER = 2;
  var STORES = { docs: 'id', index: 'id', chats: 'id', fav: 'id', cats: 'name', ubm: 'id', kv: 'k', diag: 'id', ann: 'id' };
  var dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var rq = indexedDB.open(NAME, VER);
      rq.onupgradeneeded = function () {
        var db = rq.result;
        Object.keys(STORES).forEach(function (s) { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: STORES[s] }); });
      };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
    return dbp;
  }
  function tx(store, mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(store, mode), s = t.objectStore(store), r = fn(s);
        t.oncomplete = function () { res(r && r.result !== undefined ? r.result : undefined); };
        t.onerror = function () { rej(t.error); };
        t.onabort = function () { rej(t.error); };
      });
    });
  }
  RC.DB = {
    open: open,
    get: function (s, k) { return tx(s, 'readonly', function (st) { return st.get(k); }); },
    put: function (s, v) { return tx(s, 'readwrite', function (st) { return st.put(v); }); },
    // пакетная запись одной транзакцией; replaceAll — очистка хранилища и запись всех записей атомарно
    putMany: function (s, arr) { if (!arr || !arr.length) return Promise.resolve(); return tx(s, 'readwrite', function (st) { arr.forEach(function (v) { st.put(v); }); }); },
    replaceAll: function (s, arr) { return tx(s, 'readwrite', function (st) { st.clear(); (arr || []).forEach(function (v) { st.put(v); }); }); },
    del: function (s, k) { return tx(s, 'readwrite', function (st) { return st.delete(k); }); },
    all: function (s) { return tx(s, 'readonly', function (st) { return st.getAll(); }); },
    clear: function (s) { return tx(s, 'readwrite', function (st) { return st.clear(); }); },
    kvGet: function (k, d) { return RC.DB.get('kv', k).then(function (r) { return r ? r.v : d; }); },
    kvSet: function (k, v) { return RC.DB.put('kv', { k: k, v: v }); },
    // Удаление всех записей по документу из хранилища, где есть поле docId
    delByDoc: function (s, docId) {
      return RC.DB.all(s).then(function (arr) {
        return Promise.all(arr.filter(function (x) { return x.docId === docId; }).map(function (x) { return RC.DB.del(s, x[STORES[s]]); }));
      });
    }
  };
})(window);
