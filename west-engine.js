/* West (ويست) — partnership trick-taking game with bidding and trumps. Rules + computer players, no drawing code. */
(function (root) {
  const SUITS = ['S', 'H', 'D', 'C'];
  const pow = c => (c.r === 1 ? 14 : c.r);
  const team = p => p % 2; // seats 0 & 2 = team 0 (you + partner), 1 & 3 = team 1
  const partner = p => (p + 2) % 4;
  // Which side each seat is on while a hand is being played. Teams: 0,1,0,1. Solo: the bidder alone against the other three.
  let SD = [0, 1, 0, 1];
  const rot = (a, k) => a.map((_, i) => a[(i + k) % a.length]);
  function shuffle(a, rnd = Math.random) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  let uid = 1;
  const deck = () => { const d = []; for (const s of SUITS) for (let r = 1; r <= 13; r++) d.push({ id: uid++, r, s }); return d; };

  // ---------- fast simulator: cards are numbers (suit * 13 + rank), so thousands of hands can be tried ----------
  const num = c => SUITS.indexOf(c.s) * 13 + pow(c) - 2;
  const beats = (c, b, T) => { const cs = (c / 13) | 0, bs = (b / 13) | 0; return cs === bs ? c > b : cs === T; };
  function pick(h, p, tr, T, gone, dt) {
    const master = c => { const end = ((c / 13) | 0) * 13 + 13; for (let d = c + 1; d < end; d++) if (!gone[d] && !h.includes(d)) return false; return true; };
    let best = h[0], bk = -1e9;
    if (!tr.length) {
      const cnt = [0, 0, 0, 0]; for (const c of h) cnt[(c / 13) | 0]++;
      let out = false; if (T >= 0) for (let d = T * 13; d < T * 13 + 13; d++) if (!gone[d] && !h.includes(d)) { out = true; break; }
      for (const c of h) {
        const s = (c / 13) | 0, r = c % 13, m = master(c);
        let k;
        if (s === T) k = SD[p] === dt && out ? (m ? 100 + r : cnt[T] >= 4 ? 60 - r : -20 - r) : -30 - r;
        else k = m ? 80 + r * 0.1 : cnt[s] * 3 - r * 0.5;
        if (k > bk) { bk = k; best = c; }
      }
      return best;
    }
    const led = (tr[0].c / 13) | 0;
    let w = tr[0]; for (let i = 1; i < tr.length; i++) if (beats(tr[i].c, w.c, T)) w = tr[i];
    const last = tr.length === 3, mate = SD[w.p] === SD[p];
    const follow = h.some(c => ((c / 13) | 0) === led);
    const safe = mate && (last || (masterSeen(w.c, h, gone)));
    for (const c of h) {
      const s = (c / 13) | 0, r = c % 13;
      if (follow && s !== led) continue;
      const wins = beats(c, w.c, T);
      let k = -r - (s === T && !follow ? 20 : 0);
      if (!safe && wins) {
        if (last || s === T && !follow) k = 50 - r;
        else if (master(c)) k = 60 - r;
        else if (tr.length === 2) k = 30 + r;
      }
      if (k > bk) { bk = k; best = c; }
    }
    return best;
  }
  function masterSeen(c, h, gone) { const end = ((c / 13) | 0) * 13 + 13; for (let d = c + 1; d < end; d++) if (!gone[d] && !h.includes(d)) return false; return true; }
  // Plays the rest of the hand quickly; returns the tricks team 0 ends up with.
  function rollout(hands, tr, turn, T, gone, t0, dt) {
    let left = hands[0].length + hands[1].length + hands[2].length + hands[3].length;
    if (tr.length === 4) { let w = tr[0]; for (const x of tr) if (x !== w && beats(x.c, w.c, T)) w = x; if (SD[w.p] === 0) t0++; turn = w.p; tr = []; }
    while (left) {
      const c = pick(hands[turn], turn, tr, T, gone, dt);
      hands[turn].splice(hands[turn].indexOf(c), 1); gone[c] = 1; left--;
      tr.push({ p: turn, c });
      if (tr.length === 4) { let w = tr[0]; for (let i = 1; i < 4; i++) if (beats(tr[i].c, w.c, T)) w = tr[i]; if (SD[w.p] === 0) t0++; turn = w.p; tr = []; }
      else turn = (turn + 1) % 4;
    }
    return t0;
  }

  class WestGame {
    constructor(opts = {}) {
      this.o = Object.assign({ target: 25, hands: 0, level: 'normal', solo: false, minBid: opts.solo ? 4 : 7 }, opts);
      this.scores = this.o.solo ? [0, 0, 0, 0] : [0, 0];
      this.dealer = Math.floor((this.o.rng || Math.random)() * 4);
      this.handNo = 0;
      this.history = [];
      this.listeners = [];
      this.over = false;
    }
    // solo = everyone plays alone; otherwise two teams
    side(p) { return this.o.solo ? p : p % 2; }
    sides(d = this.declarer) { return this.o.solo ? [0, 1, 2, 3].map(i => (i === d ? 0 : 1)) : [0, 1, 0, 1]; }
    aside(sd) { SD = sd; return this.o.solo ? this.tricks[sd.indexOf(0)] : this.tricks[0]; } // tricks already won by side 0
    mates(a, b) { const sd = this.sides(this.declarer == null ? a : this.declarer); return this.o.solo && this.declarer == null ? a === b : sd[a] === sd[b]; }
    on(fn) { this.listeners.push(fn); }
    emit(type, d = {}) { const ev = { type, ...d }; this.listeners.forEach(f => f(ev)); }
    err(code) { const e = new Error(code); e.code = code; throw e; }

    // replay: deal the very same cards again as practice (the score does not change)
    newHand(replay = false) {
      this.practice = replay;
      if (!replay) {
        this.handNo++;
        this.dealer = (this.dealer + 1) % 4;
        const d = shuffle(deck(), this.o.rng);
        this.deal = [0, 1, 2, 3].map(i => d.slice(i * 13, i * 13 + 13));
      }
      this.hands = this.deal.map(h => [...h]);
      this.phase = 'bid';
      this.turn = (this.dealer + 1) % 4;
      this.bids = [null, null, null, null]; // last bid per player: number, or 0 for pass
      this.passed = [false, false, false, false];
      this.high = null; // { p, n }
      this.trump = null;
      this.declarer = null;
      this.trick = [];
      this.trickDone = null;
      this.lastTrick = null;
      this.tricks = this.o.solo ? [0, 0, 0, 0] : [0, 0];
      this.played = [];
      this.playedBy = [[], [], [], []];
      this.voids = [0, 1, 2, 3].map(() => new Set());
      this.emit('hand', { no: this.handNo, dealer: this.dealer });
    }
    minNext() { return this.high ? this.high.n + 1 : this.o.minBid; }
    bid(p, n) {
      if (this.phase !== 'bid') this.err('notBidding');
      if (p !== this.turn) this.err('notYourTurn');
      if (n) {
        if (n < this.minNext() || n > 13) this.err('badBid');
        this.high = { p, n };
      } else this.passed[p] = true;
      this.bids[p] = n;
      this.emit('bid', { p, n });
      const active = [0, 1, 2, 3].filter(i => !this.passed[i]);
      if (!this.high && active.length === 0) {
        // everyone passed: dealer is forced to play the minimum
        this.high = { p: this.dealer, n: this.o.minBid };
        this.bids[this.dealer] = this.o.minBid;
        this.emit('forced', { p: this.dealer, n: this.o.minBid });
        return this.endBidding();
      }
      if (this.high && (n === 13 || (active.length === 1 && active[0] === this.high.p) || active.length === 0)) return this.endBidding();
      let t = (p + 1) % 4;
      while (this.passed[t]) t = (t + 1) % 4;
      this.turn = t;
    }
    endBidding() {
      this.declarer = this.high.p;
      this.bidN = this.high.n;
      this.phase = 'trump';
      this.turn = this.declarer;
      this.emit('won', { p: this.declarer, n: this.bidN });
    }
    chooseTrump(p, s) {
      if (this.phase !== 'trump' || p !== this.declarer) this.err('notYourTurn');
      if (![...SUITS, 'NT'].includes(s)) this.err('badTrump');
      this.trump = s;
      this.phase = 'play';
      this.turn = this.declarer; // the winner of the bid leads first
      this.emit('trump', { p, s });
    }
    legal(p) {
      const h = this.hands[p];
      if (!this.trick.length) return h;
      const led = this.trick[0].card.s;
      const f = h.filter(c => c.s === led);
      return f.length ? f : h;
    }
    winnerOf(trick) {
      const led = trick[0].card.s;
      let best = trick[0];
      for (const t of trick.slice(1)) {
        const b = best.card, c = t.card;
        const cT = c.s === this.trump, bT = b.s === this.trump;
        if (cT && !bT) best = t;
        else if (c.s === b.s && pow(c) > pow(b)) best = t;
        else if (!cT && !bT && c.s === led && b.s !== led) best = t;
      }
      return best;
    }
    play(p, cardId) {
      if (this.phase !== 'play' || this.trickDone) this.err('notYourTurn');
      if (p !== this.turn) this.err('notYourTurn');
      const card = this.hands[p].find(c => c.id === cardId);
      if (!card) this.err('badCard');
      if (!this.legal(p).includes(card)) this.err('mustFollow');
      if (this.trick.length && card.s !== this.trick[0].card.s) this.voids[p].add(this.trick[0].card.s);
      this.hands[p] = this.hands[p].filter(c => c !== card);
      this.trick.push({ p, card });
      this.played.push(card);
      this.playedBy[p].push(card);
      this.emit('play', { p, card });
      if (this.trick.length === 4) {
        const w = this.winnerOf(this.trick);
        this.tricks[this.side(w.p)]++;
        this.trickDone = { winner: w.p, trick: this.trick };
        this.emit('trickWon', { p: w.p });
      } else this.turn = (p + 1) % 4;
    }
    collect() {
      if (!this.trickDone) return;
      this.lastTrick = this.trickDone;
      this.turn = this.trickDone.winner;
      this.trick = [];
      this.trickDone = null;
      if (this.hands.every(h => !h.length)) this.scoreHand();
    }
    scoreHand() {
      const dt = this.side(this.declarer);
      const mult = this.trump === 'NT' ? 2 : 1;
      const made = this.tricks[dt] >= this.bidN;
      const delta = this.scores.map(() => 0);
      if (made) delta[dt] = (this.tricks[dt] === 13 ? 26 : this.tricks[dt]) * mult;
      else this.tricks.forEach((t, i) => { delta[i] = (i === dt ? -this.bidN : t) * mult; });
      if (!this.practice) delta.forEach((d, i) => { this.scores[i] += d; });
      const rec = { no: this.handNo, declarer: this.declarer, bid: this.bidN, trump: this.trump, tricks: [...this.tricks], made, delta, scores: [...this.scores], practice: this.practice };
      if (!this.practice) this.history.push(rec);
      this.phase = 'handEnd';
      const top = Math.max(...this.scores);
      // The game ends at +target or -target, after a fixed number of hands if one is set, or at once on a sik (all 13 tricks).
      const low = Math.min(...this.scores), all = this.tricks.indexOf(13), sik = all >= 0 ? all : null;
      const done = this.o.hands ? this.history.length >= this.o.hands : top >= this.o.target || low <= -this.o.target;
      if (!this.practice && (sik !== null || (done && this.scores.filter(x => x === top).length === 1))) {
        this.over = true;
        this.winnerTeam = sik !== null ? sik : this.scores.indexOf(top);
      }
      this.emit('handEnd', { ...rec, over: this.over, winnerTeam: this.winnerTeam });
    }

    // ---------- looking ahead (only with what player p can fairly see) ----------
    // One believable deal. Whoever won the bid must look strong enough to have made that bid.
    sampleHands(p) {
      if (this.declarer == null || this.declarer === p) return this.sampleAny(p);
      const d = this.declarer, need = this.bidN - (this.o.solo ? .6 : 3.6);
      let best = null, be = -1;
      for (let i = 0; i < 14; i++) {
        const w = this.sampleAny(p);
        const full = [...this.playedBy[d], ...w[d].map(c => ({ s: SUITS[(c / 13) | 0], r: c % 13 === 12 ? 1 : (c % 13) + 2 }))];
        const e = this.estimate(full, this.trump || this.bestTrump(full).s);
        if (e >= need) return w;
        if (e > be) { be = e; best = w; }
      }
      return best;
    }
    sampleAny(p) {
      const cards = [0, 1, 2, 3].flatMap(i => (i === p ? [] : this.hands[i])).map(num);
      const others = [0, 1, 2, 3].filter(i => i !== p);
      const bad = (q, c) => this.voids[q].has(SUITS[(c / 13) | 0]);
      for (let attempt = 0; attempt < 25; attempt++) {
        const strict = attempt < 24, room = this.hands.map(h => h.length), out = [[], [], [], []];
        out[p] = this.hands[p].map(num);
        const opts = c => others.filter(q => !strict || !bad(q, c)).length;
        const list = shuffle([...cards]).sort((a, b) => opts(a) - opts(b));
        let ok = true;
        for (const c of list) {
          const can = others.filter(q => room[q] > 0 && (!strict || !bad(q, c)));
          if (!can.length) { ok = false; break; }
          let x = Math.random() * can.reduce((t, q) => t + room[q], 0), q = can[0];
          for (const k of can) { x -= room[k]; if (x <= 0) { q = k; break; } }
          out[q].push(c); room[q]--;
        }
        if (ok) return out;
      }
    }
    goneMap() { const g = new Array(52).fill(0); this.played.forEach(c => { g[num(c)] = 1; }); return g; }
    value(t0, forTeam, dt = this.sides()[this.declarer], bid = this.bidN, trump = this.trump) {
      const m = trump === 'NT' ? 2 : 1, td = dt === 0 ? t0 : 13 - t0;
      const v = td >= bid ? (td === 13 ? 26 : td) * m : -(bid + 13 - td) * m;
      return forTeam === dt ? v : -v;
    }
    // Tries every legal card in many possible worlds. Best card first.
    analyze(p, N = 40) {
      const legal = this.legal(p), T = SUITS.indexOf(this.trump), sd = this.sides(), dt = sd[this.declarer], t00 = this.aside(sd), gone = this.goneMap();
      const res = legal.map(card => ({ card, ev: 0, make: 0, tricks: 0 }));
      const tr = this.trick.map(t => ({ p: t.p, c: num(t.card) }));
      for (let i = 0; i < N; i++) {
        const world = this.sampleHands(p);
        for (const r of res) {
          const c = num(r.card), hs = world.map(h => [...h]), g = [...gone];
          hs[p].splice(hs[p].indexOf(c), 1); g[c] = 1;
          const t0 = rollout(hs, [...tr, { p, c }], (p + 1) % 4, T, g, t00, dt);
          r.ev += this.value(t0, sd[p]) / N;
          r.tricks += (sd[p] === 0 ? t0 : 13 - t0) / N;
          if ((dt === 0 ? t0 : 13 - t0) >= this.bidN) r.make += 1 / N;
        }
      }
      return res.sort((a, b) => b.ev - a.ev);
    }
    // Chance (0..1) that the bidding team makes its bid, as seen by player p.
    makeChance(p, N = 80) {
      const T = SUITS.indexOf(this.trump), sd = this.sides(), dt = sd[this.declarer], t00 = this.aside(sd), gone = this.goneMap();
      const live = this.trickDone ? [] : this.trick;
      const turn = this.trickDone ? this.trickDone.winner : this.turn;
      let k = 0;
      for (let i = 0; i < N; i++) {
        const t0 = rollout(this.sampleHands(p), live.map(t => ({ p: t.p, c: num(t.card) })), turn, T, [...gone], t00, dt);
        if ((dt === 0 ? t0 : 13 - t0) >= this.bidN) k++;
      }
      const q = k / N;
      return q + 0.3 * q * (1 - q); // measured in tests/smart-test.js: raw middle values were a little too gloomy
    }
    // For each trump: expected score and success rate if player p plays bid n.
    rateBids(p, n, N = 40) {
      const res = [...SUITS, 'NT'].map(s => ({ s, ev: 0, make: 0, tricks: 0 })), sd = this.sides(p), me = sd[p]; SD = sd;
      for (let i = 0; i < N; i++) {
        const world = this.sampleHands(p);
        for (const r of res) {
          const t0 = rollout(world.map(h => [...h]), [], p, SUITS.indexOf(r.s), new Array(52).fill(0), 0, me);
          const t = me === 0 ? t0 : 13 - t0;
          r.ev += this.value(t0, me, me, n, r.s) / N; r.tricks += t / N; if (t >= n) r.make += 1 / N;
        }
      }
      return res.sort((a, b) => b.ev - a.ev);
    }
    levelOf(p) { return (this.o.levels && this.o.levels[p]) || this.o.level; }

    // ---------- computer player ----------
    estimate(hand, trump) {
      let t = 0;
      const bySuit = s => hand.filter(c => c.s === s).sort((a, b) => pow(b) - pow(a));
      const tl = trump === 'NT' ? 0 : bySuit(trump).length;
      for (const s of SUITS) {
        const cs = bySuit(s), n = cs.length, has = r => cs.some(c => pow(c) === r);
        if (s === trump) {
          t += (has(14) ? 1 : 0) + (has(13) ? (n >= 2 ? 0.9 : 0.3) : 0) + (has(12) ? (n >= 3 ? 0.6 : 0.1) : 0);
          t += Math.max(0, n - 3) * 0.85 + (n >= 3 ? 0.3 : 0);
        } else {
          t += (has(14) ? 0.95 : 0) + (has(13) ? (n >= 2 ? 0.7 : 0.2) : 0) + (has(12) ? (n >= 3 ? 0.3 : 0) : 0);
          if (trump === 'NT') { if (n >= 5 && (has(14) || has(13))) t += (n - 4) * 0.7; }
          else if (n <= 1 && tl >= 3) t += (2 - n) * 0.55;
        }
      }
      return t;
    }
    bestTrump(hand) {
      let best = null;
      for (const s of [...SUITS, 'NT']) {
        let e = this.estimate(hand, s);
        if (s === "NT") e -= 0.5; // no-trump is risky, but worth double
        if (!best || e > best.e) best = { s, e };
      }
      return best;
    }
    botBid(p) {
      const h = this.hands[p];
      if (this.levelOf(p) === 'master') {
        const n = this.minNext();
        if (n > 13 || (this.high && this.mates(this.high.p, p))) return 0;
        return this.rateBids(p, n, 40)[0].ev > -1 ? n : 0;
      }
      const b = this.bestTrump(h);
      const pb = this.o.solo ? null : this.bids[partner(p)];
      let partnerEst = this.o.solo ? .9 : 3.3;
      if (pb && pb > 0) partnerEst = 4 + (pb - 7) * 0.5;
      else if (pb === 0) partnerEst = 2.0;
      let est = b.e + partnerEst;
      if (this.levelOf(p) === 'easy') est += Math.random() * 2 - 1;
      est += (this.o.bold && this.o.bold[p]) || 0; // personality
      // don't outbid your own partner without a strong hand
      if (this.high && this.mates(this.high.p, p)) est -= 1;
      const need = this.minNext();
      const n = Math.floor(est);
      return n >= need && need <= 13 ? Math.min(n, 13, need + (this.levelOf(p) === 'hard' ? 0 : 1)) : 0;
    }
    unseen(p) {
      const known = new Set([...this.played, ...this.hands[p]].map(c => c.id));
      return this.allCards().filter(c => !known.has(c.id));
    }
    allCards() { return [...this.hands.flat(), ...this.played]; }
    isMaster(card, p) {
      return !this.unseen(p).some(c => c.s === card.s && pow(c) > pow(card));
    }
    botCard(p) {
      const legal = this.legal(p), h = this.hands[p], T = this.trump;
      const low = cs => [...cs].sort((a, b) => pow(a) - pow(b))[0];
      const high = cs => [...cs].sort((a, b) => pow(b) - pow(a))[0];
      if (this.levelOf(p) === 'master') return this.analyze(p, 30)[0].card;
      if (this.levelOf(p) === 'easy' && Math.random() < 0.35) return legal[Math.floor(Math.random() * legal.length)];
      const unseen = this.unseen(p);
      const oppsMayTrump = T !== 'NT' && unseen.some(c => c.s === T);
      if (!this.trick.length) {
        const trumps = h.filter(c => c.s === T);
        const declTeam = this.mates(this.declarer, p);
        if (declTeam && trumps.length && oppsMayTrump) {
          const m = trumps.filter(c => this.isMaster(c, p));
          if (m.length) return high(m);
          if (trumps.length >= 4) return low(trumps);
        }
        const side = h.filter(c => c.s !== T);
        const masters = side.filter(c => this.isMaster(c, p));
        if (masters.length) return high(masters);
        if (side.length) {
          const counts = {}; side.forEach(c => counts[c.s] = (counts[c.s] || 0) + 1);
          const longS = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
          return low(side.filter(c => c.s === longS));
        }
        return low(h);
      }
      const led = this.trick[0].card.s;
      const win = this.winnerOf(this.trick);
      const last = this.trick.length === 3;
      const partnerWinning = win.p !== p && this.mates(win.p, p);
      const beats = c => this.winnerOf([...this.trick, { p, card: c }]).card === c;
      const safePartner = partnerWinning && (last || (this.isMaster(win.card, p) && (win.card.s === T || !this.voidRisk(p, led))));
      if (legal[0].s === led) {
        if (safePartner) return low(legal);
        const beaters = legal.filter(beats);
        if (!beaters.length) return low(legal);
        if (last) return low(beaters);
        const m = beaters.filter(c => this.isMaster(c, p));
        if (m.length) return low(m);
        if (this.trick.length === 1) return low(legal);
        return high(beaters);
      }
      // void in led suit
      const nonTrump = legal.filter(c => c.s !== T);
      if (safePartner) return low(nonTrump.length ? nonTrump : legal);
      const winTrumps = legal.filter(c => c.s === T && beats(c));
      if (winTrumps.length) return low(winTrumps);
      if (nonTrump.length) {
        const counts = {}; nonTrump.forEach(c => counts[c.s] = (counts[c.s] || 0) + 1);
        const short = Object.keys(counts).sort((a, b) => counts[a] - counts[b])[0];
        return low(nonTrump.filter(c => c.s === short));
      }
      return low(legal);
    }
    voidRisk(p, suit) {
      // could an opponent still to play be out of this suit (and able to trump)?
      if (this.trump === 'NT') return false;
      const toPlay = [];
      for (let i = this.trick.length + 1; i < 4; i++) toPlay.push((this.trick[0].p + i) % 4);
      return toPlay.some(q => !this.mates(q, p) && this.voids[q].has(suit));
    }
    // ---------- online play ----------
    // Everything seat k is allowed to see, turned so that k sits in seat 0. Cards nobody has shown are dealt out at random.
    view(k) {
      const r = p => (p == null ? p : (p - k + 4) % 4), sd = a => (this.o.solo ? rot(a, k) : k % 2 ? [a[1], a[0]] : [...a]), tr = t => t.map(x => ({ p: r(x.p), card: x.card }));
      const hid = shuffle([0, 1, 2, 3].flatMap(i => (i === k ? [] : this.hands[i]))), hands = rot(this.hands, k).map((h, i) => (i ? hid.splice(0, h.length) : h));
      const td = x => x && { winner: r(x.winner), trick: tr(x.trick) }, w = this.winnerTeam;
      return { o: { target: this.o.target, hands: this.o.hands, solo: this.o.solo, minBid: this.o.minBid, level: 'normal' }, scores: sd(this.scores), dealer: r(this.dealer), handNo: this.handNo, over: this.over,
        winnerTeam: w == null ? w : this.o.solo ? r(w) : (w + k) % 2, history: this.history.map(h => this.turned(h, k)), practice: false, hands, phase: this.phase, turn: r(this.turn), bids: rot(this.bids, k), passed: rot(this.passed, k),
        high: this.high && { p: r(this.high.p), n: this.high.n }, trump: this.trump, declarer: r(this.declarer), bidN: this.bidN, trick: tr(this.trick), trickDone: td(this.trickDone), lastTrick: td(this.lastTrick),
        tricks: sd(this.tricks), played: this.played, playedBy: rot(this.playedBy, k), voids: rot(this.voids, k).map(v => [...v]) };
    }
    // The same turning for one event or one line of the score history.
    turned(e, k) {
      const n = { ...e }, r = p => (p - k + 4) % 4, sd = a => (this.o.solo ? rot(a, k) : k % 2 ? [a[1], a[0]] : [...a]);
      for (const f of ['p', 'declarer', 'dealer']) if (n[f] != null) n[f] = r(n[f]);
      for (const f of ['tricks', 'delta', 'scores']) if (n[f]) n[f] = sd(n[f]);
      if (n.winnerTeam != null) n.winnerTeam = this.o.solo ? r(n.winnerTeam) : (n.winnerTeam + k) % 2;
      return n;
    }
    dump() { const d = { ...this, voids: this.voids && this.voids.map(v => [...v]) }; delete d.listeners; return d; }
    static load(d) { const g = Object.assign(new WestGame(d.o), JSON.parse(JSON.stringify(d))); g.voids = (d.voids || []).map(v => new Set(v)); return g; }

    botStep() {
      const p = this.turn;
      if (this.phase === 'bid') return this.bid(p, this.botBid(p));
      if (this.phase === 'trump') return this.chooseTrump(p, this.levelOf(p) === 'master' ? this.rateBids(p, this.bidN, 60)[0].s : this.bestTrump(this.hands[p]).s);
      if (this.phase === 'play' && !this.trickDone) return this.play(p, this.botCard(p).id);
    }
  }
  const api = { WestGame, team, partner, pow, SUITS };
  if (typeof module !== 'undefined') module.exports = api; else root.WestEngine = api;
})(this);
