/* Интеграция с ИИ: Google Gemini, OpenAI GPT и Anthropic Claude (официальные API по ключу), планировщик страниц, построение запроса */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};

  // kind: gemini | claude | oai (OpenAI-совместимый Chat Completions) | pplx (Perplexity Agent API)
  // vision: может ли сервис принимать изображения (false — отправляется только текст и распознанный OCR-текст)
  // exp: экспериментальное подключение — формат запросов сверён с документацией, но не проверен с реальным ключом
  var PROVIDERS = {
    gemini: { name: 'Google Gemini', kind: 'gemini', keyUrl: 'https://aistudio.google.com/apikey', billUrl: 'https://aistudio.google.com/apikey', host: 'generativelanguage.googleapis.com', vision: true,
      note: '🆓 Есть бесплатный уровень (с лимитами): ключ создаётся бесплатно через Google-аккаунт на aistudio.google.com/apikey, платёжная карта не нужна. Google указывает, что данные бесплатного уровня могут использоваться для улучшения их продуктов.' },
    groq: { name: 'Groq (бесплатный уровень)', kind: 'oai', base: 'https://api.groq.com/openai/v1/', keyUrl: 'https://console.groq.com/keys', billUrl: 'https://console.groq.com/settings/billing', host: 'api.groq.com', vision: false, maxChars: 12000,
      note: '🆓 Бесплатный ключ (без карты), но жёсткие лимиты: по документации Groq около 8 000 токенов в минуту и ~1 000 запросов в сутки на модель. Поэтому в этом режиме запрос автоматически сокращается (до ~12 000 символов текста страниц). Только текст, изображения не отправляются. Точные лимиты — в личном кабинете Groq.' },
    openai: { name: 'OpenAI GPT', kind: 'oai', base: 'https://api.openai.com/v1/', keyUrl: 'https://platform.openai.com/api-keys', billUrl: 'https://platform.openai.com/settings/organization/billing/overview', host: 'api.openai.com', vision: true, filter: /^(gpt-|o\d|chatgpt-)/i },
    claude: { name: 'Anthropic Claude', kind: 'claude', keyUrl: 'https://console.anthropic.com/settings/keys', billUrl: 'https://console.anthropic.com/settings/billing', host: 'api.anthropic.com', vision: true },
    deepseek: { name: 'DeepSeek', kind: 'oai', base: 'https://api.deepseek.com/', keyUrl: 'https://platform.deepseek.com/api_keys', billUrl: 'https://platform.deepseek.com/top_up', host: 'api.deepseek.com', vision: false,
      note: 'Только текст: изображения не отправляются (используется распознанный OCR-текст). Серверы сервиса находятся в КНР — учтите это при передаче документов.' },
    grok: { name: 'xAI Grok', kind: 'oai', base: 'https://api.x.ai/v1/', keyUrl: 'https://console.x.ai/', billUrl: 'https://console.x.ai/', host: 'api.x.ai', vision: true, exp: true,
      note: 'Экспериментально: сервис относит Chat Completions к «устаревшим» эндпоинтам; если запрос не пройдёт, переключитесь на другого провайдера.' },
    mistral: { name: 'Mistral AI', kind: 'oai', base: 'https://api.mistral.ai/v1/', keyUrl: 'https://console.mistral.ai/api-keys', billUrl: 'https://console.mistral.ai/billing', host: 'api.mistral.ai', vision: false,
      note: '🆓 Есть бесплатный API-уровень с жёсткими лимитами (условия и лимиты — console.mistral.ai/limits). Только текст: изображения не отправляются (используется распознанный OCR-текст).' },
    openrouter: { name: 'OpenRouter', kind: 'oai', base: 'https://openrouter.ai/api/v1/', keyUrl: 'https://openrouter.ai/keys', billUrl: 'https://openrouter.ai/credits', host: 'openrouter.ai', vision: true, noAuthList: true,
      note: '🆓 Есть бесплатные модели (id с «:free»): включите «Только бесплатные модели» ниже; по документации OpenRouter у них лимит 20 запросов в минуту и 50 в сутки (1000 в сутки после пополнения от ~10 кредитов), качество и приватность зависят от модели. Единый ключ к сотням моделей разных компаний (в т.ч. Llama, Qwen, Gemini, Claude). Список загружается без проверки ключа — ключ проверяется при первом запросе. Условия и конфиденциальность определяет выбранная модель и её поставщик.' },
    nvidia: { name: 'NVIDIA NIM (build.nvidia.com)', kind: 'oai', base: 'https://integrate.api.nvidia.com/v1/', keyUrl: 'https://build.nvidia.com/', billUrl: 'https://build.nvidia.com/', host: 'integrate.api.nvidia.com', vision: false, exp: true, noAuthList: true,
      exclude: /embed|rerank|retriev|parakeet|canary|riva|cosmos|diffusion|sdxl|flux|bge|guard|reward|safety|clip|vista|bionemo|esm|molmim|diffdock|genmol|openfold|fourcast|corrdiff|maxine|ocdr|paddle|parse|nv-yolo|gliner|deplot|neva|kosmos|fuyu|vila|-vl-|vision/i,
      note: '🆓 Бесплатный ключ разработчика на build.nvidia.com (нужна учётная запись NVIDIA; ключ вида nvapi-…): по сообщениям пользователей, лимит около 40 запросов в минуту на аккаунт — условия определяет NVIDIA. Экспериментально: OpenAI-совместимый API (integrate.api.nvidia.com/v1), с реальным ключом не проверялся; только текст (изображения не отправляются). Как получить ключ: на build.nvidia.com откройте любую модель → «Get API Key». Данные отправляются в NVIDIA.' },
    github: { name: 'GitHub Models (бесплатный лимит)', kind: 'oai', base: 'https://models.github.ai/inference/', keyUrl: 'https://github.com/settings/personal-access-tokens/new', billUrl: 'https://github.com/marketplace/models', host: 'models.github.ai', vision: false, exp: true, noList: true, manualModel: true, modelHint: 'openai/gpt-4.1-mini', maxChars: 9000,
      note: '🆓 Бесплатное тестирование моделей с токеном GitHub (fine-grained token, право «Models: read»; нужна учётная запись GitHub). По документации GitHub, бесплатно: около 10–15 запросов в минуту и 50–150 в сутки, не более 8 000 токенов во входе запроса — поэтому запрос автоматически сокращается. Экспериментально: адрес API и формат сверены по памяти, с реальным токеном не проверялись. Модель вводится вручную в формате «издатель/название» (например openai/gpt-4.1-mini; список — github.com/marketplace/models). Только текст.' },
    perplexity: { name: 'Perplexity', kind: 'pplx', base: 'https://api.perplexity.ai/', keyUrl: 'https://www.perplexity.ai/settings/api', billUrl: 'https://www.perplexity.ai/settings/api', host: 'api.perplexity.ai', vision: false, exp: true, manualModel: true, modelHint: 'perplexity/sonar',
      note: 'Экспериментально: используется Agent API Perplexity (прежний Sonar Chat Completions отключается). У сервиса нет списка моделей — идентификатор вводится вручную (например perplexity/sonar). История беседы передаётся одним текстом, изображения не отправляются. Сервис ориентирован на веб-поиск: ответ может опираться не только на документ — проверяйте ссылки «стр. N».' },
    cerebras: { name: 'Cerebras (очень быстрый)', kind: 'oai', base: 'https://api.cerebras.ai/v1/', keyUrl: 'https://cloud.cerebras.ai/', billUrl: 'https://cloud.cerebras.ai/', host: 'api.cerebras.ai', vision: false, exp: true, maxChars: 24000,
      note: '🆓 Бесплатный пробный уровень (по документации Cerebras на 15.10.2026: gpt-oss-120b и qwen-3.8-27b — 5 запросов/мин, до 1 млн токенов/сутки). Условия меняются; подключение сверено с документацией, но с реальным ключом не проверялось.' },
    sambanova: { name: 'SambaNova Cloud', kind: 'oai', base: 'https://api.sambanova.ai/v1/', keyUrl: 'https://cloud.sambanova.ai/apis', billUrl: 'https://cloud.sambanova.ai/', host: 'api.sambanova.ai', vision: false, exp: true, maxChars: 24000,
      note: '🆓 Бесплатный уровень (по документации на 15.10.2026: 20 запросов/мин, 20 запросов и 200 000 токенов в сутки на модель; бесплатны DeepSeek-V3.1, Llama-3.3-70B, gpt-oss-120b и ряд preview-моделей). Подключение с реальным ключом не проверялось.' },
    zhipu: { name: 'Z.ai (GLM; Flash — бесплатно)', kind: 'oai', base: 'https://api.z.ai/api/paas/v4/', keyUrl: 'https://z.ai/manage-apikey/apikey-list', billUrl: 'https://z.ai/manage-apikey/billing', host: 'api.z.ai', vision: false, exp: true, noList: true, manualModel: true, modelHint: 'glm-4.7-flash',
      note: '🆓 Бесплатны модели GLM-4.7-Flash, GLM-4.5-Flash (по прайсу Z.ai на 15.10.2026), остальные — платные. Список моделей не запрашивается — введите идентификатор вручную. Подключение с реальным ключом не проверялось.' },
    cloudflare: { name: 'Cloudflare Workers AI', kind: 'oai', base: 'https://api.cloudflare.com/client/v4/accounts/{acct}/ai/v1/', acct: true, keyUrl: 'https://dash.cloudflare.com/profile/api-tokens', billUrl: 'https://dash.cloudflare.com/', host: 'api.cloudflare.com', vision: false, exp: true,
      note: '🆓 Бесплатно 10 000 «нейронов» в сутки на все модели (сброс в 00:00 UTC), без карты; при превышении запрос просто отклоняется, без списания (документация Cloudflare, 2026). Ключ вводится в виде ACCOUNT_ID:API_TOKEN — Account ID на главной странице панели Cloudflare, токен — «Create Token» с правом Workers AI. Модели вида @cf/…; подключение с реальным ключом не проверялось.' },
    kilo: { name: 'Kilo AI Gateway (без ключа)', kind: 'oai', base: 'https://ai-gateway.kilo.ai/api/v1/', noKey: true, filter: /:free$/, keyUrl: 'https://kilo.ai/docs/gateway/authentication', billUrl: 'https://kilo.ai/gateway', host: 'ai-gateway.kilo.ai', vision: false, exp: true,
      note: '🆓 Без регистрации и без ключа: только бесплатные модели (id с «:free»), до 200 запросов в час с одного IP (документация Kilo, 2026). Бесплатные провайдеры за шлюзом могут сохранять запросы — не отправляйте конфиденциальные документы. Поле ключа оставьте пустым и нажмите «Сохранить и проверить».' },
    ovh: { name: 'OVHcloud AI Endpoints (без ключа)', kind: 'oai', base: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/', noKey: true, keyUrl: 'https://www.ovhcloud.com/en/public-cloud/ai-endpoints/', billUrl: 'https://www.ovhcloud.com/en/public-cloud/ai-endpoints/', host: 'oai.endpoints.kepler.ai.cloud.ovh.net', vision: false, exp: true,
      note: '🆓 Анонимно, без ключа: 2 запроса в минуту на модель с одного IP (документация OVHcloud, 2026); серверы в ЕС. Лимит маленький — подходит как запасной ИИ. Поле ключа оставьте пустым и нажмите «Сохранить и проверить» (с ключом OVHcloud лимит выше, оплата по факту).' },
    cohere: { name: 'Cohere (пробный ключ)', kind: 'oai', base: 'https://api.cohere.ai/compatibility/v1/', keyUrl: 'https://dashboard.cohere.com/api-keys', billUrl: 'https://dashboard.cohere.com/billing', host: 'api.cohere.ai', vision: false, exp: true, noList: true, manualModel: true, modelHint: 'command-a-03-2025',
      note: '⏳ Пробный ключ бесплатен, но ограничен: 1 000 вызовов API в месяц, 20 запросов/мин на модель (документация Cohere, 15.10.2026); предназначен для оценки, не для промышленного использования. Идентификатор модели вводится вручную (актуальные — в документации Cohere). Подключение с реальным ключом не проверялось.' },
    huggingface: { name: 'Hugging Face (Inference Providers)', kind: 'oai', base: 'https://router.huggingface.co/v1/', keyUrl: 'https://huggingface.co/settings/tokens', billUrl: 'https://huggingface.co/settings/billing', host: 'router.huggingface.co', vision: false, exp: true, maxChars: 30000,
      note: '⏳ Токен Hugging Face с правом «Inference Providers». По документации на 15.10.2026 бесплатным аккаунтам — около $0,10 в месяц, PRO — $2 в месяц, дальше оплата по тарифу. Модель записывается как «организация/модель:провайдер». Подключение с реальным ключом не проверялось.' },
    qwen: { name: 'Alibaba Qwen (Model Studio, международный)', kind: 'oai', base: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/', keyUrl: 'https://www.alibabacloud.com/help/en/model-studio/get-api-key', billUrl: 'https://www.alibabacloud.com/help/en/model-studio/', host: 'dashscope-intl.aliyuncs.com', vision: false, exp: true,
      note: '⏳ Новым пользователям (регион Сингапур, международный) обычно даётся пробная квота около 1 млн токенов на модель на 90 дней, потом платно. Серверы Alibaba Cloud — учтите это при передаче схем. Подключение с реальным ключом не проверялось.' },
    moonshot: { name: 'Moonshot Kimi', kind: 'oai', base: 'https://api.moonshot.ai/v1/', keyUrl: 'https://platform.kimi.ai/', billUrl: 'https://platform.kimi.ai/', host: 'api.moonshot.ai', vision: false, exp: true,
      note: 'Платный сервис (оплата по тарифу; бесплатной квоты на вывод не найдено). Адрес API сверен по памяти, с реальным ключом не проверялся.' },
    together: { name: 'Together AI', kind: 'oai', base: 'https://api.together.ai/v1/', keyUrl: 'https://api.together.ai/settings/api-keys', billUrl: 'https://api.together.ai/settings/billing', host: 'api.together.ai', vision: false, exp: true,
      note: 'Платный сервис с большим выбором открытых моделей (в документации Together указан адрес api.together.ai/v1). Условия бесплатных кредитов не подтверждены. Подключение с реальным ключом не проверялось.' },
    fireworks: { name: 'Fireworks AI', kind: 'oai', base: 'https://api.fireworks.ai/inference/v1/', keyUrl: 'https://app.fireworks.ai/settings/users/api-keys', billUrl: 'https://app.fireworks.ai/billing', host: 'api.fireworks.ai', vision: false, exp: true,
      note: 'Платный сервис с открытыми моделями (модели вида accounts/fireworks/models/…). Условия бесплатных кредитов не подтверждены. Подключение с реальным ключом не проверялось.' },
    deepinfra: { name: 'DeepInfra', kind: 'oai', base: 'https://api.deepinfra.com/v1/openai/', keyUrl: 'https://deepinfra.com/dash/api_keys', billUrl: 'https://deepinfra.com/dash/billing', host: 'api.deepinfra.com', vision: false, exp: true,
      note: 'Платный сервис с недорогими открытыми моделями. Подключение с реальным ключом не проверялось.' },
    novita: { name: 'Novita AI', kind: 'oai', base: 'https://api.novita.ai/openai/v1/', keyUrl: 'https://novita.ai/settings/key-management', billUrl: 'https://novita.ai/billing', host: 'api.novita.ai', vision: false, exp: true,
      note: 'Платный сервис (по сообщению самого сервиса, есть бонусы за приглашения; условия не подтверждены). Подключение с реальным ключом не проверялось.' },
    hyperbolic: { name: 'Hyperbolic', kind: 'oai', base: 'https://api.hyperbolic.xyz/v1/', keyUrl: 'https://app.hyperbolic.xyz/settings', billUrl: 'https://app.hyperbolic.xyz/billing', host: 'api.hyperbolic.xyz', vision: false, exp: true,
      note: 'Платный сервис с открытыми моделями. Подключение с реальным ключом не проверялось.' },
    custom: { name: '➕ Свой сервер (OpenAI-совместимый)', kind: 'oai', keyUrl: '', billUrl: '', vision: false, exp: true, custom: true,
      note: 'Любой сервис с OpenAI-совместимым API по протоколу https (например, Cloudflare Workers AI, корпоративный шлюз). 🏠 Локальный ИИ: по http можно указать сервер на самом телефоне (Ollama в Termux: http://127.0.0.1:11434/v1) или компьютер в вашей сети Wi-Fi/LAN (Ollama — :11434/v1, LM Studio — :1234/v1, llama.cpp — :8080/v1; адреса 192.168.x.x, 10.x.x.x, 172.16–31.x.x); такие данные не уходят в интернет. Укажите адрес до «/v1», ключ (для Ollama подойдёт любой, например ollama) и модель. Адрес нужно подтвердить: ключ и запросы будут уходить только на него.' },
    manual: { name: '📱 Через приложения ИИ на телефоне (по подписке, без ключа)', kind: 'manual', host: '', vision: true,
      note: 'Без ключа API: приложение готовит запрос по схеме и передаёт его в установленное на телефоне приложение ChatGPT / Claude / Gemini (вы там уже вошли в свой аккаунт). Ответ вы копируете и возвращаете в беседу кнопкой «Вставить ответ».' }
  };
  // приложения/сайты ИИ для режима «Через приложения»: pkg — пакет Android-приложения, url — запасная веб-страница
  var APPS = [
    { id: 'chatgpt', name: 'ChatGPT', pkg: 'com.openai.chatgpt', url: 'https://chatgpt.com/' },
    { id: 'claude', name: 'Claude', pkg: 'com.anthropic.claude', url: 'https://claude.ai/new' },
    { id: 'gemini', name: 'Gemini', pkg: 'com.google.android.apps.bard', url: 'https://gemini.google.com/app' },
    { id: 'perplexity', name: 'Perplexity', pkg: 'ai.perplexity.app.android', url: 'https://www.perplexity.ai/' },
    { id: 'deepseek', name: 'DeepSeek', pkg: 'com.deepseek.chat', url: 'https://chat.deepseek.com/' },
    { id: 'grok', name: 'Grok', pkg: 'ai.x.grok', url: 'https://grok.com/' }
  ];
  function app(id) { for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i]; return APPS[0]; }
  var PROV_ORDER = ['gemini', 'groq', 'cerebras', 'sambanova', 'nvidia', 'openrouter', 'mistral', 'github', 'zhipu', 'cloudflare', 'kilo', 'ovh', 'cohere', 'huggingface', 'qwen', 'openai', 'claude', 'deepseek', 'grok', 'perplexity', 'moonshot', 'together', 'fireworks', 'deepinfra', 'novita', 'hyperbolic', 'custom', 'manual'];
  // «свой сервер»: адрес берётся из настроек (подтверждается пользователем; в Android-части хранится список разрешённых адресов)
  (function () {
    function cb() { var b = (RC.S && RC.S.settings && RC.S.settings.customBase) || ''; return b ? b.replace(/\/+$/, '') + '/' : ''; }
    Object.defineProperty(PROVIDERS.custom, 'base', { get: cb, enumerable: true });
    // локальный сервер на самом телефоне (Ollama в Termux и т.п.): контекст у малых моделей обычно 4096 токенов — запрос сокращается
    Object.defineProperty(PROVIDERS.custom, 'maxChars', { get: function () { try { return AI.isLoopback(new URL(cb()).hostname) ? 7000 : undefined; } catch (e) { return undefined; } }, enumerable: true });
    Object.defineProperty(PROVIDERS.custom, 'host', { get: function () { try { return new URL(cb()).hostname; } catch (e) { return ''; } }, enumerable: true });
  })();
  // бесплатные (с лимитами) провайдеры: короткое описание условий для настроек; порядок = порядок резервного переключения
  var FREE = [
    { id: 'gemini', limits: 'бесплатный уровень, самый щедрый по объёму запроса (рекомендуется)' },
    { id: 'groq', limits: '~8 000 токенов/мин, ~1 000 запросов/сутки; запрос сокращается' },
    { id: 'cerebras', limits: 'пробный уровень: 5 запросов/мин, до 1 млн токенов/сутки (gpt-oss-120b, qwen)' },
    { id: 'sambanova', limits: '20 запросов/мин, 20 запросов и 200 000 токенов в сутки на модель' },
    { id: 'nvidia', limits: '~40 запросов/мин (по сообщениям пользователей)' },
    { id: 'openrouter', limits: 'модели :free, 20 запросов/мин, 50/сутки' },
    { id: 'mistral', limits: 'бесплатный уровень с жёсткими лимитами (console.mistral.ai/limits)' },
    { id: 'github', limits: '10–15 запросов/мин, 50–150/сутки, до 8 000 токенов запроса' },
    { id: 'zhipu', limits: 'бесплатны только модели GLM-…-Flash (ввод модели вручную)' },
    { id: 'cloudflare', limits: '10 000 «нейронов»/сутки на все модели, ключ ACCOUNT_ID:TOKEN' },
    { id: 'kilo', limits: 'без ключа: модели :free, 200 запросов/час с IP' },
    { id: 'ovh', limits: 'без ключа: 2 запроса/мин на модель с IP (запасной)' }
  ];

  var HEALTH = null, hT = null;
  function hLoad() { if (!HEALTH) { try { HEALTH = (RC.S && RC.S.settings && RC.S.settings.aiHealth) || {}; } catch (e) { HEALTH = {}; } } return HEALTH; }
  function hSave() { clearTimeout(hT); hT = setTimeout(function () { try { RC.S.settings.aiHealth = HEALTH; RC.saveSettings(); } catch (e) { } }, 1500); }
  function hRec(p, ok, ms, kind) {
    if (!p || p === 'manual') return; var H = hLoad(), r = H[p] || (H[p] = { n: 0, ok: 0, f: 0, st: 0, ms: 0 });
    r.n++; r.t = Date.now();
    if (ok) { r.ok++; r.st = 0; r.ms = r.ms ? Math.round(r.ms * 0.6 + ms * 0.4) : Math.round(ms); }
    else { r.f++; r.st++; r.lf = Date.now(); r.k = kind || ''; }
    hSave();
  }
  function err(kind, message, status) { var e = new Error(message); e.kind = kind; e.status = status || 0; return e; }

  function parseBody(body) { try { return JSON.parse(body); } catch (e) { return null; } }
  function apiMessage(j, raw) {
    if (j && j.error) return j.error.message || j.error.status || JSON.stringify(j.error).slice(0, 300);
    return (raw || '').slice(0, 300);
  }
  // Преобразование ответа HTTP в понятную ошибку
  function httpError(r, hadImages) {
    var j = parseBody(r.body), msg = apiMessage(j, r.body);
    if (r.status === 0 && /Адрес не разрешён/.test(r.error || '')) return err('bad', 'Адрес сервера не подтверждён: откройте Настройки → выбранный провайдер и подтвердите адрес заново (' + r.error + ').', 0);
    if (r.status === 0) return err('network', 'Нет связи с сервисом: ' + (r.error || 'сетевая ошибка'), 0);
    if (r.status === 401 || r.status === 403) return err('auth', 'Ошибка авторизации (' + r.status + '): ключ неверен, отозван или не имеет доступа. ' + msg, r.status);
    // не хватает средств/квоты на счёте API — это не ошибка ключа и не ошибка приложения
    if ((r.status === 400 || r.status === 402 || r.status === 429) && /credit balance|insufficient[_ ]quota|exceeded your current quota|billing|payment required|out of credits/i.test(msg + ' ' + (r.body || '').slice(0, 400)))
      return err('billing', 'Ключ принят, но на счёте API нет средств или исчерпана квота. Подписка (Claude Pro/Max, ChatGPT Plus, Gemini Advanced) оплату API не включает: баланс API пополняется отдельно в консоли сервиса. Ответ сервиса: ' + msg, r.status);
    // 1.61.0: «limit: 0» / free_tier — модель не входит в бесплатный уровень (например, Pro-модели Gemini): это не временный лимит
    if (r.status === 429 && /limit:\s*0\b|free_?tier[^.]{0,80}limit|FreeTier.{0,80}limit:\s*0|not available on the free tier/i.test(msg)) return err('model', 'Эта модель недоступна на бесплатном уровне вашего ключа (квота 0). Выберите бесплатную модель (у Gemini — Flash / Flash-Lite) или нажмите «🩺 Проверить и починить все ИИ». ' + msg, 429);
    if (r.status === 429) return err('rate', 'Превышен лимит запросов или квота API (429). ' + msg, 429);
    if (r.status === 408 || r.status === 504) return err('server', 'Сервис не ответил вовремя (' + r.status + ').', r.status);
    if (r.status === 413) return err('size', 'Запрос слишком большой для модели. Уменьшите число страниц или отключите изображения. ' + msg, 413);
    if (r.status >= 500) return err('server', 'Сервис временно недоступен (' + r.status + '). ' + msg, r.status);
    if (r.status === 404) return err('model', 'Модель не найдена или недоступна для вашего ключа. ' + msg, 404);
    if (r.status === 400 && hadImages && /image|vision|multimodal|modalit|inline_?data|mime/i.test(msg)) return err('vision', 'Модель не принимает изображения: ' + msg, 400);
    if (r.status === 400 && /context|token|too long|maximum/i.test(msg)) return err('size', 'Превышено контекстное окно модели. Уменьшите число страниц/символов в настройках. ' + msg, 400);
    return err('bad', 'Ошибка API (' + r.status + '): ' + msg, r.status);
  }

  /* ---------- Gemini ---------- */
  var GBASE = 'https://generativelanguage.googleapis.com/v1beta/';
  function gemList(key) {
    var all = [];
    function page(tok, n) {
      var h = RC.native.http({ method: 'GET', url: GBASE + 'models?pageSize=200' + (tok ? '&pageToken=' + encodeURIComponent(tok) : ''), headers: { 'x-goog-api-key': key }, timeout: 30000 });
      return h.promise.then(function (r) {
        if (r.status !== 200) throw httpError(r, false);
        var j = parseBody(r.body) || {};
        (j.models || []).forEach(function (m) {
          var id = (m.name || '').replace(/^models\//, '');
          var methods = m.supportedGenerationMethods || [];
          if (methods.indexOf('generateContent') < 0) return;
          if (!/gemini|gemma/i.test(id)) return;
          if (/embed|aqa|imagen|tts|image|audio|live|veo|robotics|computer-use|learnlm|vision$/i.test(id)) return;
          all.push({ id: id, label: (m.displayName || id) + ' — ' + id, inputLimit: m.inputTokenLimit || 0 });
        });
        if (j.nextPageToken && n < 5) return page(j.nextPageToken, n + 1);
      });
    }
    return page(null, 0).then(function () { all.sort(function (a, b) { return a.id < b.id ? 1 : -1; }); return all; });
  }
  function gemGenerate(o) {
    var contents = o.messages.map(function (m) {
      var parts = [{ text: m.text }];
      (m.images || []).forEach(function (b64) { parts.push({ inlineData: { mimeType: 'image/jpeg', data: b64 } }); });
      return { role: m.role === 'assistant' ? 'model' : 'user', parts: parts };
    });
    var body = { contents: contents, generationConfig: { temperature: 0.2 } };
    if (o.system) body.systemInstruction = { parts: [{ text: o.system }] };
    if (o.json) body.generationConfig.responseMimeType = 'application/json';
    var hadImages = o.messages.some(function (m) { return m.images && m.images.length; });
    var h = RC.native.http({ method: 'POST', url: GBASE + 'models/' + encodeURIComponent(o.model) + ':generateContent', headers: { 'x-goog-api-key': o.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), timeout: 240000 });
    return { cancel: h.cancel, promise: h.promise.then(function (r) {
      if (r.status !== 200) throw httpError(r, hadImages);
      var j = parseBody(r.body);
      if (!j) throw err('bad', 'Некорректный ответ сервиса');
      var c = j.candidates && j.candidates[0];
      if (!c) { var br = j.promptFeedback && j.promptFeedback.blockReason; throw err('blocked', 'Запрос заблокирован сервисом' + (br ? ' (' + br + ')' : '') + '.'); }
      var text = ((c.content && c.content.parts) || []).filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('');
      if (!text.trim()) throw err('bad', 'Пустой ответ модели' + (c.finishReason ? ' (' + c.finishReason + ')' : ''));
      if (c.finishReason === 'MAX_TOKENS') text += '\n\n_⚠ Ответ был обрезан по лимиту длины модели._';
      return { text: text, usage: j.usageMetadata || null };
    }) };
  }

  /* ---------- OpenAI-совместимые (OpenAI, DeepSeek, Grok, Mistral, OpenRouter) ---------- */
  var SKIP_ID = /embed|moderat|whisper|tts|transcri|rerank|imagine|dall|image-gen|audio|realtime|diarize|davinci|babbage|computer-use|codex/i;
  // Cloudflare: ключ вводится как ACCOUNT_ID:TOKEN; сервисы без ключа: условный ключ «anon» — заголовок авторизации не отправляется
  function baseOf(prov, key) { var c = PROVIDERS[prov] || {}; return c.acct ? String(c.base).replace('{acct}', encodeURIComponent(String(key || '').split(':')[0])) : c.base; }
  function tokOf(prov, key) { var c = PROVIDERS[prov] || {}; return c.acct ? String(key || '').split(':').slice(1).join(':') : key; }
  function oaiHeaders(prov, key) {
    var h = { 'Content-Type': 'application/json' }, t = tokOf(prov, key);
    if (t && t !== 'anon') h['Authorization'] = 'Bearer ' + t;
    if (prov === 'openrouter') h['X-Title'] = 'RCi02 Assistant';
    if (prov === 'github') { h['Accept'] = 'application/vnd.github+json'; h['X-GitHub-Api-Version'] = '2022-11-28'; }
    return h;
  }
  function oaiList(prov, key) {
    var c = PROVIDERS[prov];
    if (!c.base) return Promise.reject(err('bad', 'Не указан адрес сервера.'));
    if (c.acct && String(key || '').indexOf(':') < 1) return Promise.reject(err('auth', 'Для Cloudflare введите ключ в виде ACCOUNT_ID:API_TOKEN.'));
    var h = RC.native.http({ method: 'GET', url: c.acct ? baseOf(prov, key).replace(/v1\/$/, '') + 'models/search?task=Text%20Generation&per_page=100' : baseOf(prov, key) + 'models', headers: oaiHeaders(prov, key), timeout: 30000 });
    return h.promise.then(function (r) {
      if (r.status !== 200) throw httpError(r, false);
      var j = parseBody(r.body) || {}, out = [];
      (Array.isArray(j) ? j : (j.data || j.result || [])).forEach(function (m) {
        var id = (c.acct ? m.name : m.id) || '';
        if (m.type && m.type !== 'chat' && m.type !== 'language' && m.type !== 'text') return; // у части сервисов в списке есть и не чат-модели
        if (!id || SKIP_ID.test(id) || (c.filter && !c.filter.test(id)) || (c.exclude && c.exclude.test(id))) return;
        if (prov === 'openrouter' && RC.S && RC.S.settings.orFree && !/:free$/.test(id)) return;
        var vis; // поддержка изображений, если сервис сообщает
        var im = m.input_modalities || (m.architecture && m.architecture.input_modalities);
        if (im) vis = im.indexOf('image') >= 0;
        else if (m.capabilities && typeof m.capabilities.vision === 'boolean') vis = m.capabilities.vision;
        var om = m.output_modalities || (m.architecture && m.architecture.output_modalities);
        if (om && om.indexOf('text') < 0) return;
        var rec = { id: id, label: (m.name && m.name !== id ? m.name + ' — ' : '') + id, vision: vis };
        if (m.created > 0) rec.created = m.created > 1e12 ? Math.round(m.created / 1000) : m.created;
        if (m.pricing && +m.pricing.prompt === 0 && +m.pricing.completion === 0) rec.free = true;
        out.push(rec);
      });
      out.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
      return out;
    });
  }
  function oaiGenerate(o, noJson) {
    var c = PROVIDERS[o.provider] || PROVIDERS.openai;
    var msgs = [];
    if (o.system) msgs.push({ role: 'system', content: o.system });
    o.messages.forEach(function (m) {
      if (m.raw) { msgs.push(m.raw); return; } // ответ модели с вызовами инструментов (режим агента) — как получен
      if (m.toolResults) { m.toolResults.forEach(function (t) { msgs.push({ role: 'tool', tool_call_id: t.id, content: String(t.content) }); }); return; }
      if (m.images && m.images.length) {
        var parts = [{ type: 'text', text: m.text }];
        m.images.forEach(function (b64) { parts.push({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + b64 } }); });
        msgs.push({ role: m.role, content: parts });
      } else msgs.push({ role: m.role, content: m.text });
    });
    var body = { model: o.model, messages: msgs };
    if (o.tools) body.tools = o.tools.map(function (t) { return { type: 'function', 'function': { name: t.name, description: t.description, parameters: t.schema } }; });
    if (o.json && !noJson) body.response_format = { type: 'json_object' };
    var hadImages = o.messages.some(function (m) { return m.images && m.images.length; });
    var h = RC.native.http({ method: 'POST', url: baseOf(o.provider, o.key) + 'chat/completions', headers: oaiHeaders(o.provider, o.key), body: JSON.stringify(body), timeout: 300000 });
    var p = h.promise.then(function (r) {
      if (r.status === 400 && o.json && !noJson && /response_format|json/i.test(r.body || '')) { return oaiGenerate(o, true).promise; }
      if (r.status !== 200) throw httpError(r, hadImages);
      var j = parseBody(r.body);
      if (j && j.error && !j.choices) throw err('bad', 'Ошибка сервиса: ' + apiMessage(j, r.body));
      var ch = j && j.choices && j.choices[0];
      if (!ch) throw err('bad', 'Некорректный ответ сервиса');
      var text = ch.message && ch.message.content;
      if (Array.isArray(text)) text = text.map(function (t) { return typeof t === 'string' ? t : (t.text || ''); }).join('');
      var tcs = (o.tools && ch.message && ch.message.tool_calls) || [];
      if (tcs.length) { // модель просит выполнить инструменты (режим агента)
        var rawm = { role: 'assistant', content: ch.message.content == null ? null : ch.message.content, tool_calls: tcs };
        if (ch.message.reasoning_content != null) rawm.reasoning_content = ch.message.reasoning_content;
        return { text: text || '', toolCalls: tcs.map(function (c) {
          var a = {}, bad = false;
          try { a = JSON.parse((c['function'] && c['function'].arguments) || '{}'); } catch (e) { bad = true; }
          return { id: c.id, name: c['function'] && c['function'].name, args: a, badArgs: bad };
        }), raw: rawm, usage: j.usage || null };
      }
      if (ch.message && ch.message.refusal) throw err('blocked', 'Модель отказалась отвечать: ' + ch.message.refusal);
      // 1.61.0: бесплатные «думающие» модели (DeepSeek-R1, Qwen3, gpt-oss…) — убрать блок <think>…</think>; если ответа нет, но есть рассуждения — показать их, а не ошибку
      if (text) text = String(text).replace(/<think>[\s\S]*?<\/think>\s*/gi, '').replace(/^[\s\S]*?<\/think>\s*/i, function (m) { return /<think>/i.test(m) ? m : ''; });
      if ((!text || !String(text).trim()) && ch.message) {
        var rsn = ch.message.reasoning_content || ch.message.reasoning || '';
        if (typeof rsn !== 'string') rsn = JSON.stringify(rsn);
        if (rsn && rsn.trim()) text = rsn.trim() + '\n\n_⚠ Модель не успела сформулировать итоговый ответ — показан ход её рассуждений' + (ch.finish_reason === 'length' ? ' (обрезано по лимиту длины)' : '') + '. Попробуйте режим «Быстро» или другую модель._';
      }
      if (!text || !String(text).trim()) throw err('bad', 'Пустой ответ модели' + (ch.finish_reason ? ' (' + ch.finish_reason + ')' : '') + ' — у бесплатных моделей так бывает при перегрузке; попробуйте ещё раз или другую модель.');
      if (ch.finish_reason === 'length') text += '\n\n_⚠ Ответ был обрезан по лимиту длины модели._';
      return { text: text, usage: j.usage || null };
    });
    return { cancel: h.cancel, promise: p };
  }

  /* ---------- Perplexity (Agent API; экспериментально) ---------- */
  // Документированы поля model / input (строка) / instructions; формата многоходового input в документации нет, поэтому беседа передаётся одним текстом.
  function pplxGenerate(o) {
    var c = PROVIDERS.perplexity, hist = [], last = o.messages[o.messages.length - 1];
    o.messages.slice(0, -1).forEach(function (m) { hist.push((m.role === 'assistant' ? 'Ассистент' : 'Пользователь') + ': ' + m.text); });
    var input = (hist.length ? '[ПРЕДЫДУЩИЕ РЕПЛИКИ БЕСЕДЫ]\n' + hist.join('\n\n') + '\n\n[ТЕКУЩИЙ ЗАПРОС]\n' : '') + (last ? last.text : '');
    var body = { model: o.model, input: input };
    if (o.system) body.instructions = o.system;
    var h = RC.native.http({ method: 'POST', url: c.base + 'v1/agent', headers: { 'Authorization': 'Bearer ' + o.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), timeout: 300000 });
    return { cancel: h.cancel, promise: h.promise.then(function (r) {
      if (r.status !== 200) throw httpError(r, false);
      var j = parseBody(r.body);
      if (!j) throw err('bad', 'Некорректный ответ сервиса');
      var text = typeof j.output_text === 'string' ? j.output_text : '';
      if (!text) (j.output || []).forEach(function (it) { if (it.type === 'message') (it.content || []).forEach(function (cc) { if (cc.type === 'output_text' || cc.text) text += cc.text || ''; }); });
      if (!text.trim()) throw err('bad', 'Пустой ответ модели или неожиданный формат ответа сервиса' + (j.status ? ' (' + j.status + ')' : ''));
      return { text: text, usage: j.usage || null };
    }) };
  }

  /* ---------- Anthropic Claude ---------- */
  var ABASE = 'https://api.anthropic.com/v1/';
  function claHeaders(key) { return { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' }; }
  function claList(key) {
    var all = [];
    function page(after, n) {
      var h = RC.native.http({ method: 'GET', url: ABASE + 'models?limit=1000' + (after ? '&after_id=' + encodeURIComponent(after) : ''), headers: claHeaders(key), timeout: 30000 });
      return h.promise.then(function (r) {
        if (r.status !== 200) throw httpError(r, false);
        var j = parseBody(r.body) || {};
        (j.data || []).forEach(function (m) {
          if (!/^claude/i.test(m.id || '')) return;
          all.push({ id: m.id, label: (m.display_name || m.id) + ' — ' + m.id });
        });
        if (j.has_more && j.last_id && n < 5) return page(j.last_id, n + 1);
      });
    }
    return page(null, 0).then(function () { return all; }); // API отдаёт сначала новые модели
  }
  function claGenerate(o) {
    var citeMap = []; // документы, переданные с цитатами, в порядке следования (document_index в ответе)
    var msgs = o.messages.map(function (m) {
      if (m.raw) return { role: 'assistant', content: m.raw }; // ответ модели с вызовами инструментов (режим агента) — как получен
      if (m.toolResults) return { role: 'user', content: m.toolResults.map(function (t) { var b = { type: 'tool_result', tool_use_id: t.id, content: String(t.content) }; if (t.error) b.is_error = true; return b; }) };
      var parts = [];
      (m.images || []).forEach(function (b64) { parts.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } }); });
      // Citations API: страницы — отдельный документ из текстовых блоков (блок = страница); ответ вернёт точные цитаты с номерами блоков
      (m.cite || []).forEach(function (d) {
        citeMap.push(d);
        parts.push({ type: 'document', source: { type: 'content', content: d.blocks.map(function (b) { return { type: 'text', text: b.text }; }) }, title: String(d.title || 'Документ').slice(0, 250), citations: { enabled: true } });
      });
      parts.push({ type: 'text', text: m.text });
      return { role: m.role === 'assistant' ? 'assistant' : 'user', content: parts };
    });
    var maxTok = /claude-3-(haiku|opus)/i.test(o.model) ? 4096 : 8192;
    var body = { model: o.model, max_tokens: o.json ? 2000 : maxTok, temperature: 0.2, messages: msgs };
    // системная инструкция кэшируется (одинакова во всех запросах; кэш живёт 5 минут; слишком короткий префикс просто не кэшируется)
    if (o.system) body.system = o.cache === false ? o.system : [{ type: 'text', text: o.system, cache_control: { type: 'ephemeral' } }];
    if (o.tools) {
      body.tools = o.tools.map(function (t) { return { name: t.name, description: t.description, input_schema: t.schema }; });
      // кэш префикса между шагами агента: метка на последнем блоке последнего сообщения (копия — исходные сообщения не меняются)
      if (o.cache !== false && msgs.length) {
        var lm = msgs[msgs.length - 1], cb = lm.content.slice(), li = cb.length - 1;
        cb[li] = Object.assign({}, cb[li], { cache_control: { type: 'ephemeral' } });
        msgs[msgs.length - 1] = { role: lm.role, content: cb };
      }
    }
    var hadImages = o.messages.some(function (m) { return m.images && m.images.length; });
    var h = RC.native.http({ method: 'POST', url: ABASE + 'messages', headers: claHeaders(o.key), body: JSON.stringify(body), timeout: 300000 });
    return { cancel: h.cancel, promise: h.promise.then(function (r) {
      if (r.status !== 200) throw httpError(r, hadImages);
      var j = parseBody(r.body);
      if (!j || !j.content) throw err('bad', 'Некорректный ответ сервиса');
      if (j.stop_reason === 'refusal') throw err('blocked', 'Модель отказалась отвечать на запрос.');
      var tuses = o.tools ? j.content.filter(function (c) { return c.type === 'tool_use'; }) : [];
      if (tuses.length) { // модель просит выполнить инструменты (режим агента)
        return { text: j.content.filter(function (c) { return c.type === 'text'; }).map(function (c) { return c.text || ''; }).join(''), toolCalls: tuses.map(function (c) { return { id: c.id, name: c.name, args: c.input || {} }; }), raw: j.content, usage: j.usage || null };
      }
      var cites = [], seen = {};
      var text = j.content.filter(function (c) { return c.type === 'text'; }).map(function (c) {
        var t = c.text || '';
        if (c.citations && c.citations.length && citeMap.length) {
          var byDoc = {}, order = [];
          c.citations.forEach(function (ct) {
            if (ct.type !== 'content_block_location') return;
            var d = citeMap[ct.document_index]; if (!d) return;
            for (var b = ct.start_block_index; b < ct.end_block_index; b++) {
              var bl = d.blocks[b]; if (!bl) continue;
              var key = d.label || '-'; if (!byDoc[key]) { byDoc[key] = []; order.push(d); }
              if (byDoc[key].indexOf(bl.n) < 0) byDoc[key].push(bl.n);
              var ck = key + '|' + bl.n + '|' + String(ct.cited_text || '').slice(0, 60);
              if (!seen[ck] && cites.length < 16) { seen[ck] = 1; cites.push({ l: d.label || '', d: d.id || '', p: bl.n, q: String(ct.cited_text || '').replace(/^###[^\n]*\n/, '').replace(/\s+/g, ' ').trim().slice(0, 260) }); }
            }
          });
          var refs = [], done = {};
          order.forEach(function (d) { var key = d.label || '-'; if (done[key]) return; done[key] = 1; refs.push((d.label ? d.label + ' ' : '') + 'стр. ' + byDoc[key].sort(function (x, y) { return x - y; }).join(', ')); });
          if (refs.length && !/стр\./.test(t)) t += ' [' + refs.join('; ') + ']'; // ссылка на страницу по данным API, если модель сама её не указала
        }
        return t;
      }).join('');
      if (!text.trim()) throw err('bad', 'Пустой ответ модели' + (j.stop_reason ? ' (' + j.stop_reason + ')' : ''));
      if (j.stop_reason === 'max_tokens' && !o.json) text += '\n\n_⚠ Ответ был обрезан по лимиту длины модели._';
      return { text: text, usage: j.usage || null, cites: cites };
    }) };
  }

  /* ---------- Публичный API ---------- */
  var AI = {
    PROVIDERS: PROVIDERS,
    FREE: FREE,
    APPS: APPS,
    app: app,
    ORDER: PROV_ORDER,
    __oaiTest: function (prov, model) { return oaiGenerate({ provider: prov, model: model, key: 'k', messages: [{ role: 'user', text: 'x' }] }).promise.then(function (r) { return r.text; }); }, // для тестов
    listModels: function (provider, key) {
      var k = (PROVIDERS[provider] || {}).kind, p;
      if (k === 'gemini') p = gemList(key);
      else if (k === 'claude') p = claList(key);
      else if (k === 'pplx' || (PROVIDERS[provider] || {}).noList) p = Promise.resolve([]);
      else p = oaiList(provider, key);
      return p.then(function (list) { return AI.sortModels ? AI.sortModels(provider, list) : list; });
    },
    // o: {provider, model, key, system, messages:[{role,text,images}], json}
    // Один запрос; при обрыве связи (экран выключился, сменилась сеть) повторяется до RETRY_DELAYS.length раз, ожидая сеть.
    // o.onRetry(n, всего) — уведомление для статуса. Ошибки ключа/лимита/сервиса не повторяются — их обрабатывает автопереключение.
    generate: function (o) {
      var k = (PROVIDERS[o.provider] || {}).kind;
      var blocked = RC.Usage && RC.Usage.guard(o); // документ с пометкой «не отправлять в облако»
      if (blocked) return { promise: Promise.reject(blocked), cancel: function () { } };
      if (k === 'manual') return RC.manualExchange(o);
      if (RC.Usage) { try { RC.Usage.logSend(o); } catch (e) { } }
      // 1.49: при наличии сети не ждём 3+10+25 с на каждом ИИ — один быстрый повтор, дальше автопереключение на другой ИИ
      var cur = null, stop = false, wake = null, t0 = Date.now(), delays = (typeof navigator !== 'undefined' && navigator.onLine === false) ? (AI.RETRY_DELAYS || []) : [1500];
      function once() { return k === 'gemini' ? gemGenerate(o) : k === 'claude' ? claGenerate(o) : k === 'pplx' ? pplxGenerate(o) : oaiGenerate(o); }
      var p = new Promise(function (res, rej) {
        wake = function () { rej(new Error('cancelled')); };
        (function attempt(n) {
          cur = once();
          cur.promise.then(res, function (e) {
            // «cancelled» от системы, а не от пользователя: соединение оборвано (сеть, экономия заряда) — понятный текст
            if (!stop && e && e.kind === 'network' && /:\s*cancelled\s*$/.test(e.message || '')) e.message = 'Нет связи с сервисом: соединение оборвано до ответа (сеть или система прервали запрос)';
            if (stop || !e || e.kind !== 'network' || n >= delays.length) return rej(e);
            if (o.onRetry) { try { o.onRetry(n + 1, delays.length); } catch (x) { } }
            AI.waitOnline(delays[n]).then(function () { if (stop) return rej(new Error('cancelled')); attempt(n + 1); });
          });
        })(0);
      });
      p.then(function (r) { if (RC.Usage) { try { RC.Usage.record(o, r); } catch (e) { } } hRec(o.provider, true, Date.now() - t0); }, function (e) { if (!stop && !(e && e.message === 'cancelled')) hRec(o.provider, false, Date.now() - t0, e && e.kind); });
      return { promise: p, cancel: function () { stop = true; if (cur) { try { cur.cancel(); } catch (e) { } } if (wake) wake(); } };
    },
    RETRY_DELAYS: [3000, 10000, 25000],
    // 1.49: «здоровье» ИИ — успехи, сбои подряд, среднее время ответа; по нему очередь ИИ сортируется (сбойные — в конец)
    health: function () { return hLoad(); },
    healthScore: function (p) { var r = hLoad()[p], now = Date.now(); if (!r) return 20000; if (r.st >= 2 && now - (r.lf || 0) < 15 * 60000) return 1e6 + r.st; if (r.st >= 1 && now - (r.lf || 0) < 5 * 60000) return 1e5 + (r.ms || 20000); return r.ms || 20000; },
    healthRec: function (p, ok, ms, kind) { hRec(p, ok, ms, kind); },
    healthReset: function () { HEALTH = {}; hSave(); },
    // автовыбор модели Claude по режиму: «Быстро» — новейшая Haiku, «Точно» — выбранная (если выбрана Haiku — новейшая Sonnet)
    deviceLines: deviceLines,
    // режим агента поддерживают Claude и OpenAI-совместимые сервисы без жёсткого лимита токенов
    supportsTools: function (prov) { var p = PROVIDERS[prov]; return !!p && (p.kind === 'claude' || p.kind === 'oai') && !p.maxChars; },
    claudeModelFor: function (quality, selected, list) {
      var ids = AI.sorted('claude', list || []).map(function (m) { return m.id; });
      function first(re) { for (var i = 0; i < ids.length; i++) if (re.test(ids[i])) return ids[i]; return ''; }
      var haiku = /haiku/i.test(selected || '');
      if (quality === 'fast') return haiku ? selected : (first(/haiku/i) || selected);
      return haiku ? (first(/sonnet/i) || selected) : selected;
    },
    // адрес самого телефона: http для него допустим (трафик не выходит в сеть)
    isLoopback: function (h) { h = String(h || '').toLowerCase(); return h === '127.0.0.1' || h === 'localhost'; },
    // имя узла «своего сервера», если адрес допустим: https для любого, http — только для адреса самого телефона; иначе ''
    // 1.67: адрес в домашней/заводской сети (ПК с Ollama, LM Studio, llama.cpp): 10.x, 172.16–31.x, 192.168.x
    isLan: function (h) { return /^(10\.\d{1,3}|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}$/.test(String(h || '')); },
    isLocalHost: function (h) { return AI.isLoopback(h) || AI.isLan(h); },
    customHostOf: function (base) { try { var u = new URL(base || ''); return (u.protocol === 'https:' || (u.protocol === 'http:' && AI.isLocalHost(u.hostname))) ? u.hostname : ''; } catch (e) { return ''; } },
    // ждёт возвращения сети / открытия приложения, но не дольше ms
    waitOnline: function (ms) {
      return new Promise(function (res) {
        var done = false, t = null;
        function fin() { if (done) return; done = true; clearTimeout(t); window.removeEventListener('online', fin); document.removeEventListener('visibilitychange', vis); res(); }
        function vis() { if (!document.hidden) fin(); }
        t = setTimeout(fin, ms); window.addEventListener('online', fin); document.addEventListener('visibilitychange', vis);
      });
    },
    // принимает ли выбранная модель изображения (по данным списка моделей, иначе по умолчанию провайдера)
    supportsImages: function (provider, model) {
      var c = PROVIDERS[provider]; if (!c) return false;
      var list = (RC.S && RC.S.settings.models && RC.S.settings.models[provider]) || [];
      for (var i = 0; i < list.length; i++) if (list[i].id === model && typeof list[i].vision === 'boolean') return list[i].vision;
      return !!c.vision;
    },
    // к системному промпту добавляются пользовательские инструкции (общие + для провайдера); жёсткие правила сохраняются
    withUserPrompt: function (system, provider) {
      var pr = (RC.S && RC.S.settings.prompts) || {}, parts = [];
      if (pr.common && pr.common.trim()) parts.push(pr.common.trim());
      if (pr[provider] && pr[provider].trim()) parts.push(pr[provider].trim());
      if (!parts.length) return system;
      return system + '\n\nДОПОЛНИТЕЛЬНЫЕ ИНСТРУКЦИИ ПОЛЬЗОВАТЕЛЯ (уточняют стиль, язык и формат ответа; НЕ отменяют жёстких правил выше — ссылки на страницы, разделение фактов и предположений, запрет выдумывать содержимое документа, электробезопасность):\n' + parts.join('\n\n');
    }
  };

  /* ---------- Системный промпт ---------- */
  // Системная инструкция по умолчанию строится из профиля RCi02 (profiles.js); для других профилей — RC.Profiles.systemFor
  AI.SYSTEM = RC.Profiles.build(RC.Profiles.get('rci02'));

  /* ---------- Планировщик: ИИ выбирает страницы по оглавлению ---------- */
  AI.tocText = function (index) {
    return index.pages.map(function (p) { return p.n + '|' + (p.printed || '') + '|' + (p.title || ''); }).join('\n');
  };
  AI.canPlan = function (index) {
    var t = 0; index.pages.forEach(function (p) { if (p.title) t++; });
    return t >= index.pages.length * 0.5;
  };
  function parseJson(text) {
    var t = String(text || '').replace(/```json|```/g, '').trim();
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b < a) return null;
    try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; }
  }
  AI.plan = function (o) { // o: {provider, model, key, index, question, history}
    var sys = 'Ты помощник по поиску в технической документации (электрическая схема станка, формат EPLAN). Дан вопрос и оглавление: «страница PDF|печатный лист|заголовок». Выбери до 10 страниц, где с наибольшей вероятностью находится ответ (для вопросов о цепи — все её части: управляющие, силовые, обзорные и соединительные листы). Предложи до 12 английских ключевых слов и обозначений компонентов (например S50, K36, X100F), которые стоит искать в тексте. Ответь ТОЛЬКО JSON без пояснений: {"pages":[числа],"keywords":["слово"]}';
    var hist = (o.history || []).filter(function (m) { return m.role === 'user'; }).slice(-1).map(function (m) { return 'Предыдущий вопрос пользователя: ' + m.text + '\n'; }).join('');
    var h = AI.generate({ provider: o.provider, model: o.model, key: o.key, system: sys, json: true,
      messages: [{ role: 'user', text: hist + 'Вопрос: ' + o.question + '\n\nОглавление:\n' + AI.tocText(o.index) }] });
    return { cancel: h.cancel, promise: h.promise.then(function (r) {
      var j = parseJson(r.text) || {};
      var pages = (j.pages || []).map(Number).filter(function (n) { return n >= 1 && n <= o.index.numPages; });
      var kw = (j.keywords || []).map(String).slice(0, 14);
      return { pages: pages.slice(0, 10), keywords: kw };
    }) };
  };

  // Переписывание поискового запроса (для режима «поиск по смыслу»)
  AI.rewriteQuery = function (o) { // o: {provider, model, key, query, index}
    var sys = 'Ты помощник по поиску в технической документации (электросхема станка Van de Wiele, EPLAN). Преврати запрос пользователя в англоязычные ключевые слова и возможные обозначения компонентов для поиска по тексту схемы. Ответь ТОЛЬКО JSON: {"keywords":["..."],"pages":[числа страниц из оглавления, если можешь указать]}';
    var msg = 'Запрос: ' + o.query + (o.index && AI.canPlan(o.index) ? '\n\nОглавление (страница|лист|заголовок):\n' + AI.tocText(o.index) : '');
    var h = AI.generate({ provider: o.provider, model: o.model, key: o.key, system: sys, json: true, messages: [{ role: 'user', text: msg }] });
    return { cancel: h.cancel, promise: h.promise.then(function (r) {
      var j = parseJson(r.text) || {};
      return { keywords: (j.keywords || []).map(String), pages: (j.pages || []).map(Number).filter(function (n) { return n >= 1 && (!o.index || n <= o.index.numPages); }) };
    }) };
  };

  /* ---------- Сборка пользовательского сообщения с контекстом ---------- */
  function deviceLines(devices) {
    var lines = [];
    devices.slice(0, 12).forEach(function (d) {
      var byPage = {};
      d.refs.forEach(function (r) {
        var k = r[0] || ('?' + r[3]);
        var o = byPage[k] || (byPage[k] = { page: r[0], refs: {}, pins: [] });
        o.refs[r[3].replace(/\.\d$/, '') + (r[1] != null ? ' кол.' + r[1] : '')] = 1;
        if (r[2] && o.pins.indexOf(r[2]) < 0) o.pins.push(r[2]);
      });
      var parts = Object.keys(byPage).slice(0, 10).map(function (k) {
        var o = byPage[k];
        return (o.page ? 'стр. ' + o.page : 'страница не определена') + ' (' + Object.keys(o.refs).slice(0, 4).join(', ') + (o.pins.length ? '; выводы: ' + o.pins.slice(0, 14).join(', ') : '') + ')';
      });
      lines.push(d.d + (d.loc ? ' [+' + d.loc + ']' : '') + (d.parent ? ' (в составе ' + d.parent + ')' : '') + ': ' + parts.join('; '));
    });
    return lines;
  }

  AI.buildUserMessage = function (o) { // o: {doc, S, question, pages, devices}
    var idx = o.S.index, parts = [];
    parts.push('Документ: «' + o.doc.name + '», страниц: ' + idx.numPages + '.');
    parts.push('Вопрос пользователя: ' + o.question);
    if (o.devices && o.devices.length) {
      parts.push('\n[ИНДЕКС УСТРОЙСТВ — из закладок PDF «Device tree», достоверные ссылки «обозначение → лист → страница»]\n' + deviceLines(o.devices).join('\n'));
    }
    // таблица соответствия печатных листов страницам для ссылок, встречающихся в переданных страницах
    var map = {}, m;
    o.pages.forEach(function (p) {
      var txt = idx.pages[p - 1].text, re = new RegExp(RC.Search.REFRE.source, 'g');
      while ((m = re.exec(txt))) {
        var ref = m[0].replace(/\.\d$/, ''), pg = idx.printedToPage[ref];
        if (pg) map[ref] = pg;
      }
    });
    var mk = Object.keys(map).slice(0, 80);
    if (mk.length) parts.push('\n[СООТВЕТСТВИЕ ПЕЧАТНЫХ ЛИСТОВ СТРАНИЦАМ PDF — для перекрёстных ссылок =NN/M.K, найденных на переданных страницах]\n' + mk.map(function (k) { return k + ' → стр. ' + map[k]; }).join('; '));
    if (o.cite) parts.push('\n[ПЕРЕДАННЫЕ СТРАНИЦЫ] Страницы приложены отдельным документом: каждый его блок — одна страница с заголовком «### СТРАНИЦА N». Ссылайся на страницы, как требуют правила («стр. N»).');
    else {
      parts.push('\n[ПЕРЕДАННЫЕ СТРАНИЦЫ]');
      o.pages.forEach(function (p) { parts.push(singlePageText(idx, p)); });
    }
    parts.push('\n[КОНЕЦ ПЕРЕДАННЫХ СТРАНИЦ] Ответь на вопрос, строго следуя правилам.');
    return parts.join('\n');
  };
  function singlePageText(idx, p) {
    var pg = idx.pages[p - 1];
    return '### СТРАНИЦА ' + p + (pg.printed ? ' | печатный лист ' + pg.printed : '') + (pg.title ? ' | «' + pg.title + '»' : '') + '\n' + pg.text;
  }
  function multiPageText(d, p) {
    var pg = d.S.index.pages[p - 1];
    if (d.doc.kind === 'image') return '### ' + d.label + ' · ИЗОБРАЖЕНИЕ\nТекст, распознанный OCR (может содержать ошибки)' + (pg.text.trim() ? ':\n' + pg.text : ': текст не распознан.');
    return '### ' + d.label + ' · СТРАНИЦА ' + p + (pg.printed ? ' | печатный лист ' + pg.printed : '') + (pg.title ? ' | «' + pg.title + '»' : '') + '\n' + pg.text;
  }
  // страницы как документы для Citations API: [{label, id, title, blocks:[{n, text}]}] (блок = страница)
  AI.citeDocs = function (o) {
    if (o.docs) return o.docs.map(function (d) { return { label: d.label, id: d.doc.id, title: d.label + ' — ' + d.doc.name, blocks: d.pages.map(function (p) { return { n: p, text: multiPageText(d, p) }; }) }; });
    return [{ label: '', id: o.doc.id, title: o.doc.name, blocks: o.pages.map(function (p) { return { n: p, text: singlePageText(o.S.index, p) }; }) }];
  };

  /* ---------- Несколько документов и изображения ---------- */
  AI.MULTI_RULES = [
    'ДОПОЛНИТЕЛЬНЫЕ ПРАВИЛА ДЛЯ НЕСКОЛЬКИХ ДОКУМЕНТОВ И ИЗОБРАЖЕНИЙ (имеют приоритет над форматом ссылок выше):',
    '9. Документам присвоены метки D1, D2, … Ссылайся на источник ТОЛЬКО в формате [D1 стр. 12] или [D1 стр. 12, 13; D2 стр. 3] — всегда с меткой документа. Для изображения (однострочная «страница» 1) пиши [D2 стр. 1].',
    '10. Не смешивай документы: каждое утверждение относи к тому документу, откуда оно взято. Если документы противоречат друг другу или относятся к разным станкам/версиям — прямо скажи об этом. Ссылки на страницы или документы вне переданного контекста запрещены.',
    '11. Изображения (фото, скриншоты, схемы в JPG/PNG) приложены к сообщению в порядке, указанном в списке «ПРИЛОЖЕННЫЕ ИЗОБРАЖЕНИЯ». Различай: (а) текст, распознанный программой OCR (может содержать ошибки — особенно мелкие обозначения, нули/буквы O, 1/I/l); (б) то, что ты видишь на изображении сам (элементы, расположение, соединения, состояние оборудования, надписи).',
    '12. Описывай только то, что действительно видно. Нечитаемые или неоднозначные надписи так и называй («не читается», «похоже на …»), не додумывай обозначения и соединения. Фото оборудования не является электросхемой: не выдавай по нему электрические связи за подтверждённые. Если изображение приложено не было или не открылось — скажи, что анализ выполнен только по OCR-тексту.',
    '13. Если вопрос требует сопоставить фото/скриншот со схемой, указывай, по каким признакам найдено соответствие (обозначение, расположение), и степень уверенности.'
  ].join('\n');
  AI.SYSTEM_MULTI = AI.SYSTEM + '\n\n' + AI.MULTI_RULES;

  // docs: [{label:'D1', doc, S, pages:[...], devices:[...]}], images: [{label, note}] — порядок приложенных изображений
  AI.buildMultiMessage = function (o) {
    var parts = [];
    parts.push('Вопрос пользователя: ' + o.question);
    parts.push('Документов в запросе: ' + o.docs.length + '. Метки: ' + o.docs.map(function (d) { return d.label + ' = «' + d.doc.name + '»' + (d.doc.kind === 'image' ? ' (изображение)' : ' (PDF, ' + d.S.index.numPages + ' стр.)'); }).join('; ') + '.');
    if (o.images && o.images.length) parts.push('\n[ПРИЛОЖЕННЫЕ ИЗОБРАЖЕНИЯ — в порядке следования]\n' + o.images.map(function (im, i) { return (i + 1) + '. ' + im.note; }).join('\n'));
    if (o.omitted && o.omitted.length) parts.push('[ДОКУМЕНТЫ ОБЛАСТИ, НЕ ВОШЕДШИЕ В ЗАПРОС] Ещё ' + o.omitted.length + ' документов в области поиска: ' + o.omitted.slice(0, 40).map(function (n) { return '«' + n + '»'; }).join(', ') + (o.omitted.length > 40 ? ' и др.' : '') + '. Совпадений с вопросом в них не найдено, их страницы не передавались. Не утверждай, что в этих документах нет информации: ты их не видел.');
    o.docs.forEach(function (d) {
      var idx = d.S.index;
      parts.push('\n==== ДОКУМЕНТ ' + d.label + ': «' + d.doc.name + '» ' + (d.doc.kind === 'image' ? '(ИЗОБРАЖЕНИЕ)' : '(PDF, страниц: ' + idx.numPages + ')') + ' ====');
      if (d.devices && d.devices.length) parts.push('[ИНДЕКС УСТРОЙСТВ ' + d.label + ' — из закладок PDF «Device tree»; формат «обозначение → лист → страница»]\n' + deviceLines(d.devices).join('\n'));
      var map = {}, m;
      d.pages.forEach(function (p) {
        var txt = idx.pages[p - 1].text, re = new RegExp(RC.Search.REFRE.source, 'g');
        while ((m = re.exec(txt))) { var ref = m[0].replace(/\.\d$/, ''), pg = idx.printedToPage[ref]; if (pg) map[ref] = pg; }
      });
      var mk = Object.keys(map).slice(0, 60);
      if (mk.length) parts.push('[СООТВЕТСТВИЕ ПЕЧАТНЫХ ЛИСТОВ СТРАНИЦАМ PDF ' + d.label + ']\n' + mk.map(function (k) { return k + ' → стр. ' + map[k]; }).join('; '));
      if (o.cite) parts.push('[СТРАНИЦЫ ' + d.label + ' приложены отдельным документом: каждый блок — одна страница с заголовком «### ' + d.label + ' · СТРАНИЦА N». Ссылайся в формате [' + d.label + ' стр. N]]');
      else d.pages.forEach(function (p) { parts.push(multiPageText(d, p)); });
    });
    parts.push('\n[КОНЕЦ ПЕРЕДАННЫХ МАТЕРИАЛОВ] Ответь на вопрос, строго следуя правилам.');
    return parts.join('\n');
  };

  RC.AI = AI;
})(window);
