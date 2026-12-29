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
