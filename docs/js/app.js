import * as E from './engine.js';
import { LESSONS, GLOSSARY, SOURCES, CHECKS } from './guide.js';

const $ = id => document.getElementById(id);
const KEY = 'menga.v1';
const nf = (d, o) => new Intl.NumberFormat('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always', ...o });
const clean = n => (Math.abs(n) < 0.005 ? 0 : n);
const eur = n => nf(2, { style: 'currency', currency: 'EUR' }).format(clean(n));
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
const VIEWS = ['simula', 'rischio', 'guida', 'soldi-veri'];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'simula';
  for (const x of VIEWS) $('v-' + x).hidden = x !== v;
  for (const a of $('tabs').children) a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (v !== 'simula') setPlaying(false);
  ({ simula: renderSim, rischio: renderRisk, guida: renderGuide, 'soldi-veri': renderReady })[v]();
  scrollTo(0, 0);
}

// Simulatore
$('markets').innerHTML = E.MARKETS.map(m => `<button data-m="${m.id}">${m.name}</button>`).join('');
function renderSim() { renderAccount(); renderMarket(); renderPreview(); renderPositions(); renderJournal(); }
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
  save(); renderAccount(); renderMarket(); renderPreview(); renderPositions();
  if (out.length) {
    renderJournal();
    toast(out.map(c => `${E.market(c.market).name}: ${REASON[c.reason].toLowerCase()}, ${signed(c.net)}.`).join(' '));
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
  setPlaying(false); app.sim = E.newState(seed()); save(); renderSim(); toast('Nuovo conto virtuale da 10.000 €.');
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
$('lessons').innerHTML = LESSONS.map(l => `<details id="l-${l.id}"><summary>${l.title} <small id="done-${l.id}"></small></summary>${l.html}<div class="quiz" data-l="${l.id}"><b>${l.q}</b>${l.a.map((a, i) => `<button data-i="${i}">${a}</button>`).join('')}<p aria-live="polite"></p></div></details>`).join('');
$('sources').innerHTML = SOURCES.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('');
const doneCount = () => LESSONS.filter(l => app.quiz[l.id]).length;
function renderGuide() {
  const n = doneCount();
  $('progress').textContent = n === LESSONS.length ? 'Hai completato tutte le lezioni. Ora allenati nel simulatore.' : `${n} ${n === 1 ? "lezione completata" : "lezioni completate"} su ${LESSONS.length}. Ogni lezione finisce con una domanda.`;
  $('meter').style.width = (n / LESSONS.length) * 100 + '%';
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
function renderGlossary() {
  const q = $('gsearch').value.trim().toLowerCase(), hits = GLOSSARY.filter(g => g.join(' ').toLowerCase().includes(q));
  $('glossary').innerHTML = hits.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('') || '<dd>Nessun termine trovato.</dd>';
}
$('gsearch').addEventListener('input', renderGlossary);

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
