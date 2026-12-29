import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, CHAPTERS, GLOSSARY, SOURCES } from '../docs/js/guide.js';
import { EXTRA } from '../docs/js/guide-extra.js';

test('ogni lezione è completa e sta in un solo capitolo', () => {
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length);
  assert.equal(LESSONS.length, 12 + EXTRA.length);
  assert.equal(CHAPTERS.flatMap(c => c[1]).length, LESSONS.length);
  for (const l of LESSONS) assert.ok(l.title && l.html && l.q && l.a[l.ok] && l.why && l.min, l.id);
});
test('glossario senza doppioni e fonti con indirizzo', () => {
  assert.equal(new Set(GLOSSARY.map(g => g[0])).size, GLOSSARY.length);
  for (const s of SOURCES) assert.ok(s[1].startsWith('https://'));
});
test('confronto: ordinato dal caso meno brutto al più brutto e inflazione calcolata bene', async () => {
  const { OPTIONS, afterYear } = await import('../docs/js/compare.js');
  for (let i = 1; i < OPTIONS.length; i++) assert.ok(OPTIONS[i].worst <= OPTIONS[i - 1].worst);
  const y = afterYear(1000, 0.04);
  assert.equal(Math.round(y.needed), 1054);
  assert.equal(Math.round(y.have), 1028);
});
