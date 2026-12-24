/* كوتشينو — all the artwork: the Classic deck (kings, queens and archers of Kush, camel joker) and the six players' faces. No image files. */
const Deck = (() => {
  const RED = '#a51d24', BLACK = '#1d1a18', GOLD = '#b08d3e', GOLD2 = '#d9b562', PAPER = '#fbf7ee';
  const SUIT = {
    S: 'M0 -9.5C1.8 -5.4 8.4 -2 8.4 3.2C8.4 7.4 3.6 8 1.1 5C1.3 7.4 2.2 8.8 3.8 9.6H-3.8C-2.2 8.8 -1.3 7.4 -1.1 5C-3.6 8 -8.4 7.4 -8.4 3.2C-8.4 -2 -1.8 -5.4 0 -9.5Z',
    H: 'M0 9.4C-2.4 4.8 -9 1.6 -9 -3.8C-9 -9.2 -2.2 -10 0 -4.8C2.2 -10 9 -9.2 9 -3.8C9 1.6 2.4 4.8 0 9.4Z',
    D: 'M0 -9.8C2 -5.4 4.6 -2.4 7.4 0C4.6 2.4 2 5.4 0 9.8C-2 5.4 -4.6 2.4 -7.4 0C-4.6 -2.4 -2 -5.4 0 -9.8Z',
    C: 'M0 -9.4A4.3 4.3 0 0 1 3.7 -2.9A4.4 4.4 0 1 1 1.1 4.2C1.3 7 2.2 8.7 3.8 9.5H-3.8C-2.2 8.7 -1.3 7 -1.1 4.2A4.4 4.4 0 1 1 -3.7 -2.9A4.3 4.3 0 0 1 0 -9.4Z',
  };
  const col = s => (s === 'H' || s === 'D' ? RED : BLACK);
  const pip = (s, x, y, k = 1, flip = false, fill = col(s)) => `<path d="${SUIT[s]}" fill="${fill}" transform="translate(${x} ${y}) scale(${flip ? -k : k})"/>`;
  const suitSvg = (s, size = 22, fill) => `<svg class="suit" viewBox="-11 -11 22 22" width="${size}" height="${size}" aria-hidden="true"><path d="${SUIT[s]}" fill="${fill || (col(s) === RED ? 'var(--suit-red)' : 'var(--suit-black)')}"/></svg>`;
  const rank = r => ({ 1: 'A', 14: 'A', 11: 'J', 12: 'Q', 13: 'K' })[r] || String(r);

  const L = 33, C = 50, R = 67;
  const PIPS = {
    2: [[C, 26], [C, 116]], 3: [[C, 26], [C, 71], [C, 116]], 4: [[L, 26], [R, 26], [L, 116], [R, 116]],
    5: [[L, 26], [R, 26], [C, 71], [L, 116], [R, 116]], 6: [[L, 26], [R, 26], [L, 71], [R, 71], [L, 116], [R, 116]],
    7: [[L, 26], [R, 26], [C, 48], [L, 71], [R, 71], [L, 116], [R, 116]],
    8: [[L, 26], [R, 26], [C, 48], [L, 71], [R, 71], [C, 94], [L, 116], [R, 116]],
    9: [[L, 26], [R, 26], [L, 56], [R, 56], [C, 71], [L, 86], [R, 86], [L, 116], [R, 116]],
    10: [[L, 26], [R, 26], [C, 41], [L, 56], [R, 56], [L, 86], [R, 86], [C, 101], [L, 116], [R, 116]],
  };

  // ---------- court cards ----------
  const ROBE = { S: ['#23345f', '#31508f'], H: ['#8f1822', '#b93a3a'], D: ['#a3541c', '#cf7f2f'], C: ['#1f5138', '#35795a'] };
  const SKIN = { S: '#5b3622', H: '#7a4a2d', D: '#6a3f27', C: '#4d2d1d' };
  const LINE = '#2a1a10';
  const eyes = (y = 23.5, fem) => `<g fill="#fff"><path d="M26 ${y}q2.6 -2.6 5.4 0q-2.6 1.7 -5.4 0z"/><path d="M34.6 ${y}q2.8 -2.6 5.4 0q-2.8 1.7 -5.4 0z"/></g><circle cx="28.9" cy="${y - .3}" r="1.15" fill="${LINE}"/><circle cx="37.4" cy="${y - .3}" r="1.15" fill="${LINE}"/>
    <path d="M24.8 ${y + .2}q3.4 -3.6 6.8 -.4M34.4 ${y - .2}q3.4 -3.2 6.8 .4${fem ? `l1.8 -1M24.8 ${y + .2}l-1.8 -1` : ''}" stroke="${LINE}" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <path d="M25.6 ${y - 3.7}q2.8 -1.6 5.4 -.3M35 ${y - 4}q2.6 -1.3 5.4 .3" stroke="${LINE}" stroke-width="${fem ? .8 : 1.2}" fill="none" stroke-linecap="round"/>
    <path d="M33 ${y + .5}l-1.3 4.1q1.4 1 2.8 .1" stroke="${LINE}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".75"/>`;
  const beads = (y0, dip, n, r, f) => { let o = ''; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = 21 + t * 24; o += `<circle cx="${x.toFixed(1)}" cy="${(y0 + dip * 4 * t * (1 - t)).toFixed(1)}" r="${r}" fill="${f}"/>`; } return o; };
  function bust(r, s) {
    const [a, b] = ROBE[s], sk = SKIN[s];
    const cloak = `<path d="M2 57C4 45 16 41 25 38.5H41C50 41 62 45 64 57Z" fill="${a}" stroke="${LINE}" stroke-width=".8"/><path d="M12 57L23 39.5M54 57L43 39.5" stroke="${GOLD2}" stroke-width="1.6"/><path d="M17 57L25 40.5H41L49 57Z" fill="${b}"/>`;
    const neck = `<path d="M28.6 30H37.4V39Q33 43 28.6 39Z" fill="${sk}"/><path d="M28.6 33.5Q33 38 37.4 33.5V36Q33 40 28.6 36Z" fill="#000" opacity=".18"/>`;
    const collar = `<path d="M19.5 41Q33 56 46.5 41L41.5 37.6Q33 45.5 24.5 37.6Z" fill="${GOLD2}" stroke="${LINE}" stroke-width=".7"/>${beads(42, 5.6, 9, 1, a)}${beads(40.2, 4, 8, .7, RED)}`;
    const face = `<path d="M23.6 19C23.2 29.5 27.6 35.4 33 35.6C38.4 35.4 42.8 29.5 42.4 19C42 10 24 10 23.6 19Z" fill="${sk}" stroke="${LINE}" stroke-width=".7"/>`;
    const suitTop = (x, y, k) => `<circle cx="${x}" cy="${y}" r="${k * 11.5}" fill="${PAPER}" stroke="${GOLD}" stroke-width=".9"/>${pip(s, x, y, k)}`;
    if (r === 13) return `${cloak}
      <path d="M55 57V18" stroke="${GOLD}" stroke-width="2.4"/><path d="M55 57V18" stroke="${GOLD2}" stroke-width="1"/>${suitTop(55, 13, .6)}
      ${neck}${collar}${face}<path d="M23.6 21q-2.4 0 -1.6 4.2q.8 1.6 2.1 .8M42.4 21q2.4 0 1.6 4.2q-.8 1.6 -2.1 .8" fill="${sk}" stroke="${LINE}" stroke-width=".6"/>
      <path d="M25.8 27.6C26.4 36.5 29.6 41 33 41.2C36.4 41 39.6 36.5 40.2 27.6C38.4 30.6 36 30 33 30C30 30 27.6 30.6 25.8 27.6Z" fill="${LINE}"/>
      <path d="M30.2 31.7Q33 33.6 35.8 31.7Q33 30.4 30.2 31.7Z" fill="#a5553f"/>${eyes()}
      <path d="M22.8 18.6C21 4.5 45 4.5 43.2 18.6C38 15.4 28 15.4 22.8 18.6Z" fill="${a}" stroke="${LINE}" stroke-width=".7"/>
      <path d="M22.7 18.9C28 15.2 38 15.2 43.3 18.9L43.5 15.7C38 12 28 12 22.5 15.7Z" fill="${GOLD2}" stroke="${LINE}" stroke-width=".6"/>
      <path d="M30.6 13.5C27.6 10 32 8.6 30.2 4.6M35.4 13.5C38.4 10 34 8.6 35.8 4.6" stroke="${LINE}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M30.6 13.5C27.6 10 32 8.6 30.2 4.6M35.4 13.5C38.4 10 34 8.6 35.8 4.6" stroke="${GOLD2}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="30.2" cy="4.4" r="1.4" fill="${RED}"/><circle cx="35.8" cy="4.4" r="1.4" fill="${RED}"/>`;
    if (r === 12) return `${cloak}
      <path d="M21 17C17 28 17 38 18.6 45H25V20ZM45 17C49 28 49 38 47.4 45H41V20Z" fill="${LINE}"/>
      ${[24, 29, 34, 39].map(y => `<path d="M18.4 ${y}h6M41.6 ${y}h6" stroke="${GOLD2}" stroke-width="1.1"/>`).join('')}
      ${neck}${collar}${face}${eyes(23.8, true)}<path d="M30 30.4Q31.8 29 33 29.9Q34.2 29 36 30.4Q33 33.2 30 30.4Z" fill="#b3262e"/>
      <circle cx="26.6" cy="28.6" r="1.5" fill="#c9674e" opacity=".45"/><circle cx="39.4" cy="28.6" r="1.5" fill="#c9674e" opacity=".45"/>
      <path d="M22.4 20C20 3 46 3 43.6 20C39 13.6 27 13.6 22.4 20Z" fill="${LINE}"/>
      <path d="M22.8 17.8C28 11.6 38 11.6 43.2 17.8L42.8 14.6C38 9 28 9 23.2 14.6Z" fill="${GOLD2}" stroke="${LINE}" stroke-width=".5"/><circle cx="33" cy="12" r="1.9" fill="${RED}" stroke="${LINE}" stroke-width=".5"/>
      <path d="M29.6 8.6C27 5 27.4 1.6 29.4 -1C32 1.6 32.2 5 31.6 8.4ZM36.4 8.6C39 5 38.6 1.6 36.6 -1C34 1.6 33.8 5 34.4 8.4Z" fill="${b}" stroke="${GOLD2}" stroke-width=".7"/>
      <circle cx="22.2" cy="30.6" r="2.4" fill="none" stroke="${GOLD2}" stroke-width="1.2"/><circle cx="43.8" cy="30.6" r="2.4" fill="none" stroke="${GOLD2}" stroke-width="1.2"/>
      <path d="M11 57C11 44 10 36 11 26" stroke="#4f7a3a" stroke-width="1.5" fill="none"/><path d="M11 42q-6 -1 -7 -6q6 0 7 6z" fill="#4f7a3a"/>${suitTop(11, 17, .6)}`;
    return `<path d="M54 2C66 18 66 42 54 60" fill="none" stroke="#6b4423" stroke-width="2.6"/><path d="M54 2C66 18 66 42 54 60" fill="none" stroke="${GOLD2}" stroke-width=".7"/><path d="M54 2V60" stroke="${LINE}" stroke-width=".5"/>
      ${cloak}<path d="M8 57L40 38.6L45 40.4L17 57Z" fill="#6b4423" stroke="${LINE}" stroke-width=".6"/>${[14, 22, 30, 38].map(x => `<circle cx="${x + 2}" cy="${55.6 - (x - 14) * .57}" r=".9" fill="${GOLD2}"/>`).join('')}
      <path d="M8 40L12 22M12.6 40L15.6 23" stroke="#6b4423" stroke-width="1"/><path d="M10.6 24L12.6 17L14.4 24.4ZM14.4 24.6L16.4 18L18 25Z" fill="${a}" stroke="${LINE}" stroke-width=".4"/>
      ${neck}<path d="M23 40Q33 48 43 40" stroke="${GOLD2}" stroke-width="1.8" fill="none"/>${pip(s, 33, 47.6, .34, false, GOLD2)}
      ${face}<path d="M23.6 21q-2.4 0 -1.6 4.2q.8 1.6 2.1 .8M42.4 21q2.4 0 1.6 4.2q-.8 1.6 -2.1 .8" fill="${sk}" stroke="${LINE}" stroke-width=".6"/>
      ${eyes()}<path d="M29.8 30.6Q33 33.4 36.4 30.2" stroke="#3a1a12" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M23 18.4C20.6 5.4 45.4 5.4 43 18.4C41 13.4 25 13.4 23 18.4Z" fill="${LINE}"/>
      <path d="M22.9 18.2C28 13.6 38 13.6 43.1 18.2L43 15.2C38 11 28 11 23 15.2Z" fill="${b}" stroke="${GOLD2}" stroke-width=".7"/>
      <path d="M39.6 13.4C40 5 45.4 .6 51 1.8C50.6 8.4 46.4 12.4 40.6 14.4Z" fill="${PAPER}" stroke="${LINE}" stroke-width=".6"/><path d="M40.2 13.8Q44 7 50 2.6" stroke="${LINE}" stroke-width=".5" fill="none"/>`;
  }
  function court(r, s) {
    const f = s === 'H' || s === 'C' ? ' transform="matrix(-1 0 0 1 66 0)"' : '';
    const half = `<svg x="17" y="13" width="66" height="58" viewBox="0 -1 66 58"><rect y="-1" width="66" height="58" fill="#f3e7cb"/>${[...Array(9)].map((_, i) => `<path d="M${i * 11 - 20} 57L${i * 11 + 9} -1" stroke="${GOLD}" stroke-width=".5" opacity=".35"/>`).join('')}<g${f}>${bust(r, s)}</g></svg>`;
    return `${half}<g transform="rotate(180 50 71)">${half}</g><path d="M17 71H83" stroke="${GOLD}" stroke-width="1.6"/><path d="M17 71H83" stroke="${PAPER}" stroke-width=".5"/>
      <rect x="17" y="13" width="66" height="116" fill="none" stroke="${GOLD}" stroke-width="1.3"/><rect x="15.2" y="11.2" width="69.6" height="119.6" fill="none" stroke="${col(s)}" stroke-width=".5"/>`;
  }
  function ace(s) {
    const k = s === 'S' ? 3.5 : 2.7;
    const rays = [...Array(24)].map((_, i) => `<path d="M50 ${s === 'S' ? 27 : 34}V${s === 'S' ? 31 : 38}" stroke="${GOLD}" stroke-width="1" transform="rotate(${i * 15} 50 71)"/>`).join('');
    return `<circle cx="50" cy="71" r="${s === 'S' ? 39 : 32}" fill="none" stroke="${GOLD}" stroke-width=".7"/>${rays}${pip(s, 50, 71, k)}${s === 'S' ? pip('S', 50, 70, 2.5, false, GOLD2) + pip('S', 50, 70, 2.25, false, BLACK) + `<path d="M50 56L60 74H40Z" fill="none" stroke="${GOLD2}" stroke-width="1"/><path d="M50 62L56 74H44Z" fill="${GOLD2}"/>` : pip(s, 50, 71, k * .55, false, GOLD2) + pip(s, 50, 71, k * .42)}`;
  }
  const joker = `<g transform="translate(9 14)"><circle cx="41" cy="57" r="38" fill="#f3e2bd"/><circle cx="41" cy="57" r="38" fill="none" stroke="${GOLD}" stroke-width="1"/>
    <path d="M14 100C10 82 30 78 27 58C25 46 32 38 43 37C55 36 65 42 67 49.5C69 56 63 60.5 56 59.5C49 58.5 46 60 45 65C43.5 77 49 88 48 100Z" fill="#c8965a" stroke="${LINE}" stroke-width="1.2"/>
    <path d="M45 65C43.5 77 49 88 48 100H40C41 88 36 74 40 62Z" fill="#000" opacity=".12"/>
    <path d="M53 55.4Q60 59 66 54" stroke="${LINE}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M62.6 47.5q1.6 -.4 2 1.2" stroke="${LINE}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="47.6" cy="46" rx="3.6" ry="3" fill="#fff" stroke="${LINE}" stroke-width=".7"/><circle cx="48.8" cy="46.6" r="1.5" fill="${LINE}"/><path d="M43.6 45.4Q47.4 41.6 51.4 45Z" fill="#a87840" stroke="${LINE}" stroke-width=".7"/><path d="M50.6 44.6l2 -1.2M49 43.8l1.4 -1.6" stroke="${LINE}" stroke-width=".8"/>
    <path d="M31 42C25 32 15 31 8 41C7 24 22 16 34 27Z" fill="${RED}" stroke="${LINE}" stroke-width="1"/><path d="M51 34C58 26 70 27 74 38C67 34 60 36 53 40Z" fill="#1f5138" stroke="${LINE}" stroke-width="1"/>
    <path d="M32 29C31 14 43 3 58 9C49 14 50 24 53 36Z" fill="${GOLD2}" stroke="${LINE}" stroke-width="1"/>
    <path d="M30 43C33 34 46 30 54 39L53 34.6C45 26 32 29 29.4 38.6Z" fill="${RED}" stroke="${LINE}" stroke-width="1"/>
    ${[[8, 42], [58.6, 9.6], [74, 39.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${GOLD2}" stroke="${LINE}" stroke-width=".8"/><path d="M${x - 1.6} ${y + .6}h3.2" stroke="${LINE}" stroke-width=".7"/>`).join('')}
    <path d="M12 92l6 -7l4 6l6 -7l4 7l6 -6l4 7l6 -5l3 7l-2 8H11z" fill="${RED}" stroke="${LINE}" stroke-width="1"/><path d="M11 100h39" stroke="${GOLD2}" stroke-width="2"/></g>`;

  function face(c) {
    if (c.j) {
      const w = `<text x="10" y="15" class="jk" transform="rotate(90 10 15)" dy="3">JOKER</text>`;
      return `<svg viewBox="0 0 100 142" aria-hidden="true"><g fill="${RED}">${w}<g transform="rotate(180 50 71)">${w}</g></g>${joker}<g class="big"><path d="M0 0H34V40H0Z" fill="${PAPER}"/><path d="M18 5L22.2 15.6L33 16.4L24.6 23.4L27.4 34L18 28L8.6 34L11.4 23.4L3 16.4L13.8 15.6Z" fill="${RED}"/></g></svg>`;
    }
    const r = c.r === 14 ? 1 : c.r, s = c.s, t = rank(r), ten = t === '10';
    const ix = `<g class="reg"><text x="8.4" y="18" class="ix"${ten ? ' textLength="12" lengthAdjust="spacingAndGlyphs"' : ''}>${t}</text>${pip(s, 8.4, 27, .52)}</g>`;
    const bx = `<g class="big"><path d="M1 1H34V${r > 10 ? 58 : 60}H1Z" fill="${PAPER}"/><text x="18" y="31" class="ixb"${ten ? ' textLength="30" lengthAdjust="spacingAndGlyphs"' : ''}>${t}</text>${pip(s, 18, 47, 1.15)}</g>`;
    let mid, small = '';
    if (r === 1) mid = ace(s);
    else if (r > 10) mid = court(r, s);
    else { mid = `<g class="reg">${PIPS[r].map(([x, y]) => pip(s, x, y, .92, y > 71)).join('')}</g>`; small = `<g class="big">${pip(s, 60, 94, 3)}</g>`; }
    return `<svg viewBox="0 0 100 142" aria-hidden="true" fill="${col(s)}">${mid}${small}${ix}<g transform="rotate(180 50 71)">${ix}</g>${bx}</svg>`;
  }

  // ---------- the six players ----------
  // style: how they play. voice: which lines they like. f: woman (for Arabic grammar)
  const PEOPLE = [
    { id: 'hamid', ar: 'حامد', en: 'Hamid', trait: 'gambler', bold: .8, bio: { ar: 'مغامر: بيسمّي عالي وبيستنى الحريق', en: 'Gambler: bids high, waits for the Hareeg' } },
    { id: 'amna', ar: 'آمنة', en: 'Amna', f: 1, trait: 'careful', bold: -.3, bio: { ar: 'حسّابة: ما بتخلّي ورقة غالية في يدها', en: 'Careful: never keeps expensive cards' } },
    { id: 'babiker', ar: 'بابكر', en: 'Babiker', trait: 'careful', bold: -.5, bio: { ar: 'الحاج الهادي: ما بيستعجل أبداً', en: 'Calm elder: never in a hurry' } },
    { id: 'awadiya', ar: 'عوضية', en: 'Awadiya', f: 1, trait: 'gambler', bold: .5, bio: { ar: 'ست الشاي: كلامها كتير وحريقها أكتر', en: 'The tea lady: talks a lot, burns a lot' } },
    { id: 'mustafa', ar: 'مصطفى', en: 'Mustafa', trait: '', bold: .4, bio: { ar: 'شبابي: واثق من نفسو زيادة', en: 'Young and a little too confident' } },
    { id: 'noon', ar: 'نون', en: 'Noon', f: 1, trait: '', bold: 0, bio: { ar: 'ذكية وساكتة، وبتضحك لمن تكسب', en: 'Quiet and clever, smiles when winning' } },
  ];
  const K = '#24160e';
  function portrait(p) {
    const sk = { hamid: '#6f4429', amna: '#8a5836', babiker: '#5a3622', awadiya: '#6b4028', mustafa: '#7c4c2e', noon: '#94603c' }[p.id];
    const bg = { hamid: '#40617a', amna: '#7a4a3a', babiker: '#4d6248', awadiya: '#8a6a34', mustafa: '#3f5563', noon: '#7d4452' }[p.id];
    const head = `<path d="M26 36C25 54 32 63 40 63.5C48 63 55 54 54 36C53 20 27 20 26 36Z" fill="${sk}"/>`;
    const ears = `<path d="M26 38q-4 0 -3 6q1.4 4 4 2.6M54 38q4 0 3 6q-1.4 4 -4 2.6" fill="${sk}"/>`;
    const neck = `<path d="M34 58H46V70H34Z" fill="${sk}"/><path d="M34 61Q40 67 46 61V65Q40 70 34 65Z" fill="#000" opacity=".2"/>`;
    const brow = `<g class="brows" stroke="${p.id === 'babiker' ? '#e9e4da' : K}" stroke-width="${p.f ? 1.3 : 2}" fill="none" stroke-linecap="round"><path class="bl" d="M29.5 36.5q3.6 -2.6 7 -.8"/><path class="br" d="M43.5 35.7q3.4 -1.8 7 .8"/></g>`;
    const eye = `<g class="eyes"><ellipse cx="33.4" cy="41.5" rx="3.3" ry="2.7" fill="#fff"/><ellipse cx="46.6" cy="41.5" rx="3.3" ry="2.7" fill="#fff"/><g class="pupils"><circle cx="33.4" cy="41.6" r="1.7" fill="${K}"/><circle cx="46.6" cy="41.6" r="1.7" fill="${K}"/></g>${p.f ? `<path d="M29.6 41.2q3.6 -4.4 7.4 -.6M50.4 41.2q-3.6 -4.4 -7.4 -.6" stroke="${K}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : ''}</g>`;
    const nose = `<path d="M40 42.5l-2 6q2 1.5 4 0" stroke="#000" stroke-opacity=".35" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    const lip = p.f ? '#a8323c' : '#4a1f16';
    const mouth = `<g class="mouths" fill="none" stroke="${lip}" stroke-width="1.9" stroke-linecap="round"><path class="m-flat" d="M35.5 54.5q4.5 1.6 9 0"/><path class="m-happy" d="M33.5 52.6q6.5 8.6 13 0z" fill="#fff"/><path class="m-sad" d="M35 56.6q5 -4.4 10 0"/><path class="m-think" d="M37 55q3.4 -1 6.4 .6"/><ellipse class="m-shock" cx="40" cy="55" rx="3" ry="3.8" fill="#3a120d"/></g>`;
    const top = {
      hamid: `<path d="M8 82C10 70 24 66 34 64L40 72L46 64C56 66 70 70 72 82Z" fill="#f4efe4"/><path d="M37 68V82M43 68V82" stroke="#cfc7b4" stroke-width="1"/>`,
      amna: `<path d="M6 82C8 68 20 64 30 60L40 70L50 60C60 64 72 68 74 82Z" fill="#d9762b"/>`,
      babiker: `<path d="M8 82C10 70 24 66 34 64L40 71L46 64C56 66 70 70 72 82Z" fill="#e9e3d2"/>`,
      awadiya: `<path d="M6 82C8 68 20 64 30 60L40 70L50 60C60 64 72 68 74 82Z" fill="#2f7a63"/>`,
      mustafa: `<path d="M8 82C10 70 24 67 33 65Q40 72 47 65C56 67 70 70 72 82Z" fill="#c23b34"/><path d="M33 65Q40 73 47 65" stroke="#f4efe4" stroke-width="2.4" fill="none"/>`,
      noon: `<path d="M8 82C10 70 24 67 33 65Q40 72 47 65C56 67 70 70 72 82Z" fill="#e4b84a"/><path d="M33 65Q40 72 47 65" stroke="#fff" stroke-width="1.6" fill="none"/>`,
    }[p.id];
    const backHair = {
      amna: `<path d="M18 74C10 44 18 14 40 13C62 14 70 44 62 74Z" fill="#c4631d"/>`,
      awadiya: `<path d="M18 74C10 44 18 14 40 13C62 14 70 44 62 74Z" fill="#256350"/>`,
      noon: `<circle cx="22" cy="22" r="10" fill="${K}"/><circle cx="58" cy="22" r="10" fill="${K}"/><path d="M24 44C18 18 62 18 56 44Z" fill="${K}"/>`,
    }[p.id] || '';
    const over = {
      hamid: `<path d="M30 50.6q5 -2.6 10 -.2q5 -2.4 10 .2q-4.6 2.6 -10 1q-5.4 1.6 -10 -1z" fill="${K}"/>
        <path d="M20 33C15 14 34 5 46 8C62 10 66 24 60 34C50 27 30 27 20 33Z" fill="#fbf8f0"/><path d="M21 31C28 20 46 14 61 27M19 25C28 13 44 9 57 15M24 33C34 23 50 22 60 32" stroke="#d3cbb8" stroke-width="1.5" fill="none"/><path d="M57 14q8 -4 10 3q-3 5 -8 5" fill="#fbf8f0" stroke="#d3cbb8" stroke-width="1"/>`,
      amna: `<path d="M24 40C22 22 30 17 40 17C50 17 58 22 56 40C53 29 48 26 40 26C32 26 27 29 24 40Z" fill="#e88a3c"/><path d="M27 34C29 26 34 24 41 24.5" stroke="${K}" stroke-width="3" fill="none"/><path d="M24 40C22 22 30 17 40 17C50 17 58 22 56 40" stroke="#ffd08a" stroke-width="1.6" fill="none"/><path d="M24 40C22 54 28 64 40 71C30 72 18 66 18 50Z" fill="#e88a3c"/><path d="M56 40C58 54 52 64 40 71C50 72 62 66 62 50Z" fill="#d9762b"/><circle cx="48.6" cy="48.4" r="1" fill="#e9c46a"/>`,
      babiker: `<path d="M26.4 46C26 62 33 72 40 72.6C47 72 54 62 53.6 46C51 52 47 50 40 50C33 50 29 52 26.4 46Z" fill="#efeae0"/><g transform="translate(0 1)"><path d="M35 54.6q5 2.6 10 0" stroke="#4a1f16" stroke-width="1.8" fill="none" stroke-linecap="round" class="keep"/></g>
        <path d="M25.6 33C23 17 57 17 54.4 33C48 28 32 28 25.6 33Z" fill="#fbf8f0"/><path d="M27 27q13 -6 26 0M29.6 23q10.4 -5 20.8 0" stroke="#c9b98f" stroke-width="1.2" stroke-dasharray="2 1.6" fill="none"/><g fill="none" stroke="#c9a24a" stroke-width="1.3"><circle cx="33" cy="42" r="5.4"/><circle cx="47" cy="42" r="5.4"/><path d="M38.4 41.4q1.6 -1.2 3.2 0"/></g>`,
      awadiya: `<path d="M24 42C21 22 30 16 40 16C50 16 59 22 56 42C53 31 48 28 40 28C32 28 27 31 24 42Z" fill="#3b9379"/><path d="M27.6 35C30 29 35 27 40 27.4" stroke="#77706a" stroke-width="2.6" fill="none"/><path d="M24 42C21 22 30 16 40 16C50 16 59 22 56 42" stroke="#f0cf7a" stroke-width="1.8" stroke-dasharray="3 2" fill="none"/><path d="M24 42C22 56 28 65 40 71C30 73 18 67 18 51Z" fill="#3b9379"/><path d="M56 42C58 56 52 65 40 71C50 73 62 67 62 51Z" fill="#2f7a63"/><circle cx="30.6" cy="49.6" r="2.4" fill="#c9674e" opacity=".5"/><circle cx="49.4" cy="49.6" r="2.4" fill="#c9674e" opacity=".5"/>`,
      mustafa: `<path d="M25.6 36C21 13 59 13 54.4 36C53.4 29 50 27 40 27C30 27 26.6 29 25.6 36Z" fill="${K}"/><path d="M26.4 45C27 58 34 64.6 40 65C46 64.6 53 58 53.6 45C52 54 48 58.8 40 58.8C32 58.8 28 54 26.4 45Z" fill="${K}" opacity=".75"/><path d="M20 38C16 10 64 10 60 38" stroke="#e8e2d4" stroke-width="2.6" fill="none"/><rect x="17" y="35" width="6" height="12" rx="3" fill="#c23b34"/><rect x="57" y="35" width="6" height="12" rx="3" fill="#c23b34"/>`,
      noon: `<path d="M25.6 37C22 20 58 20 54.4 37C51 29 47 28.6 40 25.4C33 28.6 29 29 25.6 37Z" fill="${K}"/><circle cx="24" cy="50" r="2.6" fill="none" stroke="#e9c46a" stroke-width="1.4"/><circle cx="56" cy="50" r="2.6" fill="none" stroke="#e9c46a" stroke-width="1.4"/><circle cx="31" cy="49.4" r="2.2" fill="#c9674e" opacity=".45"/><circle cx="49" cy="49.4" r="2.2" fill="#c9674e" opacity=".45"/><path d="M16 20h12M52 20h12" stroke="#e4b84a" stroke-width="2.4"/>`,
    }[p.id];
    return `<svg class="face" data-mood="flat" viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="${bg}"/><circle cx="40" cy="36" r="34" fill="#fff" opacity=".07"/>${backHair}${top}${neck}${p.id === 'amna' || p.id === 'awadiya' || p.id === 'noon' ? '' : ears}${head}${nose}${p.id === 'babiker' ? '' : mouth}${eye}${brow}${over}${p.id === 'babiker' ? mouth.replace('class="mouths"', 'class="mouths" transform="translate(0 1)"') : ''}</svg>`.replace(/<g transform="translate\(0 1\)"><path[^>]*class="keep"\/><\/g>/, '');
  }

  // ---------- card backs (earned with trophies) ----------
  const BACKS = [
    { id: 'classic', need: 0, ar: 'الكلاسيك', en: 'Classic' }, { id: 'nile', need: 2, ar: 'النيل', en: 'The Nile' },
    { id: 'meroe', need: 4, ar: 'أهرامات مروي', en: 'Meroe pyramids' }, { id: 'toub', need: 6, ar: 'توب آمنة', en: "Amna's toub" }, { id: 'fire', need: 9, ar: 'الحريق', en: 'Hareeg fire' },
  ];
  return { face, portrait, PEOPLE, BACKS, suitSvg, SUIT, rank };
})();
if (typeof module !== 'undefined') module.exports = Deck;
