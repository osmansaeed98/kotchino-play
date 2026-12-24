/* Hareeg (حريق) — game rules and computer players. No drawing code here, so it can be tested on its own. */
(function (root) {
  const SUITS = ['S', 'H', 'D', 'C'];
  const VAL = r => (r === 1 || r === 14 ? 11 : r >= 10 ? 10 : r); // value in a set / in a hand
  const RUNVAL = r => (r === 1 ? 1 : r === 14 ? 11 : r >= 10 ? 10 : r); // value inside a run (low ace = 1)
  const JOKER_PENALTY = 25;
  const handVal = c => (c.j ? JOKER_PENALTY : VAL(c.r));

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  let uid = 1;
  function makeDeck(decks = 2, jokers = 4) {
    const cards = [];
    for (let d = 0; d < decks; d++) for (const s of SUITS) for (let r = 1; r <= 13; r++) cards.push({ id: uid++, r, s });
    for (let j = 0; j < jokers; j++) cards.push({ id: uid++, j: true });
    return cards;
  }

  // ---------- Is this group of cards a valid meld? ----------
  // Returns null, or { type, cards (in display order), reps (what each card stands for), points }
  function analyzeMeld(cards) {
    if (!cards || cards.length < 3) return null;
    const nat = cards.filter(c => !c.j), jk = cards.filter(c => c.j);
    if (nat.length <= jk.length) return null; // real cards must outnumber jokers
    // Set: same rank, different suits, max 4
    if (nat.every(c => c.r === nat[0].r)) {
      const suits = new Set(nat.map(c => c.s));
      if (suits.size === nat.length && cards.length <= 4) {
        const r = nat[0].r;
        const missing = SUITS.filter(s => !suits.has(s));
        const order = [...nat.sort((a, b) => SUITS.indexOf(a.s) - SUITS.indexOf(b.s)), ...jk];
        const reps = order.map((c, i) => (c.j ? { r, s: missing[i - nat.length] } : { r: c.r, s: c.s }));
        return { type: 'set', cards: order, reps, points: VAL(r) * cards.length };
      }
      if (nat.length > 1) return null;
    }
    // Run: same suit, consecutive
    if (!nat.every(c => c.s === nat[0].s)) return null;
    const s = nat[0].s;
    let best = null;
    const hasAce = nat.some(c => c.r === 1);
    for (const aceHigh of hasAce ? [false, true] : [false]) {
      const ranks = nat.map(c => (c.r === 1 && aceHigh ? 14 : c.r));
      if (new Set(ranks).size !== ranks.length) continue;
      const lo = Math.min(...ranks), hi = Math.max(...ranks);
      const gaps = hi - lo + 1 - nat.length;
      if (gaps > jk.length) continue;
      let extra = jk.length - gaps, a = lo, b = hi;
      const maxR = 14, minR = aceHigh ? 2 : 1;
      while (extra > 0 && b < maxR && !(b === 13 && !aceHigh && hasAce)) { b++; extra--; }
      while (extra > 0 && a > minR) { a--; extra--; }
      if (extra > 0) continue;
      const byRank = new Map(nat.map((c, i) => [ranks[i], c]));
      const jq = [...jk], order = [], reps = [];
      for (let r = a; r <= b; r++) {
        order.push(byRank.has(r) ? byRank.get(r) : jq.shift());
        reps.push({ r, s });
      }
      const points = reps.reduce((t, x) => t + RUNVAL(x.r), 0);
      const cand = { type: 'run', cards: order, reps, points };
      if (!best || cand.points > best.points) best = cand;
    }
    return best;
  }

  // ---------- Find the best group of melds inside a hand ----------
  function findBestMelds(hand, nodeLimit = 40000) {
    const jokers = hand.filter(c => c.j);
    const J = jokers.length;
    const byKey = new Map();
    for (const c of hand) if (!c.j) { const k = c.r + c.s; if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(c); }
    const sample = (keys, jn) => [...keys.map(k => byKey.get(k)[0]), ...jokers.slice(0, jn)];
    const seen = new Set(), cands = [];
    const add = (keys, jn) => {
      const sig = [...keys].sort().join(',') + '|' + jn;
      if (seen.has(sig)) return;
      seen.add(sig);
      const m = analyzeMeld(sample(keys, jn));
      if (m) cands.push({ keys, jn, value: m.points + 2 * (keys.length + jn), points: m.points });
    };
    // sets
    for (let r = 1; r <= 13; r++) {
      const present = SUITS.filter(s => byKey.has(r + s));
      for (let mask = 1; mask < 1 << present.length; mask++) {
        const sub = present.filter((_, i) => mask & (1 << i));
        if (sub.length < 2) continue;
        for (let j = 0; j <= Math.min(J, 4 - sub.length); j++)
          if (sub.length + j >= 3 && sub.length > j) add(sub.map(s => r + s), j);
      }
    }
    // runs (14 = high ace)
    for (const s of SUITS) {
      for (let a = 1; a <= 12; a++) {
        for (let b = a + 2; b <= Math.min(14, a + 12); b++) {
          const keys = [];
          for (let r = a; r <= b; r++) { const rr = r === 14 ? 1 : r; if (byKey.has(rr + s)) keys.push(rr + s); }
          const gaps = b - a + 1 - keys.length;
          if (keys.length >= 2 && gaps <= J && keys.length > gaps) add(keys, gaps);
        }
      }
    }
    const counts = new Map([...byKey].map(([k, v]) => [k, v.length]));
    const keys = [...byKey.keys()].sort();
    const byFirst = new Map(keys.map(k => [k, []]));
    for (const c of cands) for (const k of c.keys) byFirst.get(k).push(c);
    let remVal = 0; for (const c of hand) if (!c.j) remVal += VAL(c.r) + 2;
    let best = { score: 0, chosen: [] };
    let nodes = 0;
    const chosen = [];
    function dfs(idx, score, jLeft) {
      if (++nodes > nodeLimit) return;
      while (idx < keys.length && counts.get(keys[idx]) === 0) idx++;
      if (score > best.score) best = { score, chosen: [...chosen] };
      if (idx === keys.length) return;
      if (score + remVal + jLeft * 13 <= best.score) return;
      const k = keys[idx];
      for (const c of byFirst.get(k)) {
        if (c.jn > jLeft || !c.keys.every(x => counts.get(x) > 0)) continue;
        let v = 0;
        c.keys.forEach(x => { counts.set(x, counts.get(x) - 1); v += VAL(+x.slice(0, -1)) + 2; });
        remVal -= v; chosen.push(c);
        dfs(idx, score + c.value, jLeft - c.jn);
        chosen.pop(); remVal += v;
        c.keys.forEach(x => counts.set(x, counts.get(x) + 1));
      }
      // leave one copy of this card out
      const v = VAL(+k.slice(0, -1)) + 2;
      counts.set(k, counts.get(k) - 1); remVal -= v;
      dfs(idx, score, jLeft);
      counts.set(k, counts.get(k) + 1); remVal += v;
    }
    dfs(0, 0, J);
    // turn chosen candidates into real cards
    const pools = new Map([...byKey].map(([k, v]) => [k, [...v]]));
    const jpool = [...jokers];
    const melds = best.chosen.map(c => [...c.keys.map(k => pools.get(k).pop()), ...jpool.splice(0, c.jn)]);
    const points = best.chosen.reduce((t, c) => t + c.points, 0);
    return { melds, points, count: melds.reduce((t, m) => t + m.length, 0) };
  }

  // ---------- The game ----------
  class HareegGame {
    constructor(opts) {
      this.o = Object.assign({ openReq: 51, limit: 351, neverDown: 100, level: 'normal', teams: false }, opts);
      this.players = this.o.players.map(p => ({ ...p, score: 0, hand: [], down: false, staged: [] }));
      this.n = this.players.length;
      this.dealer = Math.floor(Math.random() * this.n);
      this.round = 0;
      this.history = [];
      this.listeners = [];
      this.over = false;
    }
    // With teams, the players facing each other (0 and 2, 1 and 3) are partners.
    mates(a, b) { return a === b || (!!this.o.teams && a % 2 === b % 2); }
    on(fn) { this.listeners.push(fn); }
    emit(type, data = {}) { const ev = { type, ...data }; this.listeners.forEach(f => f(ev)); }

    newRound() {
      this.round++;
      this.dealer = (this.dealer + 1) % this.n;
      this.stock = shuffle(makeDeck());
      this.discardPile = [];
      this.melds = [];
      this.meldSeq = 1;
      this.players.forEach(p => { p.hand = []; p.down = false; p.staged = []; });
      for (let i = 0; i < 14; i++) this.players.forEach(p => p.hand.push(this.stock.pop()));
      this.turn = (this.dealer + 1) % this.n;
      this.players[this.turn].hand.push(this.stock.pop()); // first player starts with 15 and only discards
      this.phase = 'play';
      this.firstTurn = true;
      this.startTurnState();
      this.roundOver = false;
      this.emit('round', { round: this.round });
    }
    startTurnState() {
      const p = this.players[this.turn];
      this.mustUse = null;
      this.wasDown = p.down;
      this.actedThisTurn = false;
    }
    cur() { return this.players[this.turn]; }
    err(msg) { const e = new Error(msg); e.code = msg; throw e; }
    check(pi, phase) {
      if (this.roundOver) this.err('roundOver');
      if (pi !== this.turn) this.err('notYourTurn');
      if (phase && this.phase !== phase) this.err(phase === 'draw' ? 'drawFirst' : 'alreadyDrew');
    }
    refillStock() {
      if (this.stock.length) return;
      const top = this.discardPile.pop();
      this.stock = shuffle(this.discardPile);
      this.discardPile = top ? [top] : [];
      this.emit('reshuffle');
    }
    draw(pi) {
      this.check(pi, 'draw');
      this.refillStock();
      if (!this.stock.length) { this.endRound(null); return null; }
      const c = this.stock.pop();
      this.cur().hand.push(c);
      this.phase = 'play';
      this.emit('draw', { p: pi, card: c });
      return c;
    }
    takeDiscard(pi) {
      this.check(pi, 'draw');
      if (!this.discardPile.length) this.err('noDiscard');
      const c = this.discardPile.pop();
      this.cur().hand.push(c);
      this.mustUse = c.id;
      this.phase = 'play';
      this.emit('take', { p: pi, card: c });
      return c;
    }
    undoTake(pi) {
      this.check(pi, 'play');
      const p = this.cur();
      if (this.mustUse == null) this.err('cantUndo');
      if (p.staged.length) this.cancelStaged(pi); // otherwise the player could get stuck
      const i = p.hand.findIndex(c => c.id === this.mustUse);
      if (i < 0) this.err('cantUndo');
      this.discardPile.push(p.hand.splice(i, 1)[0]);
      this.mustUse = null;
      this.phase = 'draw';
      this.emit('untake', { p: pi });
    }
    pullFromHand(p, ids) {
      const cards = ids.map(id => p.hand.find(c => c.id === id));
      if (cards.some(c => !c)) this.err('badCards');
      return cards;
    }
    removeFromHand(p, ids) { p.hand = p.hand.filter(c => !ids.includes(c.id)); }

    // Make a new meld from cards in hand. If the player is not down yet it is "staged" until they confirm.
    meld(pi, ids) {
      this.check(pi, 'play');
      const p = this.cur();
      const cards = this.pullFromHand(p, ids);
      const m = analyzeMeld(cards);
      if (!m) this.err('invalidMeld');
      this.removeFromHand(p, ids);
      this.actedThisTurn = true;
      if (!p.down) {
        p.staged.push(m);
        this.emit('stage', { p: pi, meld: m });
        return m;
      }
      const tm = { id: this.meldSeq++, owner: pi, ...m };
      this.melds.push(tm);
      this.emit('meld', { p: pi, meld: tm });
      this.afterAction(pi);
      return tm;
    }
    stagedPoints(pi) { return this.players[pi].staged.reduce((t, m) => t + m.points, 0); }
    cancelStaged(pi) {
      const p = this.players[pi];
      p.staged.forEach(m => p.hand.push(...m.cards));
      p.staged = [];
      if (!p.down) this.actedThisTurn = false;
      this.emit('unstage', { p: pi });
    }
    confirmDown(pi) {
      this.check(pi, 'play');
      const p = this.cur();
      if (p.down || !p.staged.length) this.err('nothingStaged');
      const pts = this.stagedPoints(pi);
      if (pts < this.o.openReq) this.err('notEnough');
      if (this.mustUse != null && p.hand.some(c => c.id === this.mustUse)) this.err('mustUseTaken');
      p.staged.forEach(m => this.melds.push({ id: this.meldSeq++, owner: pi, ...m }));
      p.staged = [];
      p.down = true;
      this.emit('down', { p: pi, points: pts });
      this.afterAction(pi);
    }
    canLayOff(meldId, cards) {
      const tm = this.melds.find(m => m.id === meldId);
      return tm ? analyzeMeld([...tm.cards, ...cards]) : null;
    }
    layOff(pi, ids, meldId) {
      this.check(pi, 'play');
      const p = this.cur();
      if (!p.down) this.err('needDown');
      const cards = this.pullFromHand(p, ids);
      const tm = this.melds.find(m => m.id === meldId);
      if (!tm) this.err('badMeld');
      const m = analyzeMeld([...tm.cards, ...cards]);
      if (!m || m.type !== tm.type) this.err('cantAdd');
      Object.assign(tm, m);
      this.removeFromHand(p, ids);
      this.actedThisTurn = true;
      this.emit('layoff', { p: pi, meld: tm, cards });
      this.afterAction(pi);
    }
    // Swap a real card from hand for the joker it stands for on the table.
    swapOptions(meldId, card) {
      const tm = this.melds.find(m => m.id === meldId);
      if (!tm || card.j) return null;
      for (let i = 0; i < tm.cards.length; i++) {
        if (!tm.cards[i].j) continue;
        const rep = tm.reps[i];
        if (rep.s !== card.s || (rep.r % 13) !== (card.r % 13)) continue;
        const nc = [...tm.cards]; nc[i] = card;
        const m = analyzeMeld(nc);
        if (m && m.type === tm.type) return { index: i, meld: m, joker: tm.cards[i] };
      }
      return null;
    }
    swapJoker(pi, cardId, meldId) {
      this.check(pi, 'play');
      const p = this.cur();
      if (!p.down) this.err('needDown');
      const [card] = this.pullFromHand(p, [cardId]);
      const opt = this.swapOptions(meldId, card);
      if (!opt) this.err('cantSwap');
      const tm = this.melds.find(m => m.id === meldId);
      Object.assign(tm, opt.meld);
      this.removeFromHand(p, [cardId]);
      p.hand.push(opt.joker);
      this.actedThisTurn = true;
      this.emit('swap', { p: pi, meld: tm, card, joker: opt.joker });
    }
    discard(pi, cardId) {
      this.check(pi, 'play');
      const p = this.cur();
      if (p.staged.length) this.err('confirmOrCancel');
      if (this.mustUse != null && p.hand.some(c => c.id === this.mustUse)) this.err('mustUseTaken');
      const [card] = this.pullFromHand(p, [cardId]);
      this.removeFromHand(p, [cardId]);
      this.discardPile.push(card);
      this.firstTurn = false;
      this.emit('discard', { p: pi, card });
      if (!p.hand.length) return this.endRound(pi);
      this.turn = (this.turn + 1) % this.n;
      this.phase = 'draw';
      this.startTurnState();
      this.emit('turn', { p: this.turn });
    }
    afterAction(pi) {
      if (!this.players[pi].hand.length) this.endRound(pi);
    }
    endRound(winner) {
      this.roundOver = true;
      this.players.forEach((p, i) => { if (p.staged.length) this.cancelStaged(i); });
      const hareeg = winner != null && !this.wasDown;
      const mult = hareeg ? 2 : 1;
      const rows = this.players.map((p, i) => {
        let pts = 0;
        if (winner == null || !this.mates(i, winner)) pts = (p.down ? p.hand.reduce((t, c) => t + handVal(c), 0) : this.o.neverDown) * mult;
        return { name: p.name, pts, total: 0, down: p.down, left: p.hand.length };
      });
      // Alone you carry your own points. Partners share one total.
      rows.forEach((r, i) => { r.total = this.players[i].score + rows.reduce((t, x, j) => t + (this.mates(i, j) ? x.pts : 0), 0); });
      rows.forEach((r, i) => { this.players[i].score = r.total; });
      this.history.push({ round: this.round, winner, hareeg, rows });
      const maxScore = Math.max(...this.players.map(p => p.score));
      if (maxScore >= this.o.limit) {
        this.over = true;
        const min = Math.min(...this.players.map(p => p.score));
        this.champion = this.players.findIndex(p => p.score === min);
      }
      this.emit('roundEnd', { winner, hareeg, rows, over: this.over, champion: this.champion });
    }

    // ---------- online play ----------
    // Everything seat k is allowed to see, turned so that k sits in seat 0. Other hands are only a number of blank cards.
    view(k) {
      const n = this.n, r = p => (p == null ? p : (p - k + n) % n), blank = m => Array.from({ length: m }, () => ({ id: 0 })), order = this.players.map((_, i) => (i + k) % n);
      return { o: { ...this.o, players: [] }, n, dealer: r(this.dealer), round: this.round, over: this.over, champion: r(this.champion), roundOver: this.roundOver, history: this.history.map(h => this.turned(h, k)),
        players: order.map((a, i) => { const p = this.players[a], q = { score: p.score, down: p.down, name: p.name }; return i ? { ...q, hand: blank(p.hand.length + p.staged.reduce((t, m) => t + m.cards.length, 0)), staged: [] } : { ...q, hand: p.hand, staged: p.staged }; }),
        stock: blank(this.stock.length), discardPile: this.discardPile, melds: this.melds.map(m => ({ ...m, owner: r(m.owner) })), meldSeq: this.meldSeq, turn: r(this.turn), phase: this.phase, firstTurn: this.firstTurn,
        mustUse: this.turn === k ? this.mustUse : null, wasDown: this.wasDown, actedThisTurn: this.actedThisTurn };
    }
    turned(e, k) {
      const n = this.n, t = { ...e }, r = p => (p - k + n) % n;
      if (e.type === 'draw' && e.p !== k) delete t.card;
      if ((e.type === 'stage' || e.type === 'unstage') && e.p !== k) return null;
      for (const f of ['p', 'winner', 'champion']) if (t[f] != null) t[f] = r(t[f]);
      if (t.meld && t.meld.owner != null) t.meld = { ...t.meld, owner: r(t.meld.owner) };
      if (t.rows) t.rows = t.rows.map((_, i) => t.rows[(i + k) % n]);
      return t;
    }
    dump() { const d = { ...this }; delete d.listeners; return d; }
    static load(d) { const c = JSON.parse(JSON.stringify(d)); return Object.assign(new HareegGame({ ...c.o, players: c.players }), c); }

    // ---------- computer player ----------
    // Does one action for the current computer player. Returns a short description.
    botStep() {
      const pi = this.turn, p = this.cur(), level = this.o.level;
      if (this.phase === 'draw') {
        const top = this.discardPile[this.discardPile.length - 1];
        if (top && level !== 'easy' && this.botWantsDiscard(p, top)) { this.takeDiscard(pi); return 'take'; }
        this.draw(pi); return 'draw';
      }
      if (!p.down) {
        const best = findBestMelds(p.hand);
        const holdOut = this.wantsHareeg(p, best);
        const mustOk = this.mustUse == null || best.melds.some(m => m.some(c => c.id === this.mustUse));
        if (best.points >= this.o.openReq && mustOk && !holdOut) {
          best.melds.forEach(m => this.meld(pi, m.map(c => c.id)));
          this.confirmDown(pi);
          return 'down';
        }
        if (this.mustUse != null) this.mustUse = null; // safety: never get stuck
        return this.botDiscard(p);
      }
      // already down: put out melds, then add to table melds
      const best = findBestMelds(p.hand);
      if (best.melds.length) {
        this.meld(pi, best.melds[0].map(c => c.id));
        return 'meld';
      }
      for (const c of p.hand) {
        if (c.j && p.hand.length > 2 && level !== 'easy') continue; // hold jokers for own melds
        for (const tm of this.melds) {
          const m = analyzeMeld([...tm.cards, c]);
          if (m && m.type === tm.type) { this.layOff(pi, [c.id], tm.id); return 'layoff'; }
        }
      }
      if (level === 'hard' || level === 'master') {
        for (const c of p.hand) for (const tm of this.melds) {
          if (this.swapOptions(tm.id, c)) { this.swapJoker(pi, c.id, tm.id); return 'swap'; }
        }
      }
      if (this.roundOver) return 'out';
      if (this.mustUse != null) this.mustUse = null;
      return this.botDiscard(p);
    }
    botWantsDiscard(p, top) {
      const withTop = [...p.hand, top];
      if (p.down) {
        if (this.melds.some(tm => { const m = analyzeMeld([...tm.cards, top]); return m && m.type === tm.type; })) return true;
        const b = findBestMelds(withTop, 15000);
        return b.melds.some(m => m.includes(top));
      }
      const b = findBestMelds(withTop, 15000);
      return b.points >= this.o.openReq && b.melds.some(m => m.includes(top));
    }
    // A gambler who could go down keeps waiting for a full Hareeg while the table still looks safe.
    wantsHareeg(p, best) {
      if (p.trait !== 'gambler' || this.mustUse != null || this.o.level === 'easy') return false;
      const left = p.hand.length - best.count;
      const danger = this.players.some((q, i) => !this.mates(i, this.turn) && q.hand.length <= 7);
      return left > 1 && left <= 4 && !danger && this.stock.length > 30;
    }
    // Every card this player has not seen, grouped by kind, with how many copies are left.
    unseenKinds(pi) {
      const m = new Map();
      for (const s of SUITS) for (let r = 1; r <= 13; r++) m.set(r + s, { card: { id: -1, r, s }, n: 2 });
      m.set('J', { card: { id: -1, j: true }, n: 4 });
      const p = this.players[pi];
      const seen = [...p.hand, ...p.staged.flatMap(x => x.cards), ...this.discardPile, ...this.melds.flatMap(x => x.cards)];
      for (const c of seen) m.get(c.j ? 'J' : c.r + c.s).n--;
      return [...m.values()].filter(x => x.n > 0);
    }
    // Chance (0..1) that the next card from the stock grows this hand's melds, or fits the table once down.
    drawOdds(pi, hand = this.players[pi].hand) {
      const kinds = this.unseenKinds(pi), down = this.players[pi].down;
      const base = findBestMelds(hand, 3000).count;
      let good = 0, all = 0;
      for (const { card, n } of kinds) {
        all += n;
        if (card.j) { good += n; continue; }
        const near = hand.some(o => o.j || o.r === card.r || (o.s === card.s && (Math.abs(o.r - card.r) <= 2 || o.r === 1 && card.r >= 12 || card.r === 1 && o.r >= 12)));
        if (near && findBestMelds([...hand, card], 3000).count > base) good += n;
        else if (down && this.fitsTable(card)) good += n;
      }
      return all ? good / all : 0;
    }
    fitsTable(c) { return this.melds.some(tm => { const m = analyzeMeld([...tm.cards, c]); return m && m.type === tm.type; }); }
    // Among the few best throw-away cards, prefer the one that leaves the most helpful draws.
    rankByOuts(pi, scored) {
      const hand = this.players[pi].hand;
      const top = scored.slice(0, 4).filter(x => x.k - scored[0].k < 9);
      top.forEach(x => { x.odds = this.drawOdds(pi, hand.filter(c => c !== x.c)); x.v = x.odds * 60 - x.k; });
      return top.sort((a, b) => b.v - a.v);
    }
    // Before going down the penalty is flat, so what matters is reaching the opening points.
    // Imagine the next few draws many times and keep the hand that gets there most often.
    rankByFuture(pi, hand, worlds = 40, draws = 4) {
      const bag = this.unseenKinds(pi).flatMap(({ card, n }) => Array(n).fill(card)), req = this.o.openReq;
      const anyDown = this.players.some((q, i) => i !== pi && q.down);
      const futures = Array.from({ length: worlds }, () => Array.from({ length: draws }, () => bag[Math.floor(Math.random() * bag.length)]));
      const seen = new Set(), list = [];
      for (const c of hand) {
        if (c.j || c.id === this.mustUse || seen.has(c.r + c.s)) continue;
        seen.add(c.r + c.s);
        list.push({ c, k: this.keepScore(c, hand) + VAL(c.r) * 0.9 });
      }
      list.sort((a, b) => a.k - b.k);
      const top = list.slice(0, 7);
      for (const x of top) {
        const rest = hand.filter(o => o !== x.c); let v = 0;
        for (const f of futures) {
          const pts = findBestMelds([...rest, ...f], 1200).points;
          v += pts >= req ? 1 + Math.min(20, pts - req) * 0.004 : 0.55 * (pts / req) ** 2;
        }
        x.v = v / worlds - (anyDown && this.fitsTable(x.c) ? 0.05 : 0);
      }
      return top.length ? top.sort((a, b) => b.v - a.v) : hand.map(c => ({ c }));
    }
    // Advice for a human: what to do now, and why. Uses only what that player can see.
    coach(pi) {
      const p = this.players[pi], req = this.o.openReq;
      if (this.phase === 'draw') {
        const top = this.discardPile[this.discardPile.length - 1];
        if (top && this.botWantsDiscard(p, top)) return { a: 'take', cards: [top] };
        return { a: 'draw', pct: Math.round(this.drawOdds(pi) * 100) };
      }
      const pts = this.stagedPoints(pi);
      if (!p.down && pts >= req) return { a: 'confirm', cards: [], pts };
      const best = findBestMelds(p.hand);
      if (best.melds.length && (p.down || best.points + pts >= req)) return { a: p.down ? 'meld' : 'down', cards: best.melds.flat(), melds: best.melds, pts: best.points + pts, all: best.count >= p.hand.length - 1 };
      if (p.down) {
        for (const c of p.hand) for (const tm of this.melds) {
          const m = analyzeMeld([...tm.cards, c]);
          if (m && m.type === tm.type) return { a: 'lay', cards: [c], meld: tm.id };
        }
        for (const c of p.hand) for (const tm of this.melds) if (this.swapOptions(tm.id, c)) return { a: 'swap', cards: [c], meld: tm.id };
      }
      if (this.mustUse != null && p.hand.some(c => c.id === this.mustUse)) return { a: 'putback', cards: [] };
      const inMeld = new Set(best.melds.flat().map(c => c.id));
      let pool = p.hand.filter(c => !inMeld.has(c.id));
      if (!pool.length) pool = [...p.hand];
      const anyDown = this.players.some((q, i) => i !== pi && q.down);
      let sc = pool.map(c => ({ c, k: this.keepScore(c, p.hand) + (anyDown && this.fitsTable(c) ? 40 : 0) })).sort((a, b) => a.k - b.k);
      if (p.down) sc = this.rankByOuts(pi, sc); else { sc = this.rankByFuture(pi, p.hand, 60); }
      const c = sc[0].c;
      const friends = this.keepScore(c, p.hand) + (c.j ? 0 : VAL(c.r) * 0.7);
      const costly = p.down && VAL(c.r) >= 10; // before going down, expensive cards are not a problem
      const why = c.j ? 'weak' : friends < 1 ? (costly ? 'lonelyHigh' : 'lonely') : (costly ? 'high' : 'weak');
      return { a: 'discard', cards: [c], why, pct: Math.round((sc[0].odds || 0) * 100) };
    }
    // How useful is a card to keep? Higher = keep.
    keepScore(card, hand) {
      if (card.j) return 1000;
      let s = 0;
      for (const o of hand) {
        if (o === card || o.j) continue;
        if (o.r === card.r && o.s !== card.s) s += 9;
        if (o.s === card.s) {
          const d = Math.abs(o.r - card.r);
          const d2 = Math.min(d, Math.abs((o.r === 1 ? 14 : o.r) - (card.r === 1 ? 14 : card.r)));
          if (d2 === 1) s += 10; else if (d2 === 2) s += 5;
        }
      }
      return s - VAL(card.r) * 0.7;
    }
    botDiscard(p) {
      const pi = this.turn;
      const best = findBestMelds(p.hand, 15000);
      const inMeld = new Set(best.melds.flat().map(c => c.id));
      let pool = p.hand.filter(c => !inMeld.has(c.id) && c.id !== this.mustUse);
      if (!pool.length) pool = p.hand.filter(c => c.id !== this.mustUse);
      if (!pool.length) pool = p.hand;
      const anyDown = this.players.some((q, i) => i !== pi && q.down);
      const fitsTable = c => this.melds.some(tm => { const m = analyzeMeld([...tm.cards, c]); return m && m.type === tm.type; });
      let scored = pool.map(c => {
        let k = this.keepScore(c, p.hand);
        if (anyDown && fitsTable(c)) k += 40; // don't feed opponents
        if (p.trait === 'careful') k -= VAL(c.r) * 0.5; // gets rid of expensive cards early
        return { c, k };
      });
      if (this.o.level === 'easy') scored = scored.map(x => ({ ...x, k: x.c.j ? 1000 : Math.random() * 20 }));
      scored.sort((a, b) => a.k - b.k);
      if (scored.length > 1 && (this.o.level === 'master' || this.o.level === 'hard')) {
        const deep = this.o.level === 'master' ? 40 : 10;
        scored = p.down ? this.rankByOuts(pi, scored) : this.rankByFuture(pi, p.hand, deep);
      }
      this.discard(pi, scored[0].c.id);
      return 'discard';
    }
  }

  const api = { analyzeMeld, findBestMelds, HareegGame, makeDeck, VAL, handVal, JOKER_PENALTY };
  if (typeof module !== 'undefined') module.exports = api; else root.HareegEngine = api;
})(this);
