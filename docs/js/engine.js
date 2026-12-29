// Motore del simulatore: nessun accesso alla pagina, così si può testare con Node.
export const STEPS_PER_DAY = 8;
export const START_BALANCE = 10000;
export const CLOSE_OUT = 0.5; // chiusura forzata al 50% del margine impegnato
const HISTORY = STEPS_PER_DAY * 90;

// max = leva massima UE per clienti al dettaglio. Prezzi iniziali, volatilità, spread e costi sono di esempio.
export const MARKETS = [
  { id: 'eurusd', name: 'Euro / dollaro', kind: 'Cambio principale', max: 30, start: 1.15, vol: 0.08, spread: 0.0001, night: 0.06, digits: 4 },
  { id: 'oro', name: 'Oro', kind: 'Metallo prezioso', max: 20, start: 4000, vol: 0.18, spread: 0.0003, night: 0.06, digits: 1 },
  { id: 'indice', name: 'Indice azionario USA', kind: 'Indice principale', max: 20, start: 6500, vol: 0.17, spread: 0.0002, night: 0.06, digits: 1 },
  { id: 'petrolio', name: 'Petrolio', kind: 'Materia prima', max: 10, start: 65, vol: 0.35, spread: 0.0006, night: 0.06, digits: 2 },
  { id: 'azione', name: 'Azione tecnologica', kind: 'Azione singola', max: 5, start: 180, vol: 0.4, spread: 0.002, night: 0.06, digits: 2 },
  { id: 'bitcoin', name: 'Bitcoin', kind: 'Criptovaluta', max: 2, start: 90000, vol: 0.55, spread: 0.004, night: 0.15, digits: 0 },
];
export const market = id => MARKETS.find(m => m.id === id);

function draw(s) { // mulberry32, con lo stato salvato insieme al conto
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const TAIL = Math.sqrt(0.98 + 0.02 * 16);
export function nextPrice(s, price, vol) {
  const sigma = vol / Math.sqrt(252 * STEPS_PER_DAY);
  let z = Math.sqrt(-2 * Math.log(1 - draw(s))) * Math.cos(2 * Math.PI * draw(s));
  if (draw(s) < 0.02) z *= 4; // ogni tanto il mercato salta
  return price * Math.exp((sigma * z) / TAIL - sigma ** 2 / 2);
}

export function newState(seed) {
  const s = { v: 1, rng: seed | 0, t: 0, balance: START_BALANCE, positions: [], closed: [], history: {}, nextId: 1 };
  for (const m of MARKETS) {
    let p = m.start;
    const h = [p];
    while (h.length < HISTORY) h.push((p = nextPrice(s, p, m.vol)));
    s.history[m.id] = h.map(round);
  }
  return s;
}
const round = p => Number(p.toPrecision(8));
export const price = (s, id) => s.history[id].at(-1);
const entryPrice = (mid, spread, dir) => mid * (1 + (dir * spread) / 2);
export const exitPrice = (s, p) => price(s, p.market) * (1 - (p.dir * market(p.market).spread) / 2);
export const pnl = (s, p) => p.notional * p.dir * (exitPrice(s, p) / p.entry - 1);
export const equity = s => s.balance + s.positions.reduce((a, p) => a + pnl(s, p), 0);
export const usedMargin = s => s.positions.reduce((a, p) => a + p.margin, 0);
export const available = s => Math.max(0, equity(s) - usedMargin(s));

/** Conti di un ordine prima di aprirlo. stop e take sono percentuali di prezzo (2 = 2%), null se assenti. */
export function preview(s, o) {
  const m = market(o.market);
  const eq = equity(s);
  const notional = o.margin * o.lev;
  const spreadCost = notional * m.spread;
  const errors = [];
  if (!(o.margin > 0)) errors.push('Scrivi un margine maggiore di zero.');
  else if (o.margin + spreadCost > available(s)) errors.push('Il margine supera i soldi disponibili nel conto.');
  if (!(o.lev >= 1 && o.lev <= m.max)) errors.push(`Per questo mercato la leva massima è ${m.max}:1.`);
  if (o.stop !== null && !(o.stop > m.spread * 200 && o.stop < 100)) errors.push('Lo stop loss è troppo vicino o non valido: allontanalo.');
  if (o.take !== null && !(o.take > 0 && (o.dir > 0 || o.take < 100))) errors.push('Il take profit non è valido.');
  const forced = (eq - spreadCost - CLOSE_OUT * (usedMargin(s) + o.margin)) / notional;
  return {
    errors, notional, spreadCost,
    night: (notional * m.night) / 365,
    stopLoss: o.stop === null ? null : (notional * o.stop) / 100,
    risk: o.stop === null ? null : (notional * o.stop) / 100 / eq,
    forced, // movimento contrario che fa scattare la chiusura forzata, se il resto del conto non cambia
  };
}
/** Margine che fa perdere `share` del capitale se scatta lo stop. */
export const marginForRisk = (s, { lev, stop }, share) =>
  Math.floor(Math.min((equity(s) * share) / (stop / 100) / lev, available(s) * 0.95));

export function open(s, o) {
  const p = preview(s, o);
  if (p.errors.length) return p.errors;
  const entry = entryPrice(price(s, o.market), market(o.market).spread, o.dir);
  s.positions.push({
    id: s.nextId++, market: o.market, dir: o.dir, lev: o.lev, margin: o.margin, notional: p.notional, entry,
    stop: o.stop === null ? null : entry * (1 - (o.dir * o.stop) / 100),
    take: o.take === null ? null : entry * (1 + (o.dir * o.take) / 100),
    opened: s.t, nights: 0, spread: p.spreadCost, equityAtOpen: equity(s),
  });
  return [];
}
export function close(s, id, reason = 'manuale') {
  const i = s.positions.findIndex(p => p.id === id);
  if (i < 0) return null;
  const [p] = s.positions.splice(i, 1);
  const exit = exitPrice(s, p);
  const gross = p.notional * p.dir * (exit / p.entry - 1);
  s.balance += gross;
  if (!s.positions.length && s.balance < 0) s.balance = 0; // protezione dal saldo negativo
  const c = { id: p.id, market: p.market, dir: p.dir, lev: p.lev, margin: p.margin, entry: p.entry, exit, reason,
    hadStop: p.stop !== null, costs: p.nights + p.spread, net: gross - p.nights, opened: p.opened, closed: s.t, equityAtOpen: p.equityAtOpen,
    notional: p.notional, nights: p.nights, stop: p.stop, take: p.take };
  s.closed.push(c);
  return c;
}
function enforceMargin(s, out) {
  while (s.positions.length && equity(s) <= CLOSE_OUT * usedMargin(s)) {
    const worst = s.positions.reduce((a, b) => (pnl(s, a) <= pnl(s, b) ? a : b));
    out.push(close(s, worst.id, 'forzata'));
  }
}
/** Avanza il mercato di un passo (3 ore). Restituisce le posizioni chiuse da sole. */
export function step(s) {
  s.t++;
  for (const m of MARKETS) {
    const h = s.history[m.id];
    h.push(round(nextPrice(s, h.at(-1), m.vol)));
    if (h.length > HISTORY) h.shift();
  }
  if (s.t % STEPS_PER_DAY === 0) for (const p of s.positions) {
    const cost = (p.notional * market(p.market).night) / 365;
    p.nights += cost;
    s.balance -= cost;
  }
  const out = [];
  for (const p of [...s.positions]) {
    const x = exitPrice(s, p);
    if (p.stop !== null && p.dir * (x - p.stop) <= 0) out.push(close(s, p.id, 'stop'));
    else if (p.take !== null && p.dir * (x - p.take) >= 0) out.push(close(s, p.id, 'take'));
  }
  enforceMargin(s, out);
  return out;
}

export function stats(s) {
  const c = s.closed, win = c.filter(x => x.net > 0), lose = c.filter(x => x.net <= 0);
  const mean = a => (a.length ? a.reduce((n, x) => n + x.net, 0) / a.length : 0);
  return {
    count: c.length, wins: win.length, net: c.reduce((n, x) => n + x.net, 0), avgWin: mean(win), avgLoss: mean(lose),
    costs: c.reduce((n, x) => n + x.costs, 0),
    worstShare: c.reduce((n, x) => Math.max(n, -x.net / x.equityAtOpen), 0),
    forced: c.filter(x => x.reason === 'forzata').length, noStop: c.filter(x => !x.hadStop).length,
  };
}

/** Quota di percorsi casuali chiusi d'ufficio in `days` giorni, con tutto il conto usato come margine. */
export function forcedShare(id, lev, days = 20, paths = 400, seed = 7) {
  const m = market(id), s = { rng: seed };
  let hit = 0;
  for (let i = 0; i < paths; i++) {
    let p = 1;
    for (let k = 0; k < days * STEPS_PER_DAY; k++) {
      p = nextPrice(s, p, m.vol);
      if (1 + lev * (p - 1) <= CLOSE_OUT) { hit++; break; }
    }
  }
  return hit / paths;
}

/** Ordine semplice per la prova guidata: dalla cifra che si accetta di perdere ricava margine, stop e obiettivo. */
export function guidedOrder(id, dir, loss) {
  const m = market(id), lev = Math.min(5, m.max);
  const stop = Math.round((m.vol / Math.sqrt(252)) * 2 * 1000) / 10; // circa due giornate tipiche
  return { market: id, dir, lev, stop, take: stop * 2, margin: Math.round(loss / (stop / 100) / lev) };
}
/** I numeri da spiegare per una posizione, aperta (prezzo di adesso) o chiusa (prezzo di uscita). */
export function explain(p, x) {
  const m = market(p.market);
  return {
    move: x / p.entry - 1,
    gross: p.notional * p.dir * (x / p.entry - 1),
    nights: p.nights,
    nightCount: Math.round(p.nights / ((p.notional * m.night) / 365)),
    net: p.notional * p.dir * (x / p.entry - 1) - p.nights,
  };
}
