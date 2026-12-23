/* كوتشينو (Kotchino) — shared helpers: language, card drawing, sounds, dialogs */
const M = (() => {
  const SUITS = ['S', 'H', 'D', 'C'];
  const SYM = { S: '♠\uFE0E', H: '♥\uFE0E', D: '♦\uFE0E', C: '♣\uFE0E' }; // FE0E = never show as emoji
  const rankTxt = r => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[r] || String(r);
  const isRed = s => s === 'H' || s === 'D';

  // ---------- language ----------
  let lang = localStorage.getItem('majlis.lang') || 'ar';
  const dict = {
    brand: { ar: 'كوتشينو', en: 'Kotchino' },
    back: { ar: 'ارجع', en: 'Back' },
    menu: { ar: 'القائمة', en: 'Menu' },
    rules: { ar: 'القوانين', en: 'Rules' },
    settings: { ar: 'الإعدادات', en: 'Settings' },
    newGame: { ar: 'لعبة جديدة', en: 'New game' },
    sound: { ar: 'الصوت', en: 'Sound' },
    close: { ar: 'قفّل', en: 'Close' },
    ok: { ar: 'تمام', en: 'OK' },
    cancel: { ar: 'خلّيها', en: 'Cancel' },
    start: { ar: 'يلا نبدأ', en: "Let's play" },
    you: { ar: 'إنت', en: 'You' },
    langBtn: { ar: 'English', en: 'عربي' },
    hint: { ar: 'ساعدني', en: 'Hint' },
    stats: { ar: 'إحصائياتك', en: 'Your stats' },
    played: { ar: 'لعبت', en: 'Played' },
    won: { ar: 'كسبت', en: 'Won' },
    speed: { ar: 'سرعة الكمبيوتر', en: 'Computer speed' },
    slow: { ar: 'بشويش', en: 'Slow' },
    normal: { ar: 'عادي', en: 'Normal' },
    fast: { ar: 'سريع', en: 'Fast' },
    difficulty: { ar: 'الصعوبة', en: 'Difficulty' },
    easy: { ar: 'ساهل', en: 'Easy' },
    hard: { ar: 'صعب', en: 'Hard' },
    master: { ar: 'الأستاذ', en: 'Master' },
  };
  const ICONS = {
    soundOn: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    back: '<svg class="flip" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  };
  function addStrings(obj) { Object.assign(dict, obj); }
  function t(key, vars) {
    let s = dict[key] ? (dict[key][lang] ?? dict[key].en) : key;
    if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  // Arabic verbs change with the person: 'key_f' for a woman, 'key_y' for you.
  function tg(key, who, vars) { const k = key + (who === 'you' ? '_y' : who && who.f ? '_f' : ''); return t(dict[k] ? k : key, vars); }
  function applyI18n(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
  }
  function setLang(l) {
    lang = l;
    localStorage.setItem('majlis.lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    applyI18n();
    window.dispatchEvent(new Event('langchange'));
  }
  const getLang = () => lang;
  const num = n => '\u2066' + n + '\u2069'; // keeps the minus/plus sign on the correct side in Arabic
  const nm = n => (typeof n === 'string' ? n : n[lang]);

  // ---------- cards ----------
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function cardName(c) {
    if (c.j) return lang === 'ar' ? 'جوكر' : 'Joker';
    return rankTxt(c.r) + SYM[c.s];
  }
  function cardEl(c, opts = {}) {
    const el = document.createElement('div');
    el.className = 'card' + (opts.size ? ' ' + opts.size : '');
    if (!c || opts.faceDown) { el.classList.add('back'); return el; }
    el.dataset.id = c.id;
    el.innerHTML = Deck.face(c);
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', cardName(c));
    if (c.j) {
      el.classList.add('joker');
      if (opts.rep) el.insertAdjacentHTML('beforeend', `<div class="rep" ${isRed(opts.rep.s) ? '' : 'data-k'}>${rankTxt(opts.rep.r)}${Deck.suitSvg(opts.rep.s, 11, '#fff')}</div>`);
    }
    return el;
  }

  // ---------- sound (tiny synth, no files) ----------
  let actx = null;
  let soundOn = localStorage.getItem('majlis.sound') !== 'off';
  function getActx() { try { return (actx = actx || new (window.AudioContext || window.webkitAudioContext)()); } catch { return null; } }
  function tone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
    if (!soundOn) return;
    try {
      if (!getActx()) return;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      const t0 = actx.currentTime + delay;
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* audio not available */ }
  }
  const sfx = {
    card: () => tone(520, 0.06, 'triangle', 0.06),
    draw: () => { tone(300, 0.05, 'triangle', 0.05); tone(420, 0.05, 'triangle', 0.05, 0.05); },
    select: () => tone(760, 0.03, 'sine', 0.04),
    meld: () => { tone(523, 0.1, 'triangle'); tone(659, 0.1, 'triangle', 0.08, 0.08); tone(784, 0.14, 'triangle', 0.08, 0.16); },
    error: () => tone(160, 0.18, 'sawtooth', 0.05),
    trick: () => { tone(440, 0.07, 'sine', 0.06); tone(660, 0.09, 'sine', 0.06, 0.07); },
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.13)),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.25, 'sine', 0.08, i * 0.16)),
    fire: () => { for (let i = 0; i < 6; i++) tone(200 + Math.random() * 600, 0.12, 'sawtooth', 0.03, i * 0.05); },
  };
  function setSound(on) { soundOn = on; localStorage.setItem('majlis.sound', on ? 'on' : 'off'); window.dispatchEvent(new Event('soundchange')); }
  const isSoundOn = () => soundOn;

  // ---------- UI helpers ----------
  function toast(msg, kind = '') {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2600);
    while (wrap.children.length > 3) wrap.firstChild.remove();
  }
  function modal(html, buttons = [{ label: t('ok'), value: true }], opts = {}) {
    return new Promise(resolve => {
      const back = document.createElement('div');
      back.className = 'modal-back';
      const box = document.createElement('div');
      box.className = 'modal';
      box.innerHTML = html;
      const btns = document.createElement('div');
      btns.className = 'btns';
      buttons.forEach(b => {
        const btn = document.createElement('button');
        btn.textContent = b.label;
        if (b.cls) btn.className = b.cls;
        btn.onclick = () => { back.remove(); resolve(typeof b.value === 'function' ? b.value(box) : b.value); };
        btns.appendChild(btn);
      });
      box.appendChild(btns);
      back.appendChild(box);
      if (opts.dismiss !== false) back.addEventListener('click', e => { if (e.target === back) { back.remove(); resolve(null); } });
      document.body.appendChild(back);
    });
  }
  function confetti(n = 80) {
    const colors = ['#e8b64c', '#c8102e', '#2fbf71', '#57d6ff', '#fff'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 1.8 + Math.random() * 2 + 's';
      c.style.animationDelay = Math.random() * 0.6 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4800);
    }
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---------- saved stats ----------
  function stats(game) {
    try { return JSON.parse(localStorage.getItem('majlis.stats.' + game)) || { played: 0, won: 0 }; }
    catch { return { played: 0, won: 0 }; }
  }
  function recordGame(game, won) {
    const s = stats(game);
    s.played++; if (won) s.won++;
    localStorage.setItem('majlis.stats.' + game, JSON.stringify(s));
  }
  function loadSettings(game, defaults) {
    try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem('majlis.set.' + game)) || {}); }
    catch { return { ...defaults }; }
  }
  function saveSettings(game, s) { localStorage.setItem('majlis.set.' + game, JSON.stringify(s)); }

  // Wire common top-bar buttons if present
  function initTopbar() {
    const lb = document.getElementById('langBtn');
    if (lb) lb.onclick = () => setLang(lang === 'ar' ? 'en' : 'ar');
    const bk = document.querySelector('.topbar .back');
    if (bk) bk.innerHTML = ICONS.back;
    const sb = document.getElementById('soundBtn');
    if (sb) {
      const paint = () => { sb.innerHTML = soundOn ? ICONS.soundOn : ICONS.soundOff; sb.setAttribute('aria-pressed', soundOn); };
      paint();
      sb.onclick = () => { setSound(!soundOn); paint(); if (soundOn) sfx.select(); };
    }
    document.querySelectorAll('[data-act="lang"]').forEach(b => b.onclick = () => setLang(lang === 'ar' ? 'en' : 'ar'));
    document.querySelectorAll('[data-act="sound"]').forEach(b => b.onclick = () => { setSound(!soundOn); if (sb) sb.innerHTML = soundOn ? ICONS.soundOn : ICONS.soundOff; toast(t('sound') + ': ' + (soundOn ? '✓' : '✕')); });
    const mb = document.getElementById('menuBtn'), menu = document.getElementById('menu');
    if (mb && menu) {
      mb.innerHTML = ICONS.menu;
      const set = open => { menu.hidden = !open; mb.setAttribute('aria-expanded', open); };
      set(false);
      mb.onclick = e => { e.stopPropagation(); set(menu.hidden); };
      menu.addEventListener('click', e => { if (e.target.closest('button')) set(false); });
      document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) set(false); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    }
  }
  document.addEventListener('DOMContentLoaded', () => { setLang(lang); initTopbar(); });

  return {
    SUITS, SYM, rankTxt, isRed, t, addStrings, applyI18n, setLang, getLang, nm, num, tg, actx: getActx,
    shuffle, cardName, cardEl, sfx, setSound, isSoundOn, toast, modal, confetti, sleep,
    stats, recordGame, loadSettings, saveSettings, ICONS,
  };
})();
