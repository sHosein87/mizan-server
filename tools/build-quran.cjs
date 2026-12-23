'use strict';
/* Builds quran.json (compact, Arabic only) from the npm package quran-json (CC BY-SA 4.0; Uthmani text from the Noble Quran Encyclopedia).
 * Usage: npm pack quran-json@3.1.2 && tar xzf quran-json-3.1.2.tgz && node tools/build-quran.cjs package/dist/quran.json
 * Output: { v:1, s:[[arabicName, "meccan"|"medinan", [ayah, ...]], ...] } — 114 surahs, 6236 ayahs; the surah's own bismillah is not an ayah (except al-Fatiha, where it is ayah 1). */
const fs = require('node:fs');
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
/* The source writes the "open" tanween marks with the legacy code points U+0657 / U+065E / U+0656 (they only render properly in the KFGQPC fonts).
 * Amiri Quran has no glyph for U+065E, so they are re-encoded to the standard open-tanween code points U+08F0 / U+08F1 / U+08F2 — same letters, same marks. */
const fix = t => t.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2');
const out = { v: 1, s: src.map(c => [c.name, c.type, c.verses.map(v => fix(v.text))]) };
fs.writeFileSync(__dirname + '/../quran.json', JSON.stringify(out));
console.log('surahs', out.s.length, 'ayahs', out.s.reduce((n, c) => n + c[2].length, 0));
