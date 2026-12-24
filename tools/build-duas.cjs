'use strict';
/* Builds duas.json: ten well-known supplications and ziyarat texts from Mafatih al-Jinan (Shaykh Abbas Qomi, d. 1941; the book itself is long in the
 * public domain). Source: the Arabic digital edition in https://github.com/OpenShiaLib/mafatih-al-jinan (content/ar/book.json, "free publication").
 * Usage: node tools/build-duas.cjs book.json
 * Output: { v:1, d:[{ id, t, s, n, segs:[["d"|"n", text], ...] }] } — "d" = text to recite, "n" = the book's own rubric between two parts.
 * The words are not edited. Only the letters are normalised from the Persian typesetting of the source to Arabic ones: Persian yeh/kaf -> Arabic yeh/kaf
 * (final yeh becomes alef maqsura only for the words listed below), and "alef + sukun + vowel" (how the source types a hamza) -> hamza on alef.
 * Page markers and the book's commentary are left out. Every text must be checked against a printed edition before it is relied on. */
const fs = require('node:fs');
const book = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const MAQ = new Set('علی الی حتی متی هوی اهوی جری انطوی الهدی هدی القوی الدجی التقی النهی الحجی الحسنی الاولی اولی اخری الکبری العظمی الاعلی اعلی ادنی اقصی اشقی انمی ازکی اسنی اری یری تری وتری الوری النوی ثری طوی البلوی شکوی نجوی النجوی العدوی الصدی القذی الاسی الجوی الرجعی المبتلی الموتی القربی العمی الحمی استوی اعتدی افتری اجتری استغنی انتهی انقضی مضی بقی یبقی قضی عصی لدی موسی المصطفی المرتضی المجتبی المرتجی منتهی التقوی تقوی تعالی اوفی احلی بکی اسعی انسی فتدلی یتمنی المسمی شتی نحظی نروی صلی رضوی ابرضوی ونخزی نخزی یرجی یؤتی مجری المشتکی الکبری'.split(' '));
const strip = s => s.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
const isMaq = stem => {
  if (stem === 'فاولی') return false;
  const c = [stem];
  if (/^[وفبل]/.test(stem)) c.push(stem.slice(1));
  if (/^(وال|فال|بال|وب|ول|فل)/.test(stem)) c.push(stem.slice(2));
  return c.some(x => MAQ.has(x));
};
/** Persian-typeset source -> Arabic letters. Final yeh becomes alef maqsura only for the listed words (or after an explicit fatha), else yeh. */
function convert(text, report) {
  let t = text.replace(/ا(?:\u0652\u064E|\u064E\u0652)/g, 'أَ').replace(/ا(?:\u0652\u0650|\u0650\u0652)/g, 'إِ').replace(/ا(?:\u0652\u064F|\u064F\u0652)/g, 'أُ'); // hamza typed as alef + sukun + vowel (either order)
  t = t.replace(/[\u0621-\u065F\u0670\u06A9\u06CC\u0640]+/g, w => {
    let x = w.replace(/\u06A9/g, 'ك');
    if (x.endsWith('\u06CC')) {
      const body = x.slice(0, -1), stem = strip(w), fat = /[\u064E\u064B]$/.test(body.replace(/\u0651$/, ''));
      const maq = stem !== 'شی' && stem !== 'بشی' && ((fat && !/[\u0650]/.test(body.slice(-2))) || isMaq(stem));
      x = body.replace(/\u06CC/g, '\u064A') + (maq ? '\u0649' : '\u064A');
      if (report) (report[maq ? 'maq' : 'ya'] ||= {})[strip(w)] = (report[maq ? 'maq' : 'ya'][strip(w)] || 0) + 1;
    } else x = x.replace(/\u06CC/g, '\u064A');
    return x;
  });
  return t;
}

/* [id, title, subtitle, note, chapter, blocks]; a block is a number (text to recite) or "n<number>" (the book's rubric). */
const LIST = [
  ['kumayl', 'دعای کمیل', 'شب‌های جمعه · نیمهٔ شعبان', 'از دعاهای مشهور که به امیرمؤمنان علی (ع) نسبت داده می‌شود؛ شب‌های جمعه و شب نیمهٔ شعبان خوانده می‌شود.', 25, [10]],
  ['tawassul', 'دعای توسل', 'توسل به چهارده معصوم (ع)', 'توسل به پیامبر و اهل‌بیت (ع) برای رسیدن به حاجت.', 26, [8]],
  ['iftitah', 'دعای افتتاح', 'شب‌های ماه رمضان', 'دعایی که در هر شب ماه رمضان خوانده می‌شود.', 31, [44]],
  ['abuhamza', 'دعای ابوحمزهٔ ثمالی', 'سحرهای ماه رمضان', 'دعای طولانی سحرهای رمضان؛ ابوحمزه آن را از امام سجاد (ع) روایت کرده است.', 31, [72, 73, 85]],
  ['ahd', 'دعای عهد', 'هر صبح', 'تجدید عهد با امام زمان (عج)؛ طبق روایت مفاتیح چهل صبح خواندن آن توصیه شده است.', 51, [104]],
  ['nudba', 'دعای ندبه', 'صبح جمعه‌ها و اعیاد', 'دعای فراق و انتظار امام زمان (عج)؛ صبح جمعه‌ها و عیدهای فطر، قربان و غدیر خوانده می‌شود.', 51, [89]],
  ['ashura', 'زیارت عاشورا', 'زیارت امام حسین (ع)', 'زیارت مشهور امام حسین (ع) که از امام باقر (ع) روایت شده است.', 48, [243]],
  ['jamia', 'زیارت جامعهٔ کبیره', 'زیارت همهٔ امامان (ع)', 'زیارت جامع که کنار حرم هر امام خوانده می‌شود. بین دو بخش، توضیح خود مفاتیح آمده است.', 53, [12, 'n17', 18]],
  ['aminullah', 'زیارت امین‌الله', 'زیارت امیرمؤمنان (ع)', 'زیارتی معتبر که کنار حرم امیرمؤمنان (ع) و دیگر ائمه خوانده می‌شود. بین بخش‌ها، توضیح خود مفاتیح آمده است.', 45, [81, 'n82', 83]],
  ['faraj', 'دعای فرج', 'اللهی عظم البلاء', 'دعای کوتاه برای گشایش کار و فرج امام زمان (عج).', 26, [49]]
];
/* The source has no paragraph breaks: split after each full stop; runs longer than ~420 characters are cut before a new invocation/salutation or, failing that, at a comma or space. */
const CUT = /\s(?=(?:اَللّهُمَّ|اللّهُمَّ|اَلسَّلامُ|يا |اَشْهَدُ|اِلهي|وَاَشْهَدُ))/g;
const split = t => {
  const out = [];
  for (const sentence of t.split(/(?<=\s\.)\s+/)) {
    let rest = sentence.trim();
    while (rest.length > 420) {
      let cut = -1;
      for (const m of rest.matchAll(CUT)) { if (m.index >= 160 && m.index <= 440) { cut = m.index; break; } }
      if (cut < 0) { const c = rest.indexOf('،', 220); cut = c >= 0 && c <= 440 ? c + 1 : rest.indexOf(' ', 300); }
      if (cut < 0) break;
      out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
};
const d = LIST.map(([id, t, s, n, ch, blocks]) => ({ id, t, s, n, segs: blocks.flatMap(b => {
  const rubric = typeof b === 'string', i = rubric ? +b.slice(1) : b, blk = book.chapters[ch].blocks[i];
  if (!blk || blk.type !== 'p' || !blk.text) throw new Error('missing block ' + ch + ':' + i);
  const text = convert(blk.text);
  return rubric ? [['n', text]] : split(text).map(x => ['d', x]);
}) }));
fs.writeFileSync(__dirname + '/../duas.json', JSON.stringify({ v: 1, d }));
console.log(d.map(x => x.id + ':' + x.segs.length + '/' + x.segs.reduce((n, s) => n + s[1].length, 0)).join('  '));
