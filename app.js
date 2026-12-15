'use strict';
/*
  Көмекші Көз: клиенттік бөлік (PWA).
  Камера → сурет (ұзын жағы ≤ 1024 px, JPEG) → /api/describe → жауап дауыспен айтылады.
  Ешқандай құпия кілт мұнда жоқ: ЖИ-ге сұранысты сервер (api/describe.js) жасайды.
*/
(() => {
  const $ = (id) => document.getElementById(id);
  const el = {
    start: $('start'), startText: $('startText'), title: $('appTitle'), langBtn: $('langBtn'),
    modes: $('modes'), stage: $('stage'), cam: $('cam'), camMsg: $('camMsg'),
    askBox: $('askBox'), q: $('q'), mic: $('micBtn'), shoot: $('shoot'), result: $('result'),
    repeat: $('repeat'), stop: $('stop'), pick: $('pick'), file: $('file'),
    status: $('status'), tip: $('tip'), grab: $('grab'),
    menuBtn: $('menuBtn'), panel: $('panel'), panelTitle: $('panelTitle'), panelClose: $('panelClose'),
    speedTitle: $('speedTitle'), speedDown: $('speedDown'), speedVal: $('speedVal'), speedUp: $('speedUp'),
    fontTitle: $('fontTitle'), fontDown: $('fontDown'), fontVal: $('fontVal'), fontUp: $('fontUp'),
    shakeTitle: $('shakeTitle'), shakeBtn: $('shakeBtn'),
    itemsTitle: $('itemsTitle'), itemsHint: $('itemsHint'), itemIn: $('itemIn'), itemMic: $('itemMic'),
    itemAdd: $('itemAdd'), itemList: $('itemList'),
    histTitle: $('histTitle'), histList: $('histList'), histClear: $('histClear'),
    tutorialBtn: $('tutorialBtn'), prefetchBtn: $('prefetchBtn'), panelStatus: $('panelStatus'),
  };

  /* ---------- Мәтіндер (қазақша / орысша) ---------- */
  const I18N = {
    kk: {
      langLabel: 'ҚАЗ',
      langAria: 'Тіл: қазақша. Орысшаға ауыстыру үшін басыңыз',
      start: 'Бастау үшін экранның кез келген жеріне басыңыз',
      modes: { describe: 'Сипаттау', read: 'Оқу', hand: 'Қолдағы зат', ask: 'Сұрақ', find: 'Қайда?' },
      modeSpeech: {
        describe: 'Сипаттау режимі. Камераны алдыңызға бағыттаңыз, мен не бар екенін айтамын.',
        read: 'Оқу режимі. Камераны жазуға бағыттаңыз, мен оқып беремін.',
        hand: 'Қолдағы зат режимі. Затты камераға жақын ұстаңыз, мен оның не екенін айтамын.',
        ask: 'Сұрақ режимі. Сұрағыңызды айтыңыз немесе жазыңыз.',
        find: 'Іздеу режимі. Нені іздейтініңізді айтыңыз немесе жазыңыз. Содан кейін камераны баяу бұрыңыз, мен өзім іздеймін.',
      },
      welcome: 'Көмекші Көз іске қосылды.',
      shoot: 'ТҮСІРУ',
      shootAria: 'Суретке түсіріп, не екенін айту',
      stageAria: 'Камера. Түсіру үшін басыңыз, режимді ауыстыру үшін солға немесе оңға сипаңыз',
      snap: 'Түсіріп жатырмын…',
      thinking: 'Ойланып жатырмын…',
      done: 'Дайын',
      repeat: 'Қайталау',
      stop: 'Тоқтату',
      pick: 'Фото таңдау',
      stopped: 'Тоқтатылды.',
      nothingToRepeat: 'Қайталайтын жауап жоқ.',
      askPlaceholder: 'Сұрағыңызды жазыңыз',
      mic: 'Айту',
      micAria: 'Сұрақты дауыспен айту',
      listening: 'Тыңдап тұрмын…',
      askFirst: 'Алдымен сұрағыңызды айтыңыз немесе жазыңыз.',
      camDenied: 'Камераға рұқсат берілмеген. Браузер баптауларынан рұқсат беріңіз.',
      noCam: 'Камера табылмады.',
      dark: 'Тым қараңғы. Жарықты қосып, қайта түсіріңіз.',
      offline: 'Интернет жоқ. Жасанды интеллект жұмыс істеуі үшін интернет керек.',
      errServer: 'Қате болды. Қайталап көріңіз.',
      errQuota: 'Тегін лимит біраз уақытқа таусылды. Бірнеше минуттан кейін қайталаңыз.',
      errRate: 'Сұраныс тым жиі. Бірнеше секунд күтіңіз.',
      errKey: 'Сервер дұрыс бапталмаған. Әзірлеушіге хабарлаңыз.',
      errEmpty: 'Жауап шықпады. Қайта түсіріп көріңіз.',
      noKkVoice: 'Телефонда қазақ дауысы жоқ, сондықтан жауап орысша айтылады.',
      ttsDown: 'Нейро-дауыс уақытша жауап бермеді, телефон дауысы қолданылады.',
      noSpeechRec: 'Бұл телефонда дауыспен енгізу жоқ, сұрақты жазыңыз.',
      errMic: 'Микрофонға рұқсат берілмеген. Браузер баптауларынан рұқсат беріңіз немесе сұрақты жазыңыз.',
      errNoSpeech: 'Дауыс естілмеді. Микрофон батырмасын басып, сұрағыңызды қайта айтыңыз.',
      errListen: 'Дауысты тани алмадым. Қайталап айтыңыз немесе сұрақты жазыңыз.',
      heard: 'Сұрақ',
      ready: 'Түсіру үшін камераға басыңыз.',
      tip: 'Түсіру үшін камераға бір рет басыңыз. Режимді ауыстыру үшін солға немесе оңға сипаңыз. Жауапты қайталау үшін мәтінді екі рет басыңыз немесе телефонды шайқаңыз.',
      findPlaceholder: 'Нені іздейміз? Мысалы: кілт',
      scanning: 'Іздеудемін',
      scanFor: 'Іздеу:',
      scanStop: 'ТОҚТАТУ',
      scanStopAria: 'Іздеуді тоқтату',
      scanStart: 'Іздеп жатырмын. Камераны баяу бұрыңыз.',
      scanMiss: 'Табылмады. Камераны басқа жаққа баяу бұрып, қайта басыңыз.',
      scanStopped: 'Іздеу тоқтатылды.',
      sec: 'с',
      voiceSec: 'дауыс',
      findFirst: 'Алдымен нені іздейтініңізді айтыңыз немесе жазыңыз.',
      hintDim: 'Жарық аз, жауап дәл болмауы мүмкін.',
      hintBlur: 'Сурет бұлыңғыр немесе бос көрінеді, камераны қозғамай ұстаңыз.',
      menu: 'Мәзір',
      menuAria: 'Баптаулар мәзірін ашу',
      panelTitle: 'Баптаулар',
      close: 'Жабу',
      speedTitle: 'Дауыс жылдамдығы',
      slower: 'Баяуырақ',
      faster: 'Жылдамырақ',
      speedLabel: 'Жылдамдық:',
      speedNames: ['өте баяу', 'баяу', 'қалыпты', 'жылдам', 'өте жылдам'],
      fontTitle: 'Мәтін өлшемі',
      smaller: 'Кішірек',
      bigger: 'Үлкенірек',
      fontNames: ['кішкентай', 'қалыпты', 'үлкен', 'өте үлкен', 'ең үлкен'],
      shakeTitle: 'Шайқап қайталау',
      shakeOn: 'қосулы',
      shakeOff: 'өшірулі',
      shakeDenied: 'Шайқауды қосу мүмкін болмады. Баптаулар, Safari, «Қозғалыс пен бағдар» бөлімінен рұқсат беріңіз.',
      itemsTitle: 'Менің заттарым',
      itemsHint: 'Затыңызды сипаттаңыз, мысалы: «қызыл қорап менің дәрім». Қолданба оны кейін тануға тырысады.',
      itemPlaceholder: 'Мысалы: көк кружка менікі',
      itemAdd: 'Қосу',
      itemDel: 'Жою',
      itemsEmpty: 'Әзірге зат жоқ.',
      itemsFull: 'Ең көбі 10 зат. Алдымен біреуін жойыңыз.',
      itemAdded: 'Қосылды.',
      itemDeleted: 'Жойылды.',
      histTitle: 'Соңғы жауаптар',
      histEmpty: 'Әзірге жауап жоқ.',
      histClear: 'Тарихты тазалау',
      histCleared: 'Тарих тазаланды.',
      tutorialBtn: 'Нұсқаулықты тыңдау',
      prefetchBtn: 'Дауыстарды алдын ала жүктеу',
      prefetchRun: 'Жүктелуде',
      prefetchDone: 'Дайын. Тұрақты фразалар телефонда сақталды, енді олар квотасыз нейро-дауыспен айтылады.',
      prefetchQuota: 'Квота таусылды. Бір минуттан кейін немесе ертең қайта басыңыз, жүктелгені сақталады.',
      prefetchFail: 'Жүктеу үзілді. Интернетті тексеріп, қайта басыңыз, жүктелгені сақталады.',
      tutorialA: 'Камераны жоғары ұстаңыз, жарық жақсы болсын. Түсіру үшін экранның ортасына бір рет басыңыз. Режимді ауыстыру үшін солға немесе оңға сипаңыз.',
      tutorialShake: 'Жауапты қайталау үшін телефонды шайқаңыз.',
      tutorialMenu: 'Баптаулар мәзірі жоғарғы оң жақта.',
    },
    ru: {
      langLabel: 'РУС',
      langAria: 'Язык: русский. Нажмите, чтобы переключить на казахский',
      start: 'Чтобы начать, нажмите в любом месте экрана',
      modes: { describe: 'Описание', read: 'Чтение', hand: 'Предмет в руке', ask: 'Вопрос', find: 'Где?' },
      modeSpeech: {
        describe: 'Режим описания. Направьте камеру перед собой, я расскажу, что там.',
        read: 'Режим чтения. Направьте камеру на надпись, я прочитаю.',
        hand: 'Режим предмета в руке. Держите предмет ближе к камере, я скажу, что это.',
        ask: 'Режим вопроса. Задайте вопрос голосом или напишите.',
        find: 'Режим поиска. Скажите или напишите, что ищете. Затем медленно поводите камерой, я буду искать сам.',
      },
      welcome: 'Көмекші Көз запущен.',
      shoot: 'СНЯТЬ',
      shootAria: 'Сфотографировать и сказать, что это',
      stageAria: 'Камера. Нажмите, чтобы снять, проведите влево или вправо, чтобы сменить режим',
      snap: 'Снимаю…',
      thinking: 'Думаю…',
      done: 'Готово',
      repeat: 'Повторить',
      stop: 'Остановить',
      pick: 'Выбрать фото',
      stopped: 'Остановлено.',
      nothingToRepeat: 'Нет ответа для повтора.',
      askPlaceholder: 'Напишите вопрос',
      mic: 'Сказать',
      micAria: 'Задать вопрос голосом',
      listening: 'Слушаю…',
      askFirst: 'Сначала задайте вопрос голосом или напишите его.',
      camDenied: 'Нет доступа к камере. Разрешите доступ в настройках браузера.',
      noCam: 'Камера не найдена.',
      dark: 'Слишком темно. Включите свет и снимите ещё раз.',
      offline: 'Нет интернета. Для работы искусственного интеллекта нужен интернет.',
      errServer: 'Произошла ошибка. Попробуйте ещё раз.',
      errQuota: 'Бесплатный лимит на время закончился. Повторите через несколько минут.',
      errRate: 'Слишком частые запросы. Подождите несколько секунд.',
      errKey: 'Сервер настроен неверно. Сообщите разработчику.',
      errEmpty: 'Ответа нет. Попробуйте снять ещё раз.',
      noKkVoice: 'На телефоне нет казахского голоса, поэтому ответы озвучиваются по-русски.',
      ttsDown: 'Нейро-голос временно не ответил, используется голос телефона.',
      noSpeechRec: 'На этом телефоне нет голосового ввода, напишите вопрос.',
      errMic: 'Нет доступа к микрофону. Разрешите доступ в настройках браузера или напишите вопрос.',
      errNoSpeech: 'Голос не слышно. Нажмите кнопку микрофона и повторите вопрос.',
      errListen: 'Не удалось распознать голос. Повторите ещё раз или напишите вопрос.',
      heard: 'Вопрос',
      ready: 'Коснитесь камеры, чтобы снять.',
      tip: 'Чтобы снять, коснитесь камеры один раз. Чтобы сменить режим, проведите влево или вправо. Чтобы повторить ответ, дважды коснитесь текста или потрясите телефон.',
      findPlaceholder: 'Что ищем? Например: ключ',
      scanning: 'Ищу',
      scanFor: 'Поиск:',
      scanStop: 'СТОП',
      scanStopAria: 'Остановить поиск',
      scanStart: 'Ищу. Медленно поводите камерой.',
      scanMiss: 'Не нашёл. Медленно поверните камеру в другую сторону и нажмите снова.',
      scanStopped: 'Поиск остановлен.',
      sec: 'с',
      voiceSec: 'голос',
      findFirst: 'Сначала скажите или напишите, что нужно найти.',
      hintDim: 'Света мало, ответ может быть неточным.',
      hintBlur: 'Снимок выглядит размытым или пустым, держите камеру неподвижно.',
      menu: 'Меню',
      menuAria: 'Открыть меню настроек',
      panelTitle: 'Настройки',
      close: 'Закрыть',
      speedTitle: 'Скорость голоса',
      slower: 'Медленнее',
      faster: 'Быстрее',
      speedLabel: 'Скорость:',
      speedNames: ['очень медленно', 'медленно', 'обычно', 'быстро', 'очень быстро'],
      fontTitle: 'Размер текста',
      smaller: 'Меньше',
      bigger: 'Крупнее',
      fontNames: ['маленький', 'обычный', 'крупный', 'очень крупный', 'самый крупный'],
      shakeTitle: 'Повтор встряхиванием',
      shakeOn: 'включено',
      shakeOff: 'выключено',
      shakeDenied: 'Не удалось включить встряхивание. Разрешите доступ в Настройки, Safari, «Движение и ориентация».',
      itemsTitle: 'Мои вещи',
      itemsHint: 'Опишите вещь, например: «красная коробка это моё лекарство». Приложение постарается узнать её позже.',
      itemPlaceholder: 'Например: синяя кружка моя',
      itemAdd: 'Добавить',
      itemDel: 'Удалить',
      itemsEmpty: 'Пока нет вещей.',
      itemsFull: 'Не больше 10 вещей. Сначала удалите одну.',
      itemAdded: 'Добавлено.',
      itemDeleted: 'Удалено.',
      histTitle: 'Последние ответы',
      histEmpty: 'Пока нет ответов.',
      histClear: 'Очистить историю',
      histCleared: 'История очищена.',
      tutorialBtn: 'Послушать подсказки',
      prefetchBtn: 'Загрузить голоса заранее',
      prefetchRun: 'Загрузка',
      prefetchDone: 'Готово. Постоянные фразы сохранены на телефоне и теперь звучат нейро-голосом без расхода лимита.',
      prefetchQuota: 'Лимит закончился. Нажмите ещё раз через минуту или завтра, загруженное сохранится.',
      prefetchFail: 'Загрузка прервалась. Проверьте интернет и нажмите ещё раз, загруженное сохранится.',
      tutorialA: 'Держите камеру повыше, чтобы было хорошее освещение. Чтобы снять, один раз коснитесь середины экрана. Чтобы сменить режим, проведите влево или вправо.',
      tutorialShake: 'Чтобы повторить ответ, потрясите телефон.',
      tutorialMenu: 'Меню настроек в правом верхнем углу.',
    },
  };

  const ORDER = ['describe', 'read', 'hand', 'ask', 'find'];
  const SPEEDS = [0.8, 0.9, 1, 1.2, 1.4];   // дауыс жылдамдығы
  const FONTS = [20, 24, 30, 36, 44];       // жауап мәтінінің өлшемі, px
  const state = {
    lang: 'kk', mode: 'describe', started: false, busy: false,
    stream: null, last: null, rate: 0.95,
    speedIdx: 2, fontIdx: 1, shake: true, qBy: {},
  };

  /* Баптаулар телефонда сақталады (localStorage). Сақтау жоқ болса да қолданба жұмыс істейді. */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) { /* ignore */ } },
  };
  const loadJson = (k, d) => { try { const v = JSON.parse(store.get(k, '')); return v === null || v === undefined ? d : v; } catch (_) { return d; } };
  const clampIdx = (v, max, d) => { const n = parseInt(v, 10); return Number.isInteger(n) && n >= 0 && n <= max ? n : d; };

  {
    const saved = store.get('kk-lang', '');
    if (saved === 'kk' || saved === 'ru') state.lang = saved;
    state.speedIdx = clampIdx(store.get('kk-speed', '2'), SPEEDS.length - 1, 2);
    state.fontIdx = clampIdx(store.get('kk-font', '1'), FONTS.length - 1, 1);
  }
  // iPhone қозғалыс сенсорына рұқсатты тек пайдаланушы өзі қосқанда сұрайды, сондықтан онда әдепкі: өшірулі
  const needsMotionPerm = () => typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function';
  // iPhone/iPad: әдепкі өшірулі (қосқанда рұқсат сұралады). Android мен басқаларда әдепкі қосулы.
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // iPhone-да қозғалыс рұқсаты қолданба ашылған сайын қайта сұралады, сондықтан онда шайқау әр іске қосуда өшірулі басталады
  state.shake = isIOS ? false : store.get('kk-shake', '1') === '1';

  let scan = null; // белсенді іздеу («Қайда?»), қараңыз runScan

  const MAX_ITEMS = 10;
  const MAX_HISTORY = 10;
  const loadItems = () => {
    const a = loadJson('kk-items', []);
    return Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.slice(0, 80)).slice(0, MAX_ITEMS) : [];
  };
  const loadHistory = () => {
    const a = loadJson('kk-history', []);
    return Array.isArray(a) ? a.filter((h) => h && typeof h.text === 'string').slice(0, MAX_HISTORY) : [];
  };

  const T = (lang) => I18N[lang || state.lang];

  /* ---------- Дауыс ----------
     Негізгі дауыс: Gemini TTS (/api/speak), адам дауысына жақын, қазақша да айтады.
     Егер ол жұмыс істемесе, телефонның өз дауысы (speechSynthesis) қосылады. */
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let voices = [];
  const loadVoices = () => { try { voices = synth ? synth.getVoices() : []; } catch (_) { voices = []; } };
  loadVoices();
  if (synth) { try { synth.addEventListener('voiceschanged', loadVoices); } catch (_) { synth.onvoiceschanged = loadVoices; } }

  const normLang = (v) => String(v.lang || '').toLowerCase().replace('_', '-');
  const hasVoice = (prefix) => voices.some((v) => normLang(v).startsWith(prefix));
  // Телефондағы ең жақсы дауысты таңдау: желілік / жақсартылған дауыстар алдымен
  const findVoice = (prefix) => {
    const list = voices.filter((v) => normLang(v).startsWith(prefix));
    if (!list.length) return null;
    const score = (v) => {
      const n = `${v.name} ${v.voiceURI || ''}`.toLowerCase();
      let sc = 0;
      if (/natural|neural|premium|enhanced|online/.test(n)) sc += 4;
      if (/google/.test(n)) sc += 2;
      if (v.localService === false) sc += 1;
      return sc;
    };
    return list.slice().sort((a, b) => score(b) - score(a))[0];
  };

  // Нейро-дауыс уақытша істемесе, 2 минутқа телефон дауысына ауысамыз
  let ttsFails = 0;
  let ttsOffUntil = 0;
  const ttsOn = () => Date.now() >= ttsOffUntil && navigator.onLine !== false;

  // Қазақ дауысы жоқ болса, жауап орысша сұралады және орысша айтылады (тек нейро-дауыс істемегенде).
  const effLang = () => state.lang; // тіл ешқашан өздігінен ауыспайды: қазақша сұрасаң, қазақша жауап

  function splitText(text, max) {
    const parts = text.match(/[^.!?…\n]+[.!?…]*\s*/g) || [text];
    const out = [];
    let cur = '';
    for (const p of parts) {
      if (cur && (cur + p).length > max) { out.push(cur.trim()); cur = p; } else { cur += p; }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  /* --- Дыбыс ойнатқыш: <audio> элементі. iPhone-да «үнсіз» батырмасы оған әсер етпейді --- */
  const player = new Audio();
  player.preload = 'auto';
  player.setAttribute('playsinline', '');
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  // iOS аудио сессиясын тек өзгерген кезде ауыстырамыз: әр қайта орнату камера мен дыбысты бірнеше секундқа тоқтатуы мүмкін
  function audioMode(type) {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type;
    } catch (_) { /* ignore */ }
  }
  function unlockPlayer() {
    audioMode('playback');
    try { player.src = SILENT; const p = player.play(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* ignore */ }
  }

  // Дауыс жылдамдығы: дыбыс биіктігі өзгермей, тек қарқыны өзгереді
  function applySpeed() {
    const r = SPEEDS[state.speedIdx];
    try {
      player.defaultPlaybackRate = r;
      player.playbackRate = r;
      player.preservesPitch = true;
      player.webkitPreservesPitch = true;
    } catch (_) { /* ignore */ }
  }
  applySpeed();

  let playToken = 0;
  let playDone = null;
  let curUrl = null;

  // Ойнатуды тоқтату (ойлану сигналын тиіспейді)
  function halt() {
    playToken++;
    clearTimeout(modeSpeakTimer);
    try { player.pause(); } catch (_) { /* ignore */ }
    if (waSrc) { try { waSrc.onended = null; waSrc.stop(); } catch (_) { /* ignore */ } waSrc = null; }
    if (playDone) { const d = playDone; playDone = null; d(false); }
    try { if (synth && (synth.speaking || synth.pending)) synth.cancel(); } catch (_) { /* ignore */ }
  }
  function stopSpeaking() { halt(); stopThinkingTone(); }

  let ttsDiag = ''; // соңғы дыбыс қатесі (экранда көрсетіледі: себебін табуға көмектеседі)

  function playBlob(blob, token) {
    return new Promise((resolve) => {
      if (token !== playToken) { resolve(false); return; }
      if (curUrl) { try { URL.revokeObjectURL(curUrl); } catch (_) { /* ignore */ } }
      curUrl = URL.createObjectURL(blob);
      playDone = resolve;
      player.onended = () => { playDone = null; resolve(true); };
      player.onerror = () => { ttsDiag = `media${player.error ? player.error.code : ''}`; playDone = null; resolve(false); };
      // iOS дыбысты өзі үзсе (қоңырау, сессия ауысуы), «ended» келмейді: күтіп қатып қалмау үшін
      player.onpause = () => { if (playDone === resolve && !player.ended) { ttsDiag = 'paused'; playDone = null; resolve(false); } };
      player.src = curUrl;
      applySpeed();
      stopThinkingTone();
      const p = player.play();
      if (p && p.catch) p.catch((e) => { ttsDiag = `play:${(e && e.name) || 'err'}`; playDone = null; resolve(false); });
    });
  }

  // Қосалқы жол: <audio> істемесе, дыбысты WebAudio арқылы ойнатамыз
  let waCtx = null;
  let waSrc = null;
  function playViaWebAudio(blob, token) {
    return new Promise((resolve) => {
      (async () => {
        try {
          if (token !== playToken) { resolve(false); return; }
          waCtx = waCtx || new (window.AudioContext || window.webkitAudioContext)();
          if (waCtx.state === 'suspended') await waCtx.resume();
          const buf = await waCtx.decodeAudioData(await blob.arrayBuffer());
          if (token !== playToken) { resolve(false); return; }
          const src = waCtx.createBufferSource();
          src.buffer = buf;
          src.playbackRate.value = SPEEDS[state.speedIdx];
          src.connect(waCtx.destination);
          waSrc = src;
          playDone = resolve;
          src.onended = () => { if (playDone === resolve) playDone = null; resolve(true); };
          src.start();
        } catch (e) { ttsDiag = `wa:${(e && e.name) || 'err'}`; resolve(false); }
      })();
    });
  }

  /* --- Нейро-дауыс: /api/speak, жады мен Cache API кэші --- */
  const ttsMem = new Map();
  let ttsNetCount = 0; // желіге шыққан дауыс сұраныстарының саны (алдын ала жүктеуде үзіліс жасау үшін)
  let prefetching = false;
  const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) { h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; } return h.toString(36); };

  function b64ToBlob(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: 'audio/wav' });
  }

  async function fetchTts(text, lang) {
    const k = `${lang}|${text}`;
    if (ttsMem.has(k)) return ttsMem.get(k);
    const cacheKey = `/tts-cache/${hash(k)}`;
    if (window.caches) {
      try {
        const c = await caches.open('kk-tts-v1');
        const hit = await c.match(cacheKey);
        if (hit) { const b = await hit.blob(); ttsMem.set(k, b); return b; }
      } catch (_) { /* кэш жоқ */ }
    }
    ttsNetCount++;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14000);
    try {
      const r = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang }),
        signal: ctrl.signal,
      });
      const d = await r.json();
      if (!r.ok || !d || !d.audio) { ttsDiag = `tts:${r.status}${d && d.error ? ' ' + d.error : ''}`; throw new Error('tts'); }
      const blob = b64ToBlob(d.audio);
      ttsMem.set(k, blob);
      if (ttsMem.size > 14) { ttsMem.delete(ttsMem.keys().next().value); }
      if (window.caches) {
        try {
          const c = await caches.open('kk-tts-v1');
          await c.put(cacheKey, new Response(blob));
          const keys = await c.keys(); // ең көбі 60 жазба: ескілерін өшіреміз
          for (let i = 0; i < keys.length - 60; i++) await c.delete(keys[i]);
        } catch (_) { /* ignore */ }
      }
      return blob;
    } catch (e) {
      if (!ttsDiag.startsWith('tts:')) ttsDiag = `tts:${(e && e.name) || 'net'}`;
      throw e;
    } finally { clearTimeout(timer); }
  }

  /* --- Телефонның өз дауысы (қосалқы) --- */
  function speakBrowser(text, lang) {
    stopThinkingTone();
    if (!synth || !text) return Promise.resolve();
    try { synth.cancel(); } catch (_) { /* ignore */ }
    // Қазақ дауысы жоқ болса, орыс дауысы қазақ мәтінін (кириллица) оқиды: үнсіздіктен жақсы
    const kkVoice = lang === 'kk' ? findVoice('kk') : null;
    const voice = kkVoice || findVoice('ru');
    const code = kkVoice ? 'kk-KZ' : 'ru-RU';
    const parts = splitText(text, 180);
    return new Promise((resolve) => {
      parts.forEach((part, i) => {
        const u = new SpeechSynthesisUtterance(part);
        u.lang = code;
        if (voice) u.voice = voice;
        u.rate = Math.min(2, state.rate * SPEEDS[state.speedIdx]);
        if (i === parts.length - 1) { u.onend = resolve; }
        u.onerror = () => { if (i === parts.length - 1) resolve(); };
        try { synth.speak(u); } catch (_) { resolve(); }
      });
    });
  }

  async function speak(text, lang) {
    if (!text) return;
    halt();
    audioMode('playback');
    ttsDiag = '';
    const token = playToken;
    if (ttsOn()) {
      const parts = splitText(text, 700);
      let done = 0;
      try {
        let next = fetchTts(parts[0], lang);
        for (let i = 0; i < parts.length; i++) {
          const blob = await next;
          if (token !== playToken) return;
          next = i + 1 < parts.length ? fetchTts(parts[i + 1], lang) : null;
          if (next) next.catch(() => {});
          let ok = await playBlob(blob, token);
          if (token !== playToken) return;
          if (!ok) { // iPhone-да дыбыс үзілсе: сессияны қайта ашып, қайта ойнатамыз
            unlockPlayer();
            await sleep(250);
            if (token !== playToken) return;
            ok = await playBlob(blob, token);
            if (token !== playToken) return;
          }
          if (!ok) { // соңғы жол: WebAudio
            ok = await playViaWebAudio(blob, token);
            if (token !== playToken) return;
          }
          if (!ok) throw new Error('play');
          done = i + 1;
        }
        ttsFails = 0;
        return;
      } catch (_) {
        if (token !== playToken) return;
        ttsFails++;
        if (/quota|rate_limit/.test(ttsDiag)) {
          ttsOffUntil = Date.now() + 60000; // квота таусылды: бір минут бос сұраныс жібермейміз
          ttsFails = 0;
        } else if (ttsFails >= 2) {
          ttsOffUntil = Date.now() + 20000; // қысқа үзіліс, содан кейін нейро-дауысты қайта сынаймыз
          ttsFails = 0;
        }
        setStatus(`${T().ttsDown}${ttsDiag ? ` [${ttsDiag}]` : ''}`);
        await speakBrowser(parts.slice(done).join(' '), lang);
        return;
      }
    }
    await speakBrowser(text, lang);
  }

  // Жүйелік хабарлар: экранда таңдалған тілде, дауыспен тиімді тілде
  function say(key, { show = true } = {}) {
    const shown = T()[key];
    const spoken = T(effLang())[key];
    if (show) { el.result.textContent = shown; }
    return speak(spoken, effLang());
  }

  /* ---------- Дыбыстық белгілер мен діріл ---------- */
  let audioCtx = null;
  function beep(freq = 880, dur = 0.09, vol = 0.15) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.value = vol;
      o.connect(g);
      g.connect(audioCtx.destination);
      const t = audioCtx.currentTime;
      o.start(t);
      g.gain.setTargetAtTime(0.0001, t + dur * 0.6, dur * 0.2);
      o.stop(t + dur + 0.05);
    } catch (_) { /* дыбыс жоқ болса да жұмыс істейді */ }
  }
  const vibrate = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) { /* iPhone-да жоқ */ } };

  let thinkTimer = null;
  const startThinkingTone = () => { stopThinkingTone(); thinkTimer = setInterval(() => beep(440, 0.06, 0.07), 1400); };
  const stopThinkingTone = () => { if (thinkTimer) { clearInterval(thinkTimer); thinkTimer = null; } };

  /* ---------- Интерфейс ---------- */
  function setStatus(text) { el.status.textContent = text || ''; }

  function applyI18n() {
    const t = T();
    document.documentElement.lang = state.lang;
    el.startText.textContent = t.start;
    el.langBtn.textContent = t.langLabel;
    el.langBtn.setAttribute('aria-label', t.langAria);
    el.modes.querySelectorAll('button').forEach((b) => { b.textContent = t.modes[b.dataset.mode]; });
    el.shoot.textContent = t.shoot;
    el.shoot.setAttribute('aria-label', t.shootAria);
    el.stage.setAttribute('aria-label', t.stageAria);
    el.repeat.textContent = t.repeat;
    el.stop.textContent = t.stop;
    el.pick.textContent = t.pick;
    el.q.placeholder = t.askPlaceholder;
    el.q.setAttribute('aria-label', t.askPlaceholder);
    el.mic.textContent = t.mic;
    el.mic.setAttribute('aria-label', t.micAria);
    el.tip.textContent = t.tip;
    el.menuBtn.textContent = t.menu;
    el.menuBtn.setAttribute('aria-label', t.menuAria);
    el.panelTitle.textContent = t.panelTitle;
    el.panelClose.textContent = t.close;
    el.speedTitle.textContent = t.speedTitle;
    el.speedDown.textContent = t.slower;
    el.speedUp.textContent = t.faster;
    el.fontTitle.textContent = t.fontTitle;
    el.fontDown.textContent = t.smaller;
    el.fontUp.textContent = t.bigger;
    el.shakeTitle.textContent = t.shakeTitle;
    el.itemsTitle.textContent = t.itemsTitle;
    el.itemsHint.textContent = t.itemsHint;
    el.itemIn.placeholder = t.itemPlaceholder;
    el.itemIn.setAttribute('aria-label', t.itemPlaceholder);
    el.itemMic.textContent = t.mic;
    el.itemMic.setAttribute('aria-label', t.micAria);
    el.itemAdd.textContent = t.itemAdd;
    el.histTitle.textContent = t.histTitle;
    el.histClear.textContent = t.histClear;
    el.tutorialBtn.textContent = t.tutorialBtn;
    if (!prefetching) el.prefetchBtn.textContent = t.prefetchBtn;
    renderPanel();
    renderMode();
  }

  function renderMode() {
    el.modes.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.mode === state.mode));
    });
    el.askBox.hidden = state.mode !== 'ask' && state.mode !== 'find';
    el.q.placeholder = state.mode === 'find' ? T().findPlaceholder : T().askPlaceholder;
    el.q.setAttribute('aria-label', el.q.placeholder);
    el.q.maxLength = state.mode === 'find' ? 100 : 300;
  }

  let modeSpeakTimer = null;
  function setMode(mode, announce) {
    if (mode !== state.mode) stopScan(false);
    if (mode !== state.mode) { // әр режимнің өз сұрағы бар: «іздеу» мен «сұрақ» араласпайды
      state.qBy[state.mode] = el.q.value;
      el.q.value = state.qBy[mode] || '';
    }
    state.mode = mode;
    renderMode();
    if (state.started) checkCamera();
    if (announce) {
      beep(660, 0.07);
      // жылдам ауыстырғанда тек соңғы режимді айтамыз (әр айтылу квотаны жейді және камераны үзеді)
      clearTimeout(modeSpeakTimer);
      modeSpeakTimer = setTimeout(() => speak(T(effLang()).modeSpeech[state.mode], effLang()), 600);
    }
  }

  function changeMode(delta) {
    const i = (ORDER.indexOf(state.mode) + delta + ORDER.length) % ORDER.length;
    setMode(ORDER[i], true);
  }

  function setBusy(on) {
    state.busy = on;
    el.shoot.disabled = on;
    el.shoot.setAttribute('aria-busy', String(on));
    el.pick.disabled = on;
  }

  /* ---------- Камера ---------- */
  // withMic: бірінші іске қосуда камера мен микрофонға рұқсатты бір сұраумен аламыз (iPhone-да бір сұрақ).
  // Микрофон жолы бірден жабылады, ол тек рұқсат алу үшін; жазу кезінде қайта ашылады.
  async function startCamera(withMic) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      el.camMsg.textContent = T().noCam;
      return false;
    }
    stopCamera(); // ескі ағын қалып қоймасын
    const video = { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } };
    try {
      let stream = null;
      if (withMic) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video, audio: true });
          stream.getAudioTracks().forEach((t) => { t.stop(); stream.removeTrack(t); });
        } catch (e1) {
          // рұқсат берілмесе, қайта сұрамаймыз; микрофон жоқ сияқты басқа қате болса, тек камераны ашамыз
          if (e1 && (e1.name === 'NotAllowedError' || e1.name === 'SecurityError')) throw e1;
          stream = null;
        }
      }
      state.stream = stream || await navigator.mediaDevices.getUserMedia({ video, audio: false });
      el.cam.srcObject = state.stream;
      watchCamera(state.stream);
      try { await el.cam.play(); } catch (_) { /* autoplay */ }
      el.camMsg.textContent = '';
      return true;
    } catch (e) {
      const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      el.camMsg.textContent = denied ? T().camDenied : T().noCam;
      return false;
    }
  }

  function stopCamera() {
    if (state.stream) { state.stream.getTracks().forEach((tr) => { tr.onended = null; tr.onmute = null; tr.stop(); }); state.stream = null; }
    el.cam.srcObject = null;
  }

  /* Камера қатып қалмауы үшін: iPhone микрофон, дыбыс не режим ауысқанда видеоны тоқтатып қоюы мүмкін.
     Жолды тексеріп, қажет болса камераны өздігінен қайта қосамыз. */
  let camChecking = false;
  let camMuteTimer = null;
  function watchCamera(stream) {
    const tr = stream.getVideoTracks()[0];
    if (!tr) return;
    tr.onended = () => { if (state.started && !document.hidden && state.stream === stream) checkCamera(); };
    tr.onmute = () => { // қысқа үзіліс болуы мүмкін: 3 секундтан кейін де қатып тұрса ғана қайта қосамыз
      clearTimeout(camMuteTimer);
      camMuteTimer = setTimeout(() => { if (state.stream === stream && tr.muted) checkCamera(true); }, 3000);
    };
    tr.onunmute = () => { clearTimeout(camMuteTimer); };
  }

  // Тек трек күйіне қараймыз (видеоның currentTime-ы iPhone-да сенімсіз). Қайта қосу дыбысты үзетіндіктен,
  // тек трек шынымен өлген кезде және дыбыс ойнап тұрмағанда ғана жасаймыз.
  async function checkCamera(afterMute) {
    if (!state.started || document.hidden || camChecking) return true;
    camChecking = true;
    try {
      const tr = state.stream && state.stream.getVideoTracks()[0];
      const dead = !tr || tr.readyState !== 'live' || (afterMute && tr.muted);
      if (!dead) {
        if (el.cam.paused) { try { await el.cam.play(); } catch (_) { /* ignore */ } }
        return true;
      }
      if (!player.paused && !player.ended) { // дыбыс ойнап тұр: аяқталған соң қайта тексереміз
        setTimeout(() => checkCamera(afterMute), 1500);
        return true;
      }
      return await startCamera();
    } finally { camChecking = false; }
  }

  /* ---------- Сурет алу ---------- */
  function drawScaled(source, w, h, maxSide) {
    const scale = Math.min(1, (maxSide || 1024) / Math.max(w, h));
    el.grab.width = Math.max(1, Math.round(w * scale));
    el.grab.height = Math.max(1, Math.round(h * scale));
    el.grab.getContext('2d').drawImage(source, 0, 0, el.grab.width, el.grab.height);
  }

  const jpegBase64 = (quality) => el.grab.toDataURL('image/jpeg', quality || 0.82).split(',')[1];

  // Кадр сапасы: орташа жарықтық пен анықтық (Лаплас операторының дисперсиясы)
  const DARK_MEAN = 20;   // осыдан қараңғы болса, жібермейміз
  const DIM_MEAN = 50;    // осыдан қараңғы болса, ескертеміз
  const BLUR_LAP = 60;    // осыдан төмен болса, «бұлыңғыр» деп ескертеміз (тек ескерту)
  function frameStats() {
    const W = 128;
    const H = Math.max(8, Math.round((W * el.grab.height) / el.grab.width));
    const sc = document.createElement('canvas');
    sc.width = W; sc.height = H;
    const c = sc.getContext('2d');
    c.drawImage(el.grab, 0, 0, W, H);
    const d = c.getImageData(0, 0, W, H).data;
    const g = new Float32Array(W * H);
    let sum = 0;
    for (let i = 0, j = 0; i < d.length; i += 4, j++) {
      const v = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      g[j] = v; sum += v;
    }
    let n = 0; let m = 0; let m2 = 0;
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        const l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - W] - g[i + W];
        n++; m += l; m2 += l * l;
      }
    }
    return { mean: sum / (W * H), lap: n ? m2 / n - (m / n) * (m / n) : 0 };
  }

  // maxSide/quality: іздеуде кадр кішірек (640 px) болады, сонда жүктеу мен өңдеу жылдамырақ
  function grabFrame(maxSide, quality) {
    const w = el.cam.videoWidth;
    const h = el.cam.videoHeight;
    if (!w || !h) return null;
    drawScaled(el.cam, w, h, maxSide);
    const st = frameStats();
    return {
      data: jpegBase64(quality),
      dark: st.mean < DARK_MEAN,
      dim: st.mean >= DARK_MEAN && st.mean < DIM_MEAN,
      blur: st.lap < BLUR_LAP,
      stats: st,
    };
  }

  async function imageFromFile(file) {
    if (window.createImageBitmap) {
      const bmp = await createImageBitmap(file);
      drawScaled(bmp, bmp.width, bmp.height);
      if (bmp.close) bmp.close();
      return jpegBase64();
    }
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      drawScaled(img, img.naturalWidth, img.naturalHeight);
      return jpegBase64();
    } finally { URL.revokeObjectURL(url); }
  }

  /* ---------- Тану ---------- */
  const ERR_KEYS = {
    quota: 'errQuota', rate_limit: 'errRate', no_key: 'errKey', bad_key: 'errKey',
    empty: 'errEmpty', blocked: 'errEmpty',
  };

  function fail(key) {
    stopThinkingTone();
    beep(220, 0.18, 0.12);
    vibrate(120);
    setStatus('');
    say(key);
  }

  function addHistory(entry) {
    const list = loadHistory();
    list.unshift(entry);
    store.set('kk-history', JSON.stringify(list.slice(0, MAX_HISTORY)));
  }

  async function recognize(file, pre) {
    if (scan) { stopScan(true); return; } // іздеу кезінде қайта басу оны тоқтатады
    if (state.busy || !state.started) return;
    const mode = state.mode;
    const question = el.q.value.trim().slice(0, mode === 'find' ? 100 : 300);
    if (mode === 'ask' && !question) { fail('askFirst'); return; }
    if (mode === 'find' && !question) { fail('findFirst'); return; }
    if (navigator.onLine === false) { fail('offline'); return; }
    if (mode === 'find' && !file) { runScan(question); return; } // «Қайда?»: кадрларды өзі қайталап жібереді

    const hints = []; // кадр сапасы туралы ескертулер (жіберуге кедергі емес)
    let image;
    try {
      if (file) {
        image = await imageFromFile(file);
      } else {
        if (!pre && !state.stream) { fail('noCam'); return; }
        if (!pre && !(await checkCamera())) { fail('noCam'); return; }
        const g = pre || grabFrame();
        if (!g) { fail('noCam'); return; }
        if (g.dark) { fail('dark'); return; }
        if (g.dim) hints.push('hintDim');
        if (g.blur) hints.push('hintBlur');
        image = g.data;
      }
    } catch (_) { fail('errServer'); return; }

    const answerLang = effLang();
    stopSpeaking();
    setBusy(true);
    beep(880, 0.08);
    vibrate(40);
    setStatus(T().thinking);
    el.result.textContent = T().thinking;
    startThinkingTone();

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 45000);
    const tAi = performance.now();
    const sttMs = state.sttMs; // дауыспен тану уақыты (бар болса)
    state.sttMs = 0;
    try {
      const r = await fetch('/api/describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image,
          mode,
          lang: answerLang,
          question: mode === 'ask' ? question : '',
          notes: mode === 'read' ? [] : loadItems(),
        }),
        signal: ctrl.signal,
      });
      let data = null;
      try { data = await r.json(); } catch (_) { /* JSON емес */ }
      if (!r.ok || !data || !data.text) {
        fail(ERR_KEYS[data && data.error] || 'errServer');
        return;
      }
      const hintShown = hints.map((k) => T()[k]).join(' ');
      const hintSpoken = hints.map((k) => T(answerLang)[k]).join(' ');
      state.last = { text: data.text, lang: answerLang };
      el.result.textContent = hintShown ? `${hintShown}\n${data.text}` : data.text;
      el.result.scrollTop = 0;
      setStatus(timingStatus(data.model, performance.now() - tAi, sttMs));
      addHistory({ t: Date.now(), mode, q: mode === 'ask' ? question : '', text: data.text, lang: answerLang });
      beep(660, 0.07);
      setTimeout(() => beep(990, 0.09), 90);
      speak(hintSpoken ? `${hintSpoken} ${data.text}` : data.text, answerLang);
    } catch (_) {
      fail('errServer');
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }

  // Күй жолы: «Дайын · модель · 1.8 с (дауыс 1.1 с)». Жылдамдықты өлшеуге де көмектеседі
  function timingStatus(model, aiMs, sttMs, extra) {
    const t = T();
    const sec = (ms) => `${(ms / 1000).toFixed(1)} ${t.sec}`;
    let out = t.done;
    if (model) out += ` · ${model}`;
    if (extra) out += ` · ${extra}`;
    out += ` · ${sec(aiMs)}`;
    if (sttMs) out += ` (${t.voiceSec} ${sec(sttMs)})`;
    return out;
  }

  /* ---------- «Қайда?»: іздеу циклі ----------
     Бір кадр жиі жеткіліксіз, сондықтан басқанда қолданба камера кадрларын өзі қайталап жібереді,
     ал сіз камераны баяу бұрасыз. Табылмаса, тек жеңіл дыбыс шығады (әр қадамда дауыстап айтпайды),
     табылса, жауап дауыспен айтылады. Қайта басу іздеуді тоқтатады. */
  const SCAN_MAX = 8;         // ең көбі 8 кадр
  const SCAN_GAP = 1800;      // сұраныстардың басталуы арасындағы ең аз уақыт, мс (тегін квотаны үнемдеу)
  function frameSig() { // кадрдың кішкентай «саусақ ізі» (32x18, сұр)
    const sc = document.createElement('canvas');
    sc.width = 32; sc.height = 18;
    const c = sc.getContext('2d');
    c.drawImage(el.grab, 0, 0, 32, 18);
    const d = c.getImageData(0, 0, 32, 18).data;
    const out = new Uint8Array(576);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) out[j] = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return out;
  }
  function sigDiff(a, b) {
    let t = 0;
    for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]);
    return t / a.length;
  }
  const FOUND_RE = /^\s*["«]?\s*(Табылды|Нашёл|Нашел|Найден)/i;
  function setScanUi(on) {
    el.shoot.textContent = on ? T().scanStop : T().shoot;
    el.shoot.setAttribute('aria-label', on ? T().scanStopAria : T().shootAria);
    el.shoot.classList.toggle('scanning', on);
    el.pick.disabled = on;
  }

  function stopScan(speakIt) {
    if (!scan) return;
    const me = scan;
    me.stop = true;
    if (me.ctrl) { try { me.ctrl.abort(); } catch (_) { /* ignore */ } }
    scan = null;
    setScanUi(false);
    stopThinkingTone();
    setStatus('');
    if (speakIt) { el.result.textContent = T().scanStopped; speak(T(effLang()).scanStopped, effLang()); }
  }

  async function runScan(question) {
    if (scan) return;
    if (!state.stream || !(await checkCamera())) { fail('noCam'); return; }
    const answerLang = effLang();
    const me = { stop: false, ctrl: null };
    scan = me;
    stopSpeaking();
    setScanUi(true);
    beep(880, 0.08);
    vibrate(40);
    speak(T(answerLang).scanStart, answerLang); // қысқа, кэштеледі; табылса, бірден үзіледі
    const t0 = performance.now();
    const sttMs = state.sttMs;
    state.sttMs = 0;
    let tries = 0;
    let netFails = 0;
    let lastSig = null;
    let skipped = 0;
    try {
      while (!me.stop && tries < SCAN_MAX) {
        const startedAt = performance.now();
        const g = grabFrame(640, 0.7);
        tries++;
        const msg = `${T().scanning} ${tries}/${SCAN_MAX}`;
        setStatus(msg);
        el.result.textContent = `${T().scanFor} «${question}»\n${msg}`;
        if (!g || g.dark) {
          if (tries === 1) { stopScan(false); fail('dark'); return; }
          await sleep(500); // қараңғы кадр: сұраныс жібермейміз
          continue;
        }
        const sig = frameSig();
        if (lastSig && skipped < 2 && sigDiff(sig, lastSig) < 1.2) { skipped++; await sleep(600); continue; }
        skipped = 0; // көрініс өзгермеді: бұрынғы жауап қайталанады, квотаны жемейміз
        lastSig = sig;
        const ctrl = new AbortController();
        me.ctrl = ctrl;
        const timer = setTimeout(() => ctrl.abort(), 12000);
        let r = null;
        let data = null;
        try {
          r = await fetch('/api/describe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: g.data, mode: 'find', lang: answerLang, question, notes: loadItems() }),
            signal: ctrl.signal,
          });
          try { data = await r.json(); } catch (_) { /* JSON емес */ }
        } catch (_) { r = null; } finally { clearTimeout(timer); }
        if (me.stop) return;

        if (r && r.ok && data && data.text) {
          if (FOUND_RE.test(data.text)) {
            state.last = { text: data.text, lang: answerLang };
            el.result.textContent = data.text;
            el.result.scrollTop = 0;
            setStatus(timingStatus(data.model, performance.now() - t0, sttMs, `${tries}/${SCAN_MAX}`));
            addHistory({ t: Date.now(), mode: 'find', q: question, text: data.text, lang: answerLang });
            scan = null;
            setScanUi(false);
            beep(660, 0.07);
            setTimeout(() => beep(990, 0.09), 90);
            vibrate(80);
            speak(data.text, answerLang);
            return;
          }
          beep(330, 0.04, 0.05); // табылмады: жеңіл «тык»
        } else {
          const kind = data && data.error;
          if (kind === 'quota' || kind === 'rate_limit' || kind === 'no_key' || kind === 'bad_key') {
            stopScan(false); fail(ERR_KEYS[kind]); return;
          }
          netFails++;
          if (netFails >= 3) { stopScan(false); fail('errServer'); return; }
        }
        const wait = SCAN_GAP - (performance.now() - startedAt);
        if (wait > 0) await sleep(wait);
      }
      if (!me.stop) { // кадрлар біткен: табылмады
        scan = null;
        setScanUi(false);
        beep(220, 0.12, 0.1);
        el.result.textContent = T().scanMiss;
        setStatus('');
        state.last = { text: T(answerLang).scanMiss, lang: answerLang };
        speak(T(answerLang).scanMiss, answerLang);
      }
    } finally {
      if (scan === me) { scan = null; setScanUi(false); }
    }
  }

  function repeatAnswer() {
    if (!state.last) { say('nothingToRepeat'); return; }
    speak(state.last.text, state.last.lang);
  }

  /* ---------- Дауыспен сұрақ ----------
     Дауыс телефонда жазылып (16 кГц WAV), /api/listen арқылы мәтінге айналады.
     Браузердің өз тану жүйесіне тәуелді емес: iPhone мен Android-та бірдей жұмыс істейді. */
  const AC = window.AudioContext || window.webkitAudioContext;
  let rec = null; // белсенді жазба

  function encodeWav16k(float32, inRate) {
    const outRate = 16000;
    const ratio = inRate / outRate;
    const n = Math.max(1, Math.floor(float32.length / ratio));
    const pcm = new Int16Array(n);
    for (let i = 0; i < n; i++) {
      const from = Math.floor(i * ratio);
      const to = Math.max(from + 1, Math.min(Math.floor((i + 1) * ratio), float32.length));
      let sum = 0;
      for (let j = from; j < to; j++) sum += float32[j];
      const v = Math.max(-1, Math.min(1, sum / (to - from)));
      pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
    }
    const buf = new ArrayBuffer(44 + pcm.length * 2);
    const dv = new DataView(buf);
    const wr = (o, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(o + i, str.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + pcm.length * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, outRate, true); dv.setUint32(28, outRate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    wr(36, 'data'); dv.setUint32(40, pcm.length * 2, true);
    new Int16Array(buf, 44).set(pcm);
    return new Uint8Array(buf);
  }

  function bytesToB64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function micUi(on, btn) {
    const b = btn || el.mic;
    b.classList.toggle('on', on);
    b.textContent = on ? T().stop : T().mic;
  }

  async function transcribe(wavBytes, context) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const r = await fetch('/api/listen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio: bytesToB64(wavBytes), context: context || '' }),
        signal: ctrl.signal,
      });
      let d = null;
      try { d = await r.json(); } catch (_) { /* JSON емес */ }
      if (r.ok && d && d.text) return { text: d.text };
      return { error: d && d.error };
    } catch (_) { return { error: 'network' }; } finally { clearTimeout(timer); }
  }

  // opts.onText: мәтінді басқа жерге беру керек болса (мысалы, «Менің заттарым»); opts.btn: микрофон батырмасы
  async function listen(opts) {
    const o = opts && typeof opts.onText === 'function' ? opts : {};
    const btn = o.btn || el.mic;
    if (rec) { rec.finish(); return; } // екінші басу жазуды аяқтайды
    if (scan) stopScan(false);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !AC) {
      setStatus(T().noSpeechRec); (o.onText ? el.itemIn : el.q).focus(); return;
    }
    if (state.busy) return;
    halt();
    let ctx;
    try { ctx = new AC(); if (ctx.resume) ctx.resume(); } catch (_) { setStatus(T().noSpeechRec); (o.onText ? el.itemIn : el.q).focus(); return; }
    let stream;
    let micErr = null;
    let camPaused = false;
    // iOS: аудио сессия «playback» болса, микрофон ашылмай InvalidStateError береді
    audioMode('play-and-record');
    const getMic = (c) => navigator.mediaDevices.getUserMedia(c);
    const denied = (e) => e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
    try {
      stream = await getMic({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
      });
    } catch (e1) {
      micErr = e1;
      if (!denied(e1)) {
        // 2) қарапайым сұрау
        try { stream = await getMic({ audio: true }); micErr = null; } catch (e2) { micErr = e2; }
        // 3) камераны уақытша тоқтатып, микрофонды қайта ашамыз (iOS бір мезгілде екеуін ұстамайды)
        if (!stream && !denied(micErr) && state.stream) {
          try {
            state.stream.getTracks().forEach((t) => t.stop());
            camPaused = true;
            await sleep(300);
            stream = await getMic({ audio: true });
            micErr = null;
          } catch (e3) { micErr = e3; }
        }
      }
    }
    if (camPaused) {
      // камераны қайта қосамыз (микрофонның сәтті-сәтсіздігіне қарамастан)
      const restore = () => startCamera();
      if (!stream) await restore();
      else { stream.__restoreCam = restore; }
    }
    if (!stream) {
      try { ctx.close(); } catch (__) { /* ignore */ }
      audioMode('playback');
      checkCamera();
      fail('errMic');
      // нақты себебін экранға шығарамыз (диагностика)
      const nm = micErr && micErr.name ? micErr.name : 'unknown';
      setStatus((T().errMic || '') + ' [' + nm + ']');
      return;
    }

    const chunks = [];
    let total = 0;
    let active = false;
    let spoke = false;
    let voiceStart = 0; // дауыс басталған үлгі нөмірі
    let voiceEnd = 0;   // дауыс аяқталған үлгі нөмірі
    let lastVoice = 0;
    let noise = 0;
    let frames = 0;
    let startedAt = 0;
    const src = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const mute = ctx.createGain();
    mute.gain.value = 0;
    src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);

    proc.onaudioprocess = (e) => {
      if (!active) return;
      const d = e.inputBuffer.getChannelData(0);
      chunks.push(new Float32Array(d));
      total += d.length;
      let sum = 0;
      for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
      const level = Math.sqrt(sum / d.length);
      frames++;
      if (frames <= 3) { noise = Math.max(noise, level); return; }
      if (level > Math.max(0.02, Math.min(noise * 2.5, 0.08))) {
        if (!spoke) voiceStart = total - d.length;
        spoke = true;
        lastVoice = performance.now();
        voiceEnd = total;
      }
    };

    let finished = false;
    let watch = null;
    const finish = async () => {
      if (finished) return;
      finished = true;
      active = false;
      clearInterval(watch);
      const rate = ctx.sampleRate;
      try { proc.disconnect(); src.disconnect(); mute.disconnect(); } catch (_) { /* ignore */ }
      stream.getTracks().forEach((t) => t.stop());
      try { ctx.close(); } catch (_) { /* ignore */ }
      rec = null;
      if (stream.__restoreCam) { try { await stream.__restoreCam(); } catch (_) { /* ignore */ } }
      micUi(false, btn);
      audioMode('playback');
      beep(520, 0.07);
      setTimeout(() => checkCamera(), 400);

      if (!spoke || total < rate * 0.4) { fail('errNoSpeech'); return; }
      const full = new Float32Array(total);
      let off = 0;
      for (const c of chunks) { full.set(c, off); off += c.length; }
      // Басы мен соңындағы үнсіздікті қиып тастаймыз: жүктеу мен тану жылдамырақ болады
      const from = Math.max(0, voiceStart - Math.round(rate * 0.3));
      const to = Math.min(total, voiceEnd + Math.round(rate * 0.4));
      const all = to - from > rate * 0.2 ? full.subarray(from, to) : full;
      const frame = !o.onText && state.mode !== 'find' && state.stream ? grabFrame() : null; // кадрды сұрақ айтылған сәтте аламыз

      setBusy(true);
      setStatus(T().thinking);
      startThinkingTone();
      const tStt = performance.now();
      const res = await transcribe(encodeWav16k(all, rate), o.onText ? 'item' : state.mode);
      state.sttMs = Math.round(performance.now() - tStt);
      setBusy(false);
      if (!res.text) {
        const noSpeech = res.error === 'no_speech';
        const quota = res.error === 'quota' || res.error === 'rate_limit';
        fail(noSpeech ? 'errNoSpeech' : (quota ? 'errQuota' : 'errListen'));
        return;
      }
      if (o.onText) { stopThinkingTone(); setStatus(''); o.onText(res.text); return; }
      el.q.value = res.text;
      recognize(null, frame);
    };

    rec = { finish, btn };
    micUi(true, btn);
    setStatus(T().listening);
    audioMode('play-and-record');
    beep(660, 0.07);
    await sleep(220); // белгі дыбысы жазбаға түспесін
    startedAt = performance.now();
    lastVoice = startedAt;
    active = true;
    watch = setInterval(() => {
      const now = performance.now();
      if (spoke && now - lastVoice > 1100) finish();           // сөйлеп болды
      else if (!spoke && now - startedAt > 8000) finish();     // ешкім сөйлемеді
      else if (now - startedAt > 20000) finish();              // ең көбі 20 секунд
    }, 120);
  }

  /* ---------- Шайқап қайталау ----------
     Телефонды шайқасаңыз, соңғы жауап қайта айтылады. Android-та рұқсат керек емес.
     iPhone-да қозғалыс сенсорына рұқсатты тек пайдаланушы өзі қосқанда (батырманы басқанда) сұраймыз. */
  let motionReady = false;
  let shakePeaks = [];
  let lastPeak = 0;
  let lastShake = 0;
  function onMotion(e) {
    if (!state.shake || !state.started || rec || state.busy) return;
    const a = e && e.accelerationIncludingGravity;
    if (!a) return;
    const mag = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
    if (Math.abs(mag - 9.81) < 16) return;      // жүру немесе қолды қозғау жеткіліксіз, күшті сілку керек
    const now = Date.now();
    if (now - lastPeak < 140) return;            // бір сілкіністі бір рет санаймыз
    lastPeak = now;
    shakePeaks = shakePeaks.filter((t) => now - t < 1200);
    shakePeaks.push(now);
    if (shakePeaks.length >= 3 && now - lastShake > 3000) {
      lastShake = now;
      shakePeaks = [];
      vibrate(60);
      repeatAnswer();
    }
  }
  function enableMotion() {
    if (typeof DeviceMotionEvent === 'undefined') return Promise.resolve(false);
    const attach = () => {
      if (!motionReady) { window.addEventListener('devicemotion', onMotion); motionReady = true; }
      return true;
    };
    if (isIOS && needsMotionPerm()) { // тек iPhone/iPad-та рұқсат сұралады
      return DeviceMotionEvent.requestPermission().then((r) => (r === 'granted' ? attach() : false)).catch(() => false);
    }
    return Promise.resolve(attach());
  }


  /* Тұрақты фразаларды (режим атаулары, хабарлар, нұсқаулық) бір рет нейро-дауыспен жүктеп, телефонда сақтаймыз.
     Квотаны жемеу үшін сұраныстар арасында үзіліс бар; жүктелгені қайта сұралмайды. */
  const PREFETCH_KEYS = ['welcome', 'nothingToRepeat', 'scanStart', 'scanMiss', 'scanStopped', 'askFirst', 'findFirst',
    'errQuota', 'errRate', 'errKey', 'errEmpty', 'errServer', 'errMic', 'errNoSpeech', 'noCam', 'dark', 'offline'];
  function prefetchItems() {
    const seen = new Set();
    const items = [];
    const add = (text, lg) => {
      if (!text) return;
      for (const part of splitText(text, 700)) {
        const k = `${lg}|${part}`;
        if (!seen.has(k)) { seen.add(k); items.push([part, lg]); }
      }
    };
    for (const lg of [state.lang, state.lang === 'kk' ? 'ru' : 'kk']) {
      const t = T(lg);
      for (const m of ORDER) add(t.modeSpeech[m], lg);
      for (const m of ORDER) add(`${t.welcome} ${t.modeSpeech[m]}`, lg); // іске қосу сәлемі
      PREFETCH_KEYS.forEach((k) => add(t[k], lg));
      add(tutorialText(lg), lg);
    }
    return items;
  }

  async function prefetchVoices() {
    if (prefetching) return;
    prefetching = true;
    el.prefetchBtn.disabled = true;
    let lock = null;
    try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch (_) { /* ignore */ }
    const items = prefetchItems();
    let done = 0;
    const show = () => { const m = `${T().prefetchRun} ${done}/${items.length}`; el.prefetchBtn.textContent = m; el.panelStatus.textContent = m; };
    show();
    let result = 'prefetchDone';
    try {
      for (const [part, lg] of items) {
        const before = ttsNetCount;
        let okay = false;
        for (let attempt = 0; attempt < 2 && !okay; attempt++) {
          try { await fetchTts(part, lg); okay = true; } catch (_) {
            if (/quota|rate_limit/.test(ttsDiag)) { result = 'prefetchQuota'; break; }
            await sleep(3000);
          }
        }
        if (!okay) { if (result !== 'prefetchQuota') result = 'prefetchFail'; break; }
        done++;
        show();
        if (ttsNetCount > before) await sleep(window.__prefetchGap != null ? window.__prefetchGap : 7000); // тегін тарифтегі минуттық шектен аспау үшін
      }
    } finally {
      prefetching = false;
      el.prefetchBtn.disabled = false;
      el.prefetchBtn.textContent = T().prefetchBtn;
      if (lock) { try { lock.release(); } catch (_) { /* ignore */ } }
    }
    if (result === 'prefetchDone') ttsFails = 0;
    el.panelStatus.textContent = T()[result];
    if (result === 'prefetchDone') speak(T(effLang())[result], effLang());
  }

  const tutorialText = (lang) => {
    const t = T(lang);
    return [t.tutorialA, state.shake && typeof DeviceMotionEvent !== 'undefined' ? t.tutorialShake : '', t.tutorialMenu]
      .filter(Boolean).join(' ');
  };

  /* ---------- Баптаулар мәзірі ---------- */
  function applyFont() { document.documentElement.style.setProperty('--fs', `${FONTS[state.fontIdx]}px`); }

  // Хабар: экранда таңдалған тілде, дауыспен тиімді тілде
  function pMsg(key) {
    el.panelStatus.textContent = T()[key];
    speak(T(effLang())[key], effLang());
  }

  const fmtTime = (t) => { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (_) { return ''; } };

  function renderPanel() {
    const t = T();
    el.speedVal.textContent = t.speedNames[state.speedIdx];
    el.fontVal.textContent = t.fontNames[state.fontIdx];
    el.speedDown.disabled = state.speedIdx === 0;
    el.speedUp.disabled = state.speedIdx === SPEEDS.length - 1;
    el.fontDown.disabled = state.fontIdx === 0;
    el.fontUp.disabled = state.fontIdx === FONTS.length - 1;
    el.shakeBtn.textContent = `${t.shakeTitle}: ${state.shake ? t.shakeOn : t.shakeOff}`;
    el.shakeBtn.setAttribute('aria-pressed', String(state.shake));

    const items = loadItems();
    el.itemList.textContent = '';
    if (!items.length) {
      const li = document.createElement('li');
      li.className = 'txt empty';
      li.textContent = t.itemsEmpty;
      el.itemList.appendChild(li);
    }
    items.forEach((text, i) => {
      const li = document.createElement('li');
      const sp = document.createElement('span');
      sp.className = 'txt';
      sp.textContent = text;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'del';
      del.textContent = t.itemDel;
      del.setAttribute('aria-label', `${t.itemDel}: ${text}`);
      del.addEventListener('click', () => {
        const cur = loadItems();
        cur.splice(i, 1);
        store.set('kk-items', JSON.stringify(cur));
        renderPanel();
        pMsg('itemDeleted');
      });
      li.append(sp, del);
      el.itemList.appendChild(li);
    });

    const hist = loadHistory();
    el.histList.textContent = '';
    el.histClear.hidden = !hist.length;
    if (!hist.length) {
      const li = document.createElement('li');
      li.className = 'txt empty';
      li.textContent = t.histEmpty;
      el.histList.appendChild(li);
    }
    hist.forEach((h) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'go';
      const head = `${t.modes[h.mode] || ''} · ${fmtTime(h.t)}${h.q ? ` · ${h.q}` : ''}`;
      b.textContent = `${head}: ${h.text.length > 90 ? `${h.text.slice(0, 90)}…` : h.text}`;
      b.addEventListener('click', () => {
        closePanel();
        el.result.textContent = h.text;
        el.result.scrollTop = 0;
        state.last = { text: h.text, lang: h.lang === 'ru' ? 'ru' : 'kk' };
        speak(h.text, state.last.lang);
      });
      li.appendChild(b);
      el.histList.appendChild(li);
    });
  }

  function setInert(on) {
    [document.querySelector('.top'), el.modes, document.querySelector('.main')].forEach((e) => {
      if (!e) return;
      if (on) e.setAttribute('inert', ''); else e.removeAttribute('inert');
    });
  }
  function openPanel() {
    renderPanel();
    el.panelStatus.textContent = '';
    el.panel.hidden = false;
    setInert(true);
    el.panelTitle.focus();
  }
  function closePanel() {
    if (el.panel.hidden) return;
    el.panel.hidden = true;
    setInert(false);
    try { el.menuBtn.focus({ preventScroll: true }); } catch (_) { /* ignore */ }
  }

  function changeSpeed(d) {
    const n = Math.max(0, Math.min(SPEEDS.length - 1, state.speedIdx + d));
    if (n === state.speedIdx) return;
    state.speedIdx = n;
    store.set('kk-speed', String(n));
    applySpeed();
    renderPanel();
    const t = T(effLang());
    speak(`${t.speedLabel} ${t.speedNames[n]}`, effLang());
  }
  function changeFont(d) {
    const n = Math.max(0, Math.min(FONTS.length - 1, state.fontIdx + d));
    if (n === state.fontIdx) return;
    state.fontIdx = n;
    store.set('kk-font', String(n));
    applyFont();
    renderPanel();
    const t = T(effLang());
    speak(`${t.fontTitle}: ${t.fontNames[n]}`, effLang());
  }

  function addItem(text) {
    const v = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!v) return false;
    const items = loadItems();
    if (items.length >= MAX_ITEMS) { pMsg('itemsFull'); return false; }
    items.push(v);
    store.set('kk-items', JSON.stringify(items));
    renderPanel();
    pMsg('itemAdded');
    return true;
  }

  el.menuBtn.addEventListener('click', openPanel);
  el.panelClose.addEventListener('click', closePanel);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
  el.speedDown.addEventListener('click', () => changeSpeed(-1));
  el.speedUp.addEventListener('click', () => changeSpeed(1));
  el.fontDown.addEventListener('click', () => changeFont(-1));
  el.fontUp.addEventListener('click', () => changeFont(1));
  el.shakeBtn.addEventListener('click', () => {
    if (state.shake) {
      state.shake = false;
      if (!isIOS) store.set('kk-shake', '0');
      renderPanel();
      return;
    }
    // iPhone-да рұқсат сұрау басудың ішінде бірден шақырылуы керек
    enableMotion().then((ok) => {
      if (ok) { state.shake = true; if (!isIOS) store.set('kk-shake', '1'); } else { pMsg('shakeDenied'); }
      renderPanel();
    });
  });
  el.itemAdd.addEventListener('click', () => { if (addItem(el.itemIn.value)) el.itemIn.value = ''; });
  el.itemIn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); if (addItem(el.itemIn.value)) el.itemIn.value = ''; }
  });
  el.itemMic.addEventListener('click', () => listen({ btn: el.itemMic, onText: (txt) => { el.itemIn.value = String(txt).slice(0, 80); el.itemIn.focus(); } }));
  el.histClear.addEventListener('click', () => { store.set('kk-history', '[]'); renderPanel(); pMsg('histCleared'); });
  el.tutorialBtn.addEventListener('click', () => speak(tutorialText(effLang()), effLang()));
  el.prefetchBtn.addEventListener('click', prefetchVoices);

  /* ---------- Басқару ---------- */
  let sx = null;
  el.stage.setAttribute('role', 'button');
  el.stage.tabIndex = 0;
  el.stage.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  el.stage.addEventListener('pointercancel', () => { sx = null; });
  el.stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (!state.started) return;
    if (Math.abs(dx) > 60) { changeMode(dx < 0 ? 1 : -1); } else { recognize(); }
  });
  el.stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); recognize(); }
    if (e.key === 'ArrowRight') changeMode(1);
    if (e.key === 'ArrowLeft') changeMode(-1);
  });

  el.shoot.addEventListener('click', () => recognize());
  el.repeat.addEventListener('click', repeatAnswer);
  el.stop.addEventListener('click', () => { stopSpeaking(); setStatus(T().stopped); });
  el.pick.addEventListener('click', () => el.file.click());
  el.file.addEventListener('change', () => {
    const f = el.file.files && el.file.files[0];
    el.file.value = '';
    if (f) recognize(f);
  });
  el.mic.addEventListener('click', () => listen());
  el.q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); recognize(); } });
  el.modes.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mode]');
    if (b) setMode(b.dataset.mode, true);
  });

  let lastTap = 0;
  el.result.addEventListener('click', () => {
    const now = Date.now();
    if (now - lastTap < 400) { lastTap = 0; repeatAnswer(); } else { lastTap = now; }
  });

  el.langBtn.addEventListener('click', () => {
    stopScan(false);
    state.lang = state.lang === 'kk' ? 'ru' : 'kk';
    try { localStorage.setItem('kk-lang', state.lang); } catch (_) { /* ignore */ }
    applyI18n();
    if (rec) micUi(true, rec.btn);
    setStatus('');
    speak(T(effLang()).modeSpeech[state.mode], effLang());
  });

  // Бастау: дыбыс пен камераны іске қосуға пайдаланушының басуы қажет (әсіресе iPhone-да)
  el.start.addEventListener('click', async () => {
    el.start.hidden = true;
    state.started = true;
    unlockPlayer();
    // iPhone-да қозғалыс сенсорына рұқсат дәл басудың ішінде сұралады (егер шайқау қосулы болса)
    if (state.shake && !isIOS) {
      enableMotion().then((ok) => {
        if (!ok) { state.shake = false; store.set('kk-shake', '0'); renderPanel(); }
      });
    }
    beep(660, 0.08);
    const eff = effLang();
    let intro = `${T(eff).welcome} ${T(eff).modeSpeech[state.mode]}`;
    if (store.get('kk-onboarded', '') !== '1') { // алғашқы іске қосуда дауыспен нұсқаулық
      intro += ` ${tutorialText(eff)}`;
      store.set('kk-onboarded', '1');
    }
    speak(intro, eff); // басудың ішінде шақыру керек: iPhone дыбысты осылай ашады
    await startCamera(true);
    el.stage.focus({ preventScroll: true });
  });

  // Қосымша жасырылса, камера мен дауысты тоқтатамыз
  document.addEventListener('visibilitychange', () => {
    if (!state.started) return;
    if (document.hidden) { stopScan(false); stopSpeaking(); stopCamera(); } else if (!state.stream) { startCamera(); } else { checkCamera(); }
  });

  el.cam.addEventListener('pause', () => { if (state.started && !document.hidden && state.stream) setTimeout(() => { if (el.cam.paused) el.cam.play().catch(() => {}); }, 300); });

  applyFont();
  applyI18n();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
})();
