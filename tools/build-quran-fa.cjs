'use strict';
/* Builds fa-khorramshahi.json (Persian translation by Baha'oddin Khorramshahi) from the Tanzil edition republished in fawazahmed0/quran-api
 * (editions/fas-bahaoddinkhorra.json; original source: https://tanzil.net).
 * Usage: node tools/build-quran-fa.cjs fas-bahaoddinkhorra.json
 * Output: { v:1, t:[[ayah, ...] x 114] } in the same order as quran.json. The wording is NOT edited; only spacing around the text ends is trimmed
 * and a leftover ZWNJ at the end of an ayah is dropped. Fails if the structure differs from quran.json. */
const fs = require('node:fs');
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).quran, ar = JSON.parse(fs.readFileSync(__dirname + '/../quran.json', 'utf8'));
const t = ar.s.map(() => []);
for (const v of src) {
  const row = t[v.chapter - 1];
  if (!row || v.verse !== row.length + 1) throw new Error('unexpected order at ' + v.chapter + ':' + v.verse);
  row.push(v.text.replace(/[\u200c\s]+$/, '').trim());
}
ar.s.forEach((c, i) => { if (t[i].length !== c[2].length || t[i].some(x => !x)) throw new Error('structure mismatch in surah ' + (i + 1)); });
fs.writeFileSync(__dirname + '/../fa-khorramshahi.json', JSON.stringify({ v: 1, t }));
console.log('surahs', t.length, 'ayahs', t.reduce((n, r) => n + r.length, 0));
