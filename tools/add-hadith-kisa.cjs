'use strict';
/* node tools/add-hadith-kisa.cjs — adds «حدیث کسا» to duas.json and tools/duas-fa.txt from tools/hadith-kisa.json.
 * Arabic: OpenShiaLib/mafatih-al-jinan (chapter 56, «حديث الكساء»), letters/marks normalised the same way as the other texts.
 * Persian: Mizan's working translation (needs human review), not part of the source edition. Safe to re-run: replaces an existing «kisa». */
const fs = require('node:fs'), path = require('node:path');
const { ar, fa } = JSON.parse(fs.readFileSync(path.join(__dirname, 'hadith-kisa.json'), 'utf8'));
if (ar.length !== fa.length) throw Error('paragraph count differs');
const file = path.join(__dirname, '..', 'duas.json'), db = JSON.parse(fs.readFileSync(file, 'utf8'));
const entry = {
  id: 'kisa', t: 'حدیث کسا', s: 'عن فاطمة الزهراء عليها السلام', n: 'روایت فاطمهٔ زهرا (س) از جمع شدن اهل بیت زیر کساء و فضیلت یاد کردن این خبر.',
  ch: 56, blocks: [1], cat: 'dua', segs: ar.map((a, i) => ['d', a, fa[i]]),
};
db.d = db.d.filter(x => x.id !== 'kisa');
db.d.splice(db.d.findIndex(x => x.id === 'faraj') + 1, 0, entry);
fs.writeFileSync(file, JSON.stringify(db));
const bare = s => s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').split(/\s+/).slice(0, 3).join(' ');
const faFile = path.join(__dirname, 'duas-fa.txt');
const text = fs.readFileSync(faFile, 'utf8').replace(/\r?\n@kisa[\s\S]*?(?=\r?\n@|\s*$)/, '').trimEnd();
fs.writeFileSync(faFile, text + '\n@kisa\n' + ar.map((a, i) => (i ? bare(a) : '') + '|' + fa[i]).join('\n') + '\n');
