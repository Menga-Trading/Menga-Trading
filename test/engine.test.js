import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/js/engine.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
const order = o => ({ market: 'indice', dir: 1, lev: 10, margin: 1000, stop: 2, take: null, ...o });
const setPrice = (s, id, p) => { s.history[id][s.history[id].length - 1] = p; };
const LEVELS = { eurusd: 30, oro: 20, indice: 20, petrolio: 10, azione: 5, bitcoin: 2 };

test('leva massima UE per classe', () => {
  for (const m of E.MARKETS) assert.equal(m.max, LEVELS[m.id]);
  assert.ok(E.open(E.newState(1), order({ market: 'bitcoin', lev: 3 })).length);
});
test('aprire costa solo lo spread', () => {
  const s = E.newState(1);
  assert.deepEqual(E.open(s, order()), []);
  near(E.equity(s), 10000 - 10000 * 0.0002, 0.01);
  assert.equal(E.usedMargin(s), 1000);
});
test('la leva moltiplica guadagni e perdite, long e short', () => {
  for (const dir of [1, -1]) {
    const s = E.newState(2);
    E.open(s, order({ dir }));
    const p = s.positions[0];
    setPrice(s, 'indice', p.entry * 1.01 / (1 - dir * 0.0001));
    near(E.pnl(s, p), dir * 100, 0.01);
  }
});
test('anteprima: perdita allo stop e distanza dalla chiusura forzata', () => {
  const s = E.newState(3), o = order({ margin: 9000, lev: 20, stop: 1 });
  const v = E.preview(s, o);
  near(v.stopLoss, 1800);
  E.open(s, o);
  setPrice(s, 'indice', E.price(s, 'indice') * (1 - v.forced));
  near(E.equity(s), 4500, 3);
});
test('margine per rischiare l\'1%', () => {
  const s = E.newState(4);
  assert.equal(E.marginForRisk(s, { lev: 10, stop: 2 }, 0.01), 500);
});
test('ordini non validi respinti', () => {
  const s = E.newState(5);
  for (const o of [{ margin: 0 }, { margin: NaN }, { margin: 10000 }, { lev: 21 }, { lev: 0 }, { stop: 0 }, { stop: NaN }, { take: -1 }])
    assert.ok(E.open(s, order(o)).length, JSON.stringify(o));
  assert.equal(s.positions.length, 0);
});
test('chiusura forzata e saldo mai negativo', () => {
  let forced = 0;
  for (let seed = 0; seed < 60; seed++) {
    const s = E.newState(seed);
    E.open(s, order({ margin: 9900, lev: 20, stop: null }));
    for (let i = 0; i < 400 && s.positions.length; i++) E.step(s);
    assert.ok(s.balance >= 0);
    forced += s.closed.filter(c => c.reason === 'forzata').length;
  }
  assert.ok(forced > 30, `forzate: ${forced}`);
  const s = E.newState(9);
  E.open(s, order({ margin: 9900, lev: 20, stop: null }));
  setPrice(s, 'indice', E.price(s, 'indice') * 0.8);
  E.step(s);
  assert.equal(s.closed[0].reason, 'forzata');
  assert.equal(s.balance, 0);
});
test('stop, take profit e contabilità quadrano', () => {
  const seen = new Set();
  for (let seed = 0; seed < 40; seed++) {
    const s = E.newState(seed);
    E.open(s, order({ dir: seed % 2 ? 1 : -1, stop: 1, take: 1 }));
    for (let i = 0; i < 600 && s.positions.length; i++) E.step(s);
    for (const c of s.closed) { seen.add(c.reason); assert.equal(c.net > 0, c.reason === 'take'); }
    near(s.balance, 10000 + E.stats(s).net, 0.01);
  }
  assert.deepEqual([...seen].sort(), ['stop', 'take']);
});
test('costo notturno addebitato ogni giorno', () => {
  const s = E.newState(6);
  E.open(s, order({ stop: null }));
  for (let i = 0; i < 16; i++) E.step(s);
  near(s.positions[0].nights, 2 * 10000 * 0.06 / 365);
  near(s.balance, 10000 - s.positions[0].nights);
});
test('mercato riproducibile, senza tendenza, e salvabile', () => {
  const a = E.newState(8), b = JSON.parse(JSON.stringify(a));
  for (let i = 0; i < 50; i++) { E.step(a); E.step(b); }
  assert.deepEqual(a, b);
  let sum = 0; const s = { rng: 1 };
  for (let i = 0; i < 4000; i++) { let p = 1; for (let k = 0; k < 40; k++) p = E.nextPrice(s, p, 0.17); sum += p; }
  near(sum / 4000, 1, 0.004);
});
test('più leva, più chiusure forzate', () => {
  const x = [1, 5, 10, 20, 30].map(l => E.forcedShare('eurusd', l));
  assert.equal(x[0], 0);
  for (let i = 1; i < x.length; i++) assert.ok(x[i] >= x[i - 1]);
  assert.ok(x[4] > 0.3 && x[4] < 0.65, String(x[4]));
});
test('prova guidata: ordine valido e perdita vicina a quella scelta', () => {
  for (const m of E.MARKETS) for (const dir of [1, -1]) for (const loss of [50, 100, 200]) {
    const s = E.newState(3), o = E.guidedOrder(m.id, dir, loss), v = E.preview(s, o);
    assert.deepEqual(v.errors, [], `${m.id} ${loss}`);
    near(v.stopLoss, loss, 0.5);
    assert.ok(v.forced > o.stop / 100);
  }
});
test('la spiegazione torna con i conti del motore, giorno per giorno e alla chiusura', () => {
  for (let seed = 0; seed < 30; seed++) {
    const s = E.newState(seed), start = s.balance;
    E.open(s, E.guidedOrder(E.MARKETS[seed % 6].id, seed % 2 ? 1 : -1, 100));
    for (let d = 1; d < 200 && s.positions.length; d++) {
      for (let i = 0; i < E.STEPS_PER_DAY; i++) E.step(s);
      if (!s.positions.length) break;
      const p = s.positions[0], e = E.explain(p, E.exitPrice(s, p));
      assert.equal(e.nightCount, d);
      near(e.net, E.equity(s) - start);
    }
    const c = s.closed[0], e = E.explain(c, c.exit);
    near(e.net, c.net); near(s.balance, start + e.net);
  }
});
