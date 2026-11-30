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
  };

  /* ---------- Мәтіндер (қазақша / орысша) ---------- */
  const I18N = {
    kk: {
      langLabel: 'ҚАЗ',
      langAria: 'Тіл: қазақша. Орысшаға ауыстыру үшін басыңыз',
      start: 'Бастау үшін экранның кез келген жеріне басыңыз',
      modes: { describe: 'Сипаттау', read: 'Оқу', hand: 'Қолдағы зат', ask: 'Сұрақ' },
      modeSpeech: {
        describe: 'Сипаттау режимі. Камераны алдыңызға бағыттаңыз, мен не бар екенін айтамын.',
        read: 'Оқу режимі. Камераны жазуға бағыттаңыз, мен оқып беремін.',
        hand: 'Қолдағы зат режимі. Затты камераға жақын ұстаңыз, мен оның не екенін айтамын.',
        ask: 'Сұрақ режимі. Сұрағыңызды айтыңыз немесе жазыңыз.',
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
      noSpeechRec: 'Бұл телефонда дауыспен енгізу жоқ, сұрақты жазыңыз.',
      ready: 'Түсіру үшін камераға басыңыз.',
      tip: 'Түсіру үшін камераға бір рет басыңыз. Режимді ауыстыру үшін солға немесе оңға сипаңыз. Жауапты қайталау үшін мәтінді екі рет басыңыз.',
    },
    ru: {
      langLabel: 'РУС',
      langAria: 'Язык: русский. Нажмите, чтобы переключить на казахский',
      start: 'Чтобы начать, нажмите в любом месте экрана',
      modes: { describe: 'Описание', read: 'Чтение', hand: 'Предмет в руке', ask: 'Вопрос' },
      modeSpeech: {
        describe: 'Режим описания. Направьте камеру перед собой, я расскажу, что там.',
        read: 'Режим чтения. Направьте камеру на надпись, я прочитаю.',
        hand: 'Режим предмета в руке. Держите предмет ближе к камере, я скажу, что это.',
        ask: 'Режим вопроса. Задайте вопрос голосом или напишите.',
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
      noSpeechRec: 'На этом телефоне нет голосового ввода, напишите вопрос.',
      ready: 'Коснитесь камеры, чтобы снять.',
      tip: 'Чтобы снять, коснитесь камеры один раз. Чтобы сменить режим, проведите влево или вправо. Чтобы повторить ответ, дважды коснитесь текста.',
    },
  };

  const ORDER = ['describe', 'read', 'hand', 'ask'];
  const state = {
    lang: 'kk', mode: 'describe', started: false, busy: false,
    stream: null, last: null, rate: 0.95, noKkNoticed: false,
  };

  try {
    const saved = localStorage.getItem('kk-lang');
    if (saved === 'kk' || saved === 'ru') state.lang = saved;
  } catch (_) { /* сақтау жоқ болса да жұмыс істейді */ }

  const T = (lang) => I18N[lang || state.lang];

  /* ---------- Дауыс (браузердің дыбыстау жүйесі) ---------- */
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let voices = [];
  const loadVoices = () => { try { voices = synth ? synth.getVoices() : []; } catch (_) { voices = []; } };
  loadVoices();
  if (synth) { try { synth.addEventListener('voiceschanged', loadVoices); } catch (_) { synth.onvoiceschanged = loadVoices; } }

  const normLang = (v) => String(v.lang || '').toLowerCase().replace('_', '-');
  const hasVoice = (prefix) => voices.some((v) => normLang(v).startsWith(prefix));
  const findVoice = (prefix) => voices.find((v) => normLang(v).startsWith(prefix)) || null;

  // Қазақ дауысы жоқ болса, жауап орысша сұралады және орысша айтылады.
  // Дауыс тізімі әлі жүктелмесе (бос), біз білмейміз, сондықтан таңдалған тілді сақтаймыз.
  const kkMissing = () => state.lang === 'kk' && voices.length > 0 && !hasVoice('kk');
  const effLang = () => (kkMissing() ? 'ru' : state.lang);

  function chunks(text) {
    const parts = text.match(/[^.!?…\n]+[.!?…]*\s*/g) || [text];
    const out = [];
    let cur = '';
    for (const p of parts) {
      if (cur && (cur + p).length > 180) { out.push(cur.trim()); cur = p; } else { cur += p; }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function stopSpeaking() { try { if (synth) synth.cancel(); } catch (_) { /* ignore */ } }

  function speak(text, lang) {
    if (!synth || !text) return Promise.resolve();
    stopSpeaking();
    const code = lang === 'kk' ? 'kk-KZ' : 'ru-RU';
    const voice = findVoice(lang === 'kk' ? 'kk' : 'ru');
    const parts = chunks(text);
    return new Promise((resolve) => {
      parts.forEach((part, i) => {
        const u = new SpeechSynthesisUtterance(part);
        u.lang = code;
        if (voice) u.voice = voice;
        u.rate = state.rate;
        if (i === parts.length - 1) { u.onend = resolve; }
        u.onerror = () => { if (i === parts.length - 1) resolve(); };
        try { synth.speak(u); } catch (_) { resolve(); }
      });
    });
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
  }

  function renderMode() {
    el.modes.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.mode === state.mode));
    });
    el.askBox.hidden = state.mode !== 'ask';
  }

  function setMode(mode, announce) {
    state.mode = mode;
    renderMode();
    if (announce) { beep(660, 0.07); speak(T(effLang()).modeSpeech[mode], effLang()); }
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
  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      el.camMsg.textContent = T().noCam;
      return false;
    }
    try {
      state.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      el.cam.srcObject = state.stream;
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
    if (state.stream) { state.stream.getTracks().forEach((tr) => tr.stop()); state.stream = null; }
    el.cam.srcObject = null;
  }

  /* ---------- Сурет алу ---------- */
  function drawScaled(source, w, h) {
    const scale = Math.min(1, 1024 / Math.max(w, h));
    el.grab.width = Math.max(1, Math.round(w * scale));
    el.grab.height = Math.max(1, Math.round(h * scale));
    el.grab.getContext('2d').drawImage(source, 0, 0, el.grab.width, el.grab.height);
  }

  const jpegBase64 = () => el.grab.toDataURL('image/jpeg', 0.82).split(',')[1];

  function averageBrightness() {
    const s = document.createElement('canvas');
    s.width = 16; s.height = 16;
    const c = s.getContext('2d');
    c.drawImage(el.grab, 0, 0, 16, 16);
    const d = c.getImageData(0, 0, 16, 16).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) { sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; }
    return sum / (d.length / 4);
  }

  function grabFrame() {
    const w = el.cam.videoWidth;
    const h = el.cam.videoHeight;
    if (!w || !h) return null;
    drawScaled(el.cam, w, h);
    return { data: jpegBase64(), dark: averageBrightness() < 14 };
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

  async function recognize(file) {
    if (state.busy || !state.started) return;
    const question = el.q.value.trim().slice(0, 300);
    if (state.mode === 'ask' && !question) { fail('askFirst'); return; }
    if (navigator.onLine === false) { fail('offline'); return; }

    let image;
    try {
      if (file) {
        image = await imageFromFile(file);
      } else {
        if (!state.stream) { fail('noCam'); return; }
        const g = grabFrame();
        if (!g) { fail('noCam'); return; }
        if (g.dark) { fail('dark'); return; }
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
    try {
      const r = await fetch('/api/describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image, mode: state.mode, lang: answerLang, question: state.mode === 'ask' ? question : '',
        }),
        signal: ctrl.signal,
      });
      let data = null;
      try { data = await r.json(); } catch (_) { /* JSON емес */ }
      if (!r.ok || !data || !data.text) {
        fail(ERR_KEYS[data && data.error] || 'errServer');
        return;
      }
      stopThinkingTone();
      state.last = { text: data.text, lang: answerLang };
      el.result.textContent = data.text;
      setStatus(data.model ? `${T().done} · ${data.model}` : T().done);
      beep(660, 0.07);
      setTimeout(() => beep(990, 0.09), 90);
      speak(data.text, answerLang);
    } catch (_) {
      fail('errServer');
    } finally {
      clearTimeout(timer);
      stopThinkingTone();
      setBusy(false);
    }
  }

  function repeatAnswer() {
    if (!state.last) { say('nothingToRepeat'); return; }
    speak(state.last.text, state.last.lang);
  }

  /* ---------- Дауыспен сұрақ ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { el.mic.hidden = true; }

  function listen() {
    if (!SR) { setStatus(T().noSpeechRec); el.q.focus(); return; }
    stopSpeaking();
    let rec;
    try { rec = new SR(); } catch (_) { setStatus(T().noSpeechRec); return; }
    rec.lang = state.lang === 'kk' ? 'kk-KZ' : 'ru-RU';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    el.mic.classList.add('on');
    setStatus(T().listening);
    beep(660, 0.07);
    rec.onresult = (e) => {
      const txt = e.results && e.results[0] && e.results[0][0] && e.results[0][0].transcript;
      if (txt) { el.q.value = txt; recognize(); }
    };
    rec.onerror = () => setStatus('');
    rec.onend = () => { el.mic.classList.remove('on'); };
    try { rec.start(); } catch (_) { el.mic.classList.remove('on'); }
  }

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
  el.mic.addEventListener('click', listen);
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
    state.lang = state.lang === 'kk' ? 'ru' : 'kk';
    try { localStorage.setItem('kk-lang', state.lang); } catch (_) { /* ignore */ }
    applyI18n();
    setStatus('');
    speak(T(effLang()).modeSpeech[state.mode], effLang());
  });

  // Бастау: дыбыс пен камераны іске қосуға пайдаланушының басуы қажет (әсіресе iPhone-да)
  el.start.addEventListener('click', async () => {
    el.start.hidden = true;
    state.started = true;
    beep(660, 0.08);
    const eff = effLang();
    let intro = `${T(eff).welcome} ${T(eff).modeSpeech[state.mode]}`;
    if (kkMissing()) {
      intro += ` ${T('ru').noKkVoice}`;
      setStatus(T().noKkVoice);
    }
    speak(intro, eff); // басудың ішінде шақыру керек: iPhone дыбысты осылай ашады
    await startCamera();
    el.stage.focus({ preventScroll: true });
  });

  // Қосымша жасырылса, камера мен дауысты тоқтатамыз
  document.addEventListener('visibilitychange', () => {
    if (!state.started) return;
    if (document.hidden) { stopSpeaking(); stopCamera(); } else if (!state.stream) { startCamera(); }
  });

  applyI18n();
  renderMode();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
})();
