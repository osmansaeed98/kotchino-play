/* كوتشينو — how you sit down to play: the start screen, the beginner guides, and online rooms with friends.
   Online: one player's device (the host) runs the real game. Friends only receive what they are allowed to see.
   Messages travel through two free public relays at the same time, locked with a key made from the room code. */
const Table = (() => {
  const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const $1 = (q, r = document) => r.querySelector(q);
  const AR = () => M.getLang() === 'ar';
  M.addStrings({
    how: { ar: 'داير تلعب كيف؟', en: 'How do you want to play?' },
    mSolo: { ar: 'براي', en: 'By myself' }, mSoloD: { ar: 'كل زول بيلعب لنفسو، ضد الكمبيوتر', en: 'Everyone plays alone, against the computer' },
    mTeam: { ar: 'مع زميل', en: 'With a teammate' }, mTeamD: { ar: 'إنت وزميلك ضد اتنين، والباقين كمبيوتر', en: 'You and a partner against two, all computer players' },
    mNet: { ar: 'أونلاين مع أصحابي', en: 'Online with friends' }, mNetD: { ar: 'اعمل غرفة ورسّل الكود، كل زول من موبايلو', en: 'Open a room and send the code, each on their own phone' },
    first: { ar: 'أول مرة تلعب؟ علّمني خطوة بخطوة', en: 'New here? Teach me step by step' },
    gStep: { ar: 'الخطوة {n} من {t}', en: 'Step {n} of {t}' }, gNext: { ar: 'التالي', en: 'Next' }, gBack: { ar: 'رجوع', en: 'Back' }, gPlay: { ar: 'يلا نلعب', en: "Let's play" }, gTap: { ar: 'جرّب: اضغط على إجابتك.', en: 'Try it: tap your answer.' },
    nTitle: { ar: 'العب مع أصحابك', en: 'Play with friends' }, nName: { ar: 'اسمك', en: 'Your name' }, nFace: { ar: 'اختار وشّك', en: 'Pick your face' },
    nMake: { ar: 'اعمل غرفة جديدة', en: 'Open a new room' }, nOr: { ar: 'ولا عندك كود من صاحبك؟', en: 'Or got a code from a friend?' }, nCode: { ar: 'كود الغرفة', en: 'Room code' }, nJoin: { ar: 'خُش الغرفة', en: 'Join the room' },
    nNeedName: { ar: 'اكتب اسمك أوّل', en: 'Type your name first' }, nBadCode: { ar: 'الكود 6 حروف وأرقام', en: 'The code has 6 letters and numbers' },
    room: { ar: 'الغرفة', en: 'Room' }, roomSend: { ar: 'رسّل الكود دا لأصحابك، ولا رسّل ليهم الرابط:', en: 'Send your friends this code, or the link:' },
    nShare: { ar: 'رسّل الرابط', en: 'Send the link' }, copy: { ar: 'انسخ الرابط', en: 'Copy the link' }, nCopied: { ar: 'اتنسخ', en: 'Copied' },
    shareTxt: { ar: 'تعال نلعب {g} في كوتشينو! كود الغرفة: {c}', en: "Let's play {g} on Kotchino! Room code: {c}" },
    seatPc: { ar: 'كمبيوتر', en: 'Computer' }, seatEmpty: { ar: 'فاضي', en: 'Empty' }, seatMate: { ar: 'زميلك', en: 'your partner' }, seatFoe: { ar: 'خصم', en: 'opponent' }, seatHost: { ar: 'سيد الغرفة', en: 'host' }, seatOff: { ar: 'قطع', en: 'offline' },
    toMate: { ar: 'خلّيهو زميلي', en: 'Make partner' }, fill: { ar: 'املأ الكراسي الفاضية بالكمبيوتر', en: 'Fill empty seats with the computer' }, way: { ar: 'طريقة اللعب', en: 'How to play' }, wayTeam: { ar: 'زملان', en: 'Teams' }, waySolo: { ar: 'كل زول لنفسو', en: 'Everyone alone' },
    go: { ar: 'يلا نبدأ', en: 'Start the game' }, waitGo: { ar: 'إنت جوّة الغرفة. منتظرين {name} يبدا اللعب.', en: "You're in. Waiting for {name} to start the game." }, needOne: { ar: 'منتظرين زول واحد على الأقل', en: 'Waiting for at least one friend' }, hostStay: { ar: 'خلّي الصفحة دي فاتحة، اللعبة شغّالة من جهازك إنت.', en: 'Keep this page open. The game runs on your device.' },
    leave: { ar: 'اطلع من الغرفة', en: 'Leave the room' }, leaveQ: { ar: 'داير تطلع من الغرفة؟', en: 'Leave the room?' }, leaveHostQ: { ar: 'لو طلعت، اللعبة بتنتهي لكل الناس. متأكد؟', en: 'If you leave, the game ends for everyone. Are you sure?' },
    joining: { ar: 'بنفتّش على الغرفة…', en: 'Looking for the room…' }, noRoom: { ar: 'لسّه ما لقينا الغرفة. اتأكد من الكود، وإنو صاحبك فاتح الصفحة.', en: "Can't find the room yet. Check the code, and that your friend has the page open." },
    noNet: { ar: 'ما قدرنا نتوصّل. اتأكد من النت، ولو فاتح اللعبة جوّة تطبيق تاني افتحها من المتصفح.', en: "Can't connect. Check your internet, and if the game is open inside another app, open it in your browser." }, connecting: { ar: 'بنوصّل…', en: 'Connecting…' },
    full: { ar: 'الغرفة مليانة', en: 'The room is full' }, ended: { ar: 'سيد الغرفة قفلها', en: 'The host closed the room' }, hostAway: { ar: 'سيد الغرفة قطع، منتظرينو يرجع…', en: 'The host dropped out, waiting for them to come back…' }, meAway: { ar: 'النت قطع، بنحاول نرجّعك…', en: 'Connection lost, trying to get you back…' },
    in1: { ar: '{name} دخل الغرفة', en: '{name} joined' }, in1_f: { ar: '{name} دخلت الغرفة', en: '{name} joined' }, out1: { ar: '{name} قطع، الكمبيوتر بيلعب بدلو', en: '{name} dropped out, the computer plays for them' }, out1_f: { ar: '{name} قطعت، الكمبيوتر بيلعب بدلها', en: '{name} dropped out, the computer plays for them' }, back1: { ar: '{name} رجع', en: '{name} is back' }, back1_f: { ar: '{name} رجعت', en: '{name} is back' },
    e_wait: { ar: 'ثانية، لعبتك ماشة…', en: 'One second, sending your move…' }, say: { ar: 'قول حاجة', en: 'Say something' }, waitNext: { ar: 'سيد الغرفة بيبدا الجاية', en: 'The host starts the next one' },
    pick2: { ar: 'تلعبو شنو؟', en: 'Which game?' }, learnQ: { ar: 'تتعلّم شنو؟', en: 'What do you want to learn?' },
  });
  const TALK = [{ ar: 'يلا يا زول!', en: 'Come on!' }, { ar: 'تسلم يا زميل', en: 'Well played, partner' }, { ar: 'ما تستعجل، خد راحتك', en: 'Take your time' }, { ar: 'ههههه', en: 'Hahaha' }, { ar: 'يا ساتر!', en: 'Oh no!' }, { ar: 'دي شنو الحركة دي؟', en: 'What was that move?' }, { ar: 'شامّين ريحة الحريق؟', en: 'Do you smell smoke?' }, { ar: 'مبروك!', en: 'Congratulations!' }, { ar: 'معليش', en: 'Sorry!' }, { ar: 'أديني دقيقة', en: 'Give me a minute' },
    ...[['إنت بتلعب ولا بتتفرّج؟', 'Are you playing or watching?'], ['جدّي بيلعب أحسن منك', 'My grandpa plays better than you'], ['الورق دا مغشوش!', 'These cards are fake!'], ['جهّز المنديل يا حبيب', 'Get your tissues ready, dear'], ['خفت ولا شنو؟', 'Scared, are we?'], ['صحّو الزول دا، بيشخّر', 'Wake this one up, I hear snoring'], ['الخسران يغسل الكبابي!', 'Loser washes the cups!'], ['دا حظ ساي، ما شطارة', "That's pure luck, not skill"], ['قصف جبهة!', 'Direct hit!'], ['أكلتها ليك، بالهنا لي', 'I ate it, yum'], ['اعترف، إنت غشّاش', 'Admit it, you cheat'], ['زميلي نايم، دقيقة أصحّيهو', 'My partner is asleep, let me wake them'], ['أمشي ألعب مع الشفّع', 'Go play with the kids'], ['علّموك اللعب دا بالمراسلة؟', 'Did you learn this game by post?'], ['يا فردة إنت داقس!', 'Buddy, you blundered!'], ['طلعت ماسورة', 'You turned out a letdown'], ['اكسر الحنك وارمي', 'Cut the talk and throw'], ['شفت عديل كدا!', 'Now that is sharp!'], ['بلاش كسير تلج', 'Enough flattery'], ['قلبك قلب جدادة', 'You have a chicken heart'], ['العدّاد شغّال يا زول!', 'The meter is running, man!'], ['الليلة شتات!', 'Tonight is chaos!']].map(([ar, en]) => ({ ar, en }))];
  const ICO = {
    solo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.500 20c.6-4 3.700-6 7.500-6s6.900 2 7.500 6"/></svg>',
    team: '<svg viewBox="0 0 24 24"><circle cx="8.500" cy="8.500" r="3.500"/><path d="M2 19.500c.5-3.500 3-5.300 6.500-5.300s6 1.800 6.500 5.300M15 5.200a3.500 3.500 0 0 1 0 6.600M17.500 14.600c2.500.6 4.100 2.300 4.500 4.900"/></svg>',
    net: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="14" rx="2"/><rect x="13" y="8" width="8" height="13" rx="2"/><path d="M6 15.500h2M16 18.500h2"/></svg>',
  };

  // ---------- a dialog that can redraw itself ----------
  function sheet(paint, { cls = '', esc } = {}) {
    const back = document.createElement('div'); back.className = 'modal-back sheet ' + cls;
    back.innerHTML = '<div class="modal" role="dialog" aria-modal="true" tabindex="-1"></div>';
    const box = back.firstChild; document.body.appendChild(back);
    const s = { box, draw() { box.innerHTML = paint(s) ?? box.innerHTML; if (s.wire) s.wire(box); }, close() { removeEventListener('langchange', s.draw); back.remove(); s.closed = true; } };
    addEventListener('langchange', s.draw); if (esc) back.onkeydown = e => { if (e.key === 'Escape') esc(); };
    return s;
  }
  const on = (box, q, f) => box.querySelectorAll(q).forEach(b => { b.onclick = () => f(b); });

  // ---------- start screen ----------
  let startOpen = null;
  function start(title, cur) {
    if (startOpen) startOpen.close();
    return new Promise(res => {
      const s = startOpen = sheet(() => `<div class="modebox"><div class="mtop"><h2>${M.t(title)}</h2><button class="ghost small" data-l>${M.t('langBtn')}</button></div><p class="sub">${M.t('how')}</p>
        ${[['solo', 'mSolo'], ['team', 'mTeam'], ['net', 'mNet']].map(([v, k]) => `<button class="mode${v === cur ? ' cur' : ''}" data-m="${v}">${ICO[v]}<span><b>${M.t(k)}</b><small>${M.t(k + 'D')}</small></span></button>`).join('')}
        <button class="ghost learnlink" data-m="learn">${M.t('first')}</button></div>`);
      s.wire = box => { on(box, '[data-m]', b => { s.close(); startOpen = null; M.sfx.select(); res(b.dataset.m); }); on(box, '[data-l]', () => M.setLang(AR() ? 'en' : 'ar')); };
      s.draw(); s.box.focus({ preventScroll: true });
    });
  }

  // ---------- beginner guide: small lessons, the player taps real cards to answer ----------
  const cd = x => (x[0] === '*' ? { id: 'g' + x, j: true } : { id: 'g' + x, r: parseInt(x.slice(1)), s: x[0] });
  function guide(GUIDE) {
    document.querySelectorAll('.modal-back.guide').forEach(e => e.remove());
    return new Promise(res => {
      let n = 0;
      const T = o => o[M.getLang()], face = x => M.cardEl(cd(x), { size: 'sm' }).outerHTML;
      const done = () => { s.close(); res(); };
      const s = sheet(() => {
        const g = GUIDE[n], last = n === GUIDE.length - 1;
        let h = `<div class="gk"><span class="stepno">${M.t('gStep', { n: n + 1, t: GUIDE.length })}</span><h2>${T(g.h)}</h2><p>${T(g.p)}</p>`;
        if (g.html) h += g.html();
        if (g.show) h += `<div class="row">${g.show.map(x => `<span class="pickc still">${face(x)}${g.lab && g.lab[x] ? T(g.lab[x]) : ''}</span>`).join('')}</div>`;
        if (g.sets) h += g.sets.map(r => `<div class="row fan">${r.map(face).join('')}</div>`).join('');
        if (g.lead) h += `<div class="row">${g.lead.map(face).join('')}</div>`;
        if (g.fan) h += `<div class="row fan">${g.fan.map(face).join('')}</div>`;
        if (g.pick) h += `<div class="row">${g.pick.map(x => `<button class="pickc" data-a="${x}" aria-label="${M.cardName(cd(x))}">${face(x)}</button>`).join('')}</div>`;
        if (g.opts) h += `<div class="opts">${g.opts.map(([v, l]) => `<button class="ghost" data-a="${v}"><bdi>${T(l)}</bdi></button>`).join('')}</div>`;
        if (g.words) h += `<dl>${g.words.map(([a, b]) => `<dt>${T(a)}</dt><dd>${T(b)}</dd>`).join('')}</dl>`;
        if (g.ok) h += `<p class="say2" aria-live="polite">${M.t('gTap')}</p>`;
        return h + `</div><div class="dots">${GUIDE.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div><div class="btns"><button class="ghost" data-go="x">${M.t('close')}</button>${n ? `<button class="ghost" data-go="b">${M.t('gBack')}</button>` : ''}<button data-go="n">${M.t(last ? 'gPlay' : 'gNext')}</button></div>`;
      }, { cls: 'guide', esc: () => done() });
      s.wire = box => {
        const g = GUIDE[n]; box.scrollTop = 0; box.focus({ preventScroll: true });
        on(box, '[data-a]', b => {
          const ok = g.ok.includes(b.dataset.a), say = $1('.say2', box);
          b.classList.add(ok ? 'yes' : 'no'); say.textContent = T(ok ? g.yes : g.no); say.classList.toggle('good', ok);
          if (ok) { M.sfx.meld(); box.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x !== b) x.classList.add('no'); }); } else M.sfx.error();
        });
        on(box, '[data-go]', b => { const v = b.dataset.go; if (v === 'x' || (v === 'n' && n === GUIDE.length - 1)) return done(); n += v === 'n' ? 1 : -1; s.draw(); });
      };
      s.draw();
    });
  }

  // ---------- the wire: a tiny MQTT client per relay ----------
  const te = new TextEncoder(), td = new TextDecoder(), now = () => Date.now();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const rand = n => crypto.getRandomValues(new Uint8Array(n));
  const cat = (...a) => { const o = new Uint8Array(a.reduce((t, x) => t + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
  function relay(url, topic, onData, onUp) {
    const str = s => { const b = te.encode(s); return cat([b.length >> 8, b.length & 255], b); };
    const pack = (h, body) => { const l = []; let n = body.length; do { let d = n % 128; n = n >> 7; if (n) d |= 128; l.push(d); } while (n); return cat([h, ...l], body); };
    let ws, up = false, dead = false, tries = 0, buf = new Uint8Array(0), heard = 0;
    function open() {
      if (dead) return; buf = new Uint8Array(0);
      let w; try { w = ws = new WebSocket(url, 'mqtt'); } catch { return; }
      w.binaryType = 'arraybuffer'; heard = now();
      w.onopen = () => w.send(pack(0x10, cat(str('MQTT'), [4, 2, 0, 60], str('kc' + hex(rand(8))))));
      w.onmessage = e => { heard = now(); buf = cat(buf, new Uint8Array(e.data)); while (take(w)); };
      w.onclose = w.onerror = () => { if (ws !== w) return; ws = null; if (up) { up = false; onUp(); } setTimeout(open, Math.min(8000, 500 * 2 ** tries++)); };
    }
    function take(w) {
      if (buf.length < 2) return false;
      let n = 0, k = 1, m = 1; for (;; k++) { if (k >= buf.length) return false; n += (buf[k] & 127) * m; m *= 128; if (!(buf[k] & 128)) { k++; break; } }
      if (buf.length < k + n) return false;
      const h = buf[0] & 0xf0, b = buf.slice(k, k + n); buf = buf.slice(k + n);
      if (h === 0x20) { if (b[1]) w.close(); else w.send(pack(0x82, cat([0, 1], str(topic), [0]))); }
      else if (h === 0x90) { up = true; tries = 0; onUp(); }
      else if (h === 0x30) { const l = (b[0] << 8) | b[1]; onData(b.slice(2 + l)); }
      return true;
    }
    const beat = setInterval(() => { if (!ws) return; if (now() - heard > 45000) { const w = ws; w.onclose(); try { w.close(); } catch {} } else if (up) try { ws.send(new Uint8Array([0xc0, 0])); } catch {} }, 20000);
    open();
    return { pub(t, data) { if (up && ws && ws.readyState === 1) ws.send(pack(0x30, cat(str(t), data))); }, isUp: () => up, kick() { if (!up && !ws) { tries = 0; open(); } }, stop() { dead = true; clearInterval(beat); const w = ws; ws = null; if (w) { w.onclose = null; setTimeout(() => w.close(), 300); } } };
  }
  const aes = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function secrets(code) {
    const k = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('kotchino room v1'), iterations: 150000 }, k, 384));
    return { key: await aes(b.slice(0, 32)), topic: 'kotchino/' + hex(b.slice(32)) };
  }
  // onMsg gets every readable message once, in order, whichever relay brought it.
  function wire(topic, key, onMsg, onUp) {
    const seen = new Set(); let chain = Promise.resolve();
    const data = b => {
      const id = hex(b.slice(0, 12)); if (seen.has(id)) return; seen.add(id); if (seen.size > 600) seen.delete(seen.values().next().value);
      chain = chain.then(async () => {
        const txt = td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)));
        if (/[<>&]|\\"/.test(txt)) return; // nothing we send contains these, so never let them near the page
        onMsg(JSON.parse(txt));
      }).catch(e => { if (e && e.name !== 'OperationError') console.error(e); });
    };
    const rs = RELAYS.map(u => relay(u, topic, data, () => onUp(rs.some(r => r.isUp()))));
    return {
      async send(to, k, msg) { const iv = rand(12), d = cat(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, te.encode(JSON.stringify(msg))))); rs.forEach(r => r.pub(to, d)); },
      isUp: () => rs.some(r => r.isUp()), kick() { rs.forEach(r => r.kick()); }, stop() { rs.forEach(r => r.stop()); },
    };
  }

  // ---------- people ----------
  const clean = s => String(s || '').replace(/[<>&"'\\{}\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 14);
  const human = (name, av, off) => { const p = Deck.PEOPLE[av] || Deck.PEOPLE[0], n = clean(name) || '؟'; return { id: p.id, f: p.f, ar: n, en: n, bio: { ar: n, en: n }, human: 1, av, off: off ? 1 : 0 }; };
  const slim = p => (p ? (p.human ? { h: p.ar, av: p.av, off: p.off } : { id: p.id }) : null);
  const full = p => (p ? (p.id ? Deck.PEOPLE.find(x => x.id === p.id) : human(p.h, p.av, p.off)) : null);
  const mine = () => { try { return JSON.parse(localStorage.getItem('majlis.me')) || {}; } catch { return {}; } };
  const ss = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} }, del(k) { sessionStorage.removeItem(k); } };
  const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', okCode = c => /^[2-9A-HJ-NP-Z]{6}$/.test(c);
  const tidy = c => String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 6);
  const url = (game, code) => location.origin + location.pathname.replace(/[^/]*$/, '') + game + '.html#room=' + code;

  // cfg comes from the game page: { game, load(view), methods, begin(opts), remote(seat, method, args), state(view, events, people), people(list), wake(), quit() }
  let cfg = null, R = null, lobby = null, bar = null;
  const isHost = () => !!R && R.host, isGuest = () => !!R && !R.host;
  const playing = () => !!R && R.started;

  // ---------- host ----------
  async function host(saved) {
    const me = (saved && saved.me) || mine(), code = saved ? saved.code : [...rand(6)].map(b => ALPHA[b % 32]).join(''), sec = await secrets(code);
    R = { host: true, code, ...sec, guests: new Map(), seats: [null, null, null, null], opts: { mode: 'team', fill: true }, seq: 0, started: false, evs: [], last: '', bots: [], me };
    if (saved) { Object.assign(R, { seats: saved.seats, opts: saved.opts, seq: saved.seq + 50, started: saved.started, bots: saved.bots }); for (const [id, g] of saved.guests) R.guests.set(id, { ...g, key: await aes(new Uint8Array(g.raw)), on: true, seen: now() }); }
    R.w = wire(R.topic + '/h', R.key, fromGuest, up => { R && (R.up = up); netbar(); if (lobby) lobby.draw(); });
    R.timer = setInterval(hostBeat, 3000); R.t0 = now();
    return R;
  }
  const order = () => (cfg.game === 'west' || R.opts.mode === 'team' ? [2, 1, 3] : [1, 2, 3]);
  const tell = (g, msg) => R.w.send(R.topic + '/g/' + g.id, g.key, msg);
  const tellAll = f => R.guests.forEach(g => tell(g, typeof f === 'function' ? f(g) : f));
  function save() { if (!isHost()) return; ss.set('kc.host', { t: now(), game: cfg.game, code: R.code, seats: R.seats, opts: R.opts, seq: R.seq, started: R.started, bots: R.bots, me: R.me, guests: [...R.guests].map(([id, g]) => [id, { id, name: g.name, av: g.av, raw: g.raw, aid: g.aid }]), dump: R.last ? JSON.parse(R.last) : null }); }
  const roomInfo = g => ({ t: 'room', game: cfg.game, mode: R.opts.mode, fill: R.opts.fill, started: R.started, you: R.seats.indexOf(g.id), who: lobbySeats().map(p => slim(p)) });
  const lobbySeats = () => R.seats.map((id, i) => (i === 0 ? human(R.me.name, R.me.av) : id ? human(R.guests.get(id).name, R.guests.get(id).av, !R.guests.get(id).on) : null));
  function changed(seat) { // someone came, went, dropped or returned
    if (R.started && seat != null) { R.evs.push(null); cfg.people(people()); cfg.wake(); }
    tellAll(roomInfo); save(); if (lobby) lobby.draw(); netbar();
  }
  // Everyone at the table for the game: null = this device. Free seats get computer players that stay the same all game.
  function people() {
    const n = R.count || 4, used = new Set([R.me.av, ...[...R.guests.values()].map(g => g.av)].map(a => (Deck.PEOPLE[a] || {}).id));
    return lobbySeats().slice(0, n).map((p, i) => {
      if (i === 0) return null; if (p) return p;
      if (!R.bots[i]) { const taken = new Set([...used, ...R.bots]), free = Deck.PEOPLE.filter(x => !taken.has(x.id)); R.bots[i] = M.shuffle(free.length ? free : Deck.PEOPLE.filter(x => !R.bots.includes(x.id)))[0].id; }
      return Deck.PEOPLE.find(x => x.id === R.bots[i]);
    });
  }
  async function fromGuest(m) {
    const id = String(m.g || ''); if (!/^[0-9a-f]{16}$/.test(id) || !R) return;
    let g = R.guests.get(id);
    if (m.t === 'join') {
      if (!/^[0-9a-f]{64}$/.test(m.k)) return; const raw = m.k.match(/../g).map(x => parseInt(x, 16));
      if (!g) {
        const key = await aes(new Uint8Array(raw)); if (!R || R.guests.has(id)) return;
        const seat = order().find(i => !R.seats[i] && (!R.started || i < R.count)); g = { id, key, raw, name: clean(m.n), av: (m.a | 0) % 6, on: true, seen: now(), aid: 0 };
        if (seat == null) return void tell(g, { t: 'full' });
        R.guests.set(id, g); R.seats[seat] = id; M.sfx.meld(); M.toast(M.tg('in1', human(g.name, g.av), { name: g.name }), 'good'); changed(seat);
      } else { g.seen = now(); if (!g.on) return back(g); tell(g, roomInfo(g)); }
      if (R.started) sendState(g);
      return;
    }
    if (!g) return; g.seen = now();
    if (m.t === 'bye') { const s = R.seats.indexOf(id); R.seats[s] = null; R.guests.delete(id); M.toast(M.tg('out1', human(g.name, g.av), { name: g.name })); return changed(s); }
    if (!g.on) back(g);
    if (m.t === 'sync') return void (R.started ? sendState(g) : tell(g, roomInfo(g)));
    if (m.t === 'say' && TALK[m.i]) { const s = R.seats.indexOf(id); hear(s, m.i); R.guests.forEach(o => { if (o !== g) tell(o, { t: 'say', p: turnSeat(s, R.seats.indexOf(o.id)), i: m.i }); }); return; }
    if (m.t === 'do' && R.started) {
      if (m.a <= g.aid) return void sendState(g); // a repeat of something already done
      const args = (Array.isArray(m.v) ? m.v : []).slice(0, 2);
      if (!cfg.methods.includes(m.m) || !args.every(a => Number.isInteger(a) || (typeof a === 'string' && /^(S|H|D|C|NT)$/.test(a)) || (Array.isArray(a) && a.length < 17 && a.every(Number.isInteger) && new Set(a).size === a.length))) return;
      g.aid = m.a; const err = cfg.remote(R.seats.indexOf(id), m.m, args);
      if (err) tell(g, { t: 'err', a: m.a, c: String(err).slice(0, 30) }); else if (R) sendState(g, true);
    }
  }
  function back(g) { g.on = true; M.toast(M.tg('back1', human(g.name, g.av), { name: g.name }), 'good'); changed(R.seats.indexOf(g.id)); if (R.started) sendState(g); }
  const turnSeat = (p, k) => (p - k + (R.count || 4)) % (R.count || 4);
  function hostBeat() {
    R.guests.forEach(g => { if (g.on && now() - g.seen > 15000) { g.on = false; M.toast(M.tg('out1', human(g.name, g.av), { name: g.name }), 'err'); changed(R.seats.indexOf(g.id)); } });
    tellAll({ t: 'hb', s: R.started ? R.seq : 0 }); netbar();
  }
  const stateFor = (g, evs) => { const k = R.seats.indexOf(g.id), G = R.G, pp = people(); pp[0] = human(R.me.name, R.me.av); return { t: 'st', s: R.seq, a: g.aid, v: G.view(k), e: evs.map(e => e && G.turned(e, k)).filter(Boolean), n: pp.map((_, i) => (i ? slim(pp[(i + k) % pp.length]) : null)) }; };
  function sendState(g, onlyAck) { if (R.G) { if (onlyAck && g.sent === R.seq + ':' + g.aid) return; g.sent = R.seq + ':' + g.aid; tell(g, stateFor(g, [])); } }
  // Called by the page after every redraw. Sends the table to everybody if anything really changed.
  function push(G) {
    if (!isHost() || !R.started) return;
    const d = JSON.stringify(G.dump()); if (d === R.last && !R.evs.length) return;
    R.last = d; R.G = G; R.seq++; const evs = R.evs.splice(0);
    tellAll(g => { g.sent = R.seq + ':' + g.aid; return stateFor(g, evs); }); save();
  }
  function note(ev) { if (isHost() && R.started) R.evs.push(ev); }
  function begin() {
    const o = R.opts;
    if (cfg.game === 'hareeg' && o.mode === 'solo' && !o.fill) { R.seats = [null, ...R.seats.slice(1).filter(Boolean)]; R.count = R.seats.length; while (R.seats.length < 4) R.seats.push(null); } else R.count = 4;
    R.started = true; R.bots = []; closeLobby(); netbar(); changed(); cfg.begin({ mode: o.mode, count: R.count, people: people() });
  }

  // ---------- guest ----------
  async function join(code) {
    const me = mine(), sec = await secrets(code); let id = ss.get('kc.guest');
    if (!id || id.code !== code) { id = { code, g: hex(rand(8)), k: hex(rand(32)) }; ss.set('kc.guest', id); }
    R = { host: false, code, ...sec, me, id: id.g, k: id.k, seq: -1, started: false, heard: 0, t0: now(), wait: null, room: null };
    const raw = new Uint8Array(id.k.match(/../g).map(x => parseInt(x, 16)));
    R.w = wire(R.topic + '/g/' + R.id, await aes(raw), fromHost, up => { if (!R) return; R.up = up; if (up) hello(); if (lobby) lobby.draw(); netbar(); });
    R.timer = setInterval(guestBeat, 2500);
    history.replaceState(null, '', location.pathname + '#room=' + code);
  }
  const toHost = m => R.w.send(R.topic + '/h', R.key, { ...m, g: R.id });
  const hello = () => toHost({ t: 'join', n: clean(R.me.name), a: R.me.av | 0, k: R.k });
  function guestBeat() { if (!R.room) hello(); else { toHost({ t: 'hb' }); if (R.wait && now() - R.wait.at > 2400) { R.wait.at = now(); toHost(R.wait.m); } } if (lobby) lobby.draw(); netbar(); }
  function fromHost(m) {
    if (!R) return; R.heard = now();
    if (m.t === 'room') {
      if (m.game !== cfg.game) { if (m.game === 'west' || m.game === 'hareeg') { R.w.stop(); clearInterval(R.timer); location.href = url(m.game, R.code); } return; }
      R.room = m; if (m.started) R.started = true; if (lobby) lobby.draw(); netbar();
    } else if (m.t === 'st') {
      if (R.wait && m.a >= R.wait.m.a) R.wait = null;
      if (m.s <= R.seq) return;
      const first = R.seq < 0; R.seq = m.s; R.started = true; closeLobby(); R.count = m.n.length; cfg.state(m.v, m.e, m.n.map(full), first); netbar();
    } else if (m.t === 'err') { if (R.wait && m.a === R.wait.m.a) { R.wait = null; M.sfx.error(); M.toast(M.t('e_' + m.c, { req: cfg.req ? cfg.req() : '' }), 'err'); } }
    else if (m.t === 'hb') { if (m.s && m.s !== R.seq) { if (R.miss === m.s) toHost({ t: 'sync' }); R.miss = m.s; } netbar(); }
    else if (m.t === 'say') hear(m.p, m.i);
    else if (m.t === 'full') { leave(true); M.modal(`<h2>${M.t('full')}</h2>`).then(() => cfg.quit()); }
    else if (m.t === 'end') { leave(true); M.modal(`<h2>${M.t('ended')}</h2>`).then(() => cfg.quit()); }
  }
  // Gives a guest's copy of the game buttons that ask the host instead of changing anything here.
  function guestGame(Cls, view) {
    const G = Cls.load(view);
    for (const m of cfg.methods) G[m] = (...a) => {
      if (R.wait) { const e = new Error('wait'); e.code = 'wait'; throw e; }
      const probe = Cls.load(G.dump()); Cls.prototype[m].apply(probe, a); // same rule check, on a throw-away copy
      R.wait = { at: now(), m: { t: 'do', a: now(), m, v: a.slice(1) } }; toHost(R.wait.m);
    };
    return G;
  }

  // ---------- both ----------
  const seatOf = i => (isHost() ? R.guests.get(R.seats[i]) : null);
  const remote = i => { const g = R && R.host && R.started && seatOf(i); return !!g && g.on; }; // is a connected friend sitting there?
  function hear(p, i) { if (TALK[i]) { Fun.say(p, M.nm(TALK[i])); M.sfx.select(); } }
  function leave(silent) {
    if (!R) return; if (!silent) { if (R.host) tellAll({ t: 'end' }); else toHost({ t: 'bye' }); }
    clearInterval(R.timer); const w = R.w; setTimeout(() => w.stop(), 700); if (R.host) ss.del('kc.host'); else ss.del('kc.guest'); R = null; closeLobby(); netbar();
    document.querySelectorAll('.modal-back.result').forEach(e => e.remove());
    if (/room=|online/.test(location.hash)) history.replaceState(null, '', location.pathname);
  }
  async function askLeave() { if (await M.modal(`<p>${M.t(R.host ? 'leaveHostQ' : 'leaveQ')}</p>`, [{ label: M.t('cancel'), value: 0, cls: 'ghost' }, { label: M.t('leave'), value: 1 }])) { leave(); cfg.quit(); } }
  function result(html, label) { const p = M.modal(html, [{ label: M.t(label || 'ok'), value: 1 }], { dismiss: false }); document.body.lastElementChild.classList.add('result'); return p; }
  const clearResult = () => document.querySelectorAll('.modal-back.result').forEach(e => e.remove());
  function closeLobby() { if (lobby) { lobby.close(); lobby = null; } }
  function netbar() { // the strip that says something is wrong, plus the room and chat buttons
    document.body.classList.toggle('online', playing()); document.body.classList.toggle('guest', playing() && isGuest());
    let msg = ''; if (playing()) { if (!R.up) msg = 'meAway'; else if (!R.host && now() - R.heard > 11000) msg = 'hostAway'; }
    if (!bar) { bar = document.createElement('div'); bar.className = 'netbar'; bar.setAttribute('role', 'status'); document.body.appendChild(bar); }
    bar.hidden = !msg; bar.textContent = msg ? M.t(msg) : '';
    document.querySelectorAll('.roombtn').forEach(b => { b.textContent = R ? `${M.t('room')} ${R.code}` : ''; }); document.querySelectorAll('.saybtn').forEach(b => { b.title = M.t('say'); b.setAttribute('aria-label', M.t('say')); });
  }
  async function invite(copyOnly) {
    const link = url(cfg.game, R.code), text = M.t('shareTxt', { g: M.t(cfg.title), c: R.code });
    if (!copyOnly && navigator.share) { try { await navigator.share({ text, url: link }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text + '\n' + link); M.toast(M.t('nCopied'), 'good'); } catch { M.modal(`<h2>${M.t('copy')}</h2><textarea class="copybox" readonly rows="3">${link}</textarea>`, [{ label: M.t('close'), value: 1 }]); }
  }
  function showLobby() {
    closeLobby();
    lobby = sheet(() => {
      const st = playing(), ready = R.host || R.room; let h = `<div class="lobby"><h2>${M.t('nTitle')} · ${M.t(cfg.title)}</h2>`;
      if (!ready) h += `<p>${M.t(!R.up ? (now() - R.t0 > 14000 ? 'noNet' : 'connecting') : now() - R.t0 > 12000 ? 'noRoom' : 'joining')}</p><div class="code">${R.code}</div>`;
      else {
        const seats = R.host ? lobbySeats() : R.room.who.map(full), mode = R.host ? R.opts.mode : R.room.mode, fill = R.host ? R.opts.fill : R.room.fill, me = R.host ? 0 : R.room.you;
        h += `<p class="sub">${M.t('roomSend')}</p><div class="code" dir="ltr">${R.code}</div><div class="opts2"><button data-x="share">${M.t('nShare')}</button><button class="ghost" data-x="copy">${M.t('copy')}</button></div>`;
        if (R.host && !st) h += `<label class="row"><span>${M.t('way')}</span><select data-o="mode"><option value="team" ${mode === 'team' ? 'selected' : ''}>${M.t('wayTeam')}</option><option value="solo" ${mode === 'solo' ? 'selected' : ''}>${M.t('waySolo')}</option></select></label>`;
        if (R.host && !st && cfg.game === 'hareeg' && mode === 'solo') h += `<label class="row"><span>${M.t('fill')}</span><input type="checkbox" data-o="fill" ${fill ? 'checked' : ''}></label>`;
        const pc = st || cfg.game === 'west' || mode === 'team' || fill;
        h += `<ul class="seats">${seats.map((p, i) => {
          const rel = i === me ? M.t('you') : mode === 'team' ? M.t((i - me + 4) % 4 === 2 ? 'seatMate' : 'seatFoe') : ''; if (R.count && i >= R.count) return '';
          return `<li class="${p ? '' : 'free'}">${p ? `<span class="pface">${Deck.portrait(p)}</span>` : '<span class="pface none"></span>'}<span><b>${p ? M.nm(p) : M.t(pc ? 'seatPc' : 'seatEmpty')}</b><small>${[rel, i === 0 ? M.t('seatHost') : '', p && p.off ? M.t('seatOff') : ''].filter(Boolean).join(' · ')}</small></span>${R.host && !st && mode === 'team' && p && (i === 1 || i === 3) ? `<button class="ghost small" data-mate="${i}">${M.t('toMate')}</button>` : ''}</li>`;
        }).join('')}</ul>`;
        if (R.host && !R.up) h += `<p class="warn">${M.t(now() - R.t0 > 14000 ? 'noNet' : 'connecting')}</p>`;
        else if (R.host && !st) h += `<p class="sub">${M.t(R.guests.size ? 'hostStay' : 'needOne')}</p>`;
        else if (!st) h += `<p><b>${M.t('waitGo', { name: M.nm(seats[0]) })}</b></p>`;
      }
      return h + `</div><div class="btns"><button class="ghost" data-x="leave">${M.t('leave')}</button>${st ? `<button data-x="close">${M.t('close')}</button>` : R.host ? `<button data-x="go" ${R.guests.size ? '' : 'disabled'}>${M.t('go')}</button>` : ''}</div>`;
    }, { cls: 'lobbyback' });
    lobby.wire = box => {
      on(box, '[data-x]', b => ({ share: () => invite(), copy: () => invite(true), go: begin, close: closeLobby, leave: () => { if (playing()) return askLeave(); leave(); cfg.quit(); } })[b.dataset.x]());
      on(box, '[data-mate]', b => { const i = +b.dataset.mate; [R.seats[2], R.seats[i]] = [R.seats[i], R.seats[2]]; changed(); });
      box.querySelectorAll('[data-o]').forEach(e => { e.onchange = () => { R.opts[e.dataset.o] = e.type === 'checkbox' ? e.checked : e.value; changed(); }; });
    };
    const draw = lobby.draw; lobby.draw = () => { if (!lobby || !R) return; const y = lobby.box.scrollTop, f = document.activeElement && lobby.box.contains(document.activeElement) && document.activeElement.dataset.x; draw(); lobby.box.scrollTop = y; if (f) { const b = lobby.box.querySelector(`[data-x="${f}"]`); if (b) b.focus({ preventScroll: true }); } };
    lobby.draw();
  }
  // Name and face, then make a room or join one. Resolves false if the player went back.
  function enter(code) {
    return new Promise(res => {
      const me = mine(); let av = me.av ?? Math.floor(Math.random() * 6), name = me.name || '', typed = code || '';
      const s = sheet(() => `<div class="lobby"><h2>${M.t('nTitle')} · ${M.t(cfg.title)}</h2>
        <label class="field"><span>${M.t('nName')}</span><input data-n maxlength="14" autocomplete="nickname" value="${clean(name)}"></label>
        <p class="sub">${M.t('nFace')}</p><div class="avs">${Deck.PEOPLE.map((p, i) => `<button class="av" data-av="${i}" aria-pressed="${i === av}" aria-label="${M.nm(p)}"><span class="pface">${Deck.portrait(p)}</span></button>`).join('')}</div>
        ${code ? `<div class="code" dir="ltr">${code}</div>` : `<button class="wide" data-x="make">${M.t('nMake')}</button><p class="sub center">${M.t('nOr')}</p>`}
        <div class="joinrow">${code ? '' : `<input data-c dir="ltr" maxlength="7" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABC234" aria-label="${M.t('nCode')}" value="${typed}">`}<button data-x="join" class="${code ? 'wide' : 'ghost'}">${M.t('nJoin')}</button></div></div>
        <div class="btns"><button class="ghost" data-x="back">${M.t('gBack')}</button></div>`);
      s.wire = box => {
        const n = $1('[data-n]', box), c = $1('[data-c]', box); n.oninput = () => { name = n.value; }; if (c) c.oninput = () => { typed = c.value = tidy(c.value); };
        n.onkeydown = e => { if (e.key === 'Enter' && code) $1('[data-x="join"]', box).click(); }; if (c) c.onkeydown = e => { if (e.key === 'Enter') $1('[data-x="join"]', box).click(); };
        on(box, '[data-av]', b => { av = +b.dataset.av; box.querySelectorAll('[data-av]').forEach(x => x.setAttribute('aria-pressed', x === b)); M.sfx.select(); });
        on(box, '[data-x]', async b => {
          const x = b.dataset.x; if (x === 'back') { s.close(); if (/room=|online/.test(location.hash)) history.replaceState(null, '', location.pathname); return res(false); }
          name = clean(name); if (!name) { M.toast(M.t('nNeedName'), 'err'); return n.focus(); }
          if (x === 'join' && !okCode(typed)) { M.toast(M.t('nBadCode'), 'err'); return c && c.focus(); }
          localStorage.setItem('majlis.me', JSON.stringify({ name, av })); s.close(); if (x === 'make') await host(); else await join(typed); showLobby(); res(true);
        });
      };
      s.draw(); if (!name) $1('[data-n]', s.box).focus();
    });
  }
  // Wires the page. Returns true if this visit is already part of an online game (a link, or a reload in the middle).
  async function init(c) {
    cfg = c;
    const btn = (k, f) => { const b = document.createElement('button'); b.className = k; b.onclick = f; return b; };
    const say = btn('saybtn icon', pickTalk); say.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>'; document.getElementById('hintBtn').before(say);
    const lv = document.getElementById('leaveBtn'); lv.onclick = askLeave; lv.before(btn('roombtn netonly', showLobby));
    netbar(); addEventListener('langchange', netbar); addEventListener('online', () => R && R.w.kick());
    document.addEventListener('visibilitychange', () => { if (document.hidden || !R) return; R.w.kick(); if (!R.host && R.room) { R.heard = now(); toHost({ t: 'sync' }); } });
    const old = ss.get('kc.host'), code = tidy((location.hash.match(/room=([\w]+)/) || [])[1]);
    if (old && old.game === cfg.game && now() - old.t < 3 * 36e5 && !(okCode(code) && code !== old.code)) {
      await host(old); if (old.started && old.dump) { R.count = (old.dump.players || old.dump.hands).length; R.last = ''; cfg.resume(old.dump, people(), R.opts.mode); netbar(); } else { R.started = false; showLobby(); } return true;
    }
    if (okCode(code)) { const g = ss.get('kc.guest'); if (g && g.code === code && mine().name) { await join(code); showLobby(); return true; } if (await enter(code)) return true; return false; }
    if (location.hash === '#online') return enter();
    return false;
  }
  function pickTalk() {
    const s = sheet(() => `<h2>${M.t('say')}</h2><div class="talks">${TALK.map((l, i) => `<button class="ghost" data-i="${i}">${M.nm(l)}</button>`).join('')}</div><div class="btns"><button class="ghost" data-c>${M.t('close')}</button></div>`, { esc: () => s.close() });
    s.wire = box => { on(box, '[data-c]', () => s.close()); on(box, '[data-i]', b => { const i = +b.dataset.i; s.close(); if (!R) { M.toast(M.t('you') + ': ' + M.nm(TALK[i])); return void setTimeout(() => Fun.talk('answer', -1), 1100); } if (R.host) R.guests.forEach(g => tell(g, { t: 'say', p: turnSeat(0, R.seats.indexOf(g.id)), i })); else toHost({ t: 'say', i }); M.toast(M.t('you') + ': ' + M.nm(TALK[i])); }); };
    s.draw(); s.box.focus({ preventScroll: true });
  }
  // Home page: choose a game (or type a code) and go there.
  function pickGame(kind) {
    const s = sheet(() => `<div class="modebox"><h2>${M.t(kind === 'learn' ? 'learnQ' : 'nTitle')}</h2>${['hareeg', 'west'].map(g => `<a class="mode" href="${g}.html#${kind}"><span><b>${M.t(g === 'west' ? 'wTitle' : 'hTitle')}</b></span></a>`).join('')}${kind === 'online' ? `<p class="sub center">${M.t('nOr')}</p><div class="joinrow"><input data-c dir="ltr" maxlength="7" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABC234" aria-label="${M.t('nCode')}"><button class="ghost" data-j>${M.t('nJoin')}</button></div>` : ''}</div><div class="btns"><button class="ghost" data-c2>${M.t('close')}</button></div>`, { esc: () => s.close() });
    s.wire = box => { on(box, '[data-c2]', () => s.close()); const c = $1('[data-c]', box); if (c) { c.oninput = () => { c.value = tidy(c.value); }; const go = () => (okCode(c.value) ? (location.href = 'west.html#room=' + c.value) : M.toast(M.t('nBadCode'), 'err')); on(box, '[data-j]', go); c.onkeydown = e => { if (e.key === 'Enter') go(); }; } };
    s.draw(); s.box.focus({ preventScroll: true });
  }
  return { start, guide, init, enter, push, note, remote, guestGame, result, clearResult, pickGame, leave, isHost, isGuest, playing, busy: () => !!(R && R.wait), info: () => R };
})();
