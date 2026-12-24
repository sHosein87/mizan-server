'use strict';
/* node tools/build-duas.cjs book.json
 * Arabic source: https://github.com/OpenShiaLib/mafatih-al-jinan/blob/73459fa9dc36148a04ab601996cc816779583ac0/content/ar/book.json
 * Persian working translation by Mizan, not part of the source edition.
 * Each line of duas-fa.txt starts with a short matching cue, never inserted into the Arabic.
 * A leading ! identifies a direction, not words to recite. */
const fs = require('node:fs');
const raw = fs.readFileSync(process.argv[2]);
if (require('node:crypto').createHash('sha256').update(raw).digest('hex') !== '69567478d319d4511dc74cf61fa626d07b83f2a53affa3b629f055695a1194c1') throw Error('Wrong source edition. Check block references before rebuilding.');
const book = JSON.parse(raw);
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
  ['ahd', 'دعای عهد', 'هر صبح', 'تجدید عهد با امام زمان (عج)؛ طبق روایت مفاتیح چهل صبح خواندن آن توصیه شده است.', 51, [104, 106]],
  ['nudba', 'دعای ندبه', 'صبح جمعه‌ها و اعیاد', 'دعای فراق و انتظار امام زمان (عج)؛ صبح جمعه‌ها و عیدهای فطر، قربان و غدیر خوانده می‌شود.', 51, [89]],
  ['ashura', 'زیارت عاشورا', 'زیارت امام حسین (ع)', 'زیارت مشهور امام حسین (ع) که از امام باقر (ع) روایت شده است.', 48, [243]],
  ['jamia', 'زیارت جامعهٔ کبیره', 'زیارت همهٔ امامان (ع)', 'زیارت جامع که کنار حرم هر امام خوانده می‌شود. بین دو بخش، توضیح خود مفاتیح آمده است.', 53, [12, 'n17', 18]],
  ['aminullah', 'زیارت امین‌الله', 'زیارت امیرمؤمنان (ع)', 'زیارتی معتبر که کنار حرم امیرمؤمنان (ع) و دیگر ائمه خوانده می‌شود. بین بخش‌ها، توضیح خود مفاتیح آمده است.', 45, [81, 'n82', 83]],
  ['faraj', 'دعای فرج', 'الهی عظم البلاء', 'دعای کوتاه برای گشایش کار و فرج امام زمان (عج).', 26, [49]]
];
const ziyarat = new Set(['ashura','jamia','aminullah']);
const entries = LIST.map(([id,t,s,n,ch,blocks])=>({id,t,s,n,ch,blocks:blocks.map(b=>Number(String(b).replace('n',''))),cat:ziyarat.has(id)?'ziyarat':'dua'}));
const add=(id,t,s,ch,blocks,cat='dua',extra={})=>entries.push({id,t,s,n:s,ch,blocks,cat,...extra});
add('salamat','دعای سلامتی امام زمان (عج)','اللهم کن لولیک · نام حضرت طبق راهنمای مفاتیح در متن آمده است',31,[256]);
add('taat','دعای توفیق طاعت','اللهم ارزقنا توفیق الطاعة · دعای امام زمان (عج)',26,[53]);
add('rajab','دعای ماه رجب','یا من أرجوه لکل خیر · پس از نمازها',30,[34,35]);
add('reza-salat','صلوات مخصوص امام رضا (ع)','به نقل ابن‌قولویه · علی بن موسی الرضا',50,[53]);
add('reza','زیارت امام رضا (ع)','به نقل شیخ مفید در مقنعه',50,[56,57,58],'ziyarat');
add('arbaeen','زیارت اربعین','زیارت امام حسین (ع) در بیستم صفر',48,[272],'ziyarat');
add('yasin','زیارت آل یاسین','سلام بر امام زمان (عج) · سلام علی آل یس',51,[58],'ziyarat');
add('hajj','دعای طلب حج','اللهم ارزقنی حج بیتک الحرام · ماه رمضان',31,[15]);
add('ali-azim','یا علی یا عظیم','بعد از نمازهای واجب ماه رمضان',31,[17]);
add('qubur','دعای گشایش برای همگان','اللهم أدخل علی أهل القبور السرور · ماه رمضان',31,[20]);
const week=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
[18,3,5,8,11,13,16].forEach((b,day)=>add('week'+day,'دعای روز '+week[day],'دعاهای ایام هفته',22,[b],'week',{day}));
for(const [id,b,t,day] of [['z0',6,'پیامبر اکرم (ص)',0],['z1',13,'امیرالمؤمنین (ع)',1],['zahra',17,'حضرت زهرا (س)',1],['hasan',21,'امام حسن (ع)',2],['husayn',24,'امام حسین (ع)',2],['z3',27,'امامان سجاد، باقر و صادق (ع)',3],['z4',31,'امامان کاظم، رضا، جواد و هادی (ع)',4],['z5',34,'امام حسن عسکری (ع)',5],['z6',37,'امام زمان (عج)',6]])
  add(id,'زیارت '+t,'زیارت روز '+week[day],24,[b],'ziyarat',{day});
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
book.chapters[31].blocks.map((x,b)=>({x,b})).filter(({x,b})=>b>=354&&b<=386&&x.type==='p').forEach(({b},i)=>add('ram'+(i+1),'دعای روز '+fa(i+1)+' رمضان','دعاهای روزانهٔ ماه رمضان',31,[b],'ramadan',{ram:i+1}));
// Explicit errata, kept separate from spelling normalization. See also the closing
// petition in https://alseraj.net/مفاتيح_الجنان/دعاء-أبي-حمزة-الثمالي/
const errata={
  abuhamza:[['شَيْيء','شَيْء'],['وَاسْأَلاوُ','وَاسْأَلُوا'],['شَيْي خاضِعٌ','شَيْءٍ خاضِعٌ'],['عَنّيك','عَنّي'],['لَنْ يُصيبَني ما','لَنْ يُصيبَني إِلّا ما']],
  ahd:[['اِالّا','إِلّا']], jamia:[['مَثْوايهُ','مَثْواهُ'],['تُزِ غْ','تُزِغْ']],
  arbaeen:[['اَتياكَ الْيَقينُ','أَتاكَ الْيَقينُ']], week5:[['الْقِامَةِ','الْقِيامَةِ']]
};
function source(x){
  const blocks=x.blocks.map(i=>book.chapters[x.ch].blocks[i].text);
  if(x.cat==='ramadan')blocks[0]=blocks[0].split(':')[1];
  if(x.id==='salamat')blocks[0]=blocks[0].split(' (')[0].replace('فلان بن فلان وتقول عوض فلان بن فلان ','');
  if(x.id==='rajab'){blocks[0]=blocks[0].slice(blocks[0].indexOf('یا مَنْ اَرْجُوهُ'));blocks[1]=blocks[1].split(':').pop();}
  if(x.id==='zahra')blocks[0]=blocks[0].slice(blocks[0].indexOf('اَلسَّلامُ'));
  let ar=convert(blocks.map(t=>t.trim()).join(' '));
  for (const [before,after] of errata[x.id]||[]) {
    if(ar.split(before).length!==2)throw Error('check correction '+before);
    ar=ar.replace(before,after);
  }
  return ar;
}
const key=s=>strip(s).replace(/[آإأٱ]/g,'ا').replace(/[یى]/g,'ي').replace(/ک/g,'ك').replace(/[ؤ]/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/[^ء-غف-ي]/g,'');
const translations=new Map();
let current;
for(const line of fs.readFileSync(__dirname+'/duas-fa.txt','utf8').trim().split(/\r?\n/)){
  if(!line)continue;
  if(line.startsWith('@')){
    const id=line.slice(1);
    if(translations.has(id))throw Error('duplicate '+id);
    translations.set(id,current=[]);continue;
  }
  const [cue,fa,more]=line.split('|');
  if(!fa?.trim()||more!==undefined||(!current.length)!==(!cue))throw Error(line);
  current.push([cue,fa]);
}
function build(x){
  const ar=source(x),words=ar.split(/\s+/);
  const a=translations.get(x.id);
  if(!a?.length)throw Error('no translation '+x.id);
  const keys=words.map(key), clean=keys.join('');
  const offsets=new Map();
  let at=0;
  keys.forEach((w,i)=>{if(w)offsets.set(at,i);at+=w.length;});
  let pos=0;
  const starts=a.map(([cue],i)=>{
    if(!i)return 0;
    for(let n=clean.indexOf(key(cue),pos+1);n>=0;n=clean.indexOf(key(cue),n+1)){
      if(offsets.has(n)){pos=n;return offsets.get(n);}
    }
    throw Error('missing cue '+x.id+' '+cue);
  });
  const segs=a.map(([cue,tr],i)=>[cue.startsWith('!')?'n':'d',words.slice(starts[i],starts[i+1]).join(' '),tr]);
  if(segs.map(r=>r[1]).join(' ')!==ar.replace(/\s+/g,' '))throw Error('lost Arabic '+x.id);
  return {...x,segs,...(errata[x.id]?{edits:errata[x.id]}:{})};
}
if(require.main===module){
  const d=entries.map(build);
  if(d.length!==translations.size)throw Error('unexpected translation');
  fs.writeFileSync(__dirname+'/../duas.json',JSON.stringify({v:2,source:'73459fa9dc36148a04ab601996cc816779583ac0',d}));
  console.log(d.length,'titles',d.reduce((n,x)=>n+x.segs.length,0),'parallel segments');
}
module.exports={entries,source,translations,build};
