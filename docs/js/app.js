import * as E from './engine.js';
import { LESSONS, CHAPTERS, GLOSSARY, SOURCES, CHECKS } from './guide.js';
import { OPTIONS, HORIZONS, COMPARE_SOURCES, CHECKED, afterYear } from './compare.js';
import { savings } from './guide-invest.js';

const $ = id => document.getElementById(id);
const KEY = 'menga.v1';
const nf = (d, o) => new Intl.NumberFormat('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always', ...o });
const clean = n => (Math.abs(n) < 0.005 ? 0 : n);
const eur = n => nf(2, { style: 'currency', currency: 'EUR' }).format(clean(n));
const eur0 = n => nf(0, { style: 'currency', currency: 'EUR' }).format(n);
const signed = n => nf(2, { style: 'currency', currency: 'EUR', signDisplay: 'exceptZero' }).format(clean(n));
const pct = (n, d = 1) => nf(d).format(n * 100) + '%';
const spct = n => nf(2, { signDisplay: 'exceptZero' }).format(n * 100) + '%';
const px = (id, p) => nf(E.market(id).digits).format(p);
const tone = n => (clean(n) > 0 ? 'up' : clean(n) < 0 ? 'down' : '');
const dayOf = t => 'giorno ' + (Math.floor(t / E.STEPS_PER_DAY) + 1);
const REASON = { manuale: 'Chiusa da te', stop: 'Stop loss', take: 'Take profit', forzata: 'Chiusura forzata' };

// Stato salvato in questo browser
const seed = () => crypto.getRandomValues(new Int32Array(1))[0];
const fresh = () => ({ sim: E.newState(seed()), ui: { market: 'indice', range: 30, dir: 1, lev: 5, margin: '500', stop: '2', take: '4' }, quiz: {}, checks: {} });
let app = fresh();
let canSave = true;
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x?.sim?.v === 1) app = x; } catch { /* salvataggio assente o illeggibile */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(app)); } catch {
    if (canSave) toast('Questo browser non permette di salvare: se chiudi la pagina perdi i progressi.');
    canSave = false;
  }
}
let toastTimer;
function toast(text) { $('toast').textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 6000); }

// Navigazione
const VIEWS = ['simula', 'rischio', 'guida', 'confronta', 'soldi-veri'];
function route() {
  const h = location.hash.slice(1), lesson = h.startsWith('lezione-') && $('l-' + h.slice(8));
  const v = lesson ? 'guida' : VIEWS.includes(h) ? h : 'simula';
  for (const x of VIEWS) $('v-' + x).hidden = x !== v;
  for (const a of $('tabs').children) a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (v !== 'simula') setPlaying(false);
  ({ simula: renderSim, rischio: renderRisk, guida: renderGuide, confronta: renderCompare, 'soldi-veri': renderReady })[v]();
  scrollTo(0, 0);
  if (lesson) { lesson.open = true; lesson.scrollIntoView(); }
}

// Simulatore
$('markets').innerHTML = E.MARKETS.map(m => `<button data-m="${m.id}">${m.name}</button>`).join('');
function renderSim() { renderMode(); renderAccount(); renderMarket(); renderPreview(); renderPositions(); renderJournal(); }
function renderAccount() {
  const s = app.sim, eq = E.equity(s), r = eq - E.START_BALANCE;
  $('equity').textContent = eur(eq);
  $('result').textContent = signed(r); $('result').className = tone(r);
  $('free').textContent = eur(E.available(s));
}
function renderMarket() {
  const { market: id, range } = app.ui, m = E.market(id), h = app.sim.history[id];
  for (const b of $('markets').children) b.setAttribute('aria-pressed', b.dataset.m === id);
  for (const b of $('ranges').children) b.setAttribute('aria-pressed', Number(b.dataset.r) === range);
  const from = h.at(-Math.min(h.length, range * E.STEPS_PER_DAY)), ch = h.at(-1) / from - 1;
  $('mname').textContent = m.name;
  $('mprice').textContent = px(id, h.at(-1));
  $('mchange').textContent = `${spct(ch)} in ${range} giorni`; $('mchange').className = tone(ch * 100);
  drawChart();
}
let geo = null;
function drawChart(hover = null) {
  const svg = $('chart'), W = svg.clientWidth, H = svg.clientHeight;
  if (!W) return;
  const { market: id, range } = app.ui, s = app.sim, data = s.history[id].slice(-range * E.STEPS_PER_DAY);
  const lines = s.positions.filter(p => p.market === id).flatMap(p => [[p.entry, `Ingresso ${p.dir > 0 ? 'long' : 'short'}`], ...(p.stop === null ? [] : [[p.stop, 'Stop loss']])]);
  let lo = Math.min(...data), hi = Math.max(...data);
  const span = hi - lo;
  for (const [y] of lines) if (y > lo - span && y < hi + span) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
  const top = 8, bottom = H - 24, X = i => (i / (data.length - 1)) * (W - 8), Y = p => bottom - ((p - lo) / (hi - lo)) * (bottom - top);
  const path = data.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p).toFixed(1)}`).join('');
  const grid = [0.15, 0.5, 0.85].map(f => { const p = lo + (hi - lo) * f, y = Y(p); return `<path d="M0 ${y}H${W}" stroke="#1d5d52"/><text x="0" y="${y - 5}">${px(id, p)}</text>`; }).join('');
  let last = -99;
  const marks = lines.filter(([y]) => y >= lo && y <= hi).sort((a, b) => b[0] - a[0]).map(([p, label]) => {
    const y = Y(p), show = y - last > 17; if (show) last = y;
    return `<path d="M0 ${y}H${W}" stroke="#cfe3dc" stroke-width="1.5" stroke-dasharray="6 4"/>${show ? `<text x="${W}" y="${y - 5}" text-anchor="end">${label} ${px(id, p)}</text>` : ''}`;
  }).join('');
  const i = hover ?? data.length - 1;
  svg.innerHTML = `${grid}<path d="${path}L${X(data.length - 1)} ${bottom}L0 ${bottom}Z" fill="#e6f5c8" opacity=".1"/>${marks}
    <path d="${path}" fill="none" stroke="#e6f5c8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    ${hover === null ? '' : `<path d="M${X(i)} ${top}V${bottom}" stroke="#fff"/>`}
    <circle cx="${X(i)}" cy="${Y(data[i])}" r="5" fill="#e6f5c8" stroke="#00463c" stroke-width="2"/>
    <text x="0" y="${H - 5}">${range} giorni fa</text><text x="${W}" y="${H - 5}" text-anchor="end">Adesso, ${dayOf(s.t)}</text>`;
  svg.setAttribute('aria-label', `${E.market(id).name}, ultimi ${range} giorni simulati: da ${px(id, data[0])} a ${px(id, data.at(-1))}`);
  geo = { n: data.length, W };
  const tip = $('tip'); tip.hidden = hover === null;
  if (hover !== null) {
    const ago = (data.length - 1 - i) / E.STEPS_PER_DAY;
    tip.innerHTML = `<b>${px(id, data[i])}</b>${ago < 1 ? 'nelle ultime 24 ore' : `${Math.floor(ago)} ${Math.floor(ago) === 1 ? 'giorno' : 'giorni'} fa`}`;
    tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, X(i) - tip.offsetWidth / 2)) + 'px';
  }
}
const hoverAt = e => { if (geo) drawChart(Math.max(0, Math.min(geo.n - 1, Math.round(((e.clientX - $('chart').getBoundingClientRect().left) / (geo.W - 8)) * (geo.n - 1))))); };
$('chart').addEventListener('pointermove', hoverAt);
$('chart').addEventListener('pointerdown', hoverAt);
for (const x of ['pointerleave', 'pointercancel']) $('chart').addEventListener(x, () => drawChart());
const chartResize = new ResizeObserver(() => drawChart());
chartResize.observe($('chartbox'));

// Ordine
const num = v => (String(v).trim() === '' ? null : Number(v));
const order = () => { const u = app.ui; return { market: u.market, dir: u.dir, lev: u.lev, margin: Number(u.margin), stop: num(u.stop), take: num(u.take) }; };
function fillTicket() {
  const u = app.ui, m = E.market(u.market);
  u.lev = Math.min(u.lev, m.max);
  $('lev').max = m.max; $('lev').value = u.lev;
  $(u.dir > 0 ? 'dir-long' : 'dir-short').checked = true;
  for (const k of ['margin', 'stop', 'take']) $(k).value = u[k];
}
function renderPreview() {
  const u = app.ui, m = E.market(u.market), o = order(), v = E.preview(app.sim, o);
  $('levout').textContent = `${u.lev}:1`;
  $('levhint').textContent = `Massimo per questo mercato: ${m.max}:1. Per iniziare resta sotto 5:1.`;
  const ok = o.margin > 0;
  const rows = [
    ['Esposizione', ok ? eur(v.notional) : '-'],
    ['Perdita se scatta lo stop', !ok ? '-' : v.stopLoss === null ? 'senza limite fissato' : `${eur(v.stopLoss)} (${pct(v.risk)} del capitale)`],
    ['Chiusura forzata se va contro del', !ok ? '-' : v.forced >= 1 && u.dir > 0 ? 'mai' : pct(Math.max(0, v.forced))],
    ['Spread, pagato subito', ok ? eur(v.spreadCost) : '-'],
    ['Costo per ogni notte', ok ? eur(v.night) : '-'],
  ];
  $('preview').innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  const notes = v.errors.map(t => [t, 1]);
  if (!notes.length) {
    if (v.stopLoss === null) notes.push(['Senza stop loss la perdita può arrivare a tutto il conto.', 1]);
    else if (v.forced < o.stop / 100) notes.push(['Lo stop è troppo lontano per questa leva: la chiusura forzata arriverebbe prima.', 1]);
    else if (v.risk > 0.02) notes.push([`Rischi il ${pct(v.risk)} del capitale su una sola operazione. Riduci il margine o la leva per stare sotto il 2%.`, 1]);
    else notes.push([`Rischio contenuto: anche dopo dieci stop di fila ti resterebbe circa il ${pct((1 - v.risk) ** 10, 0)} del capitale.`, 0]);
  }
  $('advice').innerHTML = notes.map(([t, bad]) => `<p class="note${bad ? ' bad' : ''}">${t}</p>`).join('');
  $('open').disabled = false;
  return v;
}
for (const id of ['lev', 'margin', 'stop', 'take']) $(id).addEventListener('input', e => { app.ui[id] = id === 'lev' ? Number(e.target.value) : e.target.value; renderPreview(); save(); });
for (const id of ['dir-long', 'dir-short']) $(id).addEventListener('change', e => { app.ui.dir = Number(e.target.value); renderPreview(); save(); });
$('size').addEventListener('click', () => {
  const o = order();
  if (!(o.stop > 0)) return toast('Scrivi prima uno stop loss: serve per calcolare quanto puoi muovere.');
  app.ui.margin = String(E.marginForRisk(app.sim, o, 0.01)); fillTicket(); renderPreview(); save();
});
$('ticket').addEventListener('submit', e => {
  e.preventDefault();
  const errors = E.open(app.sim, order());
  if (errors.length) return toast(errors[0]);
  save(); renderSim();
  toast('Posizione aperta. Fai avanzare il tempo per vedere come va.');
});
$('markets').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { app.ui.market = b.dataset.m; fillTicket(); renderMarket(); renderPreview(); save(); } });
$('ranges').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { app.ui.range = Number(b.dataset.r); renderMarket(); save(); } });

// Tempo
let timer = null;
function setPlaying(on) {
  clearInterval(timer); timer = on ? setInterval(() => advance(1), 700) : null;
  $('play').textContent = on ? 'Pausa' : 'Avvia';
}
function advance(n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(...E.step(app.sim));
  save(); renderAccount(); renderMarket(); renderPreview(); renderPositions(); renderMode();
  if (out.length) {
    renderJournal();
    if (!guided() || out.some(c => c.id !== app.ui.gid)) toast(out.map(c => `${E.market(c.market).name}: ${REASON[c.reason].toLowerCase()}, ${signed(c.net)}.`).join(' '));
  }
}
$('play').addEventListener('click', () => setPlaying(!timer));
$('day').addEventListener('click', () => advance(E.STEPS_PER_DAY));
$('week').addEventListener('click', () => advance(E.STEPS_PER_DAY * 5));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPlaying(false); });

// Posizioni: si ricostruiscono solo se cambia l'elenco, così il tocco su Chiudi non va perso mentre il tempo scorre
let shown = null;
function renderPositions() {
  const s = app.sim, ids = s.positions.map(p => p.id).join();
  if (ids !== shown) {
    shown = ids;
    $('positions').innerHTML = s.positions.length ? s.positions.map(p => `<article class="pos"><header><h3>${E.market(p.market).name}, ${p.dir > 0 ? 'long' : 'short'} ${p.lev}:1</h3><b id="pnl${p.id}"></b></header><p id="det${p.id}"></p><button data-close="${p.id}">Chiudi posizione</button></article>`).join('')
      : '<p>Nessuna posizione aperta. Compila l’ordine: vedrai prima quanto rischi, poi decidi.</p>';
  }
  for (const p of s.positions) {
    const n = E.pnl(s, p) - p.nights, el = $('pnl' + p.id);
    el.textContent = signed(n); el.className = tone(n);
    $('det' + p.id).textContent = `Margine ${eur(p.margin)}, esposizione ${eur(p.notional)}. Ingresso ${px(p.market, p.entry)}, ora ${px(p.market, E.exitPrice(s, p))}. ${p.stop === null ? 'Nessuno stop' : 'Stop ' + px(p.market, p.stop)}${p.take === null ? '' : ', take profit ' + px(p.market, p.take)}. Costi notturni ${eur(p.nights)}.`;
  }
}
$('positions').addEventListener('click', e => {
  const b = e.target.closest('[data-close]'); if (!b) return;
  const c = E.close(app.sim, Number(b.dataset.close)); save(); renderSim();
  if (c) toast(`Posizione chiusa: ${signed(c.net)}.`);
});
function renderJournal() {
  const s = app.sim, st = E.stats(s);
  if (!st.count) { $('journal').innerHTML = '<p>Qui trovi le operazioni chiuse, con quanto hai pagato di costi.</p>'; return; }
  $('journal').innerHTML = `<dl class="rows"><div><dt>Operazioni in guadagno</dt><dd>${st.wins} su ${st.count}</dd></div>
    <div><dt>Guadagno medio</dt><dd>${eur(st.avgWin)}</dd></div><div><dt>Perdita media</dt><dd>${eur(st.avgLoss)}</dd></div>
    <div><dt>Costi pagati</dt><dd>${eur(st.costs)}</dd></div><div><dt>Totale netto</dt><dd class="${tone(st.net)}">${signed(st.net)}</dd></div></dl>
    <table><thead><tr><th>Operazione</th><th>Chiusura</th><th>Netto</th></tr></thead><tbody>${s.closed.slice(-20).reverse().map(c => `<tr><td>${E.market(c.market).name}, ${c.dir > 0 ? 'long' : 'short'} ${c.lev}:1</td><td>${REASON[c.reason]}, ${dayOf(c.closed)}</td><td class="${tone(c.net)}">${signed(c.net)}</td></tr>`).join('')}</tbody></table>`;
}
let armed = false;
$('reset').addEventListener('click', () => {
  if (!armed) { armed = true; $('reset').textContent = 'Tocca ancora per cancellare conto e diario'; setTimeout(() => { armed = false; $('reset').textContent = 'Ricomincia da 10.000 €'; }, 4000); return; }
  setPlaying(false); app.sim = E.newState(seed()); app.ui.gid = null; app.ui.gstep = 1; save(); renderSim(); toast('Nuovo conto virtuale da 10.000 €.');
});

// Prova guidata: una domanda alla volta
const LOOK = {
  eurusd: ['l’euro contro il dollaro', 'Si muove poco'], oro: ['l’oro', 'Si muove abbastanza'], indice: ['l’indice delle grandi aziende USA', 'Si muove abbastanza'],
  petrolio: ['il petrolio', 'Si muove molto'], azione: ['una singola azione', 'Si muove molto'], bitcoin: ['il bitcoin', 'Si muove moltissimo'],
};
const guided = () => app.ui.mode !== 'completa';
function renderMode() {
  const g = guided(), s = app.sim;
  $('v-simula').classList.toggle('guided', g);
  for (const b of $('modes').children) b.setAttribute('aria-pressed', (b.dataset.mode === 'guidata') === g);
  $('guided').hidden = !g;
  $('posbox').hidden = g && s.positions.every(p => p.id === app.ui.gid);
  if (g) $('guided').innerHTML = guidedHtml();
}
function guidedHtml() {
  const u = app.ui, s = app.sim, open = s.positions.find(p => p.id === u.gid), done = s.closed.find(c => c.id === u.gid);
  const acts = a => `<div class="acts">${a}</div>`, back = '<button data-a="back">Indietro</button>';
  const choice = (list, key) => `<div class="choice">${list.map(([v, a, b]) => `<button data-a="${key}" data-v="${v}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>`;
  if (open) return followHtml(open, acts);
  if (done) return resultHtml(done, acts);
  const step = u.gstep ?? 1, what = LOOK[u.market][0], dir = u.gdir > 0 ? 'salga' : 'scenda';
  if (step === 1) return `<p class="step">Domanda 1 di 3</p><h2>Su cosa vuoi provare?</h2><p>Se non sai scegliere, prendi l’indice: segue tante aziende insieme.</p>${choice(E.MARKETS.map(m => [m.id, m.name, LOOK[m.id][1]]), 'market')}`;
  if (step === 2) return `<p class="step">Domanda 2 di 3</p><h2>Secondo te il prezzo salirà o scenderà?</h2><p>Stai guardando ${what}. Nessuno sa la risposta e qui i prezzi sono casuali: scegli e vediamo cosa succede. Con i mercati veri <a href="#lezione-prevedere">si prova a capirlo così</a>.</p>${choice([[1, 'Salirà', 'Si chiama andare long'], [-1, 'Scenderà', 'Si chiama andare short']], 'dir')}${acts(back)}`;
  if (step === 3) return `<p class="step">Domanda 3 di 3</p><h2>Se sbagli, quanto accetti di perdere?</h2><p>Hai ${eur(E.equity(s))} virtuali. L’app chiuderà da sola più o meno a questa perdita.</p>${choice([[50, '50 €', 'Molto prudente'], [100, '100 €', 'Consigliato'], [200, '200 €', 'Più rischioso']], 'loss')}${acts(back)}`;
  const o = E.guidedOrder(u.market, u.gdir, u.gloss), v = E.preview(s, o);
  if (v.errors.length) return `<h2>Non bastano i soldi virtuali</h2><p>Scegli una perdita più piccola, oppure ricomincia da 10.000 € con il pulsante in fondo.</p>${acts(back)}`;
  return `<p class="step">Riepilogo</p><h2>Punti sul fatto che ${what} ${dir}</h2>
    <ul><li>Se il prezzo ${u.gdir > 0 ? 'scende' : 'sale'} (${u.gdir > 0 ? '-' : '+'}${nf(1).format(o.stop)}%), esci e perdi circa <b>${eur0(v.stopLoss)}</b>. È lo stop loss.</li>
    <li>Se ${u.gdir > 0 ? 'sale' : 'scende'} (${u.gdir > 0 ? '+' : '-'}${nf(1).format(o.take)}%), esci e guadagni circa <b>${eur0(v.stopLoss * 2)}</b>. È il take profit.</li>
    <li>L’app blocca ${eur(o.margin)} del tuo conto come garanzia (il margine) e con leva ${o.lev} ne muove ${eur(v.notional)}.</li></ul>
    ${acts('<button class="main" data-a="open">Inizia la prova</button>' + back)}`;
}
let reveal = false; // i passaggi compaiono uno alla volta solo subito dopo un'azione
const stepsHtml = (title, list) => `<h3>${title}</h3><ol class="steps${reveal ? ' reveal' : ''}">${list.map(([b, t], i) => `<li style="--i:${i}"><b>${b}</b>${t}</li>`).join('')}</ol>`;
const updown = n => (n >= 0 ? 'salito' : 'sceso');
const nightsText = e => `${e.nightCount} ${e.nightCount === 1 ? 'notte' : 'notti'}`;
function followHtml(p, acts) {
  const s = app.sim, m = E.market(p.market), x = E.exitPrice(s, p), e = E.explain(p, x), P = n => px(p.market, n), n = e.net;
  const at = Math.max(0, Math.min(1, (x - p.stop) / (p.take - p.stop))) * 100, days = Math.floor((s.t - p.opened) / E.STEPS_PER_DAY);
  const first = s.t === p.opened, prev = app.ui.prev, up = p.dir > 0;
  const loss = eur0(Math.abs(p.notional * (p.stop / p.entry - 1))), gain = eur0(Math.abs(p.notional * (p.take / p.entry - 1)));
  const stopPct = nf(1).format(Math.abs(p.stop / p.entry - 1) * 100);
  const steps = first ? [
    ['Calcolo quanto muovere', `Accetti di perdere ${loss} se il prezzo ti va contro del ${stopPct}%. ${loss} sono il ${stopPct}% di circa ${eur0(p.notional)}: è la cifra che muovo per te (l’esposizione).`],
    ['Blocco la garanzia', `Con leva ${p.lev} non servono tutti: ${eur0(p.notional)} diviso ${p.lev} fa ${eur0(p.margin)}. Li tengo fermi sul conto finché non esci (il margine).`],
[up ? 'Compro al prezzo di adesso' : 'Vendo al prezzo di adesso', `In questo momento il mercato segna ${P(p.entry)}. Non l’ho scelto io: è il prezzo che c’è quando premi il pulsante, come il cartellino in un negozio. Non spendi ${P(p.entry)} €: ${up ? 'compro' : 'vendo'} solo una quota che vale ${eur0(p.notional)}.`],
    ['Segno il punto di partenza', `${P(p.entry)} serve per misurare come va. ${up ? 'Se il prezzo sale sopra, guadagni. Se scende sotto, perdi.' : 'Hai venduto senza possedere e ricomprerai dopo: se il prezzo scende sotto, guadagni. Se sale sopra, perdi.'} Per esempio, una variazione dell’1% vale circa ${eur0(p.notional / 100)}.`],
    ['Pago il costo per entrare', `Si compra a un prezzo un po’ più alto di quello a cui si vende. Questa differenza è lo spread: qui ${eur(-n)}. Per questo parti in leggera perdita.`],
    ['Metto le due uscite', `Una a ${P(p.stop)} per fermare la perdita (stop loss), una a ${P(p.take)} per incassare il guadagno (take profit). Da qui in poi le controllo io.`],
  ] : [
    ['Guardo il prezzo', `${prev ? `Prima era ${P(prev.x)}, adesso è ${P(x)}: è ${updown(x - prev.x)}.` : `Adesso è ${P(x)}.`} Tu hai puntato sul ${up ? 'rialzo' : 'ribasso'}${prev ? `, quindi oggi è andata ${(x - prev.x) * p.dir >= 0 ? 'dalla tua parte' : 'contro di te'}` : ''}.`],
    ['Lo confronto con l’ingresso', `Sei entrato a ${P(p.entry)}, quindi in tutto il prezzo è ${updown(e.move)} (${spct(e.move)}).`],
    ['Lo trasformo in euro', `Applico quella percentuale ai ${eur0(p.notional)} che muovi, non solo ai ${eur0(p.margin)} bloccati. Fa circa ${signed(e.gross)}. È qui che la leva ingrandisce il risultato.`],
    ['Tolgo gli interessi', `Ogni notte costa ${eur((p.notional * m.night) / 365)}. Finora ${nightsText(e)}: ${eur(e.nights)}.`],
    ['Faccio il totale', `${signed(e.gross)} meno ${eur(e.nights)} fa <b>${signed(n)}</b>.${prev ? ` Prima eri a ${signed(prev.net)}.` : ''} I centesimi sono arrotondati.`],
    ['Controllo le uscite', `Lo stop è a ${P(p.stop)} e l’obiettivo a ${P(p.take)}. Il prezzo non ha toccato nessuno dei due, quindi resti dentro.`],
  ];
  return `<p class="step">${first ? 'Prova iniziata' : `${days} ${days === 1 ? 'giorno passato' : 'giorni passati'}`}</p><h2>${first ? 'La tua posizione è aperta' : `${n >= 0 ? 'Stai guadagnando' : 'Stai perdendo'} <span class="${tone(n)}">${eur(Math.abs(n))}</span>`}</h2>
    <div class="gauge"><div><u style="left:33.3%"></u><i style="left:${at.toFixed(1)}%"></i></div><p><span>Esci in perdita<br>circa -${loss}</span><span style="text-align:right">Esci in guadagno<br>circa +${gain}</span></p></div>
    ${first ? '<p>Il pallino è il prezzo di adesso, la tacca è dove sei entrato. Se tocca un estremo, l’app chiude da sola.</p>' : ''}
    ${stepsHtml(first ? 'Cosa ho fatto per aprirla' : 'Cosa ho fatto oggi', steps)}
    ${acts('<button class="main" data-a="day">Fai passare un giorno</button><button data-a="close">Esci adesso</button>').replace('acts', 'acts stick')}`;
}
function resultHtml(c, acts) {
  const won = c.net > 0, planned = app.ui.gloss, P = n => px(c.market, n);
  const jumped = c.reason === 'stop' && -(c.net + c.costs) > planned * 1.05;
  const why = c.reason === 'stop' ? (jumped ? `Il prezzo ha superato lo stop con un salto, quindi hai perso un po’ più dei ${eur0(planned)} previsti. Succede anche nei mercati veri.` : `Lo stop ti ha fatto uscire vicino ai ${eur0(planned)} che avevi deciso. Ha fatto il suo lavoro.`)
    : c.reason === 'take' ? 'Qui è stato un caso: non vuol dire che la prossima andrà uguale.'
    : c.reason === 'forzata' ? 'Il conto non bastava più a garantire la posizione, quindi è stata chiusa d’ufficio.'
    : won ? 'Sei uscito prima dell’obiettivo e hai tenuto quello che c’era.' : 'Sei uscito prima dello stop, quindi hai perso meno del massimo che avevi deciso.';
  let steps = '';
  if (c.notional) {
    const e = E.explain(c, c.exit);
    const exitWhy = { stop: `Il prezzo è arrivato a ${P(c.exit)} e ha raggiunto lo stop, che era a ${P(c.stop)}.`, take: `Il prezzo è arrivato a ${P(c.exit)} e ha raggiunto l’obiettivo, che era a ${P(c.take)}.`, manuale: `Mi hai chiesto di uscire e il prezzo era ${P(c.exit)}.`, forzata: `Il prezzo è arrivato a ${P(c.exit)} e la garanzia non bastava più.` }[c.reason];
    steps = stepsHtml('Cosa ho fatto per chiuderla', [
      ['Vedo che è ora di uscire', exitWhy],
      [c.dir > 0 ? 'Rivendo' : 'Ricompro', `Eri entrato a ${P(c.entry)}: il prezzo è ${updown(e.move)} (${spct(e.move)}). Tu puntavi sul ${c.dir > 0 ? 'rialzo' : 'ribasso'}.`],
      ['Lo trasformo in euro', `Applico la percentuale ai ${eur0(c.notional)} che muovevi: circa ${signed(e.gross)}. Dentro c’è già lo spread.`],
      ['Tolgo gli interessi', e.nightCount ? `${nightsText(e)}: ${eur(e.nights)}. Risultato finale <b>${signed(c.net)}</b>.` : `Non è passata nessuna notte, quindi niente. Risultato finale <b>${signed(c.net)}</b>.`],
      ['Libero la garanzia', `I ${eur0(c.margin)} bloccati tornano disponibili. Adesso hai ${eur(E.equity(app.sim))}.`],
    ]);
  }
  return `<p class="step">Prova finita</p><h2>${won ? 'Hai guadagnato' : 'Hai perso'} <span class="${tone(c.net)}">${eur(Math.abs(c.net))}</span> virtuali</h2><p>${why}</p>
    ${steps}${acts('<button class="main" data-a="again">Fai un’altra prova</button>').replace('acts', 'acts stick')}`;
}
$('modes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  setPlaying(false); app.ui.mode = b.dataset.mode; save(); renderSim();
});
$('guided').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const u = app.ui, v = b.dataset.v, a = b.dataset.a;
  if (a === 'day') {
    const p = app.sim.positions.find(x => x.id === u.gid);
    u.prev = { x: E.exitPrice(app.sim, p), net: E.pnl(app.sim, p) - p.nights };
    reveal = true; advance(E.STEPS_PER_DAY); reveal = false;
    $('guided').querySelector('button.main')?.focus({ preventScroll: true }); scrollTo(0, 0); return;
  }
  if (a === 'market') { u.market = v; u.gstep = 2; fillTicket(); }
  if (a === 'dir') { u.gdir = Number(v); u.gstep = 3; }
  if (a === 'loss') { u.gloss = Number(v); u.gstep = 4; }
  if (a === 'back') u.gstep = Math.max(1, (u.gstep ?? 1) - 1);
  if (a === 'again') { u.gid = null; u.gstep = 1; }
  if (a === 'close') E.close(app.sim, u.gid);
  if (a === 'open') {
    const errors = E.open(app.sim, E.guidedOrder(u.market, u.gdir, u.gloss));
    if (errors.length) return toast(errors[0]);
    u.gid = app.sim.positions.at(-1).id; u.prev = null;
  }
  reveal = a === 'open' || a === 'close'; save(); renderSim(); reveal = false; scrollTo(0, 0);
});

// Rischio
$('rmarket').innerHTML = E.MARKETS.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
const bar = (label, share, text, color = '') => `<div class="bar"><div>${label}</div><span><i style="width:${(share * 58).toFixed(1)}%;${color ? `--b:${color}` : ''}"></i><b>${text}</b></span></div>`;
function renderRisk() {
  const m = E.market($('rmarket').value);
  const data = [1, 2, 5, 10, 20, 30].filter(l => l <= m.max).map(l => [l, E.forcedShare(m.id, l)]);
  const [top, share] = data.at(-1);
  $('risklead').textContent = `${m.name}: con leva ${top}:1, in ${Math.round(share * 100)} percorsi simulati su 100 la posizione viene chiusa d’ufficio entro 20 giorni.`;
  $('bars').innerHTML = data.map(([l, x]) => bar(`Leva ${l}:1`, x, pct(x, 0), l === top ? '#ff9a88' : '')).join('');
  renderMove();
}
function renderMove() {
  const l = Number($('rlev').value), x = Number($('rmove').value), loss = 10 * x * l;
  $('rlevout').textContent = `${l}:1`; $('rmoveout').textContent = nf(1).format(x) + '%';
  $('verdict').textContent = loss >= 1000 ? `Perdi tutti i 1.000 €. La chiusura forzata sarebbe scattata già a un movimento del ${nf(1).format(50 / l)}%, salvo salti di prezzo.`
    : loss >= 500 ? `Sei sotto di ${eur(loss)}: se sul conto hai solo questi 1.000 €, la posizione viene chiusa d’ufficio.`
    : `Perdi ${eur(loss)} su 1.000 €, cioè il ${nf(1).format(loss / 10)}% del margine.`;
}
$('rmarket').addEventListener('change', renderRisk);
$('rlev').addEventListener('input', renderMove); $('rmove').addEventListener('input', renderMove);
$('recover').innerHTML = [10, 25, 50, 75].map(l => { const g = l / (100 - l); return bar(`Perdi ${l}%`, g / 3, `serve +${nf(0).format(g * 100)}%`); }).join('');

// Guida
const lessonHtml = l => `<details id="l-${l.id}"><summary>${l.title} <small id="done-${l.id}"></small></summary>${l.html}<div class="quiz" data-l="${l.id}"><b>${l.q}</b>${l.a.map((a, i) => `<button data-i="${i}">${a}</button>`).join('')}<p aria-live="polite"></p></div></details>`;
$('lessons').innerHTML = CHAPTERS.map(([name, ids], i) => `<h2>${name} <small id="ch-${i}"></small></h2>${ids.map(id => lessonHtml(LESSONS.find(l => l.id === id))).join('')}${ids.includes('prevedere') ? '<details id="l-esercizio"><summary>Esercizio: prova a indovinare <small>10 grafici</small></summary><div id="game"></div></details>' : ''}`).join('');
$('sources').innerHTML = SOURCES.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('');
const doneCount = () => LESSONS.filter(l => app.quiz[l.id]).length;
function renderGuide() {
  const n = doneCount();
  $('progress').textContent = n === LESSONS.length ? 'Hai completato tutte le lezioni. Ora allenati nel simulatore.' : `${n} ${n === 1 ? "lezione completata" : "lezioni completate"} su ${LESSONS.length}. Ogni lezione finisce con una domanda.`;
  $('meter').style.width = (n / LESSONS.length) * 100 + '%';
  CHAPTERS.forEach(([, ids], i) => { $('ch-' + i).textContent = `${ids.filter(id => app.quiz[id]).length} su ${ids.length}`; });
  for (const l of LESSONS) $('done-' + l.id).textContent = app.quiz[l.id] ? 'completata' : `${l.min} min`;
}
$('lessons').addEventListener('click', e => {
  const b = e.target.closest('.quiz button'); if (!b) return;
  const box = b.closest('.quiz'), l = LESSONS.find(x => x.id === box.dataset.l), right = Number(b.dataset.i) === l.ok, p = box.querySelector('p');
  for (const x of box.querySelectorAll('button')) x.setAttribute('aria-pressed', x === b);
  p.textContent = right ? `Giusto. ${l.why}` : 'Non è questa. Rileggi la lezione e riprova.';
  p.className = right ? 'up' : 'down';
  if (right) { app.quiz[l.id] = true; save(); renderGuide(); }
});
// Mille persone a testa o croce
const TOSSES = 7;
let coins = null;
function renderCoins() {
  const { alive, n } = coins, left = alive.filter(Boolean).length, end = n === TOSSES || !left;
  const text = n === 0 ? 'Mille persone, 1.000 € a testa.' : left === 0 ? `Dopo ${n} lanci non è rimasto nessuno. Succede: riprova.`
    : `Dopo ${n} ${n === 1 ? 'lancio' : 'lanci'} ${left === 1 ? 'resta 1 persona' : `restano ${left} persone`}, con ${eur0(1000 * 2 ** n)} ${left === 1 ? '' : 'a testa'}.`;
  $('coins').innerHTML = `<p aria-live="polite"><b>${text}</b>${end && left ? ' Solo fortuna, nessun metodo.' : ''}</p><div class="crowd" aria-hidden="true">${alive.map(a => `<i${a ? ' class="on"' : ''}></i>`).join('')}</div>
    <div class="gbtn">${end ? '<button class="main" data-c="again">Ricomincia</button>' : '<button class="main" data-c="toss">Lancia la moneta</button>'}</div>`;
}
const newCoins = () => { coins = { alive: Array(1000).fill(true), n: 0 }; };
newCoins(); renderCoins();
$('coins').addEventListener('click', e => {
  const c = e.target.closest('[data-c]')?.dataset.c; if (!c) return;
  if (c === 'again') newCoins(); else { coins.alive = coins.alive.map(a => a && Math.random() < 0.5); coins.n++; }
  renderCoins(); $('coins').querySelector('button').focus({ preventScroll: true });
});

// Calcolatore del risparmio mensile
$('pac').innerHTML = `<div class="pair"><label class="field" for="pacm"><span>Ogni mese, in euro</span><input type="number" id="pacm" inputmode="decimal" min="1" step="any"></label>
  <label class="field" for="pacy"><span>Per <b id="pacyout"></b></span><input type="range" id="pacy" min="1" max="40"></label></div><div id="pacbars"></div><p id="pactext" aria-live="polite"></p>`;
app.ui.pac ??= { m: '100', y: 20 };
$('pacm').value = app.ui.pac.m; $('pacy').value = app.ui.pac.y;
function renderPac() {
  const m = Math.max(0, Number(app.ui.pac.m) || 0), y = app.ui.pac.y, paid = m * 12 * y;
  const rows = [['Hai versato', paid], ['Rende −2%', savings(m, y, -0.02)], ['Rende 2%', savings(m, y, 0.02)], ['Rende 5%', savings(m, y, 0.05)]], top = Math.max(1, ...rows.map(r => r[1]));
  $('pacyout').textContent = `${y} ${y === 1 ? 'anno' : 'anni'}`;
  $('pacbars').innerHTML = rows.map(([l, v], i) => bar(l, v / top, eur0(v), i === 0 ? 'var(--soft)' : '')).join('');
  $('pactext').textContent = `Sono tre esempi di rendimento medio annuo, prima di tasse e costi, non previsioni. Attenzione ai prezzi: se salissero del 2% l’anno, tra ${y} ${y === 1 ? 'anno' : 'anni'} ${eur0(rows[3][1])} comprerebbero quanto ${eur0(rows[3][1] / 1.02 ** y)} di oggi.`;
}
renderPac();
$('pacm').addEventListener('input', e => { app.ui.pac.m = e.target.value; renderPac(); save(); });
$('pacy').addEventListener('input', e => { app.ui.pac.y = Number(e.target.value); renderPac(); save(); });

// Esercizio: grafici casuali, si prova a indovinare il seguito
const ROUNDS = 10;
let game = null;
function newRound(g) {
  const s = { rng: seed() }, data = [100];
  while (data.length < 81) data.push(E.nextPrice(s, data.at(-1), 0.25));
  return { n: g?.n ?? 0, hit: g?.hit ?? 0, data, guess: null };
}
function renderGame() {
  const { n, hit, data, guess } = game, done = guess !== null, last = done && n === ROUNDS;
  const view = done ? data : data.slice(0, 61), lo = Math.min(...data), hi = Math.max(...data);
  const at = (p, i) => `${(6 + i * 3.85).toFixed(1)} ${(140 - ((p - lo) / (hi - lo)) * 125).toFixed(1)}`;
  const path = a => a.map(([p, i], k) => (k ? 'L' : 'M') + at(p, i)).join('');
  const all = view.map((p, i) => [p, i]), up = data[80] > data[60], right = done && (guess > 0) === up;
  const verdict = hit >= 7 ? 'Sembra bravura, ma è fortuna: con prezzi casuali 7 o più risposte giuste capitano a circa 17 persone su 100.' : hit <= 3 ? 'È andata male, ma non vuol dire niente: con prezzi casuali 3 o meno risposte giuste capitano a circa 17 persone su 100.' : 'È quello che ci si aspetta tirando a caso: circa 5 su 10.';
  $('game').innerHTML = `<p>${done ? (right ? 'Giusto' : 'Sbagliato') + `: il prezzo è ${up ? 'salito' : 'sceso'}.` : 'Guarda il grafico, cerca trend, supporti e resistenze, poi scegli: da qui sale o scende?'}</p>
    <figure><svg viewBox="0 0 320 150" role="img" aria-label="Grafico casuale numero ${done ? n : n + 1}"><path class="p" d="${path(all.slice(0, 61))}"/>${done ? `<path class="${up ? 'gu' : 'gd'}" d="${path(all.slice(60))}"/>` : ''}<path class="d" d="M${at(data[60], 60).split(' ')[0]} 8V144"/></svg></figure>
    <p class="hint">Grafico ${done ? n : n + 1} di ${ROUNDS}. Giuste finora: ${hit}.</p>
    ${last ? `<p class="verdict">${hit} su ${ROUNDS}. ${verdict}</p><p>Questi grafici sono generati a caso, eppure trend e figure sembrano veri. Nei mercati reali distinguere un segnale da una coincidenza è altrettanto difficile: per questo servono lo stop e una cifra piccola.</p>` : ''}
    <div class="gbtn">${done ? `<button class="main" data-g="${last ? 'again' : 'next'}">${last ? 'Ricomincia' : 'Prossimo grafico'}</button>` : '<button data-g="1">Sale</button><button data-g="-1">Scende</button>'}</div>`;
}
game = newRound(); renderGame();
$('game').addEventListener('click', e => {
  const g = e.target.closest('[data-g]')?.dataset.g; if (!g) return;
  if (g === 'next') game = newRound(game);
  else if (g === 'again') game = newRound();
  else { game.guess = Number(g); game.n++; if ((game.guess > 0) === (game.data[80] > game.data[60])) game.hit++; }
  renderGame(); $('game').querySelector('[data-g]').focus({ preventScroll: true });
});
function renderGlossary() {
  const q = $('gsearch').value.trim().toLowerCase(), hits = GLOSSARY.filter(g => g.join(' ').toLowerCase().includes(q));
  $('glossary').innerHTML = hits.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('') || '<dd>Nessun termine trovato.</dd>';
}
$('gsearch').addEventListener('input', renderGlossary);

// Confronto tra investimenti
$('coptions').innerHTML = OPTIONS.map(o => `<details id="o-${o.id}"><summary>${o.name} <small>Rischio ${o.risk.toLowerCase()}</small></summary><p>${o.what}</p><dl class="stackrows"><dt>Quanto rende</dt><dd>${o.gives}</dd><dt>Il caso brutto</dt><dd>${o.bad}</dd><dt>Tasse</dt><dd>${o.tax}</dd></dl><p class="note">${o.warn}</p></details>`).join('');
$('chor').innerHTML = HORIZONS.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
$('csources').innerHTML = COMPARE_SOURCES.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('');
$('cdate').textContent = CHECKED;
if (app.ui.amount) $('camount').value = app.ui.amount;
const SHORT = { deposito: 'Deposito', buoni: 'Buoni Poste', bot: 'BOT', btp: 'BTP', etf: 'ETF', azione: 'Una azione', leva: 'Leva' };
function renderCompare() {
  const v = Number($('camount').value), amount = v > 0 ? v : 1000, y = afterYear(amount, 0.04);
  $('cbars').innerHTML = OPTIONS.map(o => bar(SHORT[o.id], o.worst === 1 && o.id === 'deposito' ? Math.min(1, 100000 / amount) : o.worst, eur0(o.id === 'deposito' ? Math.min(amount, 100000) : amount * o.worst), o.worst === 0 ? '#ff9a88' : '')).join('');
  $('cinfl').textContent = `A novembre 2026 i prezzi in Italia erano più alti del 5,4% rispetto a un anno prima. Se continuasse così, tra un anno per comprare quello che oggi costa ${eur0(amount)} ti servirebbero ${eur0(y.needed)}. Con un conto deposito al 4% lordo, tolti tasse e bollo, ne avresti ${eur0(y.have)}. La cifra non scende, ma compri un po’ meno.`;
}
$('camount').addEventListener('input', e => { app.ui.amount = e.target.value; renderCompare(); save(); });

// Soldi veri
$('manual').innerHTML = CHECKS.map(([id, t]) => `<label for="c-${id}"><input type="checkbox" id="c-${id}">${t}</label>`).join('');
$('manual').addEventListener('change', e => { app.checks[e.target.id.slice(2)] = e.target.checked; save(); renderReady(); });
function renderReady() {
  const st = E.stats(app.sim);
  const auto = [
    [doneCount() === LESSONS.length, `Tutte le lezioni completate (${doneCount()} su ${LESSONS.length})`],
    [st.count >= 30, `Almeno 30 operazioni chiuse (${st.count})`],
    [st.count > 0 && st.noStop === 0, `Stop loss su ogni operazione (${st.noStop} senza)`],
    [st.count > 0 && st.forced === 0, `Nessuna chiusura forzata (${st.forced})`],
    [st.count > 0 && st.worstShare <= 0.02, `Mai perso più del 2% del capitale in una volta (massimo ${pct(st.worstShare)})`],
  ];
  $('auto').innerHTML = auto.map(([ok, t]) => `<li><b class="${ok ? 'up' : 'down'}">${ok ? 'Fatto' : 'Manca'}</b><span>${t}</span></li>`).join('');
  for (const [id] of CHECKS) $('c-' + id).checked = !!app.checks[id];
  const miss = auto.filter(a => !a[0]).length + CHECKS.filter(([id]) => !app.checks[id]).length;
  $('ready').textContent = miss ? (miss === 1 ? 'Manca ancora 1 punto. Per ora resta sui soldi virtuali.' : `Mancano ancora ${miss} punti. Per ora resta sui soldi virtuali.`) : 'Hai le basi. Se decidi di provare, parti da una cifra minima e tieni la leva bassa.';
}

fillTicket(); renderGlossary(); save(); route();
addEventListener('hashchange', route);
// Uso senza rete e installazione sul telefono, dove il browser lo permette
if (window.top === window && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
