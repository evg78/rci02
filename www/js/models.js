/* Модели ИИ: значок платности ($ платно · * бесплатно · + условно), сортировка «новые и мощные → старые и слабые»,
   каталог бесплатных и пробных предложений. Условия сервисов меняются — данные каталога сверялись с документацией на дату DATA_DATE. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var AI = RC.AI;
  var DATA_DATE = '15.10.2026';

  /* ---------- Значок платности ---------- */
  // '*' — бесплатно: модель доступна на бесплатном уровне провайдера без пополнения баланса (лимиты есть всегда);
  // '+' — условно: бесплатно с оговорками (пробные кредиты, срок, мизерная квота, условия не подтверждены);
  // '$' — платно: нужна оплата по тарифу / положительный баланс API.
  var RULES = {
    openrouter: function (id, m) { return m.free || /:free$/.test(id) ? '*' : '$'; },
    gemini: function (id) { return /(^|[-_.])(pro|ultra|argon|omni|deep-?think)([-_.]|$)/.test(id) ? '$' : /flash|lite|gemma/.test(id) ? '*' : '+'; },
    groq: function () { return '*'; },
    cerebras: function () { return '*'; },
    mistral: function () { return '*'; },
    github: function () { return '*'; },
    nvidia: function () { return '+'; },
    sambanova: function (id) { return /^(deepseek-v3\.[12]|meta-llama-3\.3-70b-instruct|gpt-oss-120b|gemma-4-31b-it)$/.test(id) ? '*' : '$'; },
    zhipu: function (id) { return /flash/.test(id) ? '*' : '$'; },
    huggingface: function () { return '+'; },
    cohere: function () { return '+'; },
    qwen: function () { return '+'; },
    together: function (id) { return /-free$/.test(id) ? '*' : '$'; },
    openai: function () { return '$'; }, claude: function () { return '$'; }, deepseek: function () { return '$'; }, grok: function () { return '$'; }, perplexity: function () { return '$'; },
    moonshot: function () { return '$'; }, fireworks: function () { return '$'; }, deepinfra: function () { return '$'; }, novita: function () { return '$'; }, hyperbolic: function () { return '$'; }
  };
  AI.priceOf = function (prov, id, meta) {
    var f = RULES[prov]; if (!f) return '';
    try { return f(String(id || '').toLowerCase().replace(/^.*\/(?=[^/]*$)/, function (m0) { return prov === 'openrouter' ? m0 : ''; }), meta || {}) || ''; } catch (e) { return ''; }
  };
  AI.BADGES = { '$': 'платно — нужна оплата по тарифу', '*': 'бесплатно — по правилам бесплатного уровня (лимиты есть)', '+': 'условно — пробные кредиты, срок или ограничения' };
  AI.modelLabel = function (prov, m) {
    var b = AI.priceOf(prov, m.id, m);
    return (b ? b + ' ' : '') + (m.label || m.id);
  };

  /* ---------- Сортировка: от новых и мощных к старым и слабым ---------- */
  var TIER = [
    [/ultra|opus|max\b|-max|reasoner|thinking|argon|k3\b|large|maverick|405b|pro\b|-pro/, 8],
    [/sonnet|plus|medium|turbo|command-a|scout|versatile/, 6],
    [/flash(?!-?lite)|(^|[-_])chat|instruct|haiku|mini|small|air\b|instant|27b|32b/, 4.5],
    [/lite|nano|tiny|micro|8b|7b|3b|1b|2b/, 2]
  ];
  function tierOf(s) { for (var i = 0; i < TIER.length; i++) if (TIER[i][0].test(s)) return TIER[i][1]; return 5; }
  // грубая оценка размера для моделей, у которых его нет в названии (млрд параметров; ориентир для сортировки, не паспортные данные)
  var SIZE_HINT = [[/maverick/, 400], [/scout/, 109], [/deepseek-(v3|r1)/, 671], [/kimi-k2/, 1000], [/glm-4\.[567]/, 355], [/gpt-oss-120/, 120], [/gpt-oss-20/, 20]];
  function parseId(id) {
    var s = String(id || '').toLowerCase().replace(/^.*\//, '').replace(/:.*$/, ''), date = 0, m;
    if ((m = /(20\d{2})[-_]?(\d{2})[-_]?(\d{2})(?!\d)/.exec(s))) { date = +m[1] * 10000 + +m[2] * 100 + +m[3]; s = s.replace(m[0], ' '); }
    else if ((m = /[-_](2[3-9])(0[1-9]|1[0-2])(?!\d)/.exec(s))) { date = (2000 + +m[1]) * 10000 + +m[2] * 100; s = s.replace(m[0], ' '); }
    var size = 0, sz = /(\d+(?:\.\d+)?)b(?![a-z])/g;
    while ((m = sz.exec(s))) size = Math.max(size, +m[1]);
    for (var h = 0; h < SIZE_HINT.length; h++) if (SIZE_HINT[h][0].test(s)) { size = Math.max(size, SIZE_HINT[h][1]); break; }
    var t = s.replace(/\d+(?:\.\d+)?b(?![a-z])/g, ' ').replace(/a\d+b/g, ' ');
    var ver = 0, vm = /(?:^|[^\d.])v?(\d{1,2})(?:[.\-_](\d{1,2}))?(?![\d])/.exec(t);
    if (vm) ver = +vm[1] + (vm[2] !== undefined ? (+vm[2]) / (vm[2].length > 1 ? 100 : 10) : 0);
    return { ver: ver, tier: tierOf(s), size: size, date: date };
  }
  // агрегаторы с моделями многих разработчиков: версии разных семейств несравнимы — первичен срок выхода (created / дата)
  var HOSTED = { groq: 1, cerebras: 1, sambanova: 1 }; // быстрые хостинги открытых моделей: версии разных семейств несравнимы — первичен размер
  var MIXED = { openrouter: 1, huggingface: 1, together: 1, fireworks: 1, deepinfra: 1, novita: 1, hyperbolic: 1, nvidia: 1, github: 1, custom: 1 };
  AI.sortModels = function (prov, list) {
    var mixed = !!MIXED[prov], hosted = !!HOSTED[prov];
    var arr = (list || []).map(function (m, i) { return { m: m, p: parseId(m.id), i: i, c: +m.created || 0 }; });
    arr.sort(function (a, b) {
      if (mixed) {
        var ca = a.c || 0, cb = b.c || 0;
        if (ca !== cb) return cb - ca;
      }
      if (hosted && a.p.size !== b.p.size) return b.p.size - a.p.size;
      if (a.p.ver !== b.p.ver) return b.p.ver - a.p.ver;
      if (a.p.tier !== b.p.tier) return b.p.tier - a.p.tier;
      if (a.p.size !== b.p.size) return b.p.size - a.p.size;
      if (a.p.date !== b.p.date) return b.p.date - a.p.date;
      if (a.c !== b.c) return b.c - a.c;
      return a.m.id < b.m.id ? -1 : a.m.id > b.m.id ? 1 : 0;
    });
    return arr.map(function (x) { return x.m; });
  };
  // отсортированный список для показа (старые сохранённые списки тоже)
  AI.sorted = function (prov, list) { return AI.sortModels(prov, list || []); };
  // модель по умолчанию после загрузки списка: сначала бесплатная, затем условная, иначе первая
  AI.defaultModel = function (prov, list) {
    var i, b;
    for (i = 0; i < list.length; i++) if (AI.priceOf(prov, list[i].id, list[i]) === '*') return list[i].id;
    for (i = 0; i < list.length; i++) { b = AI.priceOf(prov, list[i].id, list[i]); if (b === '+') return list[i].id; }
    return list[0] ? list[0].id : '';
  };

  /* ---------- Каталог бесплатных и пробных предложений ---------- */
  // type: free — бесплатный уровень (лимиты по запросам/токенам); trial — пробные кредиты, ограничение по сроку или объёму; paid — платно
  // v: true — условия сверены с официальной документацией на DATA_DATE; false — по прежним данным / сообщениям пользователей (проверьте на сайте)
  AI.CATALOG = [
    { id: 'gemini', type: 'free', v: true, name: 'Google Gemini', terms: 'Бесплатный уровень для моделей Flash и Flash-Lite (Pro и новейшие флагманы — платно). Лимиты зависят от модели и аккаунта (смотрите «Rate limits» в AI Studio). Карта не нужна. На бесплатном уровне Google может использовать данные для улучшения своих продуктов.', url: 'https://aistudio.google.com/apikey' },
    { id: 'groq', type: 'free', v: true, name: 'Groq', terms: 'Бесплатный план без карты. Пример (gpt-oss-120b): 30 запросов/мин, 1 000 запросов/сутки, 8K токенов/мин, 200K токенов/сутки; лимиты зависят от модели.', url: 'https://console.groq.com/keys' },
    { id: 'cerebras', type: 'free', v: true, name: 'Cerebras', terms: 'Пробный уровень: gpt-oss-120b и qwen-3.8-27b — 5 запросов/мин, до 1 млн токенов/сутки. После привязки карты возможен разовый бонус $5 на 30 дней (по странице тарифов).', url: 'https://cloud.cerebras.ai/' },
    { id: 'sambanova', type: 'free', v: true, name: 'SambaNova Cloud', terms: 'Бесплатно: 20 запросов/мин, 20 запросов и 200 000 токенов в сутки на модель (DeepSeek-V3.1, Llama-3.3-70B, gpt-oss-120b, DeepSeek-V3.2 и gemma-4-31B в статусе preview).', url: 'https://cloud.sambanova.ai/apis' },
    { id: 'openrouter', type: 'free', v: true, name: 'OpenRouter (модели :free)', terms: 'Бесплатные модели с суффиксом «:free»: 20 запросов/мин и 50 запросов/сутки; после разовой покупки от 10 кредитов — 1 000 запросов/сутки.', url: 'https://openrouter.ai/keys' },
    { id: 'zhipu', type: 'free', v: true, name: 'Z.ai (GLM-Flash)', terms: 'В прайсе бесплатны GLM-4.7-Flash, GLM-4.5-Flash и GLM-4.6V-Flash; остальные модели платные.', url: 'https://z.ai/manage-apikey/apikey-list' },
    { id: 'mistral', type: 'free', v: false, name: 'Mistral AI', terms: 'Бесплатный API-уровень с «жёсткими лимитами» для проб; точные цифры — на странице console.mistral.ai/limits (меняются). Могут требоваться подтверждение телефона и согласие на использование данных.', url: 'https://console.mistral.ai/api-keys' },
    { id: 'github', type: 'free', v: false, name: 'GitHub Models', terms: 'Бесплатные лимиты для прототипирования по токену GitHub (fine-grained, право «Models: read»): порядка 10–15 запросов/мин и 50–150 в сутки, малый размер запроса. Цифры по прежним данным — проверьте.', url: 'https://github.com/settings/personal-access-tokens/new' },
    { id: 'nvidia', type: 'free', v: false, name: 'NVIDIA NIM (build.nvidia.com)', terms: 'Бесплатный ключ разработчика (нужна учётная запись NVIDIA); по сообщениям пользователей около 40 запросов/мин. Официально условия не подтверждены.', url: 'https://build.nvidia.com/' },
    { id: 'cohere', type: 'trial', v: true, name: 'Cohere (пробный ключ)', terms: 'Бесплатный пробный ключ: 1 000 вызовов API в месяц, 20 запросов/мин на модель; для оценки, не для промышленного использования.', url: 'https://dashboard.cohere.com/api-keys' },
    { id: 'huggingface', type: 'trial', v: true, name: 'Hugging Face Inference Providers', terms: 'Бесплатным аккаунтам — около $0,10 в месяц, PRO — $2 в месяц; кредиты не накапливаются. Токен с правом «Inference Providers».', url: 'https://huggingface.co/settings/tokens' },
    { id: 'qwen', type: 'trial', v: true, name: 'Alibaba Qwen (Model Studio)', terms: 'Новым пользователям (регион Сингапур, международный) — квота обычно 1 млн токенов на модель на 90 дней; только онлайн-вызовы.', url: 'https://www.alibabacloud.com/help/en/model-studio/get-api-key' },
    { id: 'custom', type: 'free', v: false, name: 'Cloudflare Workers AI (через «Свой сервер»)', terms: 'По сообщениям обзоров — 10 000 «нейронов» в сутки бесплатно. Подключается как «Свой сервер» с адресом https://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/ai/v1 и токеном API. Условия не сверены с первоисточником.', url: 'https://dash.cloudflare.com/profile/api-tokens' },
    { id: 'novita', type: 'trial', v: false, name: 'Novita AI', terms: 'Платный сервис; по сообщению сервиса есть бонус $10 за приглашение друга (условия могут меняться).', url: 'https://novita.ai/settings/key-management' },
    { id: 'openai', type: 'paid', v: false, name: 'OpenAI', terms: 'Платно: баланс API пополняется отдельно от подписки ChatGPT.', url: 'https://platform.openai.com/api-keys' },
    { id: 'claude', type: 'paid', v: false, name: 'Anthropic Claude', terms: 'Платно: баланс API пополняется отдельно от подписки Claude.', url: 'https://console.anthropic.com/settings/keys' },
    { id: 'deepseek', type: 'paid', v: false, name: 'DeepSeek', terms: 'Платно (недорого), пополнение баланса в консоли.', url: 'https://platform.deepseek.com/api_keys' },
    { id: 'grok', type: 'paid', v: false, name: 'xAI Grok', terms: 'Платно по тарифу xAI.', url: 'https://console.x.ai/' },
    { id: 'perplexity', type: 'paid', v: false, name: 'Perplexity', terms: 'Платно по тарифу API.', url: 'https://www.perplexity.ai/settings/api' },
    { id: 'moonshot', type: 'paid', v: true, name: 'Moonshot Kimi', terms: 'Платно: например kimi-k3 — $3 за 1 млн входных и $15 за 1 млн выходных токенов (прайс на 15.10.2026); бесплатной квоты на вывод не найдено.', url: 'https://platform.kimi.ai/' },
    { id: 'together', type: 'paid', v: false, name: 'Together AI', terms: 'Платно; наличие бесплатных кредитов не подтверждено.', url: 'https://api.together.ai/settings/api-keys' },
    { id: 'fireworks', type: 'paid', v: false, name: 'Fireworks AI', terms: 'Платно; наличие бесплатных кредитов не подтверждено.', url: 'https://app.fireworks.ai/settings/users/api-keys' },
    { id: 'deepinfra', type: 'paid', v: false, name: 'DeepInfra', terms: 'Платно (недорого).', url: 'https://deepinfra.com/dash/api_keys' },
    { id: 'hyperbolic', type: 'paid', v: false, name: 'Hyperbolic', terms: 'Платно; наличие стартовых кредитов не подтверждено.', url: 'https://app.hyperbolic.xyz/settings' }
  ];
  AI.CATALOG_DATE = DATA_DATE;
  AI.CATALOG_TYPES = { free: '🆓 Бесплатный уровень', trial: '⏳ Пробный (кредиты, срок)', paid: '💳 Платный' };
})(window);
