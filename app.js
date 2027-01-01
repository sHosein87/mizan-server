
/* MIZAN — core utilities: digits, escaping, Jalali calendar, date keys */
const M = window.M = { SINGLE_FILE: false };

M.VERSION = '3.49.0';
M.desktop = typeof navigator !== 'undefined' && (navigator.userAgent || '').includes('MizanDesktop/') && typeof window.chrome?.webview?.postMessage === 'function';
M.androidShell = typeof navigator !== 'undefined' && /Android/.test(navigator.userAgent) && navigator.userAgent.includes('MizanShell/');
M.localAlarms = M.androidShell && navigator.userAgent.includes('MizanAlarms/1');
M.CHANGELOG = {
  '3.49.0': ['گزارش گروه: ثبت مستقل زمان افزایش شمارنده‌ها و مدت‌زمان‌ها؛ مرزبندی روز بر اساس اذان صبح؛ و قطعی‌شدن قضای خودکار در آغاز روز بعد.'],
  '3.48.0': ['گزارش گروه: بازهٔ دقیق از اذان صبح، مغرب یا همین لحظه تا پایان ماه با تقویم دلخواه؛ همچنین شروع از نخستین روز ثبت مشترک اعضای فعلی. زمان واقعی ثبت‌ها برای گزارش دقیق ذخیره می‌شود.'],
  '3.47.0': ['جدول گروه: هر قضای ثبت‌نشدهٔ روزهای گذشته به‌صورت خودکار و قابل‌جایگزینی محاسبه می‌شود؛ یک قضا معادل سه تنبلی است؛ هدف فردی از نزدیک‌ترین عضو به هدف مرتب می‌شود.'],
  '3.46.0': ['جدول گروه: ریست خودکار هفتگی، ماهانه یا هر ۴۰ روز با انتخاب تقویم شمسی، قمری یا میلادی.'],
  '3.45.1': ['صلوات مجازات آرام‌تر: پیش‌فرض نمازِ نخوانده ۱۰۰۰ (۵۰۰ تنبلی + ۵۰۰ قضا)؛ تأخیر همان ۵۰۰. پروفایل‌های موجود تغییر نمی‌کنند و از «ویرایش» قابل تغییرند.'],
  '3.45.0': ['ادعیه: «حدیث کسا» با متن عربی اعراب‌دار و ترجمهٔ فارسی (۲۴ بند) اضافه شد.'],
  '3.44.1': ['صلوات: نیت بلند روی چیپ کوتاه می‌شود و متن کامل فقط یک بار زیر چیپ‌ها می‌آید؛ در گروه نیت تعیین‌شده همیشه کامل نشان داده می‌شود (بازشو برداشته شد).'],
  '3.44.0': ['نیت برای صلوات: پیش از شمردن، نیت را انتخاب کنید (در کارت امروز و در ذکرشمار) و شمارش هر نیت جدا ثبت می‌شود؛ جمع صلوات همان قبلی می‌ماند. مدیریت نیت‌ها با دکمهٔ «+ نیت».'],
  '3.43.0': ['پوسته: رنگ دلخواه دیگر با عوض‌کردن سبک آماده یا تم پاک نمی‌شود؛ با اولین تغییر رنگ یک «پوستهٔ من» به نام خودت ساخته می‌شود (تا ۳ پوسته، با تغییر نام و حذف)؛ رنگ «اول وقت» و «اولین فرصت» و آیکون برنامه با پوسته هم‌رنگ می‌شوند؛ رنگ خالص (مثل قرمز) دیگر برای خوانایی روشن و کم‌رنگ نمی‌شود.'],
  '3.42.3': ['ورود: چرخندهٔ بیکار پایین فرم‌ها حذف شد؛ چشم دوم (مرورگر) پنهان شد؛ صفحهٔ اول با «شروع بدون حساب (آفلاین)» شروع می‌شود و ساخت/ورود حساب گزینهٔ صریح است.'],
  '3.42.2': ['ورود مدیر سرور: اگر درخواست قبلیِ این دستگاه «تأیید نشده» مانده بود، به‌جای تکرار پیام، فرم کلید دوباره باز می‌شود (برای بازنشانی با ADMIN_RESET).'],
  '3.42.1': ['آیکن چشمِ نمایش رمز: ظریف و مینیمال (خطی)، سمت راست فیلد، و با پدینگ جدا تا رمز طولانی زیرش نرود.'],
  '3.42.0': ['پیمایش خودکار: ۲۰ سرعت (به‌جای ۱۰) و کندترین سرعت بسیار آهسته‌تر (۳ پیکسل در ثانیه به‌جای ۲۴)؛ سرعت ذخیره‌شدهٔ قبلی همان سرعت واقعی را نگه می‌دارد.'],
  '3.41.3': ['رفع باگ‌ها: صفحهٔ آرامش در موبایل باریک افقی اسکرول می‌شد؛ نقطهٔ عطف «۳۰ روز ثبت کامل» امروزِ نیمه‌کاره را کامل حساب نمی‌کند؛ شروع مجازات برای پروفایل‌های قدیمی از اولین ثبت صلوات یا پرداخت.'],
  '3.41.2': ['«دائم‌الوضو» تا وقت عشا و عادت‌های ساعتی با مهلت (مثل بیدار شدن تا ۰۶:۰۰) تا رسیدن آن ساعت در ثبت‌های باقی‌مانده و گزارش‌ها نمی‌آیند.'],
  '3.41.1': ['نمازی که هنوز وقتش نرسیده «ثبت‌نشده» حساب نمی‌شود؛ نه در فهرست ثبت‌های باقی‌مانده، نه در گزارش‌ها و جدول گروه.'],
  '3.41.0': ['تازه: «دائم‌الوضو بودن»؛ هر شب تیک می‌زنی که بوده یا نه و از روز اضافه‌شدن حساب می‌شود (حالت دینی و دلخواه با نماز).'],
  '3.40.0': ['اثر مجازات (صلوات تنبلی/قضا) فقط از روز شروعش حساب می‌شود؛ ابزار تازهٔ «اعمال ماه» با تیک؛ گزینهٔ «هم‌رنگ سیستم»؛ گوشه‌های گردِ پنجرهٔ ویندوز.'],
  '3.39.0': ['«اولین فرصت» حالا جزو «اول وقت» حساب می‌شود و «تأخیر» فقط تنبلی است؛ تقسیم «دقیقاً اول وقت / اولین فرصت» در گزارش و جزئیات عضو گروه نشان داده می‌شود.'],
  '3.38.1': ['گزارش‌ها: تقویم ماهانه با انتخاب شمسی، قمری یا میلادی؛ نمای هفتگی شمسی و قمری به‌صورت یک گزینهٔ مشترک.'],
  '3.38.0': ['گزارش‌ها: نمای هفتگی و بازهٔ دلخواه با انتخاب تقویم شمسی، قمری یا میلادی اضافه شد.'],
  '3.37.1': [
    'ادغام پشتیبان و همگام‌سازی، کارها و تراکنش‌ها را جداگانه بررسی می‌کنند. جمع ماه بر پایهٔ تقویم شمسی است و هر بار افزودن فقط یک رکورد ثبت می‌کند.',
    'گزارش مدیر بازهٔ واقعی ۷ یا ۳۰ روز اخیر را نشان می‌دهد. چیدمان جدول با تغییر عرض تنظیم می‌شود.',
    'کارت صلوات مجازات، آمار و یادآورها پرداخت نقدی و هدف هر روز را یکسان حساب می‌کنند. ماندهٔ پرداخت هم مشخص است.',
    'پیام‌های آفلاین تا ارسال حفظ می‌شوند. با لمس متن قرآن و دعا پیمایش مکث می‌کند. محاسبهٔ نقاط عطف برای سابقهٔ طولانی سریع‌تر شده است.'
  ],
  '3.37.0': ['جدول گروه: ستون‌ها حالا با اندازهٔ پنجره جا می‌گیرند (عریض، فشرده، و فقط بعد از آن اسکرول)؛ روی گوشی عمودی اگر با افقی کردن همه یک‌جا جا شوند، پیشنهاد افقی کردن می‌آید. با چرخاندن گوشی جدول دوباره تنظیم می‌شود.'],
  '3.36.0': ['«نقاط عطف»: کارت آرام و خصوصی در گزارش‌ها (فقط حالت معنوی و شخصی‌سازی) برای تداوم نماز اول وقت، چله، ۱۰۰۰ صلوات، ختم قرآن، ۳۰ روز ثبت کامل و ۳۰ روز تداوم یک عادت؛ بدون «شکست»، با پیام ملایم و قابل پنهان‌کردن.'],
  '3.35.0': ['نمودار روند روزانهٔ گزارش‌ها: با لمس، کشیدن انگشت، موس یا کلیدهای جهت‌دار، مقدار و تاریخ همان روز بالای نمودار نوشته می‌شود (مستقل از تنظیم جلوه‌های بصری).'],
  '3.34.0': ['گزارش ساده: زیر دایرهٔ اصلی، مقایسه با دورهٔ قبل (عملکرد و پوشش ثبت، با ▲/▼ و واحد) نشان داده می‌شود.'],
  '3.33.1': ['وقتی با دکمهٔ «امروز» به صفحهٔ امروز برمی‌گردی، قدم‌های قبلی پاک می‌شوند و یک «بازگشت» مستقیم پیام خروج را می‌دهد.'],
  '3.33.0': ['دکمهٔ «بازگشت» گوشی حالا در برنامه کار می‌کند: هر صفحه یک قدم به عقب می‌رود تا «امروز»؛ آنجا پیام می‌آید و بار دوم از برنامه خارج می‌شود. بازگشت اول برگهٔ باز را می‌بندد.'],
  '3.32.0': ['مدیر گروه می‌تواند لینک گفت‌وگوی گروه (تلگرام، واتساپ، روبیکا، ایتا یا بله) را در «تنظیمات گروه» بگذارد؛ همهٔ اعضا دکمهٔ ورود به آن را بالای جدول می‌بینند. در برنامهٔ نصبی لینک کپی می‌شود.'],
  '3.31.0': ['نسخهٔ نصبی (ویندوز و اندروید) حالا خودکار و حداکثر روزی یک بار بررسی می‌شود و اگر نسخهٔ جدیدتری باشد، یک بار با راهنمای مرحله‌به‌مرحلهٔ دانلود و نصب و دکمهٔ کپی لینک اطلاع می‌دهد.'],
  '3.30.3': ['«حذف همهٔ داده‌ها» حالا واقعاً به حالت اولیه برمی‌گردد: از حساب و گروه‌ها خارج می‌شود، تنظیمات دستگاه پاک می‌شود و راهنمای بار اول (ورود به حساب قبلی / شروع تازه، انتخاب حالت) دوباره باز می‌شود.'],
  '3.30.2': ['«سبک‌های آماده» به‌جای سه دایرهٔ رنگی، پیش‌نمایش کوچک چیدمان هر سبک را با توضیح کوتاه نشان می‌دهد.'],
  '3.30.1': ['اصلاح: جدول گروه با «پیش‌فرض مدیر» حالا مثل انتخاب دستی همان معیار (مثلاً جمع صلوات) به ترتیب درست مرتب می‌شود و مقدارها را نشان می‌دهد.'],
  '3.30.0': ['«صلوات مجازات» برای کسانی که حالت معنوی یا شخصی‌سازی‌شده انتخاب می‌کنند دوباره پیش‌فرض است و در حالت عمومی نمی‌آید.'],
  '3.29.1': ['مجازات «قضا خوانده شده» هم مثل «قضا شده» ۴٬۵۰۰ صلوات است (تنبلی ۵۰۰ + قضا ۴٬۰۰۰)؛ خواندن قضا وظیفه است و مجازات را برنمی‌دارد.'],
  '3.29.0': ['دو ابزار تازه در حالت عمومی: «دخل و خرج روزانه» (ثبت درآمد و هزینه، جمع روز و ماه) و «کارهای روزانه» (تیک می‌خورد و خط می‌خورد). در حالت شخصی‌سازی‌شده هم قابل روشن کردن‌اند.'],
  '3.28.0': ['تداوم 🔥 نمازها حالا «اولین فرصت» را هم ادامه می‌دهد و فقط با تنبلی، قضا یا ثبت‌نشدن می‌شکند.','استیکر 😞 با تعداد بعد از دو روز تنبلی پشت‌سرهم، و 😐 برای قضا، روی کارت نماز.'],
  '3.27.0': ['«صلوات مجازات» دیگر پیش‌فرض نیست؛ هر وقت خواستی از تنظیمات ← افزودن از بسته‌ها ← «معنوی» اضافه کن (کسانی که قبلاً داشته‌اند، نگه می‌دارند).','اصلاح: وقتی چیزی مجازات نداری (نه تنبلی نه قضا)، «صلوات مجازات» دیگر در «ثبت‌های باقی‌مانده» و درصد پوشش ثبت حساب نمی‌شود.'],
  '3.26.0': ['گزارش‌ها دو نمای «ساده» (پیش‌فرض: خلاصه، تقویم و روند) و «پیشرفته» (همهٔ جزئیات) دارد. نمودار روند روزانه دیگر از کادر بیرون نمی‌زند و نمای پیشرفته مرتب‌تر شد.'],
  '3.25.1': ['اصلاح: کلیک روی فضای خالی بالای گزارش‌ها دیگر تب «ماهانه / ۴۰ روزه» را از حالت انتخاب خارج نمی‌کند.','اصلاح: پیمایش خودکار دیگر وسط متن به‌اشتباه نمی‌گوید «به آخر متن رسیدی».'],
  '3.25.0': ['بالای متن قرآن هم مثل ادعیه شد: دکمه‌های گرد با آیکون و نوار پیشرفت سوره.'],
  '3.24.1': ['سبک‌های آماده (سالمندان، مینیمال، معنوی و …) دیگر رنگ پوسته‌ات را عوض نمی‌کنند؛ فقط چیدمان، اندازه و جلوه‌ها تغییر می‌کند. یک راهنما هم برای رفتن به «رنگ‌ها» اضافه شد.'],
  '3.24.0': ['ظاهر تازهٔ بالای متن ادعیه: نوار فشردهٔ دکمه‌های گرد (بازگشت، رفتن به بند، پیمایش خودکار، تنظیمات)، نوار پیشرفت زیر آن و کاشی‌های ابزار (محبوب، ترجمه، برنامه، کپی) در یک ردیف.'],
  '3.23.3': ['کادر جست‌وجوی ادعیه و زیارات با ظاهر بقیهٔ برنامه هماهنگ شد.'],
  '3.23.2': ['املای «رخت خواب» در عادت «رفتن به رخت خواب (بدون گوشی)» اصلاح شد (اگر اسمش را خودت عوض نکرده باشی).'],
  '3.23.1': ['صلوات مجازات: توضیح هدف و جمع بالای کارت به زبان ساده نوشته می‌شود (بدون علامت × و =).'],
  '3.23.0': ['خواندن خودکار در قرآن و ادعیه: دکمهٔ «خودکار» در نوار بالای متن، با تنظیم سرعت و مکث/ادامهٔ سریع. هر لمس یا اسکرول خودت پیمایش را متوقف می‌کند (برای روضه یا مکث وسط متن).','وقتی دعایی را که قبلاً نیمه‌کاره خوانده‌ای از فهرست باز می‌کنی، به همان بند برمی‌گردی.'],
  '3.22.0': ['مدیر سرور: کلید فقط یک‌بار لازم است. اولین دستگاه «مدیر اصلی» می‌شود و دستگاه‌های بعدی باید با تأیید او وارد شوند؛ دستگاه‌ها از داخل همان صفحه قابل حذف‌اند.'],
  '3.21.0': ['بخش «انتقادات و پیشنهادات» در تنظیمات: پیام را می‌نویسی، بدون اینترنت هم در صف می‌ماند و بعداً ارسال می‌شود، و وضعیتش (ارسال شد / دیده شد / انجام شد) را می‌بینی. سازنده پیام‌ها را در «مدیر سرور» می‌خواند.'],
  '3.20.1': ['صلوات مجازات: جمع بالای کارت حالا صلوات گفته‌شده و معادل پرداخت نقدی را با هم نشان می‌دهد؛ مثلاً ۳٬۲۰۰ + ۱٬۰۰۰ نقدی = ۴٬۲۰۰.'],
  '3.20.0': [
    'اصلاح: کارت صلوات مجازات بعد از ثبت نماز بلافاصله به‌روز می‌شود؛ نوار «ذخیره شد / در انتظار اینترنت» هنگام خواندن قرآن و ادعیه نمایش داده نمی‌شود.',
    'صلوات مجازات: بعد از ثبت تنبلی یا قضا، اعلان کوچکی هدف تازهٔ مجازات روز را نشان می‌دهد.',
    'پرداخت نقدی: هر ۱۰۰۰ صلوات برابر ۵۰ هزار تومان (قابل تغییر در ویرایش شمارنده). می‌توانی بخشی یا همهٔ هدف را نقدی بدهی؛ معادل صلواتش از هدف کم می‌شود و جمع پرداخت‌ها دیده می‌شود. «قضا خوانده شده» همچنان تنبلی (۵۰۰) را نگه می‌دارد.'
  ],
  '3.19.0': [
    'صلوات مجازات: شمارندهٔ تازه در «عبادات و اذکار» که هدف هر روزش از نمازهای همان روز حساب می‌شود؛ هر تنبلی ۵۰۰ و هر نمازِ نخوانده ۴۵۰۰ (۵۰۰ تنبلی + ۴۰۰۰ قضا). عددها در ویرایش همان شمارنده قابل‌تغییرند.',
    'تاریخ قمری به‌طور پیش‌فرض یک روز عقب‌تر از جدول اُم‌القری و هماهنگ با تقویم ایران است. اگر قبلاً «−۱» گذاشته بودید، حالا «عادی» شد و همان تاریخ را نشان می‌دهد.',
    'بازهٔ زمانی جدول گروه: وقتی «بدون روز پایان» روشن است، تاریخ پایانِ نمایشی دیگر نشان داده نمی‌شود.'
  ],
  '3.18.0': [
    'ادعیه و زیارات با ۶۶ عنوان از مفاتیح‌الجنان، ترجمهٔ پیشنهادی فارسی بندبه‌بند و پیشنهادهای امروز',
    'جست‌وجو در متن و ترجمه، نشانک، محبوب‌ها، ادامه از آخرین بند و برنامهٔ مطالعهٔ روزانه',
    'تنظیم اندازه و فاصلهٔ سطرها، زمینهٔ کاغذی و شب، کپی و ساخت تصویر از هر بند'
  ],
  '3.17.0': [
    'بخش تازهٔ «ادعیه و زیارات» در ابزار و در صفحهٔ قبله و زیارت: دعای کمیل، توسل، افتتاح، ابوحمزه، عهد، ندبه، فرج و زیارت عاشورا، جامعهٔ کبیره و امین‌الله، با متن عربی کامل. بار اول حدود ۰٫۲ مگابایت دانلود می‌شود و بعد بدون اینترنت هم کار می‌کند.'
  ],
  '3.16.0': [
    'قرآن: ترجمهٔ فارسی بهاءالدین خرمشاهی. از دکمهٔ «Aa» داخل سوره روشن می‌شود و زیر هر آیه می‌آید. بار اول حدود ۱٫۲ مگابایت دانلود می‌شود و بعد بدون اینترنت هم کار می‌کند.'
  ],
  '3.15.0': [
    'قرآن: شمارهٔ صفحه (۶۰۴ صفحهٔ چاپ مدینه) و رفتن مستقیم به هر صفحه، نشان سجدهٔ واجب، و نمایش «شب» و «کاغذی» با فاصلهٔ سطر قابل‌تنظیم.',
    'برنامهٔ ختم: قرآن را در ۷ تا ۹۰ روز برنامه‌ریزی کن؛ پیشرفت هنگام خواندن خودکار ثبت می‌شود و می‌گوید تا هدف امروز چند صفحه مانده.',
    'آیهٔ روز: در «محتوای روزانه» می‌توانی آیهٔ روز را زیر کادر امروز ببینی. ساخت تصویر از هر آیه برای اشتراک‌گذاری هم اضافه شد.',
    'نشانه‌ها، آخرین جای خواندن و برنامهٔ ختم حالا با حساب‌ات روی همهٔ دستگاه‌ها هم‌گام می‌شوند.'
  ],
  '3.14.0': [
    'ابزار تازهٔ «قرآن»: متن کامل عربی با فونت قرآنی، فهرست سوره‌ها و جزءها، جست‌وجو بدون نیاز به اعراب، نشانه‌گذاری و ادامه از آخرین جای خواندن. بعد از بار اول بدون اینترنت هم کار می‌کند.',
    'قبله و زیارت: سامرا (امام هادی و امام عسکری) و ائمهٔ بقیع اضافه شد و کاظمین سلام امام جواد (ع) را هم دارد. در نگاه اول فقط قبله، امام رضا و امام حسین دیده می‌شوند و بقیه پشت «بیشتر» هستند.',
    'بخش «مدیریت» و «داده‌ها» در یک بخش به نام «تنظیمات» ادغام شد: فعالیت‌ها، ظاهر و عمومی، اذان و یادآور، و حساب و داده.'
  ],
  '3.13.0': [
    'ویرایش چیدمان از امروز به تنظیمات ← ظاهر و عمومی ← چیدمان صفحه رفت. کارت‌ها را بکشید، سنجاق کنید یا پنهان کنید و چند چیدمان با نام دلخواه نگه دارید.',
    'با سبک‌های آماده شروع کنید یا رنگ، اندازه و ضخامت نوشته‌ها، گوشه‌ها، فاصله‌ها و جلوه‌ها را خودتان تنظیم کنید.',
    'میان‌بر ابزارهای دلخواه را به نوار اصلی اضافه کنید. ترتیب دکمه‌ها و جای نوار دسکتاپ قابل تغییر است.',
    'تاریخ‌های دلخواه و نمایش پیشرفت را انتخاب کنید. تنظیمات ظاهری را جدا از سوابق در یک فایل به دستگاه دیگر ببرید.'
  ],
  '3.12.0': [
    'چیدمان «امروز» در نمایش ساده و کامل جداگانه ذخیره می‌شود. در موبایل هر بار زدن فلش، کارت را یک جایگاه جابه‌جا می‌کند.',
    'از قبله‌نما و اوقات نماز مستقیم به انتخاب مکان بروید. بخش‌های تنظیمات حتی وقتی مرورگر امکان ذخیرهٔ ترجیحات را ندارد باز می‌شوند.',
    'تاریخ قمری و انتخاب تقویم روزه‌ها اضافه شد. اگر نیمه‌شب شرعی قابل محاسبه نباشد، به‌جای ساعت خط تیره می‌بینید.'
  ],
  '3.11.0': ['بهبود انتقال حساب و بازیابی پشتیبان، هماهنگی یادآورها با ثبت روزانه و روز استراحت، نگهداری پیشرفت دنباله‌ها و انتقال مدیریت گروه به قدیمی‌ترین عضو باقی‌مانده'],
  '3.10.0': ['طلوع و غروب، بازه‌های تقریبی فضیلت عصر و عشا و انتخاب زمان یادآوری در داده‌ها ← اوقات نماز'],
  '3.9.1': ['بررسی نسخهٔ نصبی با لینک مستقیم دریافت، تشخیص نرسیدن دادهٔ قطب‌نما و اصلاح همگام‌سازی پس از ورود.', 'برای اصلاح نمایش گزینه‌های بستن پنجره، نصب‌کنندهٔ ویندوز ۱.۰.۶ را از بخش داده‌ها دریافت کنید.'],
  '3.9.0': ['شمارش تا نماز بعدیِ خوانده‌نشده، ورود آفلاین، تنظیم قطب‌نما و صلوات خاصه امام رضا (ع).', 'متن اعراب‌گذاری‌شده ذکرها، مطالعه یا حالت تمرکز دعا، ثبت روزه و پشتیبان رمزگذاری‌شده عضویت‌ها.', 'بررسی جداگانه نسخه نصب‌کننده اندروید و ویندوز.'],
  '3.8.2': ['ذکرشمار و قبله‌نما در تب ابزار قرار گرفتند؛ میانبرهای قبلی همچنان کار می‌کنند.'],
  '3.8.1': ['صفحهٔ امروز با چیدمان ساده و جمع‌وجور؛ جزئیات گزارش، اوقات نماز و ابزارها با یک لمس باز می‌شوند. حالت کامل هم در دسترس است.'],
  '3.8.0': ['صفحهٔ امروز: پیشرفت ثبت، دسترسی سریع به فعالیت‌های باقی‌مانده و شمارش معکوس دقیق تا اذان بعدی.', 'پنل سلامت: بررسی مستقل اتصال، پایگاه‌داده، ذخیرهٔ محلی، حساب، اعلان و نسخه.'],
  '3.7.1': ['هدف روزانهٔ پیش‌فرض صلوات ۱۱۰ و دعای فرج ۵ شد (برای موارد جدید؛ مقدارهای ذخیره‌شدهٔ شما تغییر نمی‌کند).'],
  '3.7.0': ['در گروه، هدف فردی (هر عضو یک مقدار) کنار هدف مشترک تعیین می‌شود و هر کاربر می‌تواند رتبه‌ها را بر حسب مورد دلخواه ببیند.', 'تیک «نمایش وضعیت نمازها» دیگر به‌صورت پیش‌فرض روشن نیست.'],
  '3.6.0': ['جمع شمارنده‌ها و سهم هر عضو در هدف گروه، رتبه‌های مشترک و اعمال مستقیم معیارها.', 'شروع کوتاه‌تر با ورود به حساب یا بازیابی فایل و تم روشن و تیرهٔ شفق.'],
  '3.5.0': ['در اندروید ۱.۱.۰ از داده‌ها ← یادآور، اعلان آفلاین، زمان‌بندی دقیق و صدای هر دسته را تنظیم کنید.'],
  '3.4.1': ['در نسخهٔ ویندوز ۱.۰.۴، از بخش داده‌ها می‌توانید رفتار بستن پنجره و اجرای خودکار را تنظیم کنید.'],
  '3.4.0': ['در بخش «داده‌ها» میزان را روی دستگاه نصب کنید. برای دریافت نسخه‌های بعدی کافی است «به‌روزرسانی اکنون» را بزنید.'],
  '3.3.3': ['اصلاح بازگردانی پشتیبان و همگام‌سازی روزهای جدید، بررسی تاریخ‌ها و اصلاح آیکون اعلان‌ها.'],
  '3.3.2': ['حذف‌شده‌ها: انتخاب همه برای بازیابی یا حذف دائمی؛ کادر حدیث: فقط فارسی و منبع، با لمس متن عربی و دکمهٔ «بعدی»؛ آیه‌ها کامل شدند؛ جست‌وجوی مکان با غلط‌یابی (فاصله، ی/ي، یک حرف اشتباه)؛ پیام «اینترنت قطع است» به‌جای «سرور در حال روشن شدن»؛ رفع ستون‌های دیده‌شده کنار رتبه در جدول گروه.'],
  '3.3.1': ['جدول گروه: وقتی رتبه‌بندی بر اساس معیار غیر از نماز است، نمازها نه نشان داده می‌شوند و نه ارسال (مگر مدیر خودش روشن کند)؛ خلاصهٔ «چه چیزی دیده می‌شود؟» در تنظیمات گروه؛ رفع نمایش ستون‌ها زیر ستون عضو.'],
  '3.3.0': ['روز استراحت (با استثنا برای موارد مهم مثل نماز)، یادداشت روزانه، جابه‌جایی با کشیدن، میانبرهای آیکون، هدف هفتگی، چالش‌ها، جست‌وجو در تاریخچه، بینش‌های همبستگی، تاریک شدن خودکار شب‌ها، تشویق و هدف مشترک در گروه.'],
  '3.2.0': ['محتوای روزانه: جملهٔ انگیزشی (با ستارهٔ متن اصلی و منبع)، انتخاب حدیث/جمله/هر دو، جمله‌های شخصی، و شمارندهٔ روزهای پشت‌سرهم برای هر عادت.'],
  '3.1.1': ['ترتیب پیش‌فرض کادرها: عبادت‌ها و بسته‌های عادت به ترتیب استفاده در طول روز، و «عادت‌های شخصی» (مسواک و نخ دندان) و «خواب و بیداری» در پایین‌ترین جای صفحه.'],
  '3.1.0': ['حدیث روزانه، مرور هفتگی، حالت روان برای صفحه‌های ۹۰/۱۲۰ هرتز، بازهٔ زمانی گروه با پیشنهاد اعضا، شمارش صلوات بدون همگام‌سازی در هر ضربه، درخشش دور کادر نماز، جدول گروه روان‌تر و اصلاح هشدار نمازهای ثبت‌شده.'],
  '3.0.0': ['حالت‌های برنامه: معنوی، عمومی و شخصی‌سازی؛ راهنمای اولین ورود قدم‌به‌قدم', 'بسته‌های عادت آماده (تندرستی، ذهن و آرامش، رشد، کار، روابط، مالی)', 'تب «آرامش»: زمان‌سنج مدیتیشن با تنفس هدایت‌شده'],
  '2.6.0': ['صفحهٔ جدید «قبله»: جهت و فاصلهٔ قبله، بیت‌المقدس و شش حرم با قطب‌نمای زنده و سلام کوتاه'],
  '2.5.1': ['کارت مکان نماز: نمایش مکان فعلی با دکمهٔ «تغییر مکان»', 'اعلان آزمایشی حالا تشخیص می‌دهد اعلان به دستگاه رسید یا نه و علت احتمالی را می‌گوید'],
  '2.5.0': ['اعلان واقعی (Web Push): اذان و یادآوری تأخیر نماز حتی وقتی برنامه بسته است', 'دکمهٔ اعلان آزمایشی برای اطمینان از کار کردن'],
  '2.4.1': ['دکمهٔ نمایش رمز (چشم) در همهٔ فیلدهای رمز: ورود به حساب، پشتیبان و پنل مدیر سرور'],
  '2.4.0': ['مکان اوقات نماز: استان ← شهرستان ← شهر با ترتیب الفبا، و جست‌وجوی روستا', 'تغییر نام کاربری حساب؛ نام کاربری حساس به حروف بزرگ و کوچک است', 'پشتیبان‌گیری با گزینهٔ همراه کردن نام کاربری، یا فایل رمزگذاری‌شده شامل رمز حساب'],
  '2.3.0': ['اوقات نماز: انتخاب شهر یا موقعیت من در بخش «داده‌ها»، محاسبهٔ آفلاین', 'در صفحهٔ امروز: اذان بعدی با شمارش معکوس و ساعت اذان روی کارت هر نماز', 'اعلان سر وقت اذان و یادآوری تأخیر برای نمازِ ثبت‌نشده'],
  '1.12.0': ['۱۰ تم رنگی، هر کدام با حالت تیره و روشن (داده‌ها ← ظاهر برنامه)'],
  '1.13.0': ['کادر «ذخیره شد» بالای صفحه', 'ارسال سریع‌تر به جدول گروه (حدود ۳ ثانیه)'],
  '1.14.0': ['هدف بزرگ با نوار پیشرفت، مثلاً ۴۰٬۰۰۰ صلوات در ۴۰ روز (مدیریت ← ویرایش شمارنده)', 'اعلان به‌روزرسانی و نمایش تازه‌ها پس از آپدیت'],
  '2.2.0': ['مدیر سرور: تغییر نام هر گروه و هر عضو، حذف هر عضو از هر گروه، انتخاب هر کسی به‌عنوان مدیر', 'اصلاح تاری و پرش انیمیشن هنگام تغییر روی کارت‌ها', 'هدف مشترک گروه (مثلاً مجموع صلوات خانواده) با نوار پیشرفت جمعی و سهم هر عضو', 'گزارش هفتگی/ماهانهٔ مدیر با امکان کپی متن برای ارسال در گروه'],
  '2.1.0': ['جلوه‌های بصری: انیمیشن (خاموش/معمولی/کامل) و شفافیت و بلر، با تشخیص خودکار قدرت دستگاه (داده‌ها ← جلوه‌های بصری)', 'چیدمان کامل دسکتاپ: ستون‌بندی صفحه‌ها در صفحهٔ بزرگ', 'پشتیبان رمزگذاری‌شدهٔ روزانهٔ حساب (۷ روز اخیر) با بازگردانی', 'هشدار وقتی ۳ روز همگام‌سازی انجام نشده', 'یادآور ثبت روزانه با اعلان'],
  '2.0.0': ['پنل مدیر سرور: فهرست حساب‌ها و گروه‌ها با امکان حذف (بدون دسترسی به داده‌ها)', 'آمار حساب روی سرور و «دریافت کامل از حساب»', 'ظاهر جدید Material 3 Expressive: سطوح تونال، دکمه‌های گرد، نوار ناوبری با نشانگر، حرکت فنری و دکمهٔ شناور'],
  '1.16.0': ['دکمهٔ «بررسی نسخهٔ جدید» در داده‌ها؛ در صورت وجود نسخهٔ جدید بعد از ۳ ثانیه خودکار به‌روز می‌شود', 'بخش «مدیر سرور» برای دیدن فهرست گروه‌ها و نام اعضا (با کلید ADMIN_KEY)'],
  '1.15.1': ['آخرین عضو به‌جای «خروج»، «حذف گروه» را می‌زند', 'با خروج مدیر، عضوی با بهترین عملکرد نماز مدیر می‌شود', 'مدیر هر زمان می‌تواند گروه را برای همه حذف کند'],
  '1.15.0': ['مدیر گروه می‌تواند نام اعضا را تغییر دهد', 'مدیر معیارهای رتبه‌بندی را (تا ۳ مورد با وزن) تعیین می‌کند', 'ستون اختیاری «هدف بزرگ ٪» در جدول گروه']
};
const FA = '۰۱۲۳۴۵۶۷۸۹';
M.fa = s => String(s).replace(/\d/g, d => FA[d]);
M.en = s => String(s)
  .replace(/[۰-۹]/g, d => FA.indexOf(d))
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .replace(/[٫]/g, '.').replace(/[٬,]/g, '');
/** Persian-formatted number with grouping, at most one decimal. */
M.num = n => M.fa((Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 })).replace(/,/g, '٬').replace('.', '٫');
M.pct = r => r == null ? '—' : M.fa(Math.round(r * 100)) + '٪';
M.parseNum = s => {
  const t = M.en(s).trim();
  if (t === '') return undefined;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
M.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
M.uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- Jalali conversion (jalaali algorithm) ---------- */
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
const div = (a, b) => ~~(a / b);
const mod = (a, b) => a - ~~(a / b) * b;
function jalCal(jy) {
  const gy = jy + 621;
  let leapJ = -14, jp = BREAKS[0], jump = 0;
  for (let i = 1; i < BREAKS.length; i++) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const march = 20 + leapJ - (div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150);
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}
function g2d(gy, gm, gd) {
  const d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
}
function d2gy(jdn) {
  let j = 4 * jdn + 139361631;
  j += div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gm = mod(div(i, 153), 12) + 1;
  return div(j, 1461) - 100100 + div(8 - gm, 6);
}

/* ---------- date keys are Gregorian 'YYYY-MM-DD' ---------- */
const parts = k => k.split('-').map(Number);
const utc = k => { const [y, m, d] = parts(k); return Date.UTC(y, m - 1, d); };
M.addDays = (k, n) => new Date(utc(k) + n * 864e5).toISOString().slice(0, 10);
M.diffDays = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
M.range = (from, to) => { const out = []; for (let d = from; d <= to; d = M.addDays(d, 1)) out.push(d); return out; };
/** 0 = Saturday … 6 = Friday */
M.weekday = k => (new Date(utc(k)).getUTCDay() + 1) % 7;

M.toJalali = k => {
  const [gy, gm, gd] = parts(k);
  const jdn = g2d(gy, gm, gd);
  let jy = d2gy(jdn) - 621;
  const r = jalCal(jy);
  let n = jdn - g2d(jy + 621, 3, r.march);
  if (n >= 0) {
    if (n <= 185) return { jy, jm: 1 + div(n, 31), jd: mod(n, 31) + 1 };
    n -= 186;
  } else {
    jy -= 1; n += 179;
    if (r.leap === 1) n += 1;
  }
  return { jy, jm: 7 + div(n, 30), jd: mod(n, 30) + 1 };
};
M.fromJalali = (jy, jm, jd) => {
  const r = jalCal(jy);
  const first = `${r.gy}-03-${String(r.march).padStart(2, '0')}`;
  return M.addDays(first, (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1);
};
M.jMonthLength = (jy, jm) => jm <= 6 ? 31 : jm <= 11 ? 30 : (jalCal(jy).leap === 0 ? 30 : 29);

M.MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
M.WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
M.WD_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
M.fmtDate = (k, opt = {}) => {
  const j = M.toJalali(k);
  return (opt.weekday ? M.WEEKDAYS[M.weekday(k)] + ' ' : '') + M.fa(j.jd) + ' ' + M.MONTHS[j.jm - 1] + (opt.year ? ' ' + M.fa(j.jy) : '');
};
M.jKey = k => { const j = M.toJalali(k); return `${j.jy}/${String(j.jm).padStart(2, '0')}/${String(j.jd).padStart(2, '0')}`; };

/* ---------- Hijri (lunar) calendar ----------
 * The browser's Umm al-Qura tables are used when present; otherwise the tabular civil calendar. Iran's sighting-based months can differ
 * from both by a day (the default is Umm al-Qura minus one day), so each device may shift the result by -2..+2 days (stored locally, like the other display preferences). */
M.HIJRI_MONTHS = ['محرم', 'صفر', 'ربیع‌الاول', 'ربیع‌الثانی', 'جمادی‌الاول', 'جمادی‌الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذی‌القعده', 'ذی‌الحجه'];
/* The base calendar is Umm al-Qura moved one day back, which matches the official Iranian date far more often; the per-device correction is added on top of that.
 * Corrections saved before this change (key 'mizan-hijri-offset', counted from Umm al-Qura) are converted once: "-1" and "none" become the new normal, other
 * values keep showing the same date. */
const H_BASE = -1, hClamp = n => Math.max(-2, Math.min(2, Math.trunc(Number(n)) || 0));
let hOff = 0;
try {
  const cur = localStorage.getItem('mizan-hijri-v2');
  if (cur !== null) hOff = hClamp(cur);
  else {
    const old = hClamp(localStorage.getItem('mizan-hijri-offset'));
    hOff = old === 0 ? 0 : hClamp(old + 1);
    localStorage.setItem('mizan-hijri-v2', String(hOff));
  }
} catch {}
const hCache = new Map();
let hFmt = null;
try { const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }); if (f.resolvedOptions().calendar === 'islamic-umalqura') hFmt = f; } catch {}
const civilHijri = k => {              // tabular Islamic calendar (Kuwaiti algorithm)
  const [gy, gm, gd] = parts(k);
  const l0 = g2d(gy, gm, gd) - 1948440 + 10632, n = div(l0 - 1, 10631), l1 = l0 - 10631 * n + 354;
  const j = div(10985 - l1, 5316) * div(50 * l1, 17719) + div(l1, 5670) * div(43 * l1, 15238);
  const l2 = l1 - div(30 - j, 15) * div(17719 * j, 50) - div(j, 16) * div(15238 * j, 43) + 29, m = div(24 * l2, 709);
  return { hy: 30 * n + j - 30, hm: m, hd: l2 - div(709 * m, 24) };
};
M.hijriOffset = () => hOff;
M.setHijriOffset = n => { hOff = hClamp(n); hCache.clear(); try { localStorage.setItem('mizan-hijri-v2', String(hOff)); } catch {} };
M.toHijri = k => {
  const c = hCache.get(k); if (c) return c;
  const base = M.addDays(k, H_BASE + hOff);
  let r;
  if (hFmt) { const o = {}; for (const p of hFmt.formatToParts(new Date(utc(base) + 12 * 36e5))) o[p.type] = +p.value; r = { hy: o.year, hm: o.month, hd: o.day }; }
  else r = civilHijri(base);
  if (hCache.size > 5000) hCache.clear();
  hCache.set(k, r); return r;
};
const hVal = h => h.hy * 10000 + h.hm * 100 + h.hd;
/** Civil date key of a Hijri day. A day that does not exist in that month (30th of a 29-day month) resolves to the 1st of the next month. */
M.fromHijri = (hy, hm, hd) => {
  let k = M.addDays('1999-04-17', Math.round((hy - 1420) * 354.3667 + (hm - 1) * 29.5306 + hd - 1));
  const want = hy * 10000 + hm * 100 + hd;
  for (let i = 0; i < 45; i++) { const v = hVal(M.toHijri(k)); if (v === want) return k; k = M.addDays(k, v < want ? 1 : -1); if (i > 3 && v > want === hVal(M.toHijri(k)) < want) break; }
  for (let i = 0; i < 3 && hVal(M.toHijri(k)) < want; i++) k = M.addDays(k, 1);
  return k;
};
M.hMonthLength = (hy, hm) => M.diffDays(M.fromHijri(hy, hm, 1), hm === 12 ? M.fromHijri(hy + 1, 1, 1) : M.fromHijri(hy, hm + 1, 1));
M.fmtHijri = (k, opt = {}) => {
  const h = M.toHijri(k);
  return (opt.weekday ? M.WEEKDAYS[M.weekday(k)] + ' ' : '') + M.fa(h.hd) + ' ' + M.HIJRI_MONTHS[h.hm - 1] + (opt.year ? ' ' + M.fa(h.hy) : '');
};
M.hKey = k => { const h = M.toHijri(k); return `${h.hy}/${String(h.hm).padStart(2, '0')}/${String(h.hd).padStart(2, '0')}`; };

/* ---------- date picker: selectable Hijri, Jalali, or Gregorian calendar; value is always the civil date key ---------- */
M.CALS = {
  hijri: { name: 'قمری', pack: k => { const h = M.toHijri(k); return [h.hy, h.hm, h.hd]; }, from: (y, m, d) => M.fromHijri(y, m, d), len: (y, m) => M.hMonthLength(y, m), months: M.HIJRI_MONTHS },
  jalali: { name: 'شمسی', pack: k => { const j = M.toJalali(k); return [j.jy, j.jm, j.jd]; }, from: (y, m, d) => M.fromJalali(y, m, d), len: (y, m) => M.jMonthLength(y, m), months: M.MONTHS },
  gregorian: { name: 'میلادی', pack: k => parts(k), from: (y, m, d) => M.addDays(`${y}-${String(m).padStart(2, '0')}-01`, d - 1), len: (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(), months: ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'] }
};
M.fmtCal = (k, cal, opt = {}) => cal === 'jalali' ? M.fmtDate(k, opt) : cal === 'gregorian'
  ? new Intl.DateTimeFormat('fa-IR-u-ca-gregory', { year: 'numeric', month: 'long', day: 'numeric', ...(opt.weekday ? { weekday: 'long' } : {}) }).format(new Date(utc(k) + 12 * 36e5))
  : M.fmtHijri(k, opt);
/** Pure part of a change: the key for a chosen year/month/day (day clamped to the month), refused if it is after `max`. */
M.dpResolve = ({ cal, y, m, d, max }) => {
  const C = M.CALS[cal] || M.CALS.hijri, day = Math.min(d, C.len(y, m)), value = C.from(y, m, day);
  return max && value > max ? { value: null, future: true } : { value, clamped: day !== d };
};
let dpSeq = 0;
/** cfg: name (hidden input for forms), value (key or ''), cal, max (latest allowed key), future (extra years ahead), none (offer a "no date" checkbox), label, noneLabel, id */
M.datePicker = (cfg = {}) => {
  const cal = M.CALS[cfg.cal] ? cfg.cal : 'hijri', C = M.CALS[cal], today = M.todayKey(), id = cfg.id || 'dp' + (++dpSeq);
  const empty = !!cfg.none && !cfg.value, key = cfg.value || (cfg.max && cfg.max < today ? cfg.max : today);
  const [y, m, d] = C.pack(key), ty = C.pack(cfg.max || today)[0], hi = Math.max(y, ty + (cfg.max ? 0 : (cfg.future ?? 2))), lo = Math.min(y, ty - 10);
  const opt = (a, b, label, sel) => Array.from({ length: b - a + 1 }, (_, i) => `<option value="${a + i}" ${a + i === sel ? 'selected' : ''}>${label(a + i)}</option>`).join('');
  const dis = empty ? 'disabled' : '', label = cfg.label || 'تاریخ';
  const other = cal === 'hijri' ? 'jalali' : 'hijri';
  return `<div class="dp" data-dp data-id="${id}" data-cal="${cal}" data-name="${M.esc(cfg.name || '')}" data-max="${M.esc(cfg.max || '')}" data-future="${cfg.future ?? 2}" data-none="${cfg.none ? 1 : 0}" data-label="${M.esc(label)}" data-none-label="${M.esc(cfg.noneLabel || '')}" data-v="${empty ? '' : key}">
    ${cfg.name ? `<input type="hidden" name="${M.esc(cfg.name)}" value="${empty ? '' : key}">` : ''}
    ${cfg.none ? `<label class="dp-none"><input type="checkbox" data-dp-none ${empty ? 'checked' : ''}> ${M.esc(cfg.noneLabel || 'بدون تاریخ')}</label>` : ''}
    <div role="group" aria-label="${M.esc(label)} (${C.name})"><div class="grid3" ${empty ? 'hidden' : ''}>
      <label class="field"><span>روز</span><select class="input" data-dp-part="d" ${dis}>${opt(1, C.len(y, m), M.fa, d)}</select></label>
      <label class="field"><span>ماه</span><select class="input" data-dp-part="m" ${dis}>${opt(1, 12, i => C.months[i - 1], m)}</select></label>
      <label class="field"><span>سال</span><select class="input" data-dp-part="y" ${dis}>${opt(lo, hi, M.fa, y)}</select></label></div>
      <p class="hint" data-dp-hint>${empty ? '' : `${M.esc(M.fmtCal(key, cal, { weekday: true, year: true }))} · معادل ${M.esc(M.fmtCal(key, other, { year: true }))}`}</p></div></div>`;
};
/** Delegated `change` handler for every picker on the page. Redraws the picker and returns { value, id } (value '' = "no date"), or null for other events. */
M.dpChange = e => {
  const part = e.target?.closest?.('[data-dp-part],[data-dp-none]'), dp = part?.closest('[data-dp]');
  if (!dp) return null;
  const cfg = { name: dp.dataset.name, cal: dp.dataset.cal, max: dp.dataset.max, future: Number(dp.dataset.future), none: dp.dataset.none === '1', label: dp.dataset.label, noneLabel: dp.dataset.noneLabel, id: dp.dataset.id };
  const sel = k => Number(dp.querySelector(`[data-dp-part="${k}"]`).value);
  let value = '';
  if (!(cfg.none && dp.querySelector('[data-dp-none]').checked)) {
    const r = M.dpResolve({ cal: cfg.cal, y: sel('y'), m: sel('m'), d: sel('d'), max: cfg.max });
    if (r.future) { M.toast('تاریخ معتبر تا امروز را انتخاب کنید.'); value = dp.dataset.v || cfg.max; } else value = r.value;
  }
  dp.outerHTML = M.datePicker({ ...cfg, value });
  const next = document.querySelector(`[data-dp][data-id="${cfg.id}"]`);
  (next?.querySelector(`[data-dp-part="${part.dataset.dpPart}"]:not([disabled])`) || next?.querySelector('[data-dp-none]'))?.focus?.();
  return { value, id: cfg.id };
};

/** Logical today; hours before `dayStart` still belong to the previous day. */
M.today = (dayStart = 0, now = new Date()) => {
  // Compare local clock hours even when a daylight-saving transition changes the day's length.
  const d = new Date(now.getTime());
  if (d.getHours() < dayStart) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
M.fmtDuration = min => {
  const h = Math.floor(min / 60), m = Math.round((min % 60) * 10) / 10;
  if (!h) return M.num(m) + ' دقیقه';
  return M.num(h) + ' ساعت' + (m ? ' و ' + M.num(m) + ' دقیقه' : '');
};
/* MIZAN — colour themes. Device-level setting (not part of backups): default is the original dark "میزان" look. */
(() => {
  const KEY = 'mizan-theme';
  M.THEMES = [['mizan', 'میزان'], ['aurora', 'شفق'], ['emerald', 'زمرد'], ['forest', 'جنگل'], ['desert', 'صحرا'], ['sunset', 'غروب'], ['ruby', 'یاقوت'], ['blossom', 'شکوفه'], ['violet', 'بنفشه'], ['graphite', 'گرافیت']];
  M.MODES = [['dark', 'تیره'], ['light', 'روشن'], ['auto', 'خودکار'], ['time', 'ساعت دلخواه'], ['sun', 'طلوع و غروب']];
  const read = () => { try { const t = JSON.parse(localStorage.getItem(KEY) || 'null'); if (t?.theme==='ocean') t.theme='aurora'; if (t && M.THEMES.some(x => x[0] === t.theme) && M.MODES.some(x => x[0] === t.mode)) { if (typeof t.my !== 'string') delete t.my; return t; } } catch {} return { theme: 'mizan', mode: 'dark' }; };
  let cur = read();
  const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
  /* The icon follows the theme: the «میزان» scales are drawn on a small canvas in the current accent colours,
     then handed to the tab icon and the home-screen icon of the browser. */
  let iconKey = '';
  const paintIcon = (el) => {
    try {
      const cs = getComputedStyle(el), v = (k,f) => { const x = cs.getPropertyValue(k).trim(); return /^#[0-9a-f]{6}$/i.test(x) ? x : f; };
      const bg = v('--bg','#05070d'), beam = v('--cyan','#22d3ee'), pan = v('--blue','#3b82f6');
      const key = bg + beam + pan;
      if (key === iconKey) return;
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
      const g = canvas.getContext('2d'); if (!g) return;
      g.fillStyle = bg;
      g.beginPath();
      if (g.roundRect) g.roundRect(0,0,512,512,116); else g.rect(0,0,512,512);
      g.fill();
      g.lineCap = 'round'; g.strokeStyle = beam;
      g.lineWidth = 26; g.beginPath(); g.moveTo(98,178); g.lineTo(414,178); g.stroke();
      g.lineWidth = 24; g.beginPath(); g.moveTo(256,126); g.lineTo(256,400); g.stroke();
      g.lineWidth = 30; g.beginPath(); g.moveTo(186,410); g.lineTo(326,410); g.stroke();
      g.fillStyle = pan;
      for (const x of [154,358]) {
        g.strokeStyle = pan; g.lineWidth = 7; g.beginPath(); g.moveTo(x,178); g.lineTo(x,238); g.stroke();
        g.beginPath(); g.moveTo(x-62,238); g.lineTo(x+62,238); g.quadraticCurveTo(x,326,x-62,238); g.fill();
      }
      const url = canvas.toDataURL('image/png');
      document.querySelectorAll?.('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(l => { l.href = url; });
      iconKey = key;
    } catch {}
  };
  const apply = () => {
    const el = document.documentElement, now = new Date();
    const mode = cur.mode === 'auto' ? (dark() ? 'dark' : 'light')
      : ['time','sun'].includes(cur.mode) ? (M.look?.modeAt(cur.mode, now) || (now.getHours() >= 19 || now.getHours() < 6 ? 'dark' : 'light')) : cur.mode;
    el.dataset.theme = cur.theme; el.dataset.mode = mode;
    M.look?.paint(el, mode);
    const bg = getComputedStyle(el).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg || '#05070d');
    paintIcon(el);
  };
  M.theme = () => ({ ...cur });
  M.setTheme = t => { cur = { ...cur, ...t }; try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch {} apply(); };
  M.applyTheme = apply;
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (cur.mode === 'auto') apply(); }); } catch {}
  document.documentElement.dataset.theme = cur.theme;
  document.documentElement.dataset.mode = cur.mode === 'auto' ? (dark() ? 'dark' : 'light') : cur.mode;
  apply();
  addEventListener('DOMContentLoaded', apply);
  setInterval(() => { if (cur.mode === 'time' || cur.mode === 'sun') apply(); }, 60000);
})();
/* MIZAN — visual effects, per device: animations (off / normal / rich) and transparency+blur (off / on).
   "Auto" looks at the device: reduced-motion or a weak CPU/RAM → light; a strong one → rich + glass. */
(() => {
  const KEY = 'mizan-fx';
  M.FX_ANIM = [['auto', 'خودکار'], ['off', 'خاموش'], ['normal', 'معمولی'], ['rich', 'کامل']];
  M.FX_SMOOTH = [['auto', 'خودکار'], ['off', 'خاموش'], ['on', 'روان (۹۰/۱۲۰ هرتز)']];
  M.FX_GLASS = [['auto', 'خودکار'], ['off', 'خاموش'], ['on', 'روشن']];
  const read = () => { try { const t = JSON.parse(localStorage.getItem(KEY) || 'null'); if (t) return { anim: t.anim || 'auto', glass: t.glass || 'auto', smooth: t.smooth || 'auto' }; } catch {} return { anim: 'auto', glass: 'auto', smooth: 'auto' }; };
  let cur = read();
  /** 0 weak … 2 strong, from what the browser exposes (missing values count as average). */
  const power = () => {
    try {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
      const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
      if (cores <= 4 || mem <= 2) return 0;
      return cores >= 8 && mem >= 4 ? 2 : 1;
    } catch { return 1; }
  };
  const blurOk = () => { try { return CSS.supports('backdrop-filter', 'blur(2px)') || CSS.supports('-webkit-backdrop-filter', 'blur(2px)'); } catch { return false; } };
  /** Screen refresh rate, measured once from a few animation frames (0 = unknown). */
  let hz = 0;
  try {
    const ts = [];
    const tick = t => { ts.push(t); if (ts.length < 20) requestAnimationFrame(tick); else {
      const d = ts.slice(1).map((v, i) => v - ts[i]).sort((a, b) => a - b), mid = d[Math.floor(d.length / 2)];
      hz = mid > 0 ? Math.round(1000 / mid) : 0; apply(); M.fxHzReady?.(); } };
    requestAnimationFrame(tick);
  } catch {}
  const effective = () => {
    const p = power(), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = reduced ? 'off' : cur.anim === 'auto' ? ['off', 'normal', 'rich'][p] : cur.anim;
    const glass = !blurOk() ? 'off' : cur.glass === 'auto' ? (p === 2 ? 'on' : 'off') : cur.glass;
    const smooth = reduced || anim === 'off' ? 'off' : cur.smooth === 'auto' ? (hz >= 80 ? 'on' : 'off') : cur.smooth;
    return { anim, glass, smooth };
  };
  const apply = () => { const e = effective(), el = document.documentElement; el.dataset.anim = e.anim; el.dataset.glass = e.glass; el.dataset.smooth = e.smooth; };
  M.fx = () => ({ ...cur, eff: effective(), power: power(), blur: blurOk(), hz });
  M.setFx = t => { cur = { ...cur, ...t }; try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch {} apply(); };
  apply();
})();
/* MIZAN — data model, defaults, persistence (IndexedDB with localStorage fallback) and mutations.
 * Records are keyed by stable ids, so renaming never touches history. */
(() => {
  const DB_NAME = 'mizan', LS_KEY = 'mizan-data-v1';

  M.TYPES = {
    bool: 'انجام شد / نشد',
    status: 'چندوضعیتی',
    counter: 'شمارنده',
    duration: 'مدت زمان',
    time: 'ساعت انجام',
    text: 'یادداشت متنی'
  };
  /* Statistical meaning of a status; labels stay fully user-defined. */
  M.KINDS = {
    ontime: 'انجام کامل / اول وقت',
    delay_ok: 'تأخیر ناشی از شرایط',
    delay_lazy: 'تأخیر از روی تنبلی',
    qaza_done: 'قضا خوانده شده',
    missed: 'قضا شده / انجام‌نشده',
    excused: 'معذور (خارج از محاسبه)',
    other: 'سایر'
  };
  M.COLORS = ['#22d3ee', '#3b82f6', '#8b7cf6', '#34d399', '#f5a524', '#f4577a', '#7c8aa8'];

  M.defaultStatuses = () => [
    { id: 's_ontime', label: 'اول وقت', short: 'اول وقت', color: '#22d3ee', score: 100, kind: 'ontime' },
    { id: 's_first', label: 'غیر اول وقت، اما در اولین فرصت', short: 'اولین فرصت', color: '#3b82f6', score: 75, kind: 'delay_ok' },
    { id: 's_lazy', label: 'غیر اول وقت، از روی تنبلی', short: 'تنبلی', color: '#f5a524', score: 50, kind: 'delay_lazy' },
    { id: 's_missed', label: 'قضا شده', short: 'قضا شده', color: '#f4577a', score: 0, kind: 'missed' },
    { id: 's_qdone', label: 'قضا خوانده شده', short: 'قضا خوانده شده', color: '#8b7cf6', score: 25, kind: 'qaza_done' }
  ];
  /* The five built-in statuses keep their original hex only as the stored value; on screen they follow the theme's
     colour tokens, so switching to violet (or any custom palette) also recolours «اول وقت» and «اولین فرصت».
     A status whose colour the person changed keeps exactly that colour. */
  const STATUS_DEFAULT_COLOR = { s_ontime: '#22d3ee', s_first: '#3b82f6', s_lazy: '#f5a524', s_missed: '#f4577a', s_qdone: '#8b7cf6' };
  const STATUS_THEME_VAR = { ontime: 'var(--s-full)', delay_ok: 'var(--s-partial)', delay_lazy: 'var(--s-lazy)', missed: 'var(--s-missed)', qaza_done: 'var(--s-qdone)' };
  M.statusColor = s => {
    const fallback = STATUS_DEFAULT_COLOR[s?.id], token = STATUS_THEME_VAR[s?.kind];
    if (token && fallback && String(s.color || '').toLowerCase() === fallback) return token;
    return s?.color || fallback || 'var(--s-neutral)';
  };

  /* Rename the old default qaza labels in saved data; labels the user changed are left alone. */
  const RENAMED = {
    s_missed: ['قضا / انجام‌نشده', 'قضا نشده', 'قضا شده'],
    s_qdone: ['قضا / انجام‌شده', 'قضا شده', 'قضا خوانده شده']
  };
  M.migrate = config => {
    let changed = false;
    config.items.forEach(item => item.statuses.forEach(s => {
      const r = RENAMED[s.id];
      if (!r) return;
      if (s.label === r[0]) { s.label = r[2]; changed = true; }
      if (s.short === r[1] && s.label === r[2]) { s.short = r[2]; changed = true; }
    }));
    // a penalty counter without a start day began on the first day anything was recorded for it (salawat or payment), or today when nothing ever was
    config.items.forEach(item => {
      if (!item.penalty || item.penalty.from || !(config.createdAt < M.today())) return;
      const paid = Object.keys(M.state?.days || {}).filter(d => M.state.days[d].e?.[item.id]).sort()[0];
      item.penalty.from = paid || M.today(); changed = true;
    });
    return changed;
  };

  M.newItem = (catId, type = 'bool') => ({
    id: M.uid('i'), catId, name: '', type, prayer: false, unit: '', step: 1, target: null,
    deadline: '', inScore: type !== 'text', statuses: [], start: null, archivedAt: null
  });

  const penalty = catId => ({ ...M.newItem(catId, 'counter'), id: 'h_penalty', name: 'صلوات مجازات', unit: 'مرتبه', step: 10, inScore: false, penalty: { lazy: 500, qaza: 500 } });
  const salawat = catId => ({ ...M.newItem(catId, 'counter'), id: 'h_salawat', name: 'صلوات', unit: 'مرتبه', target: 110, step: 10 });
  const wudu = catId => ({ ...M.newItem(catId, 'bool'), id: 'h_wudu', name: 'دائم‌الوضو بودن' });
  const floss = catId => ({ ...M.newItem(catId, 'bool'), id: 'h_floss', name: 'نخ دندان' });
  const sleepItems = catId => [
    { ...M.newItem(catId, 'time'), id: 'h_wake', name: 'بیدار شدن' },
    { ...M.newItem(catId, 'time'), id: 'h_bed', name: 'رفتن به رخت خواب (بدون گوشی)' }
  ];

  /* Bring data saved by an earlier version up to the new defaults. Runs once, so later changes by
   * the user are never overridden. Returns the dates whose records were converted. */
  M.upgrade = (config, days) => {
    // spelling fix for existing users: only when the name is still the old default
    const bed = config.items.find(i => i.id === 'h_bed' && i.name === 'رفتن به رختخواب (بدون گوشی)');
    if (bed) bed.name = 'رفتن به رخت خواب (بدون گوشی)';
    if (config.defaults >= 4) return bed ? [] : null;
    const was = config.defaults || 0;
    config.defaults = 4;
    const today = M.today(config.settings?.dayStart);
    const find = (id, ...names) => config.items.find(i => !i.archivedAt && (i.id === id || names.includes(i.name.trim())));
    const category = (id, name) => {
      let c = config.categories.find(x => x.id === id && !x.deleted);
      if (!c) {
        c = config.categories.find(x => !x.deleted && x.name === name);
        if (!c) config.categories.push(c = { id: M.uid('c'), name });
      }
      return c.id;
    };
    const insert = (after, ...items) => {
      const at = after ? config.items.indexOf(after) + 1 : config.items.length;
      config.items.splice(at, 0, ...items.map(i => ({ ...i, start: today })));
    };
    const exists = id => config.items.some(i => i.id === id);

    const touched = [];
    if (was < 2) {
    const faraj = find('h_faraj', 'دعای فرج');
    if (faraj?.type === 'counter' && !faraj.target) faraj.target = 5;

    const mine = find('h_salawat', 'صلوات');
    if (mine) { if (mine.type === 'counter' && !mine.target) mine.target = 110; }
    else if (!exists('h_salawat')) insert(faraj, salawat(faraj ? faraj.catId : category('c_worship', 'عبادات و اذکار')));

    const brush = find('h_brush', 'مسواک');
    if (brush?.type === 'counter' && !brush.target) {
      brush.type = 'bool';
      brush.unit = '';
      for (const date in days) {
        const e = days[date].e[brush.id];
        if (e?.v === undefined) continue;
        e.count = e.v; // the original number is kept
        e.v = e.v > 0;
        touched.push(date);
      }
    }
    if (!find('h_floss', 'نخ دندان', 'نخ دندون') && !exists('h_floss'))
      insert(brush, floss(brush ? brush.catId : category('c_personal', 'عادت‌های شخصی')));

    if (!exists('h_wake') && !exists('h_bed')) {
      const catId = category('c_sleep', 'خواب و بیداری');
      insert(null, ...sleepItems(catId));
    }
    }
    // "staying in wudu" (ticked at night): added once for existing religious/custom-with-prayer profiles, counting from today only
    const prof = config.settings?.profile;
    if (was < 4 && !exists('h_wudu') && !(prof && prof.mode !== 'religious' && !prof.mods?.prayer))
      insert(find('h_faraj', 'دعای فرج') || find('h_salawat', 'صلوات'), wudu(category('c_worship', 'عبادات و اذکار')));
    /* The penalty-salawat counter is a default only for new religious/custom profiles (see defaultConfig and setProfile); it is not forced on existing data. */
    return touched;
  };

  M.defaultConfig = () => {
    const prayer = (id, name) => ({ ...M.newItem('c_prayer', 'status'), id, name, prayer: true, statuses: M.defaultStatuses() });
    return {
      v: 1,
      defaults: 4,
      createdAt: M.today(),
      categories: [{ id: 'c_prayer', name: 'نمازها' }, { id: 'c_worship', name: 'عبادات و اذکار' }, { id: 'c_personal', name: 'عادت‌های شخصی' }, { id: 'c_sleep', name: 'خواب و بیداری' }],
      items: [
        prayer('p_fajr', 'صبح'), prayer('p_dhuhr', 'ظهر'), prayer('p_asr', 'عصر'), prayer('p_maghrib', 'مغرب'), prayer('p_isha', 'عشا'),
        { ...M.newItem('c_worship', 'counter'), id: 'h_faraj', name: 'دعای فرج', unit: 'مرتبه', target: 5 },
        salawat('c_worship'),
        { ...penalty('c_worship'), start: null },
        wudu('c_worship'),
        { ...M.newItem('c_personal', 'bool'), id: 'h_brush', name: 'مسواک' },
        floss('c_personal'),
        ...sleepItems('c_sleep')
      ],
      settings: { dayStart: 0, chelle: null, lastBackup: null }
    };
  };

  const state = M.state = { config: null, days: {} };
  let db = null, backend = 'none', channel = null, fallbackRevision=null;
  M.onSaveError = () => {};
  M.onExternalChange = () => {};
  M.backend = () => backend;

  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const done = tx => new Promise((ok, no) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error); });

  async function openDB() {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('days'); };
    return req(r);
  }
  async function readAll() {
    const tx = db.transaction(['kv', 'days']);
    const cfg = req(tx.objectStore('kv').get('config'));
    const keys = req(tx.objectStore('days').getAllKeys());
    const vals = req(tx.objectStore('days').getAll());
    const [config, k, v] = await Promise.all([cfg, keys, vals]);
    return { config, days: Object.fromEntries(k.map((key, i) => [key, v[i]])) };
  }

  /* Write-ahead journal: IndexedDB commits are asynchronous, so a tap made right before the app
   * is closed could be lost. Each change is first noted synchronously and replayed on next start. */
  const JOURNAL = 'mizan-journal:';
  const journal = (key, value) => {
    const text = JSON.stringify(value ?? null);
    try { localStorage.setItem(JOURNAL + key, text); } catch {}
    return () => { try { if (localStorage.getItem(JOURNAL + key) === text) localStorage.removeItem(JOURNAL + key); } catch {} };
  };
  const journalKeys = () => { try { return Object.keys(localStorage).filter(k => k.startsWith(JOURNAL)); } catch { return []; } };
  async function replayJournal() {
    const keys = journalKeys();
    if (!keys.length || backend !== 'idb') return;
    const days = [];
    let config = false;
    for (const k of keys) {
      const name = k.slice(JOURNAL.length);
      try {
        const v = JSON.parse(localStorage.getItem(k));
        if (name === 'config') { if (v) { state.config = v; config = true; } }
        else { if (v) state.days[name] = v; else delete state.days[name]; days.push(name); }
      } catch {}
    }
    if (days.length) await M.saveDays(days);
    if (config) await M.saveConfig();
    // Each save clears only its own journal value, preserving newer edits.
  }

  M.load = async () => {
    let data = null;
    try {
      db = await openDB();
      data = await readAll();
      backend = 'idb';
    } catch (e) {
      try {
        fallbackRevision=localStorage.getItem(LS_KEY);
        data = JSON.parse(fallbackRevision || 'null');
        localStorage.setItem(LS_KEY + '-probe', '1');
        backend = 'ls';
      } catch (e2) { backend = 'none'; }
    }
    M.firstRun = !data?.config;
    state.config = data?.config || M.defaultConfig();
    state.days = data?.days || {};
    await replayJournal();
    const converted = M.upgrade(state.config, state.days);
    if (converted?.length) await M.saveDays(converted);
    const migrated = M.migrate(state.config) || converted !== null;
    if (!data?.config || migrated) await M.saveConfig();
    if ('BroadcastChannel' in self) {
      channel = new BroadcastChannel('mizan');
      channel.onmessage = async () => {
        if (backend !== 'idb') return;
        const d = await readAll();
        state.config = d.config; state.days = d.days;
        M.onExternalChange();
      };
    }
    navigator.storage?.persist?.().catch(() => {});
  };

  const pendingWrites = new Set();
  M.waitForWrites = async () => {
    while (pendingWrites.size) await Promise.all([...pendingWrites]);
  };
  function persist(write, snapshot) {
    const task = storeChanges(write, snapshot);
    pendingWrites.add(task);
    const remove = () => pendingWrites.delete(task);
    task.then(remove, remove);
    return task;
  }
  async function storeChanges(write, snapshot = state) {
    M.saveStatus?.begin();
    try {
      if (backend === 'idb') {
        const tx = db.transaction(['kv', 'days'], 'readwrite');
        try { write(tx.objectStore('kv'), tx.objectStore('days')); }
        catch (err) { tx.abort(); throw err; }
        const finished = done(tx);
        tx.commit?.();
        await finished;
        channel?.postMessage(1);
      } else if (backend === 'ls') {
        const serialized=JSON.stringify(snapshot);
        const writeLocal=()=>{
          if(localStorage.getItem(LS_KEY)!==fallbackRevision) throw Error('داده‌ها در پنجرهٔ دیگری تغییر کرده‌اند. صفحه را دوباره باز کنید.');
          localStorage.setItem(LS_KEY,serialized);
          fallbackRevision=serialized;
        };
        if(navigator.locks?.request) await navigator.locks.request(LS_KEY,writeLocal);
        else writeLocal();
      } else throw new Error('no storage');
      M.saveStatus?.end(true);
      if (M.localAlarms) setTimeout(() => M.androidRefresh?.(), 0);
      return true;
    } catch (e) { console.error(e); M.saveStatus?.end(false); M.onSaveError(e); return false; }
  }
  const clone = o => JSON.parse(JSON.stringify(o));
  const journaled = async (clears, saving) => {
    const ok = await saving;
    if (ok) clears.forEach(clear => clear());
    return ok;
  };
  M.saveConfig = () => {
    if (!M.syncApplying) state.config.u = Date.now(); // newest-wins when two devices changed the settings
    M.syncChanged?.({ config: true });
    const clears = backend === 'idb' ? [journal('config', state.config)] : [];
    return journaled(clears, persist(kv => kv.put(clone(state.config), 'config')));
  };
  M.saveDays = keys => {
    const clears = backend === 'idb' ? keys.map(k => journal(k, state.days[k])) : [];
    const saved = journaled(clears, persist((kv, days) => keys.forEach(k => state.days[k] ? days.put(clone(state.days[k]), k) : days.delete(k))));
    saved.then(ok => { if (ok) M.onDataChange?.(); });
    M.syncChanged?.({ days: keys });
    return saved;
  };
  M.replaceAll = async (config, days, stamp = true) => {
    const pending = journalKeys().map(k => [k, localStorage.getItem(k)]);
    const now = Date.now();
    if (stamp && M.syncEnabled?.()) for (const d in days) for (const id in days[d].e) days[d].e[id] = { ...days[d].e[id], t: now };
    if (M.syncEnabled?.()) config.u = now;
    const ok = await persist((kv, store) => {
      kv.put(clone(config), 'config');
      store.clear();
      for (const k in days) store.put(clone(days[k]), k);
    }, { config, days });
    if (!ok) return false;
    for (const [k, value] of pending) {
      try { if (localStorage.getItem(k) === value) localStorage.removeItem(k); } catch {}
    }
    for (const d in state.days) for (const id in state.days[d].e) if (!days[d]?.e?.[id]) M.tomb?.(d, id);
    state.config = config; state.days = days;
    M.syncChanged?.({ all: true });
    return true;
  };

  /* ---------- lookups ---------- */
  M.todayKey = () => M.today(state.config.settings.dayStart);
  M.item = id => state.config.items.find(i => i.id === id);
  M.category = id => state.config.categories.find(c => c.id === id);
  M.liveCategories = () => state.config.categories.filter(c => !c.deleted);
  M.entry = (date, id) => state.days[date]?.e?.[id];
  M.value = (date, id) => M.entry(date, id)?.v;
  M.status = (item, id) => item.statuses.find(s => s.id === id);
  M.liveStatuses = item => item.statuses.filter(s => !s.deleted);
  /** "صلوات مجازات": the day's target comes from that day's prayer statuses. Lazy delay = `lazy` salawat; a prayer not performed = `lazy` + `qaza`;
   *  making up a prayer keeps its original penalty. Delays caused by circumstances, excused days and unrecorded prayers add nothing. */
  M.PENALTY = { lazy: 500, qaza: 500, cash: 50000 };
  M.penaltyFor = (date, item) => {
    const { from, ...own } = item?.penalty || {}, rates = { ...M.PENALTY, ...own }, c = { lazy: 0, missed: 0, qdone: 0, recorded: 0 };
    // the penalty only counts from the day it started; earlier days (before the feature existed for this person) owe nothing
    for (const it of (from && date < from ? [] : state.config.items)) {
      if (!it.prayer || it.type !== 'status' || (it.archivedAt && date >= it.archivedAt) || (it.start && date < it.start)) continue;
      const v = M.value(date, it.id); if (v === undefined || v === '') continue;
      c.recorded++;
      const k = M.status(it, v)?.kind;
      if (k === 'delay_lazy') c.lazy++; else if (k === 'missed') c.missed++; else if (k === 'qaza_done') c.qdone++;
    }
    return { ...c, rates, total: (c.lazy + c.missed + c.qdone) * rates.lazy + (c.missed + c.qdone) * rates.qaza };
  };
  /** Cash paid for the day's penalty (toman, stored as `pay` on the day entry); `cash` toman = 1000 salawat. */
  M.penaltyPaid = (date, item) => {
    const toman = Math.max(0, Number(M.entry(date, item.id)?.pay) || 0), cash = Math.max(1, Number(item.penalty?.cash ?? M.PENALTY.cash) || M.PENALTY.cash);
    return { toman, cash, salawat: Math.round(toman * 1000 / cash) };
  };
  M.targetFor = (item, date) => item?.penalty ? M.penaltyFor(date, item).total : item?.target;
  M.hasData = id => Object.values(state.days).some(d => d.e?.[id]);
  M.statusUsed = (itemId, sid) => Object.values(state.days).some(d => d.e?.[itemId]?.v === sid);
  M.globalStart = () => Object.keys(state.days).reduce((a, k) => k < a ? k : a, state.config.createdAt);

  /* ---------- mutations ---------- */
  function patchEntry(date, id, key, val, by) {
    const day = state.days[date] || { e: {} };
    const entry = { ...(day.e[id] || {}) }, previous = entry.v, previousBy = { ...(entry.by || {}) };
    if (val === undefined || (key === 'n' && val === '')) delete entry[key]; else entry[key] = val;
    if (by !== undefined) entry.by = by;
    if (entry.by) { entry.by = M.trimBy(entry.by, entry.v); if (!Object.keys(entry.by).length) delete entry.by; }
    const stamp = Date.now(), item = M.item(id);
    if (key === 'v' && ['counter', 'duration'].includes(item?.type)) {
      if (val === undefined) { delete entry.deltas; delete entry.deltaBase; delete entry.at; }
      else if (Number.isFinite(Number(val))) {
        const oldValue = previous === undefined ? 0 : Number(previous);
        if (!Array.isArray(entry.deltas)) { entry.deltaBase = oldValue; entry.deltas = []; }
        else if (!Number.isFinite(entry.deltaBase)) entry.deltaBase = Math.max(0, oldValue - entry.deltas.reduce((sum, pair) => sum + Number(pair[1] || 0), 0));
        const delta = Number(val) - oldValue;
        if (previous === undefined || delta !== 0) {
          const last = entry.deltas[entry.deltas.length - 1];
          if (last && last[0] === stamp) last[1] += delta;
          else entry.deltas.push([stamp, delta]);
        }
      }
    }
    if (by !== undefined && id === 'h_salawat') {
      if (!entry.intentDeltas || typeof entry.intentDeltas !== 'object') { entry.intentBase = previousBy; entry.intentDeltas = {}; }
      const nextBy = entry.by || {}, keys = new Set([...Object.keys(previousBy), ...Object.keys(nextBy)]);
      for (const intent of keys) {
        const delta = (Number(nextBy[intent]) || 0) - (Number(previousBy[intent]) || 0);
        if (!delta) continue;
        const rows = entry.intentDeltas[intent] ||= [], last = rows[rows.length - 1];
        if (last && last[0] === stamp) last[1] += delta;
        else rows.push([stamp, delta]);
      }
    }
    if (key === 'v' && val === undefined && id === 'h_salawat') { delete entry.intentDeltas; delete entry.intentBase; }
    if (Object.keys(entry).some(k => k !== 't' && k !== 'at')) {
      entry.t = stamp;
      if (key === 'v') { if (val === undefined) delete entry.at; else entry.at = stamp; }
      day.e[id] = entry;
    } else { delete day.e[id]; M.tomb?.(date, id); }
    if (Object.keys(day.e).length) state.days[date] = day; else delete state.days[date];
    return M.saveDays([date]);
  }
  /** Per-intention breakdown of a counter entry (`by`): never more than the total; a lower total takes from the last intentions first. */
  M.trimBy = (by, total) => {
    const out = {}; let left = Number.isFinite(total) ? total : 0;
    for (const [k, n] of Object.entries(by || {})) { const x = Math.min(n, left); if (x > 0) { out[k] = x; left -= x; } }
    return out;
  };
  M.setPay = (date, id, toman) => {
    const stored = patchEntry(date, id, 'pay', toman > 0 ? Math.round(toman) : undefined);
    M.milestoneSoon?.();
    return stored;
  };
  M.setValue = (date, id, v, by) => {
    const pen = state.config.items.find(i => i.penalty && !i.archivedAt), watch = pen && state.config.items.find(i => i.id === id)?.prayer;
    const before = watch ? M.penaltyFor(date, pen).total : 0;
    const r = patchEntry(date, id, 'v', v, by); M.checkGoal?.(id); M.milestoneSoon?.();
    if (watch) {
      const after = M.penaltyFor(date, pen).total, when = date === M.todayKey?.() ? 'امروز' : M.fmtDate?.(date);
      if (after !== before) M.toast?.(after === 0 ? `مجازات ${when} برداشته شد ✓` : after > before ? `هدف مجازات ${when} ${M.num(after)} شد` : `هدف مجازات ${when} به ${M.num(after)} کم شد`);
    }
    return r;
  };
  M.setNote = (date, id, n) => patchEntry(date, id, 'n', n);

  /** Move element within the subset of `list` accepted by `same`. */
  M.move = (list, id, dir, same = () => true) => {
    const i = list.findIndex(x => x.id === id);
    if (i < 0 || ![1, -1].includes(dir)) return false;
    for (let j = i + dir; j >= 0 && j < list.length; j += dir) {
      if (same(list[j])) { [list[i], list[j]] = [list[j], list[i]]; return true; }
    }
    return false;
  };

  M.archiveItem = id => { M.item(id).archivedAt = M.todayKey(); return M.saveConfig(); };
  M.restoreItem = id => {
    const it = M.item(id);
    it.archivedAt = null;
    const cat = M.category(it.catId);
    if (cat) delete cat.deleted;
    return M.saveConfig();
  };
  M.purgeItem = async id => {
    const {config,days} = clone({config:state.config,days:state.days});
    for (const [k,day] of Object.entries(days)) {
      delete day.e[id];
      if (!Object.keys(day.e).length) delete days[k];
    }
    config.purged = [...new Set([...(config.purged || []), id])];
    config.items = config.items.filter(i => i.id !== id);
    const ok = await M.replaceAll(config,days,false);
    if (!ok) M.toast('حذف ذخیره نشد. عادت و سابقه حفظ شدند.');
    return ok;
  };
  M.deleteCategory = id => {
    M.category(id).deleted = true;
    const today = M.todayKey();
    state.config.items.forEach(i => { if (i.catId === id && !i.archivedAt) i.archivedAt = today; });
    return M.saveConfig();
  };

  /** Copy one item's status list to others; statuses still used in history are retired, not lost. */
  M.applyStatuses = (sourceId, targetIds) => {
    const src = M.liveStatuses(M.item(sourceId));
    targetIds.forEach(tid => {
      const t = M.item(tid);
      const ids = new Set(src.map(s => s.id));
      const kept = t.statuses.filter(s => !ids.has(s.id) && M.statusUsed(tid, s.id)).map(s => ({ ...s, deleted: true }));
      t.statuses = [...clone(src), ...kept];
    });
    return M.saveConfig();
  };

  /* ---------- backup ---------- */
  M.exportData = () => ({ app: 'mizan', version: 1, exportedAt: new Date().toISOString(), config: state.config, days: state.days });

  function isDate(k) {
    if (typeof k !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
    const d = new Date(k + 'T00:00:00Z');
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === k;
  }
  const safeId = s => typeof s === 'string' && /^[\w-]{1,64}$/.test(s) && !['__proto__', 'constructor', 'prototype'].includes(s);
  // Older profiles have no lists or timestamps. Check the entire list before writing a restore.
  const toolLists = [['money', 'tx'], ['todo', 'items']];
  function checkToolLists(settings, record) {
    const stamp = v => Number.isSafeInteger(v) && v >= 0;
    for (const [key, field] of toolLists) {
      const list = settings[key];
      if (list === undefined) continue;
      const seen = new Set();
      const valid = row => {
        if (!record(row) || !safeId(row.id) || seen.has(row.id) ||
            (row.updated !== undefined && !stamp(row.updated))) return false;
        seen.add(row.id);
        if (key === 'todo') return typeof row.t === 'string' && row.t.trim() && row.t.length <= 120 && typeof row.done === 'boolean';
        return isDate(row.d) && ['in','out'].includes(row.k) && Number.isSafeInteger(row.a) && row.a > 0 &&
          typeof row.c === 'string' && row.c.trim() && row.c.length <= 80 &&
          (row.n === undefined || (typeof row.n === 'string' && row.n.length <= 80));
      };
      if (!record(list) || !Array.isArray(list[field]) || !list[field].every(valid) ||
          (list.removed !== undefined && (!record(list.removed) ||
            !Object.entries(list.removed).every(([id,t]) => safeId(id) && !seen.has(id) && stamp(t)))))
        throw Error(key === 'money' ? 'تراکنش‌های پشتیبان معتبر نیستند.' : 'فهرست کارهای پشتیبان معتبر نیست.');
    }
  }
  /** Throws a Persian message when the file is not a usable MIZAN backup. */
  M.parseBackup = (text, encrypted = false) => {
    let d;
    try { d = JSON.parse(text); } catch { throw new Error('فایل، JSON معتبر نیست.'); }
    const c = d?.config;
    const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
    if (d?.app !== 'mizan' || !c || !Array.isArray(c.items) || !Array.isArray(c.categories) || !record(d.days))
      throw new Error('این فایل پشتیبانِ میزان نیست.');
    const ok = c.categories.every(x => x && safeId(x.id)) && c.items.every(i =>
      i && safeId(i.id) && safeId(i.catId) && Object.hasOwn(M.TYPES, i.type) && Array.isArray(i.statuses) &&
      i.statuses.every(s => s && safeId(s.id) && /^#[0-9a-fA-F]{6}$/.test(s.color)));
    if (!ok || !Object.entries(d.days).every(([k, v]) => isDate(k) && record(v) && record(v.e) && Object.entries(v.e).every(([id, entry]) => safeId(id) && record(entry))))
      throw new Error('ساختار فایل پشتیبان آسیب دیده است.');
    if (c.settings !== undefined && !record(c.settings)) throw Error('تنظیمات پشتیبان معتبر نیست.');
    c.settings = { ...M.defaultConfig().settings, ...c.settings };
    checkToolLists(c.settings, record);
    if (c.settings.salawatIntents !== undefined && !(Array.isArray(c.settings.salawatIntents) && c.settings.salawatIntents.length <= 12 &&
      new Set(c.settings.salawatIntents.map(r => r?.id)).size === c.settings.salawatIntents.length &&
      c.settings.salawatIntents.every(r => record(r) && safeId(r.id) && typeof r.name === 'string' && r.name.trim() && r.name.length <= 30))) throw Error('نیت‌های صلوات در پشتیبان معتبر نیست.');
    if (c.sequences && !(Array.isArray(c.sequences) && c.sequences.every(q => q && safeId(q.id) && Array.isArray(q.steps) && q.steps.length &&
      q.steps.every(x => x && typeof x.text === 'string' && x.count >= 1)))) delete c.sequences;
    if (!isDate(c.createdAt)) c.createdAt = M.today();
    const types = new Map(c.items.map(i=>[i.id,i]));
    for (const [date,day] of Object.entries(d.days)) for (const [id,entry] of Object.entries(day.e)) {
      const v=entry.v, item=types.get(id);
      if (entry.pay !== undefined && (!Number.isSafeInteger(entry.pay) || entry.pay < 0)) throw Error('مبلغ نامعتبر در پشتیبان روز '+date);
      if (entry.at !== undefined && (!Number.isSafeInteger(entry.at) || entry.at <= 0 || entry.at > Date.now() + 14 * 3600000)) throw Error('زمان ثبت نامعتبر در پشتیبان روز '+date);
      if (entry.deltas !== undefined) {
        if (!item || !['counter','duration'].includes(item.type) || !Array.isArray(entry.deltas) || entry.deltas.length > 10000 ||
            !Number.isFinite(entry.deltaBase) || entry.deltaBase < 0) throw Error('رویدادهای شمارنده نامعتبر در پشتیبان روز '+date);
        let total = entry.deltaBase;
        for (const pair of entry.deltas) {
          if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) || pair[0] <= 0 ||
              pair[0] > Date.now() + 14 * 3600000 || !Number.isFinite(pair[1]) || Math.abs(pair[1]) >= 1e12)
            throw Error('رویداد شمارنده نامعتبر در پشتیبان روز '+date);
          total += pair[1];
        }
        if (v === undefined || Math.abs(total - v) > Math.max(1e-6, Math.abs(v) * 1e-9)) throw Error('جمع رویدادهای شمارنده با مقدار ثبت‌شده برابر نیست: '+date);
      } else if (entry.deltaBase !== undefined) throw Error('مبنای رویدادهای شمارنده نامعتبر در پشتیبان روز '+date);
      if (entry.intentBase !== undefined || entry.intentDeltas !== undefined) {
        if (id !== 'h_salawat' || !record(entry.intentBase || {}) || !record(entry.intentDeltas || {})) throw Error('رویدادهای نیت صلوات نامعتبر در پشتیبان روز '+date);
        for (const [intent, amount] of Object.entries(entry.intentBase || {}))
          if (!safeId(intent) || !Number.isFinite(amount) || amount < 0) throw Error('مبنای نیت صلوات نامعتبر در پشتیبان روز '+date);
        for (const [intent, rows] of Object.entries(entry.intentDeltas || {})) {
          if (!safeId(intent) || !Array.isArray(rows) || rows.length > 10000) throw Error('رویداد نیت صلوات نامعتبر در پشتیبان روز '+date);
          for (const pair of rows) if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) || pair[0] <= 0 || pair[0] > Date.now() + 14 * 3600000 || !Number.isFinite(pair[1]) || Math.abs(pair[1]) >= 1e12) throw Error('رویداد نیت صلوات نامعتبر در پشتیبان روز '+date);
        }
      }
      if (entry.n!==undefined && typeof entry.n!=='string') throw Error('یادداشت نامعتبر در '+date);
      if (entry.by!==undefined && !(record(entry.by) && Object.entries(entry.by).every(([k,n])=>safeId(k)&&Number.isSafeInteger(n)&&n>0))) throw Error('نیت‌های نامعتبر در '+date);
      if (v===undefined) continue;
      let ok=true;
      if(id==='_fast') ok=['optional','qada','obligatory'].includes(v);
      else if(id.startsWith('_seq_')) ok=record(v) && v.date===date && [v.step,v.n,v.done].every(x=>Number.isSafeInteger(x)&&x>=0);
      else if(item?.type==='bool') ok=typeof v==='boolean';
      else if(item?.type==='counter'||item?.type==='duration') ok=Number.isFinite(v)&&v>=0&&v<=Number.MAX_SAFE_INTEGER;
      else if(item?.type==='status') ok=item.statuses.some(o=>o.id===v);
      else if(item?.type==='time') ok=v===false||typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
      else if(item?.type==='text') ok=typeof v==='string';
      if(!ok) throw Error('مقدار نامعتبر در پشتیبان روز '+date);
    }
    M.upgrade(c, d.days);
    M.migrate(c);
    const a = d.acct, acct = a && typeof a.user === 'string' && /^[A-Za-z0-9._-]{3,32}$/.test(a.user) && typeof a.server === 'string' && /^https?:\/\//.test(a.server)
      ? { user: a.user, server: a.server.slice(0, 200), ...(typeof a.password === 'string' && a.password ? { password: a.password.slice(0, 200) } : {}) } : null;
    // Membership tokens and account passwords are accepted exclusively from authenticated encrypted backups.
    if (acct && !encrypted) delete acct.password;
    return { config: c, days: d.days, acct, groups: encrypted ? M.validateBackupGroups(d.groups) : null };
  };
  M.validateBackupGroups = data => {
    if (!data || !Array.isArray(data.list)) return null;
    const list=[];
    for (const m of data.list.slice(0,100)) {
      if(!m || !/^[a-f0-9]{18}$/i.test(m.id||'') || !/^[a-f0-9]{48}$/i.test(m.token||'') ||
         !/^[A-Z0-9]{8}$/i.test(m.code||'') || typeof m.server!=='string') continue;
      let server;
      try {const u=new URL(m.server);if(u.protocol!=='https:' || u.username || u.password || u.origin!==m.server)continue;server=u.origin;}catch{continue;}
      const share={streak:m.share?.streak===true,score:m.share?.score===true,items:{}};
      for(const [id,on] of Object.entries(m.share?.items||{}).slice(0,100))if(safeId(id)&&on===true)share.items[id]=true;
      list.push({id:m.id,token:m.token,code:m.code.toUpperCase(),server,groupName:String(m.groupName||'گروه').slice(0,80),kind:'general',share,su:Number.isSafeInteger(m.su)&&m.su>=0?m.su:0,needsVerify:true});
    }
    return {list,gone:[]};
  };
  // Preserve the winning config's order. A deletion wins ties, including when an old file is re-imported.
  function mergeTools(a, b) {
    for (const [key, field] of toolLists) {
      if (!b[key]) continue;
      const dest = a[key] ||= { [field]: [] };
      const removed = { ...dest.removed };
      for (const [id,t] of Object.entries(b[key].removed || {}))
        if (!Object.hasOwn(removed,id) || removed[id] < t) removed[id] = t;
      const rows = new Map(dest[field].map(row => [row.id,row]));
      for (const row of b[key][field]) {
        const old = rows.get(row.id);
        if (!old || (row.updated || 0) > (old.updated || 0)) rows.set(row.id, { ...row });
      }
      dest[field] = [...rows.values()].filter(row => {
        if (!Object.hasOwn(removed,row.id)) return true;
        if (removed[row.id] >= (row.updated || 0)) return false;
        delete removed[row.id];
        return true;
      });
      if (Object.keys(removed).length) dest.removed = removed;
      else delete dest.removed;
    }
  }
  M.toolMergePreview = config => {
    const current = state.config.settings, incoming = config.settings;
    if (!toolLists.some(([k]) => incoming[k] || current[k])) return '';
    const preview = {};
    for (const [k] of toolLists) if (current[k]) preview[k] = { ...current[k] };
    mergeTools(preview, incoming);
    const summaries = toolLists.map(([key, field]) => {
      const existing = new Map((current[key]?.[field] || []).map(row => [row.id,row]));
      let added = 0, edited = 0;
      for (const row of preview[key]?.[field] || []) {
        const prev = existing.get(row.id);
        if (!prev) added++; else if (prev !== row) edited++;
        existing.delete(row.id);
      }
      return (key === 'money' ? 'تراکنش‌ها' : 'کارها') + '، ' + M.fa(added) + ' تازه، ' + M.fa(edited) + ' به‌روز، ' + M.fa(existing.size) + ' حذف';
    });
    return ' نتیجهٔ ادغام بر اساس آخرین تغییر هر مورد — ' + summaries.join(' · ') + '.';
  };
  /** Merge: daily entries from the backup win. Lists reconcile by ID and last edit. */
  M.mergeExtras = (out,other) => {
    const a=out.settings ||= {}, b=other.settings || {};
    mergeTools(a,b);
    if (!a.fasting || (b.fasting?.updated||0)>(a.fasting.updated||0)) {
      if(b.fasting) a.fasting=clone(b.fasting);
    }
    if (b.restDays || b.restUpdated) {
      a.restDays ||= {}; a.restUpdated ||= {};
      for (const d of new Set([...Object.keys(b.restDays||{}),...Object.keys(b.restUpdated||{})])) {
        if ((a.restUpdated[d]||0)>(b.restUpdated?.[d]||0) || (a.restUpdated[d]===b.restUpdated?.[d] && d in a.restDays)) continue;
        if (b.restDays?.[d]) a.restDays[d]=b.restDays[d]; else delete a.restDays[d];
        a.restUpdated[d]=b.restUpdated?.[d]||0;
      }
    }
    if (out.sequences || other.sequences) {
      const removed = new Set([...(out.removedSeq||[]),...(other.removedSeq||[])]);
      const byId = new Map();
      for (const seq of [...(other.sequences||[]),...(out.sequences||[])]) {
        if (!removed.has(seq.id) && (byId.get(seq.id)?.updated||0)<=(seq.updated||0)) byId.set(seq.id,seq);
      }
      out.sequences=clone([...byId.values()]); out.removedSeq=[...removed];
    }
  };
  M.mergeData = (config, days) => {
    const cur = clone({ config: state.config, days: state.days });
    const byId = (a, b) => {
      const map = new Map(a.map(x => [x.id, x]));
      b.forEach(x => {
        const old = map.get(x.id);
        if (old?.statuses) {
          const extra = old.statuses.filter(s => !x.statuses.some(n => n.id === s.id));
          x = { ...x, statuses: [...x.statuses, ...extra] };
        }
        map.set(x.id, x);
      });
      return [...map.values()];
    };
    cur.config.categories = byId(cur.config.categories, config.categories);
    cur.config.items = byId(cur.config.items, config.items);
    M.mergeExtras(cur.config,config);
    if (config.createdAt < cur.config.createdAt) cur.config.createdAt = config.createdAt;
    const now = Date.now();
    for (const k in days) {
      const e = {};
      for (const id in days[k].e) e[id] = { ...days[k].e[id], t: now };
      cur.days[k] = { e: { ...(cur.days[k]?.e || {}), ...e } };
    }
    return M.replaceAll(cur.config, cur.days, false);
  };
})();
/* MIZAN — all statistics are derived from recorded data only. Pure functions. */
(() => {
  /** state: full | partial | missed | neutral | none ; score: 0..1 or null */
  M.evaluate = (item, v, dayStart = 0, date) => {
    if (date && item.penalty) { const p = M.penaltyPaid(date, item).salawat; if (p) v = (Number(v) || 0) + p; }
    if (v === undefined || v === '') return { state: 'none', score: null };
    let score = null;
    if (item.type === 'bool') score = v ? 1 : 0;
    else if (item.type === 'status') {
      const s = M.status(item, v);
      score = !s || s.kind === 'excused' || s.score == null ? null : s.score / 100;
    } else if (item.type === 'counter' || item.type === 'duration') {
      const goal = date ? M.targetFor(item, date) : item.target;
      score = goal > 0 ? Math.min(v / goal, 1) : (v > 0 ? 1 : 0);
    } else if (item.type === 'time') {
      if (v === false) score = 0;
      else score = item.deadline && M.minutes(v, dayStart) > M.minutes(item.deadline, dayStart) ? 0.5 : 1;
    }
    const state = score == null ? 'neutral' : score >= 1 ? 'full' : score <= 0 ? 'missed' : 'partial';
    return { state, score };
  };
  /** Minutes since midnight; times before the day boundary count as late night. */
  M.minutes = (hhmm, dayStart = 0) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m + (h < dayStart ? 1440 : 0);
  };

  /** Is this item part of this date? (for display and for "unrecorded" counting) */
  M.visibleOn = (item, date) => M.entry(date, item.id) !== undefined || !item.archivedAt || date < item.archivedAt;
  /** Rest days (sick / trip / holiday) are marked per date; items that "keep" (prayers by default) still count on them. */
  M.isRest = date => !!M.state.config.settings.restDays?.[date];
  M.keepsOnRest = item => item.restKeep ?? !!item.prayer;
  M.expected = (item, date, today, gStart) => {
    if (date > today) return false;
    if (M.isRest(date) && !M.keepsOnRest(item)) return false;
    const v = M.value(date, item.id);
    // today's prayer whose time has not come yet is not "missing": it is neither a pending entry nor unrecorded in reports/groups
    if (v === undefined && date === today && M.notYetDue?.(item, date)) return false;
    // penalty salawat with nothing owed that day (no lazy / missed prayer, nothing paid) is not an open entry
    if (item.penalty && v === undefined && !M.penaltyPaid(date, item).toman && M.penaltyFor(date, item).total === 0) return false;
    // "N times a week" habits: only the days they were done count; the other days are neither missed nor expected
    if (item.weekly > 0) return v !== undefined && M.evaluate(item, v, M.state.config.settings.dayStart, date).score > 0;
    return v !== undefined || (date >= (item.start || gStart) && (!item.archivedAt || date < item.archivedAt));
  };

  const blank = () => ({ expected: 0, recorded: 0, full: 0, partial: 0, missed: 0, neutral: 0, none: 0, sum: 0, scored: 0 });
  const add = (t, ev, inScore) => {
    t.expected++;
    t[ev.state]++;
    if (ev.state !== 'none') t.recorded++;
    if (inScore && ev.score != null) { t.sum += ev.score; t.scored++; }
  };
  /** score = average of recorded & scorable entries; coverage = recorded / expected. */
  const finish = t => {
    t.score = t.scored ? t.sum / t.scored : null;
    t.coverage = t.expected ? t.recorded / t.expected : null;
    return t;
  };

  M.dayStats = (date, g = M.globalStart(), today = M.todayKey()) => {
    const ds = M.state.config.settings.dayStart;
    const t = blank();
    M.state.config.items.forEach(item => {
      if (M.expected(item, date, today, g)) add(t, M.evaluate(item, M.value(date, item.id), ds, date), item.inScore);
    });
    return finish(t);
  };

  M.periodStats = (from, to) => {
    const today = M.todayKey(), g = M.globalStart(), ds = M.state.config.settings.dayStart;
    const end = to < today ? to : today;
    const dates = from <= end ? M.range(from, end) : [];
    const total = blank();
    const days = dates.map(date => ({ date, t: blank() }));
    const items = [];
    const prayer = { total: blank(), kinds: {}, labels: new Map(), items: [] };
    Object.keys(M.KINDS).forEach(k => prayer.kinds[k] = 0);

    M.state.config.items.forEach(item => {
      const s = { item, t: blank(), series: [], statusCounts: {}, sum: 0, n: 0, max: null, timeX: 0, timeY: 0, timeN: 0, streak: 0, best: 0, kinds: {} };
      let run = 0;
      dates.forEach((date, i) => {
        if (!M.expected(item, date, today, g)) { s.series.push(null); return; }
        const v = M.value(date, item.id);
        const ev = M.evaluate(item, v, ds, date);
        add(s.t, ev, item.inScore);
        add(total, ev, item.inScore);
        add(days[i].t, ev, item.inScore);
        s.series.push({ date, v, ...ev });

        const performed = ev.state === 'full' || ev.state === 'partial' || (item.type === 'text' && ev.state === 'neutral');
        if (performed) { run++; s.best = Math.max(s.best, run); }
        else if (!(date === today && ev.state === 'none') && ev.state !== 'neutral') run = 0;

        if (v === undefined) return;
        if (item.type === 'counter' || item.type === 'duration') {
          s.sum += v; s.n++;
          s.max = s.max == null ? v : Math.max(s.max, v);
        }
        if (item.type === 'time' && v !== false) {
          const angle = M.minutes(v) / 1440 * 2 * Math.PI; // clock average, so 23:30 and 00:30 give 00:00
          s.timeX += Math.cos(angle); s.timeY += Math.sin(angle); s.timeN++;
        }
        if (item.type === 'status') {
          s.statusCounts[v] = (s.statusCounts[v] || 0) + 1;
          const st = M.status(item, v);
          if (st) s.kinds[st.kind] = (s.kinds[st.kind] || 0) + 1;
        }
      });
      s.streak = run;
      if (!s.t.expected) return;
      finish(s.t);
      items.push(s);

      if (item.prayer) {
        prayer.items.push(s);
        for (const k of ['expected', 'recorded', 'full', 'partial', 'missed', 'neutral', 'none', 'sum', 'scored']) prayer.total[k] += s.t[k];
        if (item.type === 'status') {
          for (const [sid, n] of Object.entries(s.statusCounts)) {
            const st = M.status(item, sid);
            if (!st) continue;
            prayer.kinds[st.kind] += n;
            const row = prayer.labels.get(st.label) || { label: st.label, color: M.statusColor(st), n: 0 };
            row.n += n;
            prayer.labels.set(st.label, row);
          }
        } else {
          prayer.kinds.ontime += s.t.full;
          prayer.kinds.other += s.t.partial;
          prayer.kinds.missed += s.t.missed;
        }
      }
    });

    finish(prayer.total);
    const k = prayer.kinds;
    prayer.rated = prayer.total.recorded - k.excused;
    // "first opportunity" counts as on time; the split is kept so the report can show it
    prayer.exact = k.ontime; prayer.first = k.delay_ok;
    prayer.onTimeRate = prayer.rated ? (k.ontime + k.delay_ok) / prayer.rated : null;
    prayer.delayed = k.delay_lazy;
    days.forEach(d => finish(d.t));
    return { from, to, end, dates, days, items, prayer, total: finish(total), hasData: total.recorded > 0 };
  };

  /** Every prayer entry still marked as "missed", newest first (all history). */
  M.outstandingQaza = () => {
    const out = [];
    Object.keys(M.state.days).sort().reverse().forEach(date => {
      M.state.config.items.forEach(item => {
        if (!item.prayer || item.type !== 'status') return;
        const s = M.status(item, M.value(date, item.id));
        const fix = M.liveStatuses(item).find(x => x.kind === 'qaza_done');
        if (s?.kind === 'missed' && fix) out.push({ date, item, fix });
      });
    });
    return out;
  };

  /** 40-day window: fixed blocks from a chosen start date, or rolling and ending today. offset ≤ 0 */
  M.window40 = offset => {
    const today = M.todayKey(), start = M.state.config.settings.chelle;
    if (start && start <= today) {
      const idx = Math.floor(M.diffDays(start, today) / 40) + offset;
      const from = M.addDays(start, idx * 40);
      return { from, to: M.addDays(from, 39), index: idx };
    }
    const to = M.addDays(today, offset * 40);
    return { from: M.addDays(to, -39), to, index: null };
  };
  M.jMonth = offset => {
    const j = M.toJalali(M.todayKey());
    const n = j.jy * 12 + j.jm - 1 + offset;
    const jy = Math.floor(n / 12), jm = n - jy * 12 + 1;
    const from = M.fromJalali(jy, jm, 1);
    return { jy, jm, from, to: M.addDays(from, M.jMonthLength(jy, jm) - 1) };
  };
})();
/* MIZAN — shared UI: icons, bottom sheets / dialogs (Android back closes them), toast, downloads */
(() => {
  const P = {
    palette: '<path d="M12 3a9 9 0 1 0 0 18c3 0-1-5 3-5h2a5 5 0 0 0 4-5c0-5-4-8-9-8Z"/><circle cx="7" cy="12" r="1"/><circle cx="10" cy="8" r="1"/><circle cx="15" cy="8" r="1"/>',
    font: '<path d="M3 7V5h13v2M9.5 5v14m-3 0h6M16 19l3-9 3 9m-5-3h4"/>',
    layers: '<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',
    star: '<path d="m10 4 2.4 6.6L19 13l-6.6 2.4L10 22l-2.4-6.6L1 13l6.6-2.4ZM19 2v5m-2.5-2.5h5"/>',
    grip: '<path d="M5 7h14M5 12h14M5 17h14"/>',
    group: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15.5 14c3 0 5.5 1.7 5.5 4.5"/>',
    tools: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19l8-8"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4zM5 17a3 3 0 0 1 3-3h11"/>',
    beads: '<circle cx="12" cy="4.5" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="18" cy="15" r="2"/><circle cx="12" cy="18.5" r="2"/><circle cx="6" cy="15" r="2"/><circle cx="6" cy="8" r="2"/>',
    today: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
    chart: '<path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/>',
    manage: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    right: '<path d="M9 5l7 7-7 7"/>', left: '<path d="M15 5l-7 7 7 7"/>',
    up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    check: '<path d="M5 13l4 4L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    edit: '<path d="M5 19h4L19 9l-4-4L5 15v4zM13.5 6.5l4 4"/>',
    trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'
  };
  M.icon = n => `<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">${P[n]}</svg>`;

  M.$ = (s, r = document) => r.querySelector(s);
  M.$$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- overlays ---------- */
  const stack = [];
  let pushed = false, backTimer = null, ignorePop = false;

  /** Opens a bottom sheet. `bind(root, close)` wires events; returns close(). */
  M.sheet = (title, html, bind, opt = {}) => {
    const wrap = document.createElement('div');
    wrap.className = 'overlay' + (opt.dialog ? ' dialog' : '') + (opt.full ? ' full' : '');
    wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${M.esc(title)}">
      <header><h2>${M.esc(title)}</h2><button class="icon-btn" data-close aria-label="بستن">${M.icon('x')}</button></header>
      <div class="sheet-body">${html}</div></div>`;
    const entry = { wrap, onClose: opt.onClose };
    const close = () => {
      const i = stack.indexOf(entry);
      if (i < 0) return;
      stack.splice(i, 1);
      wrap.remove();
      entry.onClose?.();
      document.body.classList.toggle('locked', stack.length > 0);
      if (!stack.length && pushed) {
        backTimer = setTimeout(() => {
          pushed = false;
          if (history.state?.mizan !== 1) return; // the person navigated meanwhile; the sheet's own entry is skipped later
          ignorePop = true; history.back();
        }, 30);
      }
    };
    entry.close = close;
    wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    document.body.appendChild(wrap);
    document.body.classList.add('locked');
    stack.push(entry);
    clearTimeout(backTimer);
    if (!pushed && !ignorePop) { history.pushState({ mizan: 1 }, ''); pushed = true; }
    bind?.(wrap.querySelector('.sheet-body'), close);
    return close;
  };
  /* Back button: every screen change is a history entry, Today is the bottom, and a second Back there leaves the app. */
  let exitTimer = null;
  const HOME = { mizan: 'v', v: 'today', i: 0 };
  let navIdx = 0, skipPop = false;   // navIdx = screens stacked above Today
  M.navInit = () => { try { history.replaceState({ mizan: 'root' }, ''); history.pushState(HOME, ''); navIdx = 0; } catch {} };
  M.navPush = view => { try { history.pushState({ mizan: 'v', v: view, i: ++navIdx }, ''); } catch {} };
  /** Going to Today by button drops the screens stacked above it, so one Back from there asks to exit. */
  M.navHome = () => { if (navIdx > 0 && !stack.length) { const n = navIdx; navIdx = 0; skipPop = true; try { history.go(-n); } catch { skipPop = false; } } };
  addEventListener('popstate', e => {
    if (skipPop) { skipPop = false; return; } // our own collapse to Today; the screen is already shown
    if (ignorePop) { // our own history.back(); a sheet may have opened meanwhile
      ignorePop = false;
      if (stack.length && !pushed) { history.pushState({ mizan: 1 }, ''); pushed = true; }
      return;
    }
    pushed = false;
    if (stack.length) { // Back closes the top sheet first
      stack[stack.length - 1].close();
      if (stack.length) { clearTimeout(backTimer); history.pushState({ mizan: 1 }, ''); pushed = true; }
      return;
    }
    const s = e.state;
    if (s?.mizan === 1) return void history.back();                       // a leftover sheet entry: skip it
    if (s?.mizan === 'v') { navIdx = s.i || 0; return void M.go?.(s.v, { fromHistory: true }); }  // an earlier screen
    clearTimeout(exitTimer);                                                // below Today
    if (M.view !== 'today') { M.go?.('today', { fromHistory: true }); try { history.pushState(HOME, ''); } catch {} return; }
    M.toast?.('برای خروج از برنامه، یک بار دیگر «بازگشت» را بزن.');
    exitTimer = setTimeout(() => { try { if (history.state?.mizan === 'root') history.pushState(HOME, ''); } catch {} }, 2600);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') stack[stack.length - 1]?.close(); });
  M.overlayOpen = () => stack.length > 0;

  /* Some previews and in-app viewers are sandboxed and silently block native form submission,
   * so submit buttons (and Enter, which clicks them) raise the submit event themselves. */
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button');
    if (!b || b.type !== 'submit' || !b.form || e.defaultPrevented) return;
    e.preventDefault();
    // Match native submit propagation. Inline tool forms are handled once at #view.
    b.form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });

  /** Confirmation dialog; resolves to the chosen action value or null. */
  M.choose = (title, message, actions) => new Promise(resolve => {
    let result = null;
    M.sheet(title, `<p class="msg">${M.esc(message)}</p><div class="actions">${actions.map((a, i) =>
      `<button class="btn ${a.cls || ''}" data-i="${i}">${M.esc(a.label)}</button>`).join('')}<button class="btn ghost" data-close>انصراف</button></div>`,
      (root, close) => root.addEventListener('click', e => {
        const b = e.target.closest('[data-i]');
        if (b) { result = actions[b.dataset.i].value; close(); }
      }), { dialog: true, onClose: () => resolve(result) });
  });
  M.confirm = (title, message, label = 'حذف') => M.choose(title, message, [{ label, value: true, cls: 'danger' }]).then(Boolean);

  M.prompt = (title, value, onSave) => M.sheet(title, `<form class="form">
      <input class="input" name="v" value="${M.esc(value)}" required maxlength="80" autocomplete="off" aria-label="${M.esc(title)}">
      <button class="btn primary">ذخیره</button></form>`, (root, close) => {
    const input = root.querySelector('input');
    input.focus();
    root.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return;
      onSave(v);
      close();
    };
  }, { dialog: true });

  let toastTimer;
  M.toast = msg => {
    const el = M.$('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  };

  M.download = (name, content, type) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  /* ---------- reusable widgets ---------- */
  /** Segmented ring: arcs are shares of all expected items; unrecorded stays as empty track. */
  M.ring = (t, size = 132) => {
    const r = 52, c = 2 * Math.PI * r;
    let off = 0;
    const arcs = [['full', 'var(--s-full)'], ['partial', 'var(--s-partial)'], ['neutral', 'var(--s-neutral)'], ['missed', 'var(--s-missed)']].map(([k, col]) => {
      const len = t.expected ? t[k] / t.expected * c : 0;
      const s = len ? `<circle r="${r}" cx="60" cy="60" stroke="${col}" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-off}"/>` : '';
      off += len;
      return s;
    }).join('');
    return `<div class="ring" style="--size:${size}px"><svg viewBox="0 0 120 120"><g transform="rotate(-90 60 60)" fill="none" stroke-width="10">
      <circle r="${r}" cx="60" cy="60" stroke="var(--track)"/>${arcs}</g></svg>
      <div class="ring-label"><strong>${M.pct(t.score)}</strong><span>عملکرد</span></div></div>`;
  };
  M.heatClass = t => {
    if (!t || !t.recorded) return 'h-none';
    if (t.score == null) return 'h-neutral';
    return 'h-' + Math.min(4, Math.floor(t.score * 4 + 1e-9));
  };
  /** Weekday-aligned calendar heatmap. */
  M.calendar = (dates, statsFor, selected) => {
    const today = M.todayKey();
    const head = M.WD_SHORT.map(d => `<span class="cal-h">${d}</span>`).join('');
    const pad = dates.length ? '<span></span>'.repeat(M.weekday(dates[0])) : '';
    const cells = dates.map((d, i) => {
      const future = d > today;
      const t = future ? null : statsFor(d);
      const j = M.toJalali(d);
      const label = (i === 0 || j.jd === 1) ? `<small>${M.MONTHS[j.jm - 1]}</small>` : (t?.recorded && t.score != null ? `<small>${M.pct(t.score)}</small>` : '');
      return `<button type="button" class="cal-d ${future ? 'future' : M.heatClass(t)} ${d === today ? 'is-today' : ''} ${d === selected ? 'is-sel' : ''}"
        data-date="${d}" ${future ? 'disabled' : ''} aria-label="${M.fmtDate(d)} ${t ? M.pct(t.score) : ''}"><b>${M.fa(j.jd)}</b>${label}</button>`;
    }).join('');
    return `<div class="cal">${head}${pad}${cells}</div>`;
  };
})();

/* Show/hide button on every password field (account, backup, server admin): a small line-icon eye at the right edge of the field. */
(() => {
  const svg = off => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>${off ? '<path d="M4 4l16 16"/>' : ''}</svg>`;
  const add = root => root.querySelectorAll?.('input[type="password"]:not([data-eye])').forEach(inp => {
    inp.dataset.eye = '1';
    const host = inp.closest('label.field') || inp.parentElement;
    host.classList.add('has-eye');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pw-eye'; b.setAttribute('aria-label', 'نمایش رمز'); b.setAttribute('aria-pressed', 'false'); b.innerHTML = svg(false);
    b.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'پنهان کردن رمز' : 'نمایش رمز'); b.classList.toggle('on', show); b.innerHTML = svg(show);
    });
    inp.after(b);
  });
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && add(n)))).observe(document.documentElement, { childList: true, subtree: true });
})();
document.addEventListener?.('keydown', e => { if (e.key === 'Enter' && !e.target.form && e.target.matches?.('input[inputmode=decimal],input[inputmode=numeric]')) e.target.blur(); });
/* MIZAN — the small status pill at the top: saved on this device → sent to the group → synced to the account.
 * It never blocks taps. A failed save stays visible (red) with a one-tap backup button. */
(() => {
  const el = document.createElement('div');
  el.id = 'savebar'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  document.body.appendChild(el);
  const st = { local: 'idle', group: 'none', sync: 'none' };
  let hideT = null, slowT = null, lastSaved = 0, errText = '';
  const TEXT = {
    local: { saving: 'در حال ذخیره…', saved: 'ذخیره شد ✓' },
    group: { pending: 'ارسال به گروه…', sending: 'در حال ارسال به گروه…', done: 'در جدول گروه ثبت شد ✓', offline: 'ارسال به گروه در انتظار اینترنت' },
    sync: { sending: 'همگام‌سازی حساب…', done: 'همگام شد ✓', offline: 'همگام‌سازی در انتظار اینترنت' }
  };
  const settled = () => !['saving'].includes(st.local) && !['pending', 'sending', 'offline'].includes(st.group) && !['sending', 'offline'].includes(st.sync);
  function draw() {
    clearTimeout(hideT);
    if (st.local !== 'error' && (M.saveStatus.quiet || M.view === 'quran' || M.view === 'duas')) { el.className = ''; return; }
    if (st.local === 'error') {
      el.className = 'show err';
      el.innerHTML = `<span>⚠ ذخیره نشد! ${M.esc(errText)}</span> <button type="button" data-save-backup>دریافت پشتیبان</button>`;
      return;
    }
    const parts = [TEXT.local[st.local], TEXT.group[st.group], TEXT.sync[st.sync]].filter(Boolean);
    if (!parts.length) { el.className = ''; return; }
    el.className = 'show' + (['offline'].includes(st.group) || st.sync === 'offline' ? ' warn' : '');
    el.textContent = parts.join(' · ');
    if (settled()) hideT = setTimeout(() => {
      el.className = ''; st.local = 'idle'; if (st.group === 'done') st.group = 'none'; if (st.sync === 'done') st.sync = 'none';
    }, 2400);
  }
  el.addEventListener('click', e => {
    if (!e.target.closest('[data-save-backup]')) return;
    M.backupFlow();
  });
  M.saveStatus = {
    enabled: false, quiet: false,
    begin() { if (!this.enabled) return; clearTimeout(slowT); slowT = setTimeout(() => { if (st.local !== 'error') { st.local = 'saving'; draw(); } }, 400); },
    end(ok, why) {
      clearTimeout(slowT);
      if (!this.enabled) return;
      if (ok) { lastSaved = Date.now(); st.local = 'saved'; } else { st.local = 'error'; errText = why || 'فضای دستگاه یا تنظیمات مرورگر را بررسی کنید.'; }
      draw();
    },
    group(s) { if (!this.enabled && s !== 'none') return; st.group = s; draw(); },
    sync(s) { if (!this.enabled && s !== 'none') return; st.sync = s; draw(); },
    hasError: () => st.local === 'error',
    lastSaved: () => lastSaved
  };
})();
/* MIZAN — big goals ("40 000 salawat in 40 days"): a total for a counter, optionally with a deadline in days.
 * Progress is the sum of the daily values since the goal started, so nothing is counted twice. */
(() => {
  const E = M.esc;
  /** Progress of an item's big goal, or null. */
  M.goalInfo = item => {
    const g = item?.goal;
    if (!g || item.type !== 'counter' || !(g.total > 0)) return null;
    const today = M.todayKey();
    const deadline = g.days > 0 ? M.addDays(g.start,g.days-1) : today;
    let sum = 0;
    for (const d in M.state.days) {
      if (d < g.start || d > today || d > deadline) continue;
      const v = M.state.days[d].e?.[item.id]?.v;
      if (typeof v === 'number') sum += v;
    }
    const left = Math.max(0, g.total - sum), elapsed = Math.max(1, M.diffDays(g.start, today) + 1);
    const info = { sum, total: g.total, pct: Math.min(1, sum / g.total), left, elapsed, done: sum >= g.total, doneAt: g.doneAt || null };
    if (g.days > 0) {
      info.end = M.addDays(g.start, g.days - 1);
      info.daysLeft = M.diffDays(today, info.end) + 1; // today counts
      info.expired = info.daysLeft <= 0;
      if (!info.expired) {
        info.need = left / info.daysLeft;
        const expected = g.total * Math.min(1, elapsed / g.days);
        info.ahead = sum - expected;
      }
    } else info.avg = sum / elapsed;
    return info;
  };
  /** Small progress block shown on the item card and on the dhikr page. */
  M.goalBar = item => {
    const i = M.goalInfo(item);
    if (!i) return '';
    const pct = M.fa(Math.floor(i.pct * 100)) + '٪';
    let note;
    if (i.done) note = `هدف کامل شد ✓${i.doneAt ? ' · ' + M.fmtDate(i.doneAt) : ''}`;
    else if (i.expired) note = `مهلت تمام شد؛ ${M.num(i.left)} ${E(item.unit)} مانده بود. می‌توانید از نو شروع کنید.`;
    else if (i.end) note = `${M.fa(i.daysLeft)} روز مانده · روزی ${M.num(Math.ceil(i.need))} لازم است · ${i.ahead >= 0 ? `${M.num(Math.round(i.ahead))} جلوترید ✓` : `${M.num(Math.round(-i.ahead))} عقبید`}`;
    else note = i.avg > 0 ? `میانگین روزانه ${M.num(Math.round(i.avg))} · با این روند حدود ${M.fa(Math.ceil(i.left / i.avg))} روز دیگر` : 'از امروز شروع کنید.';
    return `<div class="goal" data-goal="${E(item.id)}"><div class="goal-top"><b>هدف بزرگ</b><span>${M.num(i.sum)} از ${M.num(i.total)} · ${pct}</span></div>
      <div class="t-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(i.pct * 100)}"><i style="width:${i.pct * 100}%"></i></div><small>${note}</small></div>`;
  };
  /** Called after every value change; announces completion once. Returns true when the goal was just reached. */
  M.checkGoal = id => {
    const item = M.item(id), g = item?.goal;
    if (!g) return false;
    const i = M.goalInfo(item);
    if (g.doneAt) {
      if (!i?.done) { delete g.doneAt; M.saveConfig(); }
      return false;
    }
    if (!i?.done) return false;
    g.doneAt = i.expired ? i.end : M.todayKey(); M.goalJust = true;
    M.saveConfig();
    M.toast(`🎉 هدف بزرگ «${item.name}» کامل شد: ${M.num(g.total)}`);
    return true;
  };
})();
/* MIZAN — daily dashboard */
(() => {
  const ui = M.ui = { date: null, collapsed: new Set(), fullDay: false, overviewOpen: false, prayerOpen: false, moreOpen: false, layoutEdit: false, lastLayout: null };
  try { ui.fullDay = localStorage.getItem('mizan-day-layout') === 'full'; } catch {}
  try { ui.collapsed = new Set(JSON.parse(localStorage.getItem('mizan-collapsed') || '[]')); } catch {}
  const E = M.esc;

  function control(item, date) {
    const v = M.value(date, item.id);
    const name = E(item.name);
    switch (item.type) {
      case 'bool':
        return `<div class="seg two">
          <button data-act="bool" data-v="1" class="${v === true ? 'on' : ''}" style="--c:var(--s-full)" aria-pressed="${v === true}">${M.icon('check')} انجام شد</button>
          <button data-act="bool" data-v="0" class="${v === false ? 'on' : ''}" style="--c:var(--s-missed)" aria-pressed="${v === false}">${M.icon('x')} انجام نشد</button></div>`;
      case 'status': {
        const list = item.statuses.filter(s => !s.deleted || s.id === v);
        if (!list.length) return '<p class="hint">هنوز وضعیتی تعریف نشده است. از «ویرایش» وضعیت اضافه کنید.</p>';
        const cols = list.length <= 5 ? list.length : list.length <= 8 ? 4 : 3;
        return `<div class="seg" style="--cols:${cols}">${list.map(s =>
          `<button data-act="status" data-v="${s.id}" class="${v === s.id ? 'on' : ''}" style="--c:${M.statusColor(s)}" title="${E(s.label)}" aria-label="${name}: ${E(s.label)}" aria-pressed="${v === s.id}">${E(s.short || s.label)}</button>`).join('')}</div>`;
      }
      case 'counter':
      case 'duration': {
        const dur = item.type === 'duration';
        const step = dur ? (item.step || 5) : (item.step || 1);
        const sal = item.id === 'h_salawat' && !item.penalty && M.intentChips;
        const shown = sal && v !== undefined ? M.salawatBucket(date) : v;
        return `${sal ? M.intentChips(date) : ''}<div class="counter">
          <button class="round" data-act="inc" data-v="${-step}" ${shown === undefined || shown === 0 && sal ? 'disabled' : ''} aria-label="کم کردن ${name}">${M.icon('minus')}</button>
          <label><input class="num" data-act="num" inputmode="decimal" autocomplete="off" value="${shown === undefined ? '' : E(M.fa(shown))}" placeholder="—" aria-label="${name}"><span>${dur ? 'دقیقه' : E(item.unit)}</span></label>
          <button class="round primary" data-act="inc" data-v="${step}" aria-label="افزودن به ${name}">${M.icon('plus')}</button></div>`;
      }
      case 'time':
        return `<div class="timebox">
          <input type="time" class="input" data-act="time" value="${typeof v === 'string' ? E(v) : ''}" aria-label="ساعت ${name}">
          <button class="btn" data-act="now">الان</button>
          <button class="btn ${v === false ? 'danger on' : 'ghost'}" data-act="skip">انجام نشد</button></div>`;
      case 'text':
        return `<textarea class="input" rows="2" data-act="text" placeholder="بنویسید…" aria-label="${name}">${E(v || '')}</textarea>`;
    }
  }

  function describe(item, date) {
    const v = M.value(date, item.id);
    if (v === undefined) { const p = item.penalty ? M.penaltyPaid(date, item).salawat : 0; return p ? `${M.num(p)} نقدی؛ جمعاً ${M.num(p)} ${item.unit}` : 'ثبت‌نشده'; }
    if (item.type === 'status') return M.status(item, v)?.label || '—';
    if (item.type === 'bool') return v ? 'انجام شد' : 'انجام نشد';
    if (item.type === 'duration') return M.fmtDuration(v);
    if (item.type === 'counter' && item.penalty) { const p = M.penaltyPaid(date, item).salawat; if (p) return `${M.num(v)} گفته‌شده و ${M.num(p)} نقدی؛ جمعاً ${M.num(v + p)} ${item.unit}`; }
    if (item.type === 'counter') return M.num(v) + ' ' + item.unit;
    if (item.type === 'time') return v === false ? 'انجام نشد' : 'ساعت ' + M.fa(v);
    return 'ثبت شد';
  }

  function penaltyNote(item, date) {
    const r = M.penaltyFor(date, item), q = r.rates, n = M.num, parts = [];
    if (r.lazy) parts.push(`${n(r.lazy)} تنبلی (هرکدام ${n(q.lazy)})`);
    if (r.missed) parts.push(`${n(r.missed)} نمازِ نخوانده (هرکدام ${n(q.lazy + q.qaza)}، شامل تنبلی و قضا)`);
    if (r.qdone) parts.push(`${n(r.qdone)} قضای خوانده‌شده (هرکدام ${n(q.lazy + q.qaza)}؛ خواندن قضا وظیفه است و مجازات را برنمی‌دارد)`);
    const pd = M.penaltyPaid(date, item), pay = r.total || pd.toman ? `<div class="pen-pay"><button class="btn ghost" data-act="pay">پرداخت نقدی</button>${pd.toman ? `<span class="hint">${n(pd.toman / 1000)} هزار تومان پرداخت شده (معادل ${n(pd.salawat)} صلوات)</span>` : ''}</div>` : '';
    return `<p class="hint pen-note">${parts.length ? `هدف امروز از نمازها: ${parts.join('، و ')}` : r.recorded ? 'نمازهای امروز بدون تنبلی و قضا؛ مجازاتی نداری ✓' : 'هدف این شمارنده بعد از ثبت نمازهای امروز مشخص می‌شود.'}</p>` + pay;
  }

  /** Cash instead of (part of) the salawat: the amount is stored per day and counts as its salawat equivalent. */
  function openPay(item, date) {
    const r = M.penaltyFor(date, item), n = M.num, pd = M.penaltyPaid(date, item), said = Number(M.value(date, item.id)) || 0;
    // The manual field replaces the day's total. Quick actions add only the unpaid difference.
    const remaining = sal => sal <= pd.salawat ? 0 : Math.max(0, Math.ceil(sal * pd.cash / 1000) - pd.toman);
    const rest = remaining(r.total - said);
    const qazaPart = Math.min(rest, remaining((r.missed + r.qdone) * r.rates.qaza));
    let total = 0; for (const d of Object.keys(M.state.days)) total += Number(M.state.days[d].e?.[item.id]?.pay) || 0;
    M.sheet('پرداخت نقدی صلوات مجازات', `<form class="form pay-form">
      <p class="hint">هر ۱۰۰۰ صلوات = ${n(pd.cash / 1000)} هزار تومان (صدقه یا برای نیازمندان غیرخودی). هدف امروز ${n(r.total)}، گفته‌شده ${n(said)}.</p>
      <p class="hint">تاکنون ${n(pd.toman)} تومان ثبت شده و ${n(rest)} تومان باقی مانده است.</p>
      ${rest ? `<div class="chips"><button type="button" class="btn ghost chip" data-v="${rest}">پرداخت همهٔ باقی‌مانده (${n(rest)} تومان)</button>
        ${qazaPart && qazaPart < rest ? `<button type="button" class="btn ghost chip" data-v="${qazaPart}">فقط بخش قضا (${n(qazaPart)} تومان)</button>` : ''}</div>` : ''}
      <label class="field"><span>ویرایش مجموع پرداخت ثبت‌شدهٔ امروز به هزار تومان (۵۰ یعنی ۵۰٬۰۰۰ تومان)</span><input class="input" name="amt" inputmode="decimal" enterkeyhint="done" value="${pd.toman ? M.fa(pd.toman / 1000) : ''}" placeholder="۰" autocomplete="off"></label>
      <p class="hint pay-preview" aria-live="polite"></p>
      <button class="btn primary">ذخیره</button>
      <p class="hint">جمع نقدی پرداخت‌شده در همهٔ روزها: ${n(total / 1000)} هزار تومان</p></form>`, (root, close) => {
      const inp = root.querySelector('[name=amt]'), prev = root.querySelector('.pay-preview');
      const amt = () => {
        const raw = inp.value.trim();
        if (!raw) return 0;
        const value = M.en(raw);
        if (!/^\d+(?:\.\d{1,3})?$/.test(value)) return null;
        const t = Math.round(Number(value) * 1000);
        return Number.isSafeInteger(t) ? t : null;
      };
      const show = () => {
        const t = amt(), sal = Math.round(t * 1000 / pd.cash);
        prev.textContent = t == null ? 'مبلغ معتبر وارد کن.' : t ? `معادل ${n(sal)} صلوات، ${sal >= r.total - said ? 'چیزی نمی‌ماند ✓' : `${n(r.total - said - sal)} صلوات می‌ماند`}` : 'صفر یا خالی، پرداخت این روز را پاک می‌کند.';
      };
      const apply = async sum => {
        if (!Number.isSafeInteger(sum) || sum < 0) return M.toast('مبلغ معتبر وارد کن.');
        if (M.penaltyPaid(date, item).toman !== pd.toman) return M.toast('پرداخت تغییر کرده است. پنجره را دوباره باز کن.');
        const stored = M.setPay(date, item.id, sum);
        document.activeElement?.blur?.(); close(); M.render();
        if (await stored) M.toast(sum ? `مجموع پرداخت این روز ${n(sum)} تومان ثبت شد` : 'پرداخت نقدی برداشته شد');
      };
      root.querySelectorAll('.chip').forEach(b => b.onclick = () => apply(pd.toman + Number(b.dataset.v)));
      inp.oninput = show; show(); inp.focus();
      root.querySelector('form').onsubmit = e => { e.preventDefault(); apply(amt()); };
    }, { dialog: true });
  }

  function card(item, date) {
    const ev = M.evaluate(item, M.value(date, item.id), M.state.config.settings.dayStart, date);
    const note = M.entry(date, item.id)?.n, goal = M.targetFor(item, date);
    const target = goal > 0 && (item.type === 'counter' || item.type === 'duration') ? ` · هدف ${M.num(goal)}` : '';
    const st = item.type === 'status' ? M.status(item, M.value(date, item.id)) : null;
    const color = st ? M.statusColor(st) : null;
    return `<article class="item st-${ev.state}" data-id="${item.id}" ${color ? `style="--mark:${color}"` : ''}>
      <div class="item-head"><i class="dot"></i><h4>${E(item.name)}</h4>${M.ptBadge?.(item, date) || ''}${M.streakBadge?.(item, date) || ''}${M.weeklyBadge?.(item, date) || ''}<span class="item-state">${E(describe(item, date))}${target}</span>
        <button class="icon-btn" data-act="more" aria-label="گزینه‌های ${E(item.name)}">${M.icon('more')}</button></div>
      ${item.penalty ? penaltyNote(item, date) : ''}${control(item, date)}${item.goal ? M.goalBar(item) : ''}
      ${note ? `<p class="note">${E(note)}</p>` : ''}
    </article>`;
  }

  function itemsOf(cat, date) {
    return M.state.config.items.filter(i => i.catId === cat.id && M.visibleOn(i, date));
  }
  // Use the same definition as reports (rest days and weekly habits included).
  M.unrecordedItems = date => {
    const today = M.todayKey(), start = M.globalStart(), ds = M.state.config.settings.dayStart;
    return M.state.config.items.filter(i => M.visibleOn(i, date) && M.expected(i, date, today, start) &&
      M.evaluate(i, M.value(date, i.id), ds, date).state === 'none');
  };
  function quickList(date) {
    if (date !== M.todayKey()) return '';
    const pending = M.unrecordedItems(date);
    if (!pending.length) return '';
    const ordered = [...pending].sort((a,b) => Number(!!b.prayer) - Number(!!a.prayer));
    return `<section class="card day-quick" id="day-quick">
      <div class="day-quick-head"><h3>ثبت‌های باقی‌مانده</h3><span class="na">${M.fa(pending.length)} مورد</span></div>
      <div class="day-quick-list">${ordered.slice(0,5).map(i => `<button type="button" data-quick-item="${E(i.id)}"><span>${E(i.name)}</span><span class="quick-open">ثبت ${M.icon('left')}</span></button>`).join('')}</div>
      ${pending.length>5 ? `<p class="hint">${M.fa(pending.length-5)} مورد دیگر در فهرست فعالیت‌ها</p>` : ''}
    </section>`;
  }
  function coverageRing(t) {
    const pct = t.expected ? Math.round(t.recorded / t.expected * 100) : null;
    const c = 2*Math.PI*42;
    const progress = M.look?.prefs.progress;
    const value = progress==='count' ? M.fa(t.recorded)+' / '+M.fa(t.expected) : pct===null?'—':M.fa(pct)+'٪';
    const caption = progress==='both' ? M.fa(t.recorded)+' از '+M.fa(t.expected) : 'پیشرفت ثبت';
    return `<div class="day-coverage"  role="img" aria-label="${pct===null?'هیچ موردی برای ثبت نیست':M.fa(pct)+' درصد ثبت شده'}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" stroke="var(--track)" stroke-width="8" fill="none"/><circle cx="50" cy="50" r="42" stroke="var(--cyan)" stroke-width="8" stroke-linecap="round" fill="none" stroke-dasharray="${pct?c*pct/100:0} ${c}"/></svg><div><strong dir="ltr">${value}</strong><small>${caption}</small></div></div>`;
  }
  const catCount = (items, date) => `${M.fa(items.filter(i => M.value(date, i.id) !== undefined).length)} از ${M.fa(items.length)}`;

  function summary(date) {
    const t = M.dayStats(date);
    const today = M.todayKey();
    const week = M.range(M.addDays(date, -6), date).map(d => {
      const s = M.dayStats(d);
      return `<button class="wk ${d === date ? 'is-sel' : ''}" data-date="${d}" aria-label="${M.fmtDate(d)}"><span class="${M.heatClass(s)}"></span><small>${M.WD_SHORT[M.weekday(d)]}</small></button>`;
    }).join('');
    const leg = (k, label, c) => `<li><i style="background:${c}"></i>${label}<b>${M.fa(t[k])}</b></li>`;
    const legend = `<ul class="legend">${leg('full', 'کامل', 'var(--s-full)')}${leg('partial', 'ناقص / با تأخیر', 'var(--s-partial)')}${leg('missed', 'انجام‌نشده', 'var(--s-missed)')}${t.neutral ? leg('neutral', 'بدون امتیاز', 'var(--s-neutral)') : ''}${leg('none', 'ثبت‌نشده', 'var(--track)')}</ul>`;
    const mode = `<button type="button" class="day-mode" data-act="day-layout" aria-pressed="${ui.fullDay}">${ui.fullDay?'نمایش ساده':'نمایش کامل'}</button>`;
    if (ui.fullDay) return `<section class="card summary" id="summary">
      <div class="day-mode-row">${mode}</div>
      ${coverageRing(t)}<div class="summary-side">
        <p class="lead">${date === today ? 'امروز' : 'این روز'}: <b>${M.fa(t.recorded)}</b> از <b>${M.fa(t.expected)}</b> مورد ثبت شده · عملکرد: <b>${M.pct(t.score)}</b></p>
        ${legend}</div><div class="week">${week}</div>
    </section>`;
    return `<section class="card summary day-compact-summary" id="summary">
      ${coverageRing(t)}
      <div class="summary-side">
        <div class="day-summary-top"><b>خلاصهٔ روز</b>${mode}</div>
        <p class="day-total">${M.fa(t.recorded)} <span class="na">از ${M.fa(t.expected)} ثبت شده</span></p>
        <small class="na">${t.none?M.fa(t.none)+' مورد باقی مانده':t.expected?'همهٔ موارد ثبت شده':'موردی برای ثبت نیست'}</small>
      </div>
      <button type="button" class="day-disclose" data-act="overview-details" aria-controls="day-overview-details" aria-expanded="${ui.overviewOpen}">${date===today&&t.none?'جزئیات و ثبت سریع':'جزئیات ثبت و هفته'} ${M.icon('down')}</button>
      <div id="day-overview-details" class="day-disclose-body" ${ui.overviewOpen?'':'hidden'}>
        <p class="hint">عملکرد: <b>${M.pct(t.score)}</b></p>${legend}<div class="week">${week}</div>
        ${quickList(date)}
      </div>
    </section>`;
  }

  /** Scroll an item to the middle of the screen and circle a light around its border for a moment. */
  M.focusItem = (id, keyboard = false) => setTimeout(() => {
    const el = M.$$('.item').find(n => n.dataset.id === id);
    if (!el) return;
    const holder = el.closest('.home-slot');
    if (holder) holder.hidden = false;
    const cat = el.closest('.cat');
    if (cat?.classList.contains('closed')) {
      cat.classList.remove('closed'); ui.collapsed.delete(cat.dataset.cat);
      cat.querySelector('.cat-head')?.setAttribute('aria-expanded','true');
      try { localStorage.setItem('mizan-collapsed', JSON.stringify([...ui.collapsed])); } catch {}
    }
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (keyboard) el.querySelector('button:not([disabled]), input, textarea')?.focus({preventScroll:true});
    el.classList.add('glow'); setTimeout(() => el.classList.remove('glow'), 4200);
  }, 150);
  /* ---------- home-page layout: the person's own order of cards (per device) ---------- */
  const LKEY = 'mizan-home-layout';
  const layoutKey = (full = ui.fullDay) => LKEY + (full ? ':full' : ':simple');
  const sessionLayouts = new Map();
  const loadLayout = M.readHome = full => {
    const key = layoutKey(full);
    if (sessionLayouts.has(key)) return sessionLayouts.get(key);
    try {
      // Seed each mode from the original shared order until that mode is edited.
      const v = JSON.parse(localStorage.getItem(key) ?? localStorage.getItem(LKEY));
      const ok = a => Array.isArray(a) && a.length <= 300 && a.every(x => typeof x === 'string' && x.length <= 80);
      return v && ok(v.aside) && ok(v.main) ? { aside: v.aside, main: v.main } : null;
    } catch { return null; }
  };
  const saveLayout = M.writeHome = (layout, full = ui.fullDay, replace = false) => {
    const key = layoutKey(full), saved = { v: 2, aside: [...(layout?.aside || [])], main: [...(layout?.main || [])] };
    if (layout && !replace) {
      // Restore slots of temporarily absent cards only after moving the visible ones.
      const old = loadLayout(full), seen = new Set([...saved.aside, ...saved.main]);
      for (const col of ['aside', 'main']) (old?.[col] || []).forEach((id, i) => {
        if (!seen.has(id) && saved[col].length < 300) {
          saved[col].splice(i, 0, id);
          seen.add(id);
        }
      });
    }
    // A reset saves empty lists so that the old shared order cannot reappear.
    try {
      localStorage.setItem(key, JSON.stringify(saved));
      sessionLayouts.delete(key);
      return true;
    } catch {
      sessionLayouts.set(key, saved);
      M.toast('ذخیرهٔ چیدمان روی دستگاه ممکن نیست. تغییرات تا بستن صفحه می‌ماند.');
      return false;
    }
  };
  /** Merge a saved layout into the blocks that exist now (`def`, the default order). Unknown saved ids are dropped; a block the person has
   * never placed goes after its default predecessor in its default column. With nothing saved the result is exactly `def`. */
  M.arrangeLayout = (saved, def) => {
    const present = new Set([...def.aside, ...def.main]), out = { aside: [], main: [] }, placed = new Set();
    for (const col of ['aside', 'main']) for (const id of saved?.[col] || []) if (present.has(id) && !placed.has(id)) { out[col].push(id); placed.add(id); }
    for (const col of ['aside', 'main']) def[col].forEach((id, i) => {
      if (placed.has(id)) return;
      let at = 0;
      for (let j = i - 1; j >= 0; j--) { const p = out[col].indexOf(def[col][j]); if (p >= 0) { at = p + 1; break; } }
      out[col].splice(at, 0, id); placed.add(id);
    });
    return out;
  };
  /** One step up (dir -1) or down (+1) in reading order; at the end of the side column a card crosses into the main column and back. */
  M.moveBlock = (lay, id, dir, singleColumn = false) => {
    const a = [...lay.aside], m = [...lay.main], col = a.includes(id) ? a : m.includes(id) ? m : null;
    if (!col) return lay;
    const i = col.indexOf(id), j = i + dir;
    if (j >= 0 && j < col.length) [col[i], col[j]] = [col[j], col[i]];
    else if (singleColumn) {
      // In one column a transfer alone would leave the visual order unchanged.
      if ((col === m && dir < 0 && a.length) || (col === a && dir > 0 && m.length))
        [a[a.length - 1], m[0]] = [m[0], a[a.length - 1]];
    }
    else if (dir < 0 && col === m) { m.shift(); a.push(id); }
    else if (dir > 0 && col === a) { a.pop(); m.unshift(id); }
    return { aside: a, main: m };
  };
  M.sideBlock = (lay, id) => {
    const a = [...lay.aside], m = [...lay.main], from = a.includes(id) ? a : m, to = from === a ? m : a, i = from.indexOf(id);
    if (i < 0) return lay;
    from.splice(i, 1); to.splice(Math.min(i, to.length), 0, id);
    return { aside: a, main: m };
  };
  M.renderDay = root => {
    const today = M.todayKey();
    if (!ui.date || ui.date > today) ui.date = today;
    const date = ui.date;
    const catHtml = {};
    const sections = M.liveCategories().concat(M.state.config.categories.filter(c => c.deleted)).map(cat => {
      const items = itemsOf(cat, date);
      if (!items.length) return '';
      const closed = ui.collapsed.has(cat.id);
      return catHtml[cat.id] = `<section class="cat ${closed ? 'closed' : ''}" data-cat="${cat.id}">
        <button class="cat-head" data-act="toggle" aria-expanded="${!closed}"><h3>${E(cat.name)}</h3><span class="cat-count">${catCount(items, date)}</span>${M.icon('down')}</button>
        <div class="cat-body">${items.map(i => card(i, date)).join('')}</div></section>`;
    }).join('');

    const j = M.toJalali(date);
    const backupDue = (() => {
      const n = Object.keys(M.state.days).length, last = M.state.config.settings.lastBackup;
      return n >= 7 && (!last || M.diffDays(last, today) >= 14);
    })();

    const rest=M.restCard?.(date)||'', activeRest=M.isRest(date), full=ui.fullDay;
    const backup=backupDue?'<button class="banner" data-stab="account">مدتی است پشتیبان نگرفته‌اید. گرفتن پشتیبان ←</button>':'';
    const note=sections?M.noteCard?.(date)||'':'';
    const weekly=M.weeklyCard?.(date)||'', challenges=M.challengeCards?.()||'';
    const dateNav=ui.fullDay?`<nav class="datebar" aria-label="جابه‌جایی تاریخ">
        <button class="btn" data-nav="-1">${M.icon('right')} روز قبل</button>
        <button class="btn date-pick" data-act="pick">${date === today ? 'امروز' : M.fmtDate(date)}</button>
        <button class="btn" data-nav="1" ${date >= today ? 'disabled' : ''}>روز بعد ${M.icon('left')}</button>
      </nav>`:`<nav class="day-date-compact" aria-label="جابه‌جایی تاریخ">
        <button class="icon-btn" data-nav="-1" aria-label="روز قبل" title="روز قبل">${M.icon('right')}</button>
        <button class="icon-btn" data-act="pick" aria-label="انتخاب تاریخ" title="تقویم">${M.icon('today')}</button>
        <button class="icon-btn" data-nav="1" ${date>=today?'disabled':''} aria-label="روز بعد" title="روز بعد">${M.icon('left')}</button>
      </nav>`;
    /* Home-page blocks. Each is one card (or one category); the person may reorder them (see M.arrangeLayout). */
    const B = {
      summary: [summary(date), 'خلاصهٔ روز'], pt: [M.ptCard?.(date)||'', 'اوقات نماز'], daily: [M.dailyCard?.(date)||'', 'حدیث و جملهٔ روز'],
      rest: [full||activeRest?rest:'', 'روز استراحت']
    };
    if (full) Object.assign(B, { quick: [`<div id="day-quick-slot">${quickList(date)}</div>`, 'ثبت سریع'], weekly: [weekly, 'کارت هفتگی'], challenges: [challenges, 'چالش‌ها'], backup: [backup, 'یادآور پشتیبان'], note: [note, 'یادداشت روز'] });
    const catIds = Object.keys(catHtml);
    for (const id of catIds) B['cat:' + id] = [catHtml[id], (M.state.config.categories.find(c => c.id === id) || {}).name || 'بخش'];
    const present = id => B[id] && B[id][0];
    const def = {
      aside: ['summary', 'pt', 'daily', ...(full ? ['quick', 'weekly', 'challenges'] : []), 'rest', ...(full ? ['backup'] : [])].filter(present),
      main: [...catIds.map(id => 'cat:' + id), ...(full ? ['note'] : [])].filter(present)
    };
    const lay = ui.lastLayout = M.arrangeLayout(loadLayout(), def), editing = !!ui.layoutEdit;
    const display = M.look?.display(lay, editing, B) || lay;
    const order = [...lay.aside, ...lay.main];
    const wrap = id => M.look ? M.look.block(id, B, editing, order) : B[id][0];
    const moreExtras = `${weekly}${challenges}${activeRest ? '' : rest}${backup}`;
    const mainHtml = (catIds.length ? '' : `<div class="empty"><h3>هنوز موردی ندارید</h3><p>اولین بخش و فعالیت خود را بسازید.</p><button class="btn primary" data-go="manage">رفتن به مدیریت</button></div>`) + display.main.map(wrap).join('');
    const tools = editing ? `<div class="layout-bar" role="region" aria-label="چیدمان صفحه">
      <div class="row"><b>چیدمان نمای ${full?'کامل':'ساده'}</b><button type="button" class="btn primary" data-lay="done">پایان ویرایش</button>
      <button type="button" class="btn" data-lay="reset">بازنشانی همین نما</button></div>
      <p>کارت‌ها را با دستگیره بکشید یا از پیکان‌ها استفاده کنید. کارت‌های سنجاق‌شده بالای ستون خود می‌مانند. تغییرها خودکار ذخیره می‌شوند.</p></div>` : '';
    root.innerHTML = `<div class="day ${ui.fullDay?'day-full':'day-simple'}${editing?' home-edit':''}">
      <header class="page-head"><div><span class="day-kicker">${date === today ? 'امروز' : 'سابقهٔ روزانه'}</span>${M.look?.dates(date,j) || `<h1>${M.fmtDate(date, { weekday: true })}</h1><p>${M.fa(j.jy)} · <span>${M.fmtHijri(date, { year: true })}</span></p>`}</div>${full||editing?'':dateNav}</header>
      ${tools}
      ${!editing && M.look?.allHidden(order) ? '<button class="btn wide" data-look-home>همهٔ کارت‌ها پنهان‌اند · ویرایش چیدمان</button>' : ''}
      <div class="day-grid">
        <div class="day-aside">${display.aside.map(wrap).join('')}</div>
        <div class="day-main">${mainHtml}</div>
        ${full||editing?'':`<section class="day-more"><button type="button" class="btn wide day-more-toggle" data-act="more-details" aria-controls="day-more-details" aria-expanded="${ui.moreOpen}">یادداشت و ابزارهای روز ${M.icon('down')}</button><div class="day-more-body" id="day-more-details" ${ui.moreOpen?'':'hidden'}>${note}${moreExtras}</div></section>`}
      </div>
      ${full&&!editing?dateNav:''}</div>`;
  };


  /* Partial updates keep scroll position and never swallow a tap on a neighbouring control. */
  M.redrawItem = id => refresh(id);
  function refresh(id, redrawCard = true) {
    const date = ui.date;
    const el = M.$(`.item[data-id="${id}"]`);
    if (el && redrawCard) {
      const focusKey = document.activeElement && el.contains(document.activeElement)
        ? [document.activeElement.dataset.act, document.activeElement.dataset.v] : null;
      el.outerHTML = card(M.item(id), date);
      if (focusKey) M.$$(`.item[data-id="${id}"] [data-act="${focusKey[0]}"]`).find(b => b.dataset.v === focusKey[1])?.focus({ preventScroll: true });
    }
    if (M.item(id)?.prayer) M.$$('.item').forEach(p => { const it = M.item(p.dataset.id); if (it?.penalty) p.outerHTML = card(it, date); });
    const s = M.$('#summary');
    if (s) s.outerHTML = summary(date);
    const quick = M.$('#day-quick-slot'); if (quick) quick.innerHTML = quickList(date);
    const pt = M.$('#pt'); if (pt && M.ptCard && M.ptKeyOf?.(id)) pt.outerHTML = M.ptCard(date);
    M.$$('.cat').forEach(sec => {
      const items = itemsOf(M.category(sec.dataset.cat), date);
      M.$('.cat-count', sec).textContent = catCount(items, date);
    });
  }

  const set = (id, v, redraw) => { M.setValue(ui.date, id, v); refresh(id, redraw); };

  function openDayCalendar() {
    let offset = (() => {
      const a = M.toJalali(M.todayKey()), b = M.toJalali(ui.date);
      return (b.jy - a.jy) * 12 + b.jm - a.jm;
    })();
    M.sheet('انتخاب تاریخ', '<div id="picker"></div>', (root, close) => {
      const draw = () => {
        const m = M.jMonth(offset);
        root.firstElementChild.innerHTML = `<div class="period-nav"><button class="icon-btn" data-m="-1" aria-label="ماه قبل">${M.icon('right')}</button>
          <strong>${M.MONTHS[m.jm - 1]} ${M.fa(m.jy)}</strong><button class="icon-btn" data-m="1" ${offset >= 0 ? 'disabled' : ''} aria-label="ماه بعد">${M.icon('left')}</button></div>
          ${M.calendar(M.range(m.from, m.to), M.dayStats, ui.date)}<button class="btn wide" data-date="${M.todayKey()}">برو به امروز</button>`;
      };
      root.addEventListener('click', e => {
        const nav = e.target.closest('[data-m]'), day = e.target.closest('[data-date]');
        if (nav) { offset += Number(nav.dataset.m); draw(); }
        if (day) { ui.date = day.dataset.date; close(); M.render(); }
      });
      draw();
    });
  }

  function openItemMenu(id) {
    const item = M.item(id), date = ui.date;
    const history = M.range(M.addDays(date, -13), date).reverse().filter(d => M.value(d, id) !== undefined)
      .map(d => `<li><span>${M.fmtDate(d, { weekday: true })}</span><b>${E(describe(item, d))}</b></li>`).join('');
    M.sheet(item.name, `<form class="form">
        <label class="field"><span>یادداشت برای ${M.fmtDate(date)}</span><textarea class="input" name="n" rows="3" placeholder="اختیاری">${E(M.entry(date, id)?.n || '')}</textarea></label>
        <button class="btn primary">ذخیره یادداشت</button></form>
      <div class="actions row"><button class="btn" data-x="clear">پاک کردن ثبت این روز</button>${item.type === 'counter' ? '<button class="btn" data-x="tasbih">ذکرشمار</button>' : ''}<button class="btn" data-x="edit">${M.icon('edit')} ویرایش فعالیت</button></div>
      <h3 class="sub">۱۴ روز اخیر</h3>${history ? `<ul class="history">${history}</ul>` : '<p class="hint">در این بازه چیزی ثبت نشده است.</p>'}`,
      (root, close) => {
        root.querySelector('form').onsubmit = e => {
          e.preventDefault();
          M.setNote(date, id, e.target.n.value.trim());
          close(); refresh(id);
        };
        root.querySelector('[data-x="clear"]').onclick = () => { close(); set(id, undefined); };
        root.querySelector('[data-x="tasbih"]')?.addEventListener('click', () => { close(); M.openTasbih(id); });
        root.querySelector('[data-x="edit"]').onclick = () => { close(); M.editItem(id); };
      });
  }

  M.dayEvents = {
    click(e) {
      if (M.look && e.target.closest('[data-look-home]')) return M.look.open('home');
      const quick = e.target.closest('[data-quick-item]');
      if (quick) { M.focusItem(quick.dataset.quickItem, true); return; }
      const nav = e.target.closest('[data-nav]');
      if (nav) { ui.date = M.addDays(ui.date, Number(nav.dataset.nav)); M.render(); scrollTo(0, 0); return; }
      const wk = e.target.closest('.wk');
      if (wk) { ui.date = wk.dataset.date; M.render(); return; }
      const lt = e.target.closest('[data-lay]');
      if (lt && !lt.disabled) {
        const op = lt.dataset.lay, id = lt.dataset.id;
        if (op === 'done') { ui.layoutEdit = false; return M.look.open('home'); }
        else if (op === 'reset') { M.look?.resetCards(); if (saveLayout(null)) M.toast('چیدمان پیش‌فرض این نما برگشت.'); }
        else if (['pin','hide','size'].includes(op)) M.look.toggleCard(id,op);
        else {
          const cur = ui.lastLayout;
          const single = M.look?.prefs.columns === '1' || typeof matchMedia === 'function' && !matchMedia('(min-width: 900px)').matches;
          if (cur) saveLayout(op === 'side' ? M.sideBlock(cur, id) : M.moveBlock(cur, id, op === 'up' ? -1 : 1, single));
        }
        M.render();
        const same = M.$$?.('[data-lay]')?.find(b => b.dataset.id === id && b.dataset.lay === op && !b.disabled);
        (same || M.$('[data-lay="done"]'))?.focus({preventScroll:true});
        return;
      }
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      const act = b.dataset.act;
      if (act === 'pick') return openDayCalendar();
      if (act === 'day-layout') {
        ui.fullDay=!ui.fullDay;
        try { localStorage.setItem('mizan-day-layout',ui.fullDay?'full':'simple'); } catch {}
        M.render(); M.$('[data-act="day-layout"]')?.focus({preventScroll:true}); return;
      }
      const panels={'overview-details':'overviewOpen','prayer-details':'prayerOpen','more-details':'moreOpen'};
      if (panels[act]) {
        const key=panels[act]; ui[key]=!ui[key];
        const panel=document.getElementById(b.getAttribute('aria-controls'));
        if(panel) panel.hidden=!ui[key];
        b.setAttribute('aria-expanded',String(ui[key])); return;
      }
      if (act === 'toggle') {
        const sec = b.closest('.cat'), id = sec.dataset.cat;
        ui.collapsed[sec.classList.toggle('closed') ? 'add' : 'delete'](id);
        b.setAttribute('aria-expanded', !sec.classList.contains('closed'));
        try { localStorage.setItem('mizan-collapsed', JSON.stringify([...ui.collapsed])); } catch {}
        return;
      }
      const el = b.closest('.item');
      if (!el) return;
      const id = el.dataset.id, cur = M.value(ui.date, id);
      if (act === 'more') openItemMenu(id);
      else if (act === 'pay') openPay(M.state.config.items.find(i => i.id === id), ui.date);
      else if (act === 'bool') { const v = b.dataset.v === '1'; set(id, cur === v ? undefined : v); }
      else if (act === 'status') set(id, cur === b.dataset.v ? undefined : b.dataset.v);
      else if (act === 'inc' && id === 'h_salawat' && M.salawatAdd && !M.item(id)?.penalty) { M.salawatAdd(ui.date, Number(b.dataset.v)); refresh(id); }
      else if (act === 'inc') set(id, Math.max(0, Math.round(((cur || 0) + Number(b.dataset.v)) * 1000) / 1000));
      else if (act === 'now') set(id, new Date().toTimeString().slice(0, 5));
      else if (act === 'skip') set(id, cur === false ? undefined : false);
    },
    input(e) {
      const t = e.target, el = t.closest('.item');
      if (!el) return;
      const id = el.dataset.id;
      if (t.dataset.act === 'num') {
        const n = M.parseNum(t.value);
        t.classList.toggle('bad', n === null);
        if (n === null) return;
        const sal = id === 'h_salawat' && M.salawatSetBucket && !M.item(id)?.penalty;
        if (sal) M.salawatSetBucket(ui.date, n || 0); else set(id, n, false);
        const now = sal ? M.value(ui.date, id) : n;
        if (sal) refresh(id, false);
        el.querySelector('.item-state').textContent = describe(M.item(id), ui.date);
        el.querySelector('[data-act="inc"]').disabled = n === undefined;
        el.className = 'item st-' + M.evaluate(M.item(id), now, M.state.config.settings.dayStart, ui.date).state;
      } else if (t.dataset.act === 'text') set(id, t.value === '' ? undefined : t.value, false);
    },
    change(e) {
      const t = e.target, el = t.closest('.item');
      if (el && t.dataset.act === 'num') { const n = M.parseNum(t.value); if (n !== null && n !== undefined) t.value = M.fa(n); }
      if (el && t.dataset.act === 'time') set(el.dataset.id, t.value || undefined);
    }
  };
})();
/* MIZAN — monthly and 40-day reports, CSV export */
(() => {
  const VKEY = 'mizan-reports-view';
  const R = { mode: 'month', month: 0, forty: 0, week: 0, weekCal: 'jalali-hijri', monthCal: 'jalali', cal: 'jalali', from: '', to: '', view: (() => { try { return localStorage.getItem(VKEY) === 'advanced' ? 'advanced' : 'simple'; } catch { return 'simple'; } })() };
  const E = M.esc;
  M.reportState = R;
  M.initReports = () => { const today = M.todayKey(); R.from ||= M.addDays(today, -29); R.to ||= today; };

  const calendarMonth = (cal, offset = 0) => {
    const C = M.CALS[cal] || M.CALS.jalali;
    const [year, month] = C.pack(M.todayKey());
    const index = year * 12 + month - 1 + offset;
    const y = Math.floor(index / 12), m = ((index % 12) + 12) % 12 + 1;
    const nextIndex = index + 1, nextYear = Math.floor(nextIndex / 12), nextMonth = ((nextIndex % 12) + 12) % 12 + 1;
    const from = C.from(y, m, 1), next = C.from(nextYear, nextMonth, 1);
    return { from, to: M.addDays(next, -1) };
  };
  const current = (shift = 0) => {
    if (R.mode === 'month') return calendarMonth(R.monthCal, R.month + shift);
    if (R.mode === 'forty') return M.window40(R.forty + shift);
    if (R.mode === 'week') {
      const anchor = M.addDays(M.todayKey(), (R.week + shift) * 7);
      const weekday = new Date(Date.parse(anchor + 'T12:00:00Z')).getUTCDay();
      // One shared Saturday–Friday week for Jalali and Hijri; Gregorian weeks run Monday–Sunday.
      const sinceStart = R.weekCal === 'gregorian' ? (weekday + 6) % 7 : (weekday + 1) % 7;
      const from = M.addDays(anchor, -sinceStart);
      return { from, to: M.addDays(from, 6) };
    }
    const span = M.diffDays(R.from, R.to) + 1, move = shift * span;
    return { from: M.addDays(R.from, move), to: M.addDays(R.to, move) };
  };
  const title = p => {
    if (R.mode === 'month') {
      const C = M.CALS[R.monthCal] || M.CALS.jalali, [year, month] = C.pack(p.from);
      return `${C.months[month - 1]} ${M.fa(year)}`;
    }
    if (R.mode === 'week' && R.weekCal === 'jalali-hijri') {
      return `شمسی: ${M.fmtCal(p.from, 'jalali')} تا ${M.fmtCal(p.to, 'jalali', { year: true })} · قمری: ${M.fmtCal(p.from, 'hijri')} تا ${M.fmtCal(p.to, 'hijri', { year: true })}`;
    }
    const cal = R.mode === 'week' ? 'gregorian' : R.cal;
    return `${M.fmtCal(p.from, cal)} تا ${M.fmtCal(p.to, cal, { year: true })}`;
  };

  const delta = (now, before) => {
    if (now == null || before == null) return '';
    const d = Math.round(now * 100) - Math.round(before * 100);
    if (!d) return '<em class="delta">بدون تغییر</em>';
    return `<em class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${M.fa(Math.abs(d))} واحد</em>`;
  };
  /** One readable line comparing this period with the previous one (percentage points, same-length-independent). */
  const compareLine = (t, before) => {
    if (!before) return '<p class="rp-cmp hint">دورهٔ قبل چیزی ثبت نشده بود؛ مقایسه‌ای نیست.</p>';
    const part = (name, now, old) => {
      if (now == null || old == null) return '';
      const d = Math.round(now * 100) - Math.round(old * 100);
      return `<span class="rp-cmp-item ${d > 0 ? 'up' : d < 0 ? 'down' : 'flat'}">${name} <b>${d === 0 ? 'بدون تغییر' : `${d > 0 ? '▲' : '▼'} ${M.fa(Math.abs(d))} واحد`}</b></span>`;
    };
    const items = part('عملکرد', t.score, before.score) + part('پوشش ثبت', t.coverage, before.coverage);
    return items ? `<p class="rp-cmp" aria-label="مقایسه با دورهٔ قبل"><span>نسبت به دورهٔ قبل:</span> ${items}</p>` : '';
  };
  const tile = (label, value, extra = '') => `<div class="tile"><span>${label}</span><strong>${value}</strong>${extra}</div>`;

  /** Horizontal stacked bar; unrecorded is the hatched remainder. */
  const stack = (parts, total) => `<div class="stack">${parts.filter(p => p.n).map(p =>
    `<i style="flex:${p.n};background:${p.color}" title="${E(p.label)}: ${M.fa(p.n)}"></i>`).join('')}${
    total > parts.reduce((a, p) => a + p.n, 0) ? `<i class="gap" style="flex:${total - parts.reduce((a, p) => a + p.n, 0)}" title="ثبت‌نشده"></i>` : ''}</div>`;

  /** Daily performance columns. A missing column means nothing was recorded (not zero). */
  function bars(days, totalDays) {
    const w = 10, H = 80;
    const cols = days.map((d, i) => {
      const x = (totalDays - 1 - i) * w; // right-to-left
      const tip = `<title>${M.fmtDate(d.date)}: ${d.t.score == null ? 'بدون داده' : M.pct(d.t.score)}</title>`;
      const read = `data-i="${i}" data-read="${E(M.fmtDate(d.date) + ': ' + (d.t.score == null ? 'بدون داده' : M.pct(d.t.score)))}"`;
      if (d.t.score == null) return `<rect x="${x + 2}" y="${H - 1}" width="${w - 4}" height="1" class="nodata" ${read}>${tip}</rect>`;
      const h = Math.max(2, d.t.score * H);
      return `<rect x="${x + 1.5}" y="${H - h}" width="${w - 3}" height="${h}" rx="1.5" ${read}>${tip}</rect>`;
    }).join('');
    return `<p class="bars-read" aria-live="polite" data-bars-read>برای دیدن مقدار هر روز، روی نمودار بزن یا انگشتت را روی آن بکشان.</p>
      <div class="bars"><div class="axis"><span>۱۰۰٪</span><span>۵۰٪</span><span>۰</span></div>
      <svg viewBox="0 0 ${totalDays * w} ${H}" preserveAspectRatio="none" role="group" aria-label="نمودار عملکرد روزانه؛ با کلید چپ و راست روزها را ببین" tabindex="0" data-bars-total="${totalDays}" data-bars-n="${days.length}">
      <line x1="0" x2="${totalDays * w}" y1=".5" y2=".5"/><line x1="0" x2="${totalDays * w}" y1="${H / 2}" y2="${H / 2}"/>${cols}</svg></div>
      <div class="axis-x"><span>${M.fmtDate(days[0].date)}</span><span>${M.fmtDate(M.addDays(days[0].date, totalDays - 1))}</span></div>`;
  }

  /* Chart read-out: works with touch (tap or drag), mouse hover and arrow keys; it is information, so it ignores the visual-effects setting. */
  const pickBar = (svg, i) => {
    const total = +svg.dataset.barsTotal, n = +svg.dataset.barsN;
    i = Math.max(0, Math.min(n - 1, i));
    svg.querySelectorAll('.sel').forEach(r => r.classList.remove('sel'));
    const r = svg.querySelector(`[data-i="${i}"]`); if (!r) return;
    r.classList.add('sel'); svg.dataset.barsSel = i;
    const out = svg.closest('.card')?.querySelector('[data-bars-read]'); if (out) out.textContent = r.dataset.read;
    return total;
  };
  const barAt = (svg, x) => { const b = svg.getBoundingClientRect(), total = +svg.dataset.barsTotal; return total - 1 - Math.floor(Math.max(0, Math.min(0.9999, (x - b.left) / b.width)) * total); };
  const onBars = e => {
    const svg = e.target.closest?.('svg[data-bars-total]'); if (!svg) return;
    if (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons) return; // touch: only while pressed
    const i = barAt(svg, e.clientX);
    if (i < +svg.dataset.barsN) pickBar(svg, i); // the empty space after today (future days) shows nothing
  };
  globalThis.document?.addEventListener?.('pointerdown', onBars);
  globalThis.document?.addEventListener?.('pointermove', onBars);
  globalThis.document?.addEventListener?.('keydown', e => {
    const svg = e.target.closest?.('svg[data-bars-total]'); if (!svg || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const cur = svg.dataset.barsSel == null ? 0 : +svg.dataset.barsSel;
    pickBar(svg, cur + (e.key === 'ArrowLeft' ? 1 : -1)); // column 0 is drawn at the right edge, so left means the next index
  });

  function prayerSection(p, prev) {
    if (!p.items.length) return '';
    const k = p.kinds;
    const kindColor = { ontime: '#22d3ee', delay_ok: '#3b82f6', delay_lazy: '#f5a524', qaza_done: '#8b7cf6', missed: '#f4577a', excused: '#7c8aa8', other: '#34d399' };
    const rows = p.items.map(s => {
      let parts;
      if (s.item.type === 'status') parts = s.item.statuses.map(st => ({ label: st.label, color: M.statusColor(st), n: s.statusCounts[st.id] || 0 }));
      else parts = [{ label: 'کامل', color: kindColor.ontime, n: s.t.full }, { label: 'ناقص', color: kindColor.other, n: s.t.partial }, { label: 'انجام‌نشده', color: kindColor.missed, n: s.t.missed }, { label: 'ثبت‌شده', color: kindColor.excused, n: s.t.neutral }];
      const rated = s.t.recorded - (s.kinds.excused || 0);
      const on = s.item.type === 'status' ? (s.kinds.ontime || 0) : s.t.full;
      return `<div class="prow"><div><b>${E(s.item.name)}</b><span>اول وقت ${M.pct(rated ? on / rated : null)} · ثبت‌نشده ${M.fa(s.t.none)}</span></div>${stack(parts, s.t.expected)}</div>`;
    }).join('');
    const labels = [...p.labels.values()].map(r => `<li><i style="background:${r.color}"></i>${E(r.label)}<b>${M.fa(r.n)}</b></li>`).join('');
    return `<section class="card"><h3>نماز</h3>
      <div class="tiles">
        ${tile('اول وقت', M.pct(p.onTimeRate), `<small>${M.fa(k.ontime + k.delay_ok)} از ${M.fa(p.rated)} ثبت</small><small>${M.fa(k.ontime)} دقیقاً اول وقت · ${M.fa(k.delay_ok)} در اولین فرصت</small>${prev ? delta(p.onTimeRate, prev.onTimeRate) : ''}`)}
        ${tile('تأخیر (تنبلی)', M.fa(p.delayed), '<small>اولین فرصت جزو اول وقت حساب می‌شود</small>')}
        ${tile('تأخیر به‌خاطر شرایط', M.fa(k.delay_ok))}
        ${tile('تأخیر از تنبلی', M.fa(k.delay_lazy))}
        ${tile('قضا خوانده شده', M.fa(k.qaza_done))}
        ${tile('قضا شده', M.fa(k.missed), '<small>هنوز خوانده نشده</small>')}
        ${tile('ثبت‌نشده', M.fa(p.total.none), '<small>جدا از قضا</small>')}
        ${k.excused ? tile('معذور', M.fa(k.excused)) : ''}${k.other ? tile('سایر', M.fa(k.other)) : ''}
      </div>
      ${rows}
      ${labels ? `<ul class="legend wrap">${labels}<li><i class="gap"></i>ثبت‌نشده<b>${M.fa(p.total.none)}</b></li></ul>` : ''}
    </section>`;
  }

  function numericSection(stats, prevStats) {
    const list = stats.items.filter(s => s.item.type === 'counter' || s.item.type === 'duration');
    if (!list.length) return '';
    const rows = list.map(s => {
      const fmt = n => s.item.type === 'duration' ? M.fmtDuration(n) : M.num(n);
      const max = s.max || 1;
      const spark = s.series.map(x => x && x.v !== undefined
        ? `<i style="height:${Math.max(6, x.v / max * 100)}%" title="${M.fmtDate(x.date)}: ${M.num(x.v)}"></i>` : '<i class="gap"></i>').join('');
      const prev = prevStats?.items.find(p => p.item.id === s.item.id);
      return `<div class="nrow"><div class="nrow-head"><b>${E(s.item.name)}</b><strong>${s.n ? fmt(s.sum) : '—'}${s.item.type === 'counter' && s.n ? ` <small>${E(s.item.unit)}</small>` : ''}</strong></div>
        <div class="spark">${spark}</div>
        <p>میانگین روزهای ثبت‌شده: ${s.n ? fmt(s.sum / s.n) : '—'} · بیشترین: ${s.n ? fmt(s.max) : '—'} · روزهای ثبت: ${M.fa(s.n)}${prev?.n ? ` · دورهٔ قبل: ${fmt(prev.sum)}` : ''}</p></div>`;
    }).join('');
    return `<section class="card"><h3>شمارنده‌ها و زمان‌ها</h3>${rows}</section>`;
  }

  function consistencySection(stats, prevStats) {
    const half = Math.floor(stats.dates.length / 2);
    const avg = arr => { const v = arr.filter(x => x && x.score != null); return v.length >= 3 ? v.reduce((a, x) => a + x.score, 0) / v.length : null; };
    const groups = M.state.config.categories.map(cat => {
      const list = stats.items.filter(s => s.item.catId === cat.id);
      if (!list.length) return '';
      return `<h4 class="group">${E(cat.name)}</h4>` + list.map(s => {
        const performed = s.t.full + s.t.partial + (s.item.type === 'text' ? s.t.neutral : 0);
        const a = avg(s.series.slice(0, half)), b = avg(s.series.slice(half));
        const trend = a == null || b == null || Math.abs(b - a) < .05 ? '' : `<em class="delta ${b > a ? 'up' : 'down'}">${b > a ? '▲ رو به بهبود' : '▼ رو به کاهش'}</em>`;
        const prev = prevStats?.items.find(p => p.item.id === s.item.id);
        const extra = s.item.type === 'time' && s.timeN ? (() => { const m = (Math.round(Math.atan2(s.timeY, s.timeX) / (2 * Math.PI) * 1440) + 1440) % 1440; return ` · میانگین ساعت ${M.fa(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'))}`; })() : '';
        const statusLine = s.item.type === 'status' && !s.item.prayer ? `<p>${Object.entries(s.statusCounts).map(([id, n]) => `${E(M.status(s.item, id)?.label || '—')}: ${M.fa(n)}`).join(' · ')}</p>` : '';
        return `<div class="hrow"><div class="hrow-head"><b>${E(s.item.name)}${s.item.archivedAt ? ' <small>(حذف‌شده)</small>' : ''}</b>${trend}<strong>${M.pct(s.t.score)}</strong></div>
          ${stack([{ label: 'کامل', color: 'var(--s-full)', n: s.t.full }, { label: 'ناقص', color: 'var(--s-partial)', n: s.t.partial }, { label: 'بدون امتیاز', color: 'var(--s-neutral)', n: s.t.neutral }, { label: 'انجام‌نشده', color: 'var(--s-missed)', n: s.t.missed }], s.t.expected)}
          <p>انجام ${M.fa(performed)} · انجام‌نشده ${M.fa(s.t.missed)} · ثبت‌نشده ${M.fa(s.t.none)} · زنجیرهٔ پایانی ${M.fa(s.streak)} · بهترین ${M.fa(s.best)}${extra}${prev?.t.score != null && s.t.score != null ? ' ' + delta(s.t.score, prev.t.score) : ''}</p>${statusLine}</div>`;
      }).join('');
    }).join('');
    return `<section class="card"><h3>استمرار هر فعالیت</h3>${groups}</section>`;
  }

  function compareSection() {
    const rows = [0, -1, -2, -3, -4, -5].map(shift => {
      const p = current(shift), s = M.periodStats(p.from, p.to);
      if (!s.hasData) return null;
      return `<tr><th>${title(p)}</th><td>${M.pct(s.total.score)}</td><td>${M.pct(s.total.coverage)}</td><td>${M.pct(s.prayer.onTimeRate)}</td></tr>`;
    }).filter(Boolean);
    if (rows.length < 2) return '<section class="card"><h3>مقایسهٔ دوره‌ها</h3><p class="hint">وقتی داده‌ی حداقل دو دوره ثبت شده باشد، مقایسه اینجا نمایش داده می‌شود.</p></section>';
    return `<section class="card"><h3>مقایسهٔ دوره‌ها</h3><div class="table"><table><thead><tr><th>دوره</th><th>عملکرد</th><th>پوشش ثبت</th><th>اول وقت</th></tr></thead><tbody>${rows.join('')}</tbody></table></div></section>`;
  }

  function qazaSection() {
    const list = M.outstandingQaza();
    if (!list.length) return '';
    return `<section class="card"><h3>نمازهای قضای خوانده‌نشده <small>(کل سابقه: ${M.fa(list.length)})</small></h3>
      <ul class="history">${list.slice(0, 30).map(q => `<li><span>${E(q.item.name)} — ${M.fmtDate(q.date, { weekday: true })}</span>
      <button class="btn small" data-qaza="${q.date}|${q.item.id}|${q.fix.id}">قضا خوانده شد</button></li>`).join('')}</ul>
      ${list.length > 30 ? `<p class="hint">۳۰ مورد اخیر نمایش داده شده است.</p>` : ''}</section>`;
  }

  M.renderReports = root => {
    const p = current(), stats = M.periodStats(p.from, p.to);
    const prevP = current(-1), prevAll = M.periodStats(prevP.from, prevP.to);
    const prev = prevAll.hasData ? prevAll : null;
    const offset = R.mode === 'month' ? R.month : R.mode === 'forty' ? R.forty : R.mode === 'week' ? R.week : 0;
    const future = R.mode === 'custom' ? M.addDays(p.to, M.diffDays(p.from, p.to) + 1) > M.todayKey() : R.mode === 'week' ? p.to >= M.todayKey() : offset >= 0;
    const chelle = M.state.config.settings.chelle;
    const t = stats.total;
    const byDate = Object.fromEntries(stats.days.map(d => [d.date, d.t]));

    const days = stats.days.filter(d => d.t.score != null).sort((x, y) => y.t.score - x.t.score);
    const hl = days.length > 1 ? `<p class="rp-hl"><span>🌟 بهترین روز: <b>${M.fmtDate(days[0].date)}</b> (${M.pct(days[0].t.score)})</span><span>کم‌ترین: <b>${M.fmtDate(days[days.length - 1].date)}</b> (${M.pct(days[days.length - 1].t.score)})</span></p>` : '';
    const cal = `<section class="card"><h3>تقویم</h3>${M.calendar(M.range(p.from, p.to), d => byDate[d])}
            <div class="scale"><span>کم</span><i class="h-0"></i><i class="h-1"></i><i class="h-2"></i><i class="h-3"></i><i class="h-4"></i><span>زیاد</span><i class="h-none"></i><span>ثبت‌نشده</span></div></section>`;
    const simple = `<section class="card overview rp-hero">${M.ring(t, 132)}
          <div class="tiles">
            ${tile('انجام‌شده', M.fa(t.full + t.partial), `<small>از ${M.fa(t.expected)} مورد</small>`)}
            ${tile('انجام‌نشده', M.fa(t.missed), '<small>ثبت صریح</small>')}
            ${tile('پوشش ثبت', M.pct(t.coverage), `<small>${M.fa(t.recorded)} از ${M.fa(t.expected)}</small>`)}
          </div></section>${compareLine(t, prev?.total)}${M.milestoneCard?.() || ''}${hl}
        ${cal}
        <section class="card"><h3>روند روزانه</h3>${bars(stats.days, M.diffDays(p.from, p.to) + 1)}</section>
        <p class="rp-more">برای جزئیات نماز، شمارنده‌ها، استمرار هر فعالیت، مقایسهٔ دوره‌ها و خروجی CSV به «پیشرفته» برو. <button type="button" class="look-note-btn" data-rview="advanced">نمای پیشرفته</button></p>`;
    const body = !stats.hasData
      ? `<div class="empty"><h3>در این دوره چیزی ثبت نشده</h3><p>با ثبت فعالیت‌ها در صفحهٔ «امروز»، گزارش ساخته می‌شود.</p></div>
         <section class="card">${M.calendar(M.range(p.from, p.to), d => byDate[d])}</section>`
      : R.view === 'simple' ? simple
      : `${M.milestoneCard?.() || ''}<h2 class="rp-sec">نمای کلی</h2><section class="card overview">${M.ring(t, 150)}
          <div class="tiles">
            ${tile('عملکرد', M.pct(t.score), prev ? delta(t.score, prev.total.score) : '<small>فقط موارد ثبت‌شده</small>')}
            ${tile('پوشش ثبت', M.pct(t.coverage), `<small>${M.fa(t.recorded)} از ${M.fa(t.expected)}</small>`)}
            ${tile('انجام‌شده', M.fa(t.full + t.partial), `<small>کامل ${M.fa(t.full)} · ناقص ${M.fa(t.partial)}</small>`)}
            ${tile('انجام‌نشده', M.fa(t.missed), '<small>ثبت صریح</small>')}
            ${tile('ثبت‌نشده', M.fa(t.none), '<small>نامعلوم، نه شکست</small>')}
          </div></section>
        <div class="two-col">
          <section class="card"><h3>تقویم</h3>${M.calendar(M.range(p.from, p.to), d => byDate[d])}
            <div class="scale"><span>کم</span><i class="h-0"></i><i class="h-1"></i><i class="h-2"></i><i class="h-3"></i><i class="h-4"></i><span>زیاد</span><i class="h-none"></i><span>ثبت‌نشده</span></div></section>
          <section class="card"><h3>روند روزانه</h3>${bars(stats.days, M.diffDays(p.from, p.to) + 1)}</section>
        </div>
        ${prayerSection(stats.prayer, prev?.prayer)}
        <h2 class="rp-sec">شمارنده‌ها و استمرار</h2>
        <div class="two-col">${numericSection(stats, prev)}${consistencySection(stats, prev)}</div>`;

    root.innerHTML = `<div class="reports">
      <header class="page-head rp-head"><div><h1>گزارش‌ها</h1></div>
        <div class="tabs rp-view" role="tablist" aria-label="نوع نمایش گزارش">
          <button role="tab" data-rview="simple" class="${R.view === 'simple' ? 'on' : ''}" aria-selected="${R.view === 'simple'}">ساده</button>
          <button role="tab" data-rview="advanced" class="${R.view === 'advanced' ? 'on' : ''}" aria-selected="${R.view === 'advanced'}">پیشرفته</button></div></header>
      <div class="tabs" role="tablist">
        <button role="tab" data-mode="week" class="${R.mode === 'week' ? 'on' : ''}" aria-selected="${R.mode === 'week'}">هفتگی</button>
        <button role="tab" data-mode="month" class="${R.mode === 'month' ? 'on' : ''}" aria-selected="${R.mode === 'month'}">ماهانه</button>
        <button role="tab" data-mode="forty" class="${R.mode === 'forty' ? 'on' : ''}" aria-selected="${R.mode === 'forty'}">۴۰ روزه</button>
        <button role="tab" data-mode="custom" class="${R.mode === 'custom' ? 'on' : ''}" aria-selected="${R.mode === 'custom'}">بازهٔ دلخواه</button></div>
      ${R.mode === 'month' ? `<section class="card rp-custom"><h3>تقویم ماهانه</h3><div class="tabs rp-cal-tabs" role="group" aria-label="تقویم ماهانه">
        ${Object.entries(M.CALS).map(([id, c]) => `<button type="button" data-cal="${id}" data-cal-scope="month" class="${R.monthCal === id ? 'on' : ''}" aria-pressed="${R.monthCal === id}">${c.name}</button>`).join('')}</div></section>` : ''}
      ${R.mode === 'week' ? `<section class="card rp-custom"><h3>تقویم هفته</h3><div class="tabs rp-cal-tabs rp-week-cal-tabs" role="group" aria-label="تقویم هفته">
        <button type="button" data-week-cal="jalali-hijri" class="${R.weekCal === 'jalali-hijri' ? 'on' : ''}" aria-pressed="${R.weekCal === 'jalali-hijri'}">شمسی و قمری</button>
        <button type="button" data-week-cal="gregorian" class="${R.weekCal === 'gregorian' ? 'on' : ''}" aria-pressed="${R.weekCal === 'gregorian'}">میلادی</button></div>
        <p class="hint">${R.weekCal === 'gregorian' ? 'هفتهٔ میلادی از دوشنبه تا یکشنبه است.' : 'هفتهٔ شمسی و قمری مشترک است و از شنبه تا جمعه محاسبه می‌شود.'}</p></section>` : ''}
      ${R.mode === 'custom' ? `<section class="card rp-custom"><h3>تقویم انتخابی</h3><div class="tabs rp-cal-tabs" role="group" aria-label="تقویم بازهٔ دلخواه">
        ${Object.entries(M.CALS).map(([id, c]) => `<button type="button" data-cal="${id}" data-cal-scope="custom" class="${R.cal === id ? 'on' : ''}" aria-pressed="${R.cal === id}">${c.name}</button>`).join('')}</div>
        <div class="two-col">${M.datePicker({ id: 'from', cal: R.cal, value: R.from, max: M.todayKey(), label: 'از تاریخ' })}${M.datePicker({ id: 'to', cal: R.cal, value: R.to, max: M.todayKey(), label: 'تا تاریخ' })}</div>
        <p class="hint">تاریخ‌ها با تقویم انتخابی وارد می‌شوند؛ گزارش و خروجی CSV بر اساس همان روزهای واقعی محاسبه می‌شوند.</p></section>` : ''}
      <div class="period-nav"><button class="icon-btn" data-shift="-1" aria-label="دورهٔ قبل">${M.icon('right')}</button>
        <strong>${title(p)}</strong>
        <button class="icon-btn" data-shift="1" ${future ? 'disabled' : ''} aria-label="دورهٔ بعد">${M.icon('left')}</button></div>
      ${R.mode === 'forty' ? `<div class="chelle"><span>${chelle && p.index != null && p.index < 0 ? 'دورهٔ ۴۰ روزهٔ پیش از شروع چله' : chelle && p.index != null ? `چلهٔ ${M.fa(p.index + 1)} از ${M.fmtDate(chelle, { year: true })} · روز ${M.fa(Math.min(40, M.diffDays(p.from, M.todayKey()) + 1))} از ۴۰` : '۴۰ روز منتهی به امروز (متحرک)'}</span>
        <button class="btn small" data-chelle>تنظیم چله</button></div>` : ''}
      ${body}
      ${R.view === 'advanced' ? M.reportExtras?.(p.from, p.to) || '' : ''}
      ${qazaSection()}
      ${R.view === 'advanced' ? compareSection() : ''}
      ${R.view === 'advanced' ? `<div class="actions row"><button class="btn" data-csv="detail">خروجی CSV (روز به روز)</button><button class="btn" data-csv="summary">خروجی CSV (خلاصه)</button></div>` : ''}
      <details class="card how"><summary>درصدها چطور حساب می‌شوند؟</summary>
        <p><b>عملکرد</b>: میانگین امتیاز موارد ثبت‌شده‌ای که «در درصد عملکرد حساب می‌شوند». امتیاز هر وضعیت را خودتان تعیین می‌کنید. ثبت‌نشده‌ها وارد آن نمی‌شوند.</p>
        <p><b>پوشش ثبت</b>: چه سهمی از موارد مورد انتظار ثبت شده است.</p>
        <p><b>زنجیره</b>: روزهای پیاپی با انجامِ ثبت‌شده؛ روز ثبت‌نشده زنجیره را قطع می‌کند (امروزِ هنوز ثبت‌نشده نه).</p></details>
    </div>`;
  };

  /* ---------- CSV ---------- */
  const cell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // block spreadsheet formula injection
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  M.buildCSV = (kind, from, to) => {
    const stats = M.periodStats(from, to);
    const cat = i => M.category(i.catId)?.name || '';
    const stateName = { full: 'کامل', partial: 'ناقص', missed: 'انجام‌نشده', neutral: 'بدون امتیاز', none: 'ثبت‌نشده' };
    const rows = [];
    if (kind === 'detail') {
      rows.push(['تاریخ شمسی', 'تاریخ قمری', 'بخش', 'فعالیت', 'نوع', 'مقدار', 'واحد', 'وضعیت کلی', 'امتیاز', 'یادداشت']);
      stats.dates.forEach((date, idx) => stats.items.forEach(s => {
        const x = s.series[idx];
        if (!x) return;
        const it = s.item;
        let value = x.v ?? '';
        if (it.type === 'status' && x.v !== undefined) value = M.status(it, x.v)?.label || '';
        if (it.type === 'bool' && x.v !== undefined) value = x.v ? 'انجام شد' : 'انجام نشد';
        if (it.type === 'time' && x.v === false) value = 'انجام نشد';
        rows.push([M.jKey(date), M.hKey(date), cat(it), it.name, M.TYPES[it.type], value, it.type === 'duration' ? 'دقیقه' : it.unit,
          stateName[x.state], x.score == null ? '' : Math.round(x.score * 100), M.entry(date, it.id)?.n || '']);
      }));
    } else {
      rows.push(['بخش', 'فعالیت', 'مورد انتظار', 'ثبت‌شده', 'کامل', 'ناقص', 'انجام‌نشده', 'ثبت‌نشده', 'عملکرد ٪', 'جمع مقدار', 'میانگین', 'شمار وضعیت‌ها']);
      stats.items.forEach(s => rows.push([cat(s.item), s.item.name, s.t.expected, s.t.recorded, s.t.full, s.t.partial, s.t.missed, s.t.none,
        s.t.score == null ? '' : Math.round(s.t.score * 100), s.n ? s.sum : '', s.n ? Math.round(s.sum / s.n * 100) / 100 : '',
        Object.entries(s.statusCounts).map(([id, n]) => `${M.status(s.item, id)?.label || id}: ${n}`).join(' | ')]));
    }
    return '﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n');
  };

  function setChelle() {
    const cur = M.state.config.settings.chelle;
    const today = M.todayKey(), j = M.toJalali(cur || today);
    const opt = (n, from, label, sel) => Array.from({ length: n }, (_, i) => `<option value="${from + i}" ${from + i === sel ? 'selected' : ''}>${label(from + i)}</option>`).join('');
    const year = M.toJalali(today).jy;
    M.sheet('تنظیم چله', `<form class="form"><p class="hint">با تعیین تاریخ شروع، دوره‌های ۴۰ روزه از همان روز پشت سر هم شمرده می‌شوند.</p>
      <div class="grid3"><label class="field"><span>روز</span><select class="input" name="d">${opt(31, 1, M.fa, j.jd)}</select></label>
      <label class="field"><span>ماه</span><select class="input" name="m">${opt(12, 1, i => M.MONTHS[i - 1], j.jm)}</select></label>
      <label class="field"><span>سال</span><select class="input" name="y">${opt(6, year - 5, M.fa, j.jy)}</select></label></div>
      <button class="btn primary">شروع از این تاریخ</button><button type="button" class="btn ghost" data-rolling>۴۰ روز متحرک (بدون تاریخ شروع)</button></form>`, (root, close) => {
      const apply = v => { M.state.config.settings.chelle = v; M.saveConfig(); R.forty = 0; close(); M.render(); };
      root.querySelector('form').onsubmit = e => {
        e.preventDefault();
        const f = e.target, y = +f.y.value, m = +f.m.value;
        const date = M.fromJalali(y, m, Math.min(+f.d.value, M.jMonthLength(y, m)));
        if (date > M.todayKey()) return M.toast('تاریخ شروع نمی‌تواند در آینده باشد.');
        apply(date);
      };
      root.querySelector('[data-rolling]').onclick = () => apply(null);
    });
  }

  M.reportEvents = {
    change(e) {
      const r = M.dpChange(e);
      if (!r || !r.value) return;
      R[r.id] = r.value;
      if (R.from > R.to) { [R.from, R.to] = [R.to, R.from]; M.toast('تاریخ شروع و پایان جابه‌جا شدند.'); }
      M.render();
    },
    click(e) {
      const t = e.target.closest('[data-mode],[data-cal],[data-week-cal],[data-rview],[data-shift],[data-date],[data-csv],[data-chelle],[data-qaza]');
      // <html> itself carries data-mode="dark|light": a click on empty space must not be read as «mode = dark»
      if (!t || t.disabled || !t.closest('.reports')) return;
      if (t.dataset.rview) { R.view = t.dataset.rview === 'advanced' ? 'advanced' : 'simple'; try { localStorage.setItem(VKEY, R.view); } catch {} window.scrollTo?.(0, 0); M.render(); }
      else if (t.dataset.weekCal) { if (!['jalali-hijri', 'gregorian'].includes(t.dataset.weekCal)) return; R.weekCal = t.dataset.weekCal; M.render(); }
      else if (t.dataset.cal) { if (!M.CALS[t.dataset.cal]) return; if (t.dataset.calScope === 'month') R.monthCal = t.dataset.cal; else R.cal = t.dataset.cal; M.render(); }
      else if (t.dataset.mode) {
        if (t.dataset.mode !== 'month' && t.dataset.mode !== 'forty' && t.dataset.mode !== 'week' && t.dataset.mode !== 'custom') return;
        if (t.dataset.mode === 'custom' && R.mode !== 'custom') { R.from = M.addDays(M.todayKey(), -29); R.to = M.todayKey(); }
        R.mode = t.dataset.mode; M.render();
      }
      else if (t.dataset.shift) {
        const n = Number(t.dataset.shift);
        if (R.mode === 'custom') { const span = M.diffDays(R.from, R.to) + 1; R.from = M.addDays(R.from, n * span); R.to = M.addDays(R.to, n * span); }
        else R[R.mode] += n;
        M.render();
      }
      else if (t.dataset.date) { M.ui.date = t.dataset.date; M.go('today'); }
      else if (t.dataset.csv) {
        const p = current();
        M.download(`mizan-${t.dataset.csv}-${p.from}.csv`, M.buildCSV(t.dataset.csv, p.from, p.to), 'text/csv;charset=utf-8');
      } else if (t.dataset.qaza) {
        const [date, item, status] = t.dataset.qaza.split('|');
        M.setValue(date, item, status);
        const y = scrollY; M.render(); scrollTo(0, y);
        M.toast('ثبت شد.');
      } else setChelle();
    }
  };
})();
/* MIZAN — customization: categories, items, statuses */
(() => {
  const E = M.esc;
  const clone = o => JSON.parse(JSON.stringify(o));
  const iconBtn = (act, icon, label, disabled) => `<button type="button" class="icon-btn" data-m="${act}" aria-label="${label}" title="${label}" ${disabled ? 'disabled' : ''}>${M.icon(icon)}</button>`;

  M.renderManage = root => {
    const cats = M.liveCategories();
    const items = M.state.config.items;
    const sections = cats.map((c, ci) => {
      const list = items.filter(i => i.catId === c.id && !i.archivedAt);
      return `<section class="card mcat" data-cat="${c.id}">
        <header><button class="drag" data-drag="cat" aria-label="جابه‌جایی بخش با کشیدن">⠿</button><h3>${E(c.name)}</h3>
          ${iconBtn('cat-up', 'up', 'بالا بردن بخش', ci === 0)}${iconBtn('cat-down', 'down', 'پایین بردن بخش', ci === cats.length - 1)}
          ${iconBtn('cat-rename', 'edit', 'تغییر نام بخش')}${iconBtn('cat-delete', 'trash', 'حذف بخش')}</header>
        ${list.map((i, n) => `<div class="mitem" data-id="${i.id}">
            <button class="drag" data-drag="item" aria-label="جابه‌جایی با کشیدن">⠿</button><button class="mname" data-m="edit"><b>${E(i.name)}</b><small>${M.TYPES[i.type]}${i.prayer ? ' · نماز' : ''}</small></button>
            ${iconBtn('up', 'up', 'بالا بردن', n === 0)}${iconBtn('down', 'down', 'پایین بردن', n === list.length - 1)}
            ${iconBtn('edit', 'edit', 'ویرایش')}${iconBtn('delete', 'trash', 'حذف')}</div>`).join('') || '<p class="hint">این بخش خالی است.</p>'}
        <button class="btn ghost wide" data-m="add">${M.icon('plus')} فعالیت جدید</button></section>`;
    }).join('');

    const archived = items.filter(i => i.archivedAt);
    root.innerHTML = `<div class="manage">
      <header class="page-head"><div><h1>تنظیمات</h1><p>فعالیت‌ها، ظاهر، یادآورها و داده‌ها</p></div></header>
      ${M.settingsTabs('manage')}
      ${cats.length ? sections : '<div class="empty"><h3>هیچ بخشی وجود ندارد</h3><p>اول یک بخش بسازید.</p></div>'}
      <button class="btn primary fab" data-m="cat-add">${M.icon('plus')} بخش جدید</button>
      ${archived.length ? `<details class="card" id="arch"><summary>حذف‌شده‌ها (${M.fa(archived.length)}) — سابقه محفوظ است</summary>
        <div class="arch-bar"><label class="check"><input type="checkbox" data-asel="all"> انتخاب همه</label>
          <button class="btn small" data-aact="restore" disabled>بازیابی انتخاب‌شده</button><button class="btn small danger" data-aact="purge" disabled>حذف دائمی انتخاب‌شده</button></div>
        ${archived.map(i => `<div class="mitem" data-id="${i.id}"><input type="checkbox" data-asel="${i.id}" aria-label="انتخاب"><span class="mname"><b>${E(i.name)}</b><small>${E(M.category(i.catId)?.name || '')} · حذف در ${M.fmtDate(i.archivedAt)}</small></span>
          <button class="btn small" data-m="restore">بازیابی</button>${iconBtn('purge', 'trash', 'حذف دائمی')}</div>`).join('')}</details>` : ''}
    </div>`;
  };

  const rerender = () => { const y = scrollY; M.render(); scrollTo(0, y); };
  const commit = () => { M.saveConfig(); rerender(); };

  M.manageEvents = {
    async click(e) {
      const b = e.target.closest('[data-m]');
      if (!b || b.disabled) return;
      const act = b.dataset.m;
      const catId = b.closest('[data-cat]')?.dataset.cat;
      const id = b.closest('[data-id]')?.dataset.id;
      const cfg = M.state.config;

      if (act === 'cat-add') M.prompt('نام بخش جدید', '', name => { cfg.categories.push({ id: M.uid('c'), name }); commit(); });
      else if (act === 'cat-rename') M.prompt('تغییر نام بخش', M.category(catId).name, name => { M.category(catId).name = name; commit(); });
      else if (act === 'cat-up' || act === 'cat-down') { M.move(cfg.categories, catId, act === 'cat-up' ? -1 : 1, c => !c.deleted); commit(); }
      else if (act === 'cat-delete') {
        const n = cfg.items.filter(i => i.catId === catId && !i.archivedAt).length;
        if (await M.confirm('حذف بخش', `بخش «${M.category(catId).name}» و ${M.fa(n)} فعالیت آن از فهرست روزانه حذف می‌شوند. سابقهٔ ثبت‌شده باقی می‌ماند و قابل بازیابی است.`)) { M.deleteCategory(catId); rerender(); }
      }
      else if (act === 'add') M.editItem(null, catId);
      else if (act === 'edit') M.editItem(id);
      else if (act === 'up' || act === 'down') {
        const item = M.item(id);
        M.move(cfg.items, id, act === 'up' ? -1 : 1, i => i.catId === item.catId && !i.archivedAt);
        commit();
      }
      else if (act === 'delete') {
        if (await M.confirm('حذف فعالیت', `«${M.item(id).name}» از امروز حذف می‌شود. سابقهٔ آن در گزارش‌ها باقی می‌ماند.`)) { M.archiveItem(id); rerender(); }
      }
      else if (act === 'restore') { M.restoreItem(id); rerender(); }
      else if (act === 'purge') {
        if (await M.confirm('حذف دائمی', `«${M.item(id).name}» و تمام سابقهٔ آن برای همیشه پاک می‌شود. این کار برگشت‌پذیر نیست.`, 'حذف دائمی')) { await M.purgeItem(id); rerender(); }
      }
    }
  };

  /* ---------- item editor (works on a draft; nothing changes until Save) ---------- */
  M.editItem = (id, catId) => {
    const existing = id ? M.item(id) : null;
    const draft = existing ? clone(existing) : M.newItem(catId || M.liveCategories()[0]?.id);
    const locked = existing && M.hasData(id);

    M.sheet(existing ? 'ویرایش فعالیت' : 'فعالیت جدید', '<form class="form" novalidate></form>', (root, close) => {
      const form = root.firstElementChild;

      const read = () => {
        const f = form.elements;
        draft.name = f.name.value.trim();
        draft.catId = f.cat.value;
        draft.type = f.type.value;
        if (f.prayer) draft.prayer = f.prayer.checked;
        if (f.unit) draft.unit = f.unit.value.trim();
        if (f.step) draft.step = M.parseNum(f.step.value) || 1;
        if (f.target) draft.target = M.parseNum(f.target.value) || null;
        if (f.penLazy && draft.penalty) { const num = (el, d) => { const n = M.parseNum(el.value); return Number.isFinite(n) && n >= 0 ? Math.round(n) : d; }; draft.penalty = { ...draft.penalty, lazy: num(f.penLazy, 500), qaza: num(f.penQaza, 4000), cash: Math.max(1, num(f.penCash, 50000)) }; if (f.penAll?.checked) draft.penalty.from = M.globalStart(); }
        if (f.deadline) draft.deadline = f.deadline.value;
        if (f.goalTotal) {
          const total = M.parseNum(f.goalTotal.value) || 0, old = existing?.goal;
          if (total > 0) {
            const restart = !old || f.goalRestart?.checked;
            draft.goal = { total, days: Math.round(M.parseNum(f.goalDays.value) || 0) || null, start: restart ? M.todayKey() : old.start };
            if (!restart && old.doneAt && old.total === total) draft.goal.doneAt = old.doneAt;
          } else delete draft.goal;
        }
        if (f.inScore) draft.inScore = f.inScore.checked;
        if (f.weekly) draft.weekly = Math.max(0, Math.min(7, Math.floor(M.parseNum(f.weekly.value) || 0))) || null;
        if (f.restKeep) draft.restKeep = f.restKeep.checked;
        M.$$('.st-row', form).forEach(row => {
          const s = draft.statuses.find(x => x.id === row.dataset.sid);
          const q = n => row.querySelector(`[name="${n}"]`);
          s.label = q('label').value.trim();
          s.short = q('short').value.trim();
          s.kind = q('kind').value;
          const sc = M.parseNum(q('score').value);
          s.score = sc == null ? 0 : Math.min(100, sc);
        });
      };

      const statusRow = (s, i, n) => `<fieldset class="st-row" data-sid="${s.id}" style="--c:${M.statusColor(s)}">
          <div class="st-top"><input class="input" name="label" value="${E(s.label)}" placeholder="عنوان وضعیت" aria-label="عنوان وضعیت">
            ${iconBtn('s-up', 'up', 'بالا', i === 0)}${iconBtn('s-down', 'down', 'پایین', i === n - 1)}${iconBtn('s-del', 'trash', 'حذف وضعیت')}</div>
          <div class="grid3"><label class="field"><span>برچسب کوتاه</span><input class="input" name="short" value="${E(s.short)}" maxlength="16"></label>
            <label class="field"><span>معنا در آمار</span><select class="input" name="kind">${Object.entries(M.KINDS).map(([k, v]) => `<option value="${k}" ${s.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
            <label class="field"><span>امتیاز (۰ تا ۱۰۰)</span><input class="input" name="score" inputmode="numeric" value="${M.fa(s.score ?? 0)}"></label></div>
          <div class="swatches">${M.COLORS.map(c => `<button type="button" data-m="s-color" data-c="${c}" style="background:${c}" class="${s.color === c ? 'on' : ''}" aria-label="رنگ ${c}"></button>`).join('')}</div>
        </fieldset>`;

      const draw = () => {
        const t = draft.type, live = M.liveStatuses(draft);
        const numeric = t === 'counter' || t === 'duration';
        const others = existing && t === 'status' && draft.prayer
          ? M.state.config.items.filter(i => i.id !== id && i.prayer && i.type === 'status' && !i.archivedAt) : [];
        form.innerHTML = `
          <label class="field"><span>نام</span><input class="input" name="name" value="${E(draft.name)}" maxlength="80" autocomplete="off"></label>
          <label class="field"><span>بخش</span><select class="input" name="cat">${M.liveCategories().map(c => `<option value="${c.id}" ${draft.catId === c.id ? 'selected' : ''}>${E(c.name)}</option>`).join('')}</select></label>
          <label class="field"><span>شیوهٔ ثبت</span><select class="input" name="type" ${locked ? 'disabled' : ''}>${Object.entries(M.TYPES).map(([k, v]) => `<option value="${k}" ${t === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
            ${locked ? '<small class="hint">چون سابقه دارد، شیوهٔ ثبت قفل است. برای شیوهٔ دیگر، فعالیت جدید بسازید.</small>' : ''}</label>
          ${t === 'counter' ? `<div class="grid3"><label class="field"><span>واحد</span><input class="input" name="unit" value="${E(draft.unit)}" placeholder="مرتبه، صفحه…"></label>
              <label class="field"><span>گام دکمه‌ها</span><input class="input" name="step" inputmode="decimal" value="${M.fa(draft.step || 1)}"></label>
              ${draft.penalty ? '' : `<label class="field"><span>هدف روزانه</span><input class="input" name="target" inputmode="decimal" value="${draft.target ? M.fa(draft.target) : ''}" placeholder="ندارد"></label>`}</div>
          ${draft.penalty ? `<div class="grid3"><label class="field"><span>صلوات برای هر تنبلی</span><input class="input" name="penLazy" inputmode="decimal" value="${M.fa(draft.penalty.lazy)}"></label>
              <label class="field"><span>صلوات اضافه برای هر قضا</span><input class="input" name="penQaza" inputmode="decimal" value="${M.fa(draft.penalty.qaza)}"></label>
              <label class="field"><span>تومان به‌ازای هر ۱۰۰۰ صلوات</span><input class="input" name="penCash" inputmode="decimal" value="${M.fa(draft.penalty.cash ?? M.PENALTY.cash)}"></label></div>
            <label class="check"><input type="checkbox" name="penAll"> روزهای قبل از ${draft.penalty.from ? M.fmtDate(draft.penalty.from) : 'امروز'} هم حساب شود</label>
            <p class="hint">مجازات از روز شروعش حساب می‌شود و روزهای قبل از آن چیزی نمی‌خواهند. هدف هر روز خودکار از نمازهای همان روز حساب می‌شود: هر «تنبلی» به‌اندازهٔ عدد اول، و هر نمازِ نخوانده عدد اول + عدد دوم. «قضای خوانده‌شده» فقط عدد اول.</p>` : ''}` : ''}
          ${t === 'duration' ? `<div class="grid3"><label class="field"><span>گام دکمه‌ها (دقیقه)</span><input class="input" name="step" inputmode="decimal" value="${M.fa(draft.step > 1 ? draft.step : 5)}"></label>
              <label class="field"><span>هدف روزانه (دقیقه)</span><input class="input" name="target" inputmode="decimal" value="${draft.target ? M.fa(draft.target) : ''}" placeholder="ندارد"></label></div>` : ''}
          ${numeric ? '<p class="hint">هدف، سقف نیست؛ هر عددی قابل ثبت است. بدون هدف، هر مقدار بیشتر از صفر «انجام‌شده» است.</p>' : ''}
          ${t === 'counter' ? `<fieldset class="goalbox"><legend>هدف بزرگ (اختیاری)</legend><div class="grid3">
              <label class="field"><span>مقدار کل</span><input class="input" name="goalTotal" inputmode="decimal" value="${draft.goal ? M.fa(draft.goal.total) : ''}" placeholder="مثلاً ۴۰٬۰۰۰"></label>
              <label class="field"><span>مهلت (روز)</span><input class="input" name="goalDays" inputmode="numeric" value="${draft.goal?.days ? M.fa(draft.goal.days) : ''}" placeholder="بدون مهلت"></label></div>
              ${existing?.goal ? '<label class="check"><input type="checkbox" name="goalRestart"> از امروز از نو شروع شود</label>' : ''}
              <p class="hint">پیشرفت از روی ثبت‌های روزانه محاسبه می‌شود و نوار آن زیر همین مورد و در ذکرشمار دیده می‌شود.</p></fieldset>` : ''}
          ${t === 'time' ? `<label class="field"><span>مهلت (اختیاری؛ بعد از آن «با تأخیر» حساب می‌شود)</span><input type="time" class="input" name="deadline" value="${draft.deadline}"></label>` : ''}
          ${t === 'status' || t === 'bool' ? `<label class="check"><input type="checkbox" name="prayer" ${draft.prayer ? 'checked' : ''}> در آمار نماز حساب شود</label>` : ''}
          ${t !== 'text' ? `<label class="field"><span>هدف هفتگی (چند بار در هفته؛ خالی = هر روز)</span><input class="input" name="weekly" inputmode="numeric" value="${draft.weekly ? M.fa(draft.weekly) : ''}" placeholder="مثلاً ۳"></label>` : ''}
          <label class="check"><input type="checkbox" name="restKeep" ${(draft.restKeep ?? draft.prayer) ? 'checked' : ''}> در «روز استراحت» هم حساب شود (مثل نماز)</label>
          ${t !== 'text' ? `<label class="check"><input type="checkbox" name="inScore" ${draft.inScore ? 'checked' : ''}> در درصد عملکرد حساب شود</label>` : ''}
          ${t === 'status' ? `<h3 class="sub">وضعیت‌ها</h3>${live.map((s, i) => statusRow(s, i, live.length)).join('')}
              <div class="actions row"><button type="button" class="btn" data-m="s-add">${M.icon('plus')} وضعیت جدید</button>
              <button type="button" class="btn ghost" data-m="s-default">وضعیت‌های پیش‌فرض نماز</button></div>
              ${others.length ? `<label class="check"><input type="checkbox" name="applyAll"> همین وضعیت‌ها برای بقیهٔ نمازها هم اعمال شود</label>` : ''}` : ''}
          <button class="btn primary sticky">ذخیره</button>`;
      };

      form.addEventListener('change', e => {
        if (e.target.name !== 'type' && e.target.name !== 'prayer') return;
        const applyAll = form.elements.applyAll?.checked;
        read();
        if (e.target.name === 'type') {
          draft.inScore = draft.type !== 'text';
          draft.step = draft.type === 'duration' ? 5 : 1;
          draft.target = null;
          if (draft.type !== 'status' && draft.type !== 'bool') draft.prayer = false;
          if (draft.type === 'status' && !draft.statuses.length) draft.statuses = M.defaultStatuses();
        }
        draw();
        if (applyAll && form.elements.applyAll) form.elements.applyAll.checked = true;
      });

      form.addEventListener('click', async e => {
        const b = e.target.closest('[data-m]');
        if (!b) return;
        e.preventDefault();
        const act = b.dataset.m, sid = b.closest('.st-row')?.dataset.sid;
        const applyAll = form.elements.applyAll?.checked;
        read();
        const s = draft.statuses.find(x => x.id === sid);
        if (act === 's-add') draft.statuses.push({ id: M.uid('s'), label: '', short: '', color: M.COLORS[M.liveStatuses(draft).length % M.COLORS.length], score: 100, kind: 'other' });
        else if (act === 's-up' || act === 's-down') M.move(draft.statuses, sid, act === 's-up' ? -1 : 1, x => !x.deleted);
        else if (act === 's-color') s.color = b.dataset.c;
        else if (act === 's-del') {
          const used = existing && M.statusUsed(id, sid);
          if (!await M.confirm('حذف وضعیت', used ? `«${s.label}» در سابقه استفاده شده؛ از گزینه‌ها حذف می‌شود ولی ثبت‌های قبلی حفظ می‌شوند.` : `وضعیت «${s.label || 'بدون نام'}» حذف شود؟`)) return;
          if (used) s.deleted = true; else draft.statuses = draft.statuses.filter(x => x.id !== sid);
        }
        else if (act === 's-default') {
          const defs = M.defaultStatuses(), ids = new Set(defs.map(d => d.id));
          const keep = draft.statuses.filter(x => !ids.has(x.id));
          const have = new Map(draft.statuses.map(x => [x.id, x]));
          draft.statuses = [...defs.map(d => have.has(d.id) ? { ...have.get(d.id), deleted: false } : d), ...keep];
        }
        draw();
        if (applyAll && form.elements.applyAll) form.elements.applyAll.checked = true;
      });

      form.addEventListener('submit', async e => {
        e.preventDefault();
        const applyAll = form.elements.applyAll?.checked;
        read();
        if (!draft.name) return M.toast('نام فعالیت را بنویسید.');
        if (!draft.catId) return M.toast('اول یک بخش بسازید.');
        if (draft.type === 'status') {
          const live = M.liveStatuses(draft);
          if (!live.length) return M.toast('حداقل یک وضعیت لازم است.');
          if (live.some(s => !s.label)) return M.toast('عنوان همهٔ وضعیت‌ها را بنویسید.');
        }
        const items = M.state.config.items;
        if (existing) items[items.findIndex(i => i.id === id)] = draft;
        else { draft.start = M.todayKey(); items.push(draft); }
        await M.saveConfig();
        if (applyAll) await M.applyStatuses(draft.id, items.filter(i => i.id !== draft.id && i.prayer && i.type === 'status' && !i.archivedAt).map(i => i.id));
        close();
        rerender();
        M.toast('ذخیره شد.');
      });

      draw();
      if (!existing) form.elements.name.focus();
    });
  };
})();
/* MIZAN — backup, restore, settings, install */
(() => {
  let installPrompt = null, installed = false;
  const standalone = () => M.desktop || M.androidShell || installed || navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const installLabel = () => installPrompt ? 'نصب میزان' : 'راهنمای نصب میزان';
  function refreshInstall() {
    const button = document.querySelector('[data-d="install"]');
    if (button) { button.textContent = installLabel(); button.hidden = !!standalone(); }
  }
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installPrompt = e;
    refreshInstall();
  });
  addEventListener('appinstalled', () => {
    installed = true;
    installPrompt = null;
    refreshInstall();
    M.toast('میزان نصب شد.');
  });
  async function installApp() {
    if (standalone()) return M.toast('میزان روی این دستگاه نصب شده است.');
    if (installPrompt) {
      const offer = installPrompt;
      installPrompt = null;
      refreshInstall();
      try { await offer.prompt(); return; } catch {}
    }
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const steps = ios
      ? ['میزان را در Safari باز کنید و «اشتراک‌گذاری» (Share) را بزنید.', '«افزودن به صفحهٔ اصلی» (Add to Home Screen) را انتخاب کنید.', 'اگر گزینهٔ Open as Web App را می‌بینید، روشنش کنید و «افزودن» را بزنید.']
      : /Android/.test(navigator.userAgent)
        ? ['میزان را در Chrome باز کنید و منوی سه‌نقطه را بزنید.', '«افزودن به صفحهٔ اصلی» و سپس «نصب» را انتخاب کنید.']
        : ['همین نشانی را در Chrome یا Edge باز کنید.', 'روی نماد نصب کنار نوار آدرس بزنید یا گزینهٔ نصب برنامه را از منوی مرورگر انتخاب کنید.', 'با زدن «نصب» (Install) تأیید کنید.'];
    M.sheet('راهنمای نصب میزان', '<ol class="bullets">' + steps.map(s => '<li>' + s + '</li>').join('') +
      '</ol><p class="hint">اگر قبلاً اطلاعات ثبت کرده‌اید، پیش از تغییر مرورگر از «تنظیمات ← حساب و داده» پشتیبان بگیرید. بعد از نصب، به‌روزرسانی از داخل میزان انجام می‌شود.</p>');
  }
  const fxHint = () => { const f = M.fx(); return `دستگاه شما ${['ضعیف', 'متوسط', 'قوی'][f.power]} تشخیص داده شد. در حالت خودکار: انیمیشن «${M.FX_ANIM.find(x => x[0] === f.eff.anim)[1]}»، شیشه‌ای ${f.eff.glass === 'on' ? 'روشن' : 'خاموش'}${f.blur ? '' : ' (مرورگر بلر را پشتیبانی نمی‌کند)'}.`; };
  const STABS = [['look', 'ظاهر و عمومی'], ['alerts', 'اذان و یادآور'], ['account', 'حساب و داده']];
  const validTab = t => STABS.some(([id]) => id === t);
  let currentTab = 'look';
  try {
    const stored = localStorage.getItem('mizan-settings-tab');
    if (validTab(stored)) currentTab = stored;
  } catch {}
  M.settingsTab = () => currentTab;
  M.setSettingsTab = t => {
    if (!validTab(t)) return;
    currentTab = t;
    try { localStorage.setItem('mizan-settings-tab', t); } catch { /* selection still works in this session */ }
  };
  /* One «تنظیمات» entry in the nav: «فعالیت‌ها» (the old Manage view) and the three groups of the old Data view share this tab bar. */
  M.settingsTabs = active => `<nav class="stabs" aria-label="بخش‌های تنظیمات">${[['manage', 'فعالیت‌ها'], ...STABS].map(([id, n]) =>
    `<button type="button" ${id === 'manage' ? 'data-go="manage"' : `data-stab="${id}"`} class="${id === active ? 'on' : ''}" aria-current="${id === active ? 'page' : 'false'}">${n}</button>`).join('')}</nav>`;

  M.renderData = root => {
    const s = M.state.config.settings;
    const dates = Object.keys(M.state.days).sort();
    const where = { idb: 'روی همین دستگاه (IndexedDB)', ls: 'روی همین دستگاه (localStorage)', none: 'ذخیره نمی‌شود!' }[M.backend()];
    const tab = M.settingsTab();
    const P = {
      look: () => `${M.look.panel()}
      ${M.look.section === 'colors' ? `<section class="card"><h3>ظاهر برنامه</h3>
        <div class="theme-modes" role="group" aria-label="حالت نمایش">${M.MODES.map(([id, n]) => `<button data-theme-mode="${id}" class="${M.theme().mode === id ? 'on' : ''}" aria-pressed="${M.theme().mode === id}">${n}</button>`).join('')}</div>
        <div class="theme-grid" role="group" aria-label="تم رنگی">${M.THEMES.map(([id, n]) => `<button data-theme-pick="${id}" class="${M.theme().theme === id ? 'on' : ''}" aria-pressed="${M.theme().theme === id}" aria-label="تم ${n}">
          <span class="tp" data-theme="${id}" data-mode="${document.documentElement.dataset.mode}"><i></i><div><b style="background:var(--cyan)"></b><b style="background:var(--blue)"></b><b style="background:var(--s-lazy)"></b></div></span>${n}</button>`).join('')}</div>
        <p class="hint">انتخاب شما روی همین دستگاه ذخیره می‌شود.</p>${M.look.colors()}</section>` : ''}
      ${M.look.section === 'date' ? `<section class="card"><h3>روز و تقویم</h3>${M.look.dateFields()}
        <label class="field"><span>شروع روز جدید (ثبت‌های پیش از این ساعت متعلق به دیروز است)</span>
          <select class="input" data-d="daystart">${[0, 1, 2, 3, 4, 5].map(h => `<option value="${h}" ${s.dayStart === h ? 'selected' : ''}>${h ? `ساعت ${M.fa(h)} بامداد` : 'نیمه‌شب'}</option>`).join('')}</select></label>
        <label class="field"><span>اصلاح تاریخ قمری (فقط روی همین دستگاه). حالت «عادی» با تقویم رسمی ایران هماهنگ است؛ فقط اگر هنوز یک روز فرق دارد تغییرش بده.</span>
          <select class="input" data-d="hijrioffset">${[-2, -1, 0, 1, 2].map(n => `<option value="${n}" ${M.hijriOffset() === n ? 'selected' : ''}>${n ? (n > 0 ? '+' : '−') + M.fa(Math.abs(n)) + ' روز' : 'عادی (طبق ایران)'}</option>`).join('')}</select>
          <small class="hint">امروز در تقویم قمری: ${M.fmtHijri(M.todayKey(), { weekday: true, year: true })}</small></label>
      </section>` : ''}
      ${M.look.section === 'profile' ? (M.profileCard?.() || '') + (M.extrasCard?.() || '') : ''}
      ${M.look.section === 'daily' ? M.dailySettings?.() || '' : ''}
      ${M.look.section === 'fx' ? `<section class="card"><h3>جلوه‌های بصری <small class="na">(فقط همین دستگاه)</small></h3>
        <p class="hint">${fxHint()}</p>
        <label class="field"><span>انیمیشن‌ها</span><select class="input" data-fx="anim">${M.FX_ANIM.map(([v, n]) => `<option value="${v}" ${M.fx().anim === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="field"><span>شفافیت و بلر (شیشه‌ای)</span><select class="input" data-fx="glass">${M.FX_GLASS.map(([v, n]) => `<option value="${v}" ${M.fx().glass === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        ${M.fx().hz >= 80 || M.fx().smooth !== 'auto' ? `<label class="field"><span>حرکت روان${M.fx().hz ? ` · صفحهٔ شما حدود ${M.fa(M.fx().hz)} هرتز است` : ''}</span><select class="input" data-fx="smooth">${M.FX_SMOOTH.map(([v, n]) => `<option value="${v}" ${M.fx().smooth === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
        <p class="hint">روی دستگاه ضعیف «خاموش» یا «معمولی» بهتر است؛ روی دستگاه قوی «کامل» و «روشن» ظاهر روان‌تر و زیباتری می‌دهد.</p>${M.look.effects()}</section>` : ''}`,
      alerts: () => `
      ${M.remindCard?.() || ''}
      ${M.ptSettings?.() || ''}`,
      account: () => `
      ${M.healthCard?.() || ''}
      ${M.accountCard?.() || ''}
      <section class="card"><h3>انتقادات و پیشنهادات</h3>
        <p class="hint">نظر، انتقاد یا باگی دیدی؟ مستقیم برای سازندهٔ میزان بفرست.</p>
        <button class="btn wide" data-fb-open>نوشتن پیام</button></section>
      <section class="card"><h3>پشتیبان‌گیری</h3>
        <p class="hint">${M.fa(dates.length)} روز ثبت‌شده${dates.length ? ` · از ${M.fmtDate(dates[0], { year: true })}` : ''} · محل ذخیره: ${where}<br>
        آخرین پشتیبان: ${s.lastBackup ? M.fmtDate(s.lastBackup, { year: true }) : 'هنوز گرفته نشده'}</p>
        <button class="btn primary wide" data-d="backup">دریافت فایل پشتیبان (JSON)</button>
        ${M.hasGroups?.()?'<p class="hint">برای انتقال عضویت گروه‌ها، هنگام پشتیبان‌گیری گزینهٔ رمزگذاری‌شده همراه عضویت‌ها را انتخاب کنید.</p>':''}
        <label class="btn wide filebtn">بازگردانی از فایل پشتیبان<input type="file" accept=".json,application/json" data-d="restore"></label>
        <button class="btn wide" data-d="csv">خروجی CSV از کل سابقه</button>
        <p class="hint">پاک کردن داده‌های مرورگر، اطلاعات را حذف می‌کند. هر چند وقت یک‌بار پشتیبان بگیرید.</p></section>
      <section class="card app-install">
        <div class="app-info"><img src="icon-192.png" width="48" height="48" alt=""><div>
          <h3>نصب و به‌روزرسانی</h3>
          <p class="hint">نسخهٔ فعلی: <bdi>${M.fa(M.VERSION)}</bdi>${M.saveStatus.lastSaved() ? ' · آخرین ذخیره ' + M.fa(new Date(M.saveStatus.lastSaved()).toTimeString().slice(0, 8)) : ''} · ${standalone() ? 'اجرای مستقل' : 'نسخهٔ وب'}</p>
        </div></div>
        <p class="hint">ثبت روزانه و گزارش‌ها آفلاین هم کار می‌کنند. برای دریافت نسخهٔ جدید به اینترنت وصل شوید.</p>
        <div class="app-controls">
          ${standalone() ? '' : '<button type="button" class="btn primary" data-d="install">' + installLabel() + '</button>'}
          <button type="button" class="btn" data-d="update" ${M.updating ? 'disabled' : ''}>${M.updating ? 'در حال بررسی…' : M.updatePending ? 'به‌روزرسانی اکنون' : 'بررسی و به‌روزرسانی'}</button>
        </div>
        <small class="na" role="status" id="update-status">${M.esc(M.updateStatus || '')}</small>
      </section>
      ${M.installerCard?.()||''}
      ${M.desktop ? '<section class="card"><h3>اجرای میزان در ویندوز</h3><p class="hint">برای دریافت یادآورها بعد از بستن پنجره، «ماندن کنار ساعت» را انتخاب کنید. از منوی آیکون کنار ساعت می‌توانید اعلان را امتحان کنید.</p><button class="btn wide" data-d="desktop">تنظیمات بستن و اجرای خودکار</button></section>' : ''}
      <details class="card"><summary>مدیر سرور <small class="na">(فقط برای صاحب سرور)</small></summary><p class="hint">فهرست گروه‌ها و حساب‌ها با امکان حذف؛ بدون دسترسی به داده‌های نماز و فعالیت‌ها.</p>
        <button class="btn wide" data-d="serveradmin">ورود به پنل مدیر سرور</button></details>
      <section class="card"><h3>پاک کردن</h3><button class="btn danger wide" data-d="wipe">حذف همهٔ داده‌ها و بازگشت به حالت اولیه</button></section>`
    };
    root.innerHTML = `<div class="datav">
      <header class="page-head"><div><h1>تنظیمات</h1><p>فعالیت‌ها، ظاهر، یادآورها و داده‌ها</p></div></header>
      ${M.settingsTabs(tab)}
      ${P[tab]()}
    </div>`;
  };

  const backup = () => M.backupFlow();

  M.dataEvents = {
    input(e) { if (!M.look.input(e.target)) M.ptEvent?.(e); },
    async click(e) {
      const action = e.target.closest('[data-look]');
      if (action) return M.look.action(action.dataset);
      if (e.target.closest('[data-acct]')) return M.accountClick?.(e);
      if (M.profileEvent?.(e)) return;
      if (await M.remindEvent?.(e)) return;
      if (await M.ptEvent?.(e)) return;
      const tp = e.target.closest('[data-theme-pick]'), tm = e.target.closest('[data-theme-mode]');
      if (tp) { M.look.clearPalette(); M.setTheme({ theme: tp.dataset.themePick, my: '' }); return M.render(); }
      if (tm) { M.setTheme({ mode: tm.dataset.themeMode }); return M.render(); }
      const act = e.target.closest('[data-d]')?.dataset.d;
      if (act === 'installer-copy') return M.copyInstaller();
      if (act === 'installer') return M.checkInstaller?.();
      if (act === 'backup') { if (await backup()) { M.render(); M.toast('فایل پشتیبان ساخته شد.'); } }
      else if (act === 'csv') {
        const from = M.globalStart(), to = M.todayKey();
        M.download(`mizan-all-${to}.csv`, M.buildCSV('detail', from, to), 'text/csv;charset=utf-8');
      }
      else if (act === 'desktop' && M.desktop) window.chrome.webview.postMessage('mizan:options');
      else if (act === 'update') M.checkUpdate();
      else if (act === 'health-check') M.healthCheck();
      else if (act === 'health-remind') { M.setSettingsTab('alerts'); M.render(); document.getElementById('reminder-settings')?.scrollIntoView({block:'start'}); }
      else if (act === 'serveradmin') M.serverAdmin?.();
      else if (act === 'install') return installApp();
      else if (act === 'wipe') {
        if (await M.confirm('حذف همهٔ داده‌ها', 'همهٔ سابقه، فعالیت‌ها و تنظیمات این دستگاه پاک می‌شود و از حساب و گروه‌ها هم خارج می‌شوی؛ برنامه مثل بار اول باز می‌شود. داده‌های ذخیره‌شده روی حساب ابری پاک نمی‌شود و با ورود دوباره برمی‌گردد. پیش از ادامه پشتیبان بگیر.', 'همه‌چیز پاک شود')) {
          try {
            if (M.pushActive?.()) await M.pushDisable?.();
            if (M.sync?.state?.()) await M.sync.leave(false);   // first sign out, so the empty data is never synced up
          } catch (ex) { return M.toast('برای پاک‌کردن کامل باید اینترنت وصل باشد یا اول از حساب خارج شوی.'); }
          if (!await M.replaceAll(M.defaultConfig(), {})) return M.toast('ذخیره‌سازی انجام نشد.');
          try {
            Object.keys(localStorage).filter(k => k.startsWith('mizan-') && k !== 'mizan-admin').forEach(k => localStorage.removeItem(k));
            localStorage.setItem('mizan-fresh', '1');          // the guide opens after the reload, like on a first install
          } catch {}
          location.reload();
        }
      }
    },
    async change(e) {
      if (e.target.matches('[data-pref],[data-color],[data-look-import]')) return M.look.change(e.target);
      if (await M.remindEvent?.(e)) return;
      if (await M.ptEvent?.(e)) return;
      const fx = e.target.closest('[data-fx]');
      if (fx) { M.setFx({ [fx.dataset.fx]: fx.value }); return M.render(); }
      const t = e.target;
      if (t.dataset.d === 'hijrioffset') { M.setHijriOffset(t.value); M.render(); }
      else if (t.dataset.d === 'daystart') {
        M.state.config.settings.dayStart = Number(t.value);
        await M.saveConfig(); M.ui.date = null; M.render();
      } else if (t.dataset.d === 'restore' && t.files[0]) {
        let data;
        try { data = await M.readBackupFile(await t.files[0].text()); }
        catch (err) { t.value = ''; return err.cancelled || M.toast(err.message); }
        t.value = '';
        const mode = await M.choose('بازگردانی پشتیبان', `فایل شامل ${M.fa(Object.keys(data.days).length)} روز و ${M.fa(data.config.items.length)} فعالیت است.${M.toolMergePreview(data.config)}`, [
          { label: 'ادغام با داده‌های فعلی', value: 'merge', cls: 'primary' },
          { label: 'جایگزینی کامل داده‌های فعلی', value: 'replace', cls: 'danger' }]);
        if (!mode) return;
        const ok = mode === 'merge' ? await M.mergeData(data.config, data.days) : await M.replaceAll(data.config, data.days);
        M.ui.date = null; M.render();
        if (ok) {
          M.toast('بازگردانی انجام شد.');
          if (data.groups?.list.length && await M.confirm('بازیابی عضویت گروه‌ها', 'این فایل رمزگذاری‌شده عضویت‌های قبلی را دارد. اگر فایل متعلق به خودتان است، همان عضویت‌ها را بازیابی کنید؛ داده‌های اشتراکی این دستگاه پس از تأیید سرور به گروه‌های مربوط ارسال می‌شود.', 'بازیابی عضویت‌ها')) {
            const before=M.groupSync.export().list.length;
            if (M.groupSync.merge(data.groups)) M.syncChanged?.({grp:true});
            const added=M.groupSync.export().list.length-before;
            M.toast(added>0?`${M.fa(added)} عضویت به دستگاه اضافه شد. اعتبار عضویت‌ها با اتصال به سرور بررسی می‌شود.`:'عضویت تازه‌ای اضافه نشد. عضویت‌های فعلی حفظ شدند.');
          }
          M.restoreAccount?.(data.acct);
        }
      }
    }
  };
})();
/* MIZAN — dhikr counter. Every counter activity is a dhikr, so counts flow into the day and reports.
 * Sequences (e.g. Tasbih of Fatima) are user-defined steps. */
(() => {
  const E = M.esc;
  const PROGRESS = 'mizan-tasbih-seq';
  const DEFAULT_SEQUENCES = [{ id: 'seq_zahra', name: 'تسبیحات حضرت زهرا', itemId: '', steps: [
    { text: 'الله‌اکبر', count: 34 }, { text: 'الحمدلله', count: 33 }, { text: 'سبحان‌الله', count: 33 }] }];

  const cfg = () => M.state.config;
  const prefs = () => {
    const saved = { ...cfg().settings.tasbih };
    if (!saved.ver) delete saved.sound; // sound became on by default
    return { selected: '', vibrate: true, sound: true, soon: true, awake: true, ...saved };
  };
  const setPref = (k, v) => { cfg().settings.tasbih = { ...prefs(), ver: 2, [k]: v }; M.saveConfig(); };
  const sequences = () => cfg().sequences || DEFAULT_SEQUENCES;
  const saveSequences = list => { cfg().sequences = list; M.saveConfig(); };
  const DHIKR = {
    h_salawat: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَعَجِّلْ فَرَجَهُمْ',
    h_faraj: 'إِلٰهِي عَظُمَ الْبَلَاءُ، وَبَرِحَ الْخَفَاءُ، وَانْكَشَفَ الْغِطَاءُ، وَانْقَطَعَ الرَّجَاءُ، وَضَاقَتِ الْأَرْضُ، وَمُنِعَتِ السَّمَاءُ، وَأَنْتَ الْمُسْتَعَانُ، وَإِلَيْكَ الْمُشْتَكَىٰ، وَعَلَيْكَ الْمُعَوَّلُ فِي الشِّدَّةِ وَالرَّخَاءِ.\nاللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ، أُولِي الْأَمْرِ الَّذِينَ فَرَضْتَ عَلَيْنَا طَاعَتَهُمْ، وَعَرَّفْتَنَا بِذٰلِكَ مَنْزِلَتَهُمْ، فَفَرِّجْ عَنَّا بِحَقِّهِمْ فَرَجًا عَاجِلًا قَرِيبًا، كَلَمْحِ الْبَصَرِ أَوْ هُوَ أَقْرَبُ.\nيَا مُحَمَّدُ يَا عَلِيُّ، يَا عَلِيُّ يَا مُحَمَّدُ، اِكْفِيَانِي فَإِنَّكُمَا كَافِيَانِ، وَانْصُرَانِي فَإِنَّكُمَا نَاصِرَانِ، يَا مَوْلَانَا يَا صَاحِبَ الزَّمَانِ، الْغَوْثَ الْغَوْثَ الْغَوْثَ، أَدْرِكْنِي أَدْرِكْنِي أَدْرِكْنِي، السَّاعَةَ السَّاعَةَ السَّاعَةَ، الْعَجَلَ الْعَجَلَ الْعَجَلَ، يَا أَرْحَمَ الرَّاحِمِينَ بِحَقِّ مُحَمَّدٍ وَآلِهِ الطَّاهِرِينَ.',
    h_wellness: 'اللَّهُمَّ كُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ، صَلَوَاتُكَ عَلَيْهِ وَعَلَىٰ آبَائِهِ، فِي هٰذِهِ السَّاعَةِ وَفِي كُلِّ سَاعَةٍ، وَلِيًّا وَحَافِظًا، وَقَائِدًا وَنَاصِرًا، وَدَلِيلًا وَعَيْنًا، حَتَّىٰ تُسْكِنَهُ أَرْضَكَ طَوْعًا، وَتُمَتِّعَهُ فِيهَا طَوِيلًا، بِرَحْمَتِكَ يَا أَرْحَمَ الرَّاحِمِينَ.'
  };
  const wellness = {id:'h_wellness',name:'دعای سلامتی امام زمان (عج)', type:'counter',unit:'مرتبه',mark:0,virtual:true};
  const counters = () => {
    const list=M.liveCategories().flatMap(c => cfg().items.filter(i => i.catId === c.id && i.type === 'counter' && !i.archivedAt));
    if(M.mod('prayer') && !list.some(x=>x.id===wellness.id)) list.push(wellness);
    return list;
  };
  const isSal = it => it?.id === 'h_salawat' && !it.penalty && !!M.salawatAdd;
  const textOf = c => DHIKR[c.id] || (c.item?.name==='صلوات'||c.item?.penalty?DHIKR.h_salawat:c.item?.name==='دعای فرج'?DHIKR.h_faraj:'');
  function openReading() {
    const c=current(), text=c&&textOf(c); if(!text)return;
    const m=model(c);
    M.sheet(c.item.name, `<div class="prayer-reading"><p class="q-ar" lang="ar" dir="rtl">${E(text)}</p><p class="t-foot">${E(m.foot)}</p><button class="btn primary wide" data-read-done>خواندم · ثبت یک مرتبه</button><button class="btn wide" data-read-focus>از حفظ می‌خوانم (تمرکز)</button></div>`, (root,close)=>{
      root.querySelector('[data-read-done]').onclick=()=>{ count(1); root.scrollTop=0; M.toast('یک مرتبه ثبت شد.'); };
      root.querySelector('[data-read-focus]').onclick=()=>{close();openFocus();};
    }, {full:true,onClose:()=>{M.groupFlush?.();if(M.view==='tasbih')M.render();}});
  }

  /** The selected dhikr: { item } or { seq } or null. */
  function current() {
    const id = prefs().selected;
    const seq = sequences().find(s => s.id === id);
    if (seq) return { id: seq.id, seq };
    const list = counters();
    const item = list.find(i => i.id === id) || list.find(i => i.id === 'h_salawat') || list[0];
    if (item) return { id: item.id, item };
    return sequences()[0] ? { id: sequences()[0].id, seq: sequences()[0] } : null;
  }
  /** Progress announcement interval (0 = off). */
  const markOf = item => item.mark ?? (item.target && item.target <= 100 ? 0 : 100);
  /* A sitting is what was counted since the last "save and reset": today's total minus a saved base. */
  const sessionOf = item => item.virtual ? cfg().settings.wellnessSession : item.session;
  const baseOf = item => sessionOf(item)?.date === M.todayKey() ? Math.min(sessionOf(item).base, M.value(M.todayKey(), item.id) || 0) : 0;
  const setBase = (item, base) => { const session={ date: M.todayKey(), base }; if(item.virtual)cfg().settings.wellnessSession=session;else item.session=session; M.saveConfig(); };

  function seqProgress(seq) {
    let all = {};
    try { all = JSON.parse(localStorage.getItem(PROGRESS) || '{}'); } catch {}
    const stored = M.entry(M.todayKey(),'_seq_'+seq.id);
    const p = stored ? stored.v : all[seq.id];
    const fresh = { date: M.todayKey(), step: 0, n: 0, done: 0 };
    return p && p.date === fresh.date && Number.isInteger(p.step) && p.step>=0 && p.step < seq.steps.length ? p : fresh;
  }
  const readSeq = seq => ({...seqProgress(seq)});
  function writeSeq(seq, p) {
    M.setValue(M.todayKey(),'_seq_'+seq.id,{...p});
    try {
      const all = JSON.parse(localStorage.getItem(PROGRESS) || '{}');
      all[seq.id] = p;
      localStorage.setItem(PROGRESS, JSON.stringify(all));
    } catch {}
  }

  /* ---------- feedback ---------- */
  const TAP = 0, SOON = 1, END = 2, MARK = 3, GOAL = 4, UNDO = 5;
  /* Each signal: vibration pattern and notes [frequency, start, length] in seconds. */
  const SIGNALS = [
    { buzz: [18], notes: [[620, 0, .05]] },
    { buzz: [35, 40, 35], wave: 'triangle', notes: [[440, 0, .07], [440, .1, .07]] },
    { buzz: [70, 60, 70], notes: [[880, 0, .18]] },
    { buzz: [40, 40, 40, 40, 160], notes: [[660, 0, .12], [990, .13, .12], [1320, .26, .3]] },
    { buzz: [220, 90, 220, 90, 220], notes: [[1180, 0, .25], [880, .27, .2], [1180, .5, .5]] },
    { buzz: [180], wave: 'square', notes: [[300, 0, .14], [180, .16, .26]] } // one taken back: low, falling
  ];
  let audio = null;
  function feedback(level) {
    const p = prefs(), signal = SIGNALS[level];
    if (p.vibrate) navigator.vibrate?.(signal.buzz);
    if (!p.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      signal.notes.forEach(([freq, at, length]) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
        o.type = signal.wave || 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(.14, t);
        g.gain.exponentialRampToValueAtTime(.001, t + length);
        o.connect(g).connect(audio.destination);
        o.start(t); o.stop(t + length);
      });
    } catch {}
  }
  /** True on the two counts just before a multiple of `every`. */
  const nearly = (n, every) => every > 2 && every - (n % every) <= 2 && n % every !== 0;

  let lock = null;
  async function keepAwake() {
    if (!prefs().awake || M.view !== 'tasbih' || document.hidden || lock || !navigator.wakeLock) return;
    try {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    } catch {}
  }
  /* Counting is saved on the device at once, but the status pill, the group table and the account sync wait for the end of a round,
     30 s without a tap, or leaving the page — then whatever number is there (e.g. 73) is sent. */
  let holdT = null;
  function release() {
    clearTimeout(holdT); holdT = null;
    if (!M.holdSync) return;
    M.holdSync = false; M.saveStatus && (M.saveStatus.quiet = false);
    M.onDataChange?.(); M.syncKick?.();
  }
  function hold() {
    M.holdSync = true; M.saveStatus && (M.saveStatus.quiet = true);
    clearTimeout(holdT); holdT = setTimeout(release, 30000);
  }
  document.addEventListener?.('visibilitychange', () => { if (document.hidden) release(); });
  M.tasbihLeave = () => { release(); lock?.release().catch(() => {}); lock = null; };
  document.addEventListener?.('visibilitychange', keepAwake);

  /* ---------- model of what the dial shows ---------- */
  function model(c) {
    if (c.seq) {
      const p = readSeq(c.seq), step = c.seq.steps[p.step];
      return { title: step.text, big: p.n, ratio: p.n / step.count,
        sub: `از ${M.fa(step.count)}`,
        foot: `مرحلهٔ ${M.fa(p.step + 1)} از ${M.fa(c.seq.steps.length)} · امروز ${M.fa(p.done)} دور کامل`,
        total: null };
    }
    const total = M.value(M.todayKey(), c.item.id) || 0, paid = c.item.penalty ? M.penaltyPaid(M.todayKey(), c.item).salawat : 0;
    const n = total - baseOf(c.item);
    const mark = markOf(c.item), target = M.targetFor(c.item, M.todayKey());
    const inMark = mark ? (n && n % mark === 0 ? mark : n % mark) : 0;
    const goal = target ? Math.min((total + paid) / target, 1) : null;
    return { title: c.item.name, big: n, ratio: mark ? inMark / mark : (goal || 0),
      sub: mark ? `${M.num(inMark)} از ${M.num(mark)}` : (c.item.unit || ''),
      foot: `جمع امروز: ${M.num(total)}` + (target ? (total + paid >= target ? ' · هدف کامل شد' : ` · مانده تا هدف: ${M.num(target - total - paid)}`) : '') + (paid ? ` · با نقدی ${M.num(paid)}` : ''),
      total: goal };
  }

  const R = 90, C = 2 * Math.PI * R;
  const dial = (m, cls) => `<button type="button" class="dial ${cls || ''}" data-t="tap" aria-label="شمارش ${E(m.title)}">
    <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="${R}" class="track"/>
      <circle cx="100" cy="100" r="${R}" class="fill" transform="rotate(-90 100 100)" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - m.ratio)}"/></svg>
    <span class="dial-text"><em>${E(m.title)}</em><strong style="--len:${String(m.big).length}">${M.fa(m.big)}</strong><small>${E(m.sub)}</small></span></button>`;

  function paint() {
    const c = current();
    if (!c) return;
    const m = model(c);
    M.$$('.dial').forEach(el => {
      M.$('em', el).textContent = m.title;
      const big = M.$('strong', el);
      big.textContent = M.fa(m.big);
      big.style.setProperty('--len', String(m.big).length);
      M.$('small', el).textContent = m.sub;
      M.$('.fill', el).style.strokeDashoffset = C * (1 - m.ratio);
    });
    M.$$('.t-foot').forEach(el => { el.textContent = m.foot; });
    M.$$('.prayer-read-panel .prayer-count').forEach(el=>{el.textContent=M.fa(m.big);});
    const bar = M.$('.t-bar i');
    if (bar) bar.style.width = (m.total || 0) * 100 + '%';
  }

  function count(dir) {
    const c = current();
    if (!c) return;
    const today = M.todayKey();
    let level = TAP;
    hold();
    if (c.seq) {
      const p = { ...readSeq(c.seq) };
      if (dir < 0) {
        if (p.n > 0) p.n--;
        else if (p.step > 0) { p.step--; p.n = c.seq.steps[p.step].count - 1; }
        else return;
      } else if (++p.n >= c.seq.steps[p.step].count) {
        level = END; p.n = 0; p.step++;
        if (p.step >= c.seq.steps.length) {
          level = GOAL; p.step = 0; p.done++;
          const linked = M.item(c.seq.itemId);
          if (linked?.type === 'counter' && !linked.archivedAt) M.setValue(today, linked.id, (M.value(today, linked.id) || 0) + 1);
          M.toast(`${c.seq.name} کامل شد.`);
        }
      } else {
        const left = c.seq.steps[p.step].count - p.n;
        if (prefs().soon && left <= 2 && c.seq.steps[p.step].count > 2) level = SOON;
      }
      writeSeq(c.seq, p);
    } else {
      const total = M.value(today, c.item.id) || 0;
      const base = baseOf(c.item);
      if (c.item.session?.date === today && c.item.session.base > base) setBase(c.item, base);
      if (dir < 0 && total <= base) return;
      const next = total + dir, n = next - base;
      if (isSal(c.item)) {
        if (dir < 0 && !M.salawatBucket(today)) { M.toast('برای این نیت امروز چیزی ثبت نشده است.'); return; }
        M.salawatAdd(today, dir);
        M.intentRefresh?.();
      } else M.setValue(today, c.item.id, next);
      const mark = markOf(c.item), target = M.targetFor(c.item, today);
      if (dir > 0) {
        if (M.goalJust) { M.goalJust = false; level = Math.max(level, GOAL); }
        if (target && next >= target && total < target) { level = GOAL; M.toast('هدف امروز کامل شد.'); }
        else if (mark && n % mark === 0) {
          level = MARK;
          M.toast(`${M.num(n)} تا · جمع امروز ${M.num(next)}`);
        } else if (prefs().soon && (nearly(n, mark) || (target > 2 && target - next > 0 && target - next <= 2))) level = SOON;
      }
    }
    if (dir > 0) { feedback(level); if (level === END || level === GOAL || level === MARK) release(); }
    else {
      feedback(UNDO);
      M.toast('یکی کم شد');
    }
    paint();
  }

  /* ---------- view ---------- */
  M.renderTasbih = root => {
    const c = current();
    const chips = [...counters().map(i => [i.id, i.name]), ...sequences().map(s => [s.id, s.name])];
    const head = `<header class="page-head"><div><h1>ذکرشمار</h1><p>${M.fmtDate(M.todayKey(), { weekday: true })}</p></div>
      <button class="icon-btn" data-t="settings" aria-label="تنظیمات ذکرشمار">${M.icon('manage')}</button></header>`;
    if (!c) {
      root.innerHTML = `<div class="tasbih">${head}<div class="empty"><h3>ذکری تعریف نشده</h3><p>در «تنظیمات ← فعالیت‌ها» یک فعالیت از نوع شمارنده بسازید.</p><button class="btn primary" data-go="manage">رفتن به مدیریت</button></div></div>`;
      return;
    }
    const m = model(c);
    root.innerHTML = `<div class="tasbih">${head}
      <div class="chips" role="tablist">${chips.map(([id, name]) => `<button role="tab" data-t="pick" data-id="${id}" class="${id === c.id ? 'on' : ''}" aria-selected="${id === c.id}">${E(name)}</button>`).join('')}</div>
      ${isSal(c.item) ? M.intentChips(M.todayKey()) : ''}
      ${textOf(c) && textOf(c).length<120 ? `<p class="q-ar" lang="ar" dir="rtl">${E(textOf(c))}</p>` : ''}
      ${textOf(c).length>=120 ? `<div class="card prayer-read-panel"><h3>${E(c.item.name)}</h3><span class="prayer-count">${M.fa(m.big)}</span><button class="btn primary wide" data-t="read">خواندن متن کامل دعا</button><button class="btn wide" data-t="focus">از حفظ · حالت تمرکز</button></div>` : dial(m)}
      <p class="t-foot">${E(m.foot)}</p>
      ${m.total != null ? `<div class="t-bar"><i style="width:${m.total * 100}%"></i></div>` : ''}
      ${c.item?.goal ? M.goalBar(c.item) : ''}
      ${c.item && !c.item.virtual ? `<div class="rounds"><span>اعلام پیشرفت هر</span>${[...new Set([33, 100, 500, 1000, markOf(c.item) || 100])].sort((a, b) => a - b).map(n =>
        `<button data-t="mark" data-n="${n}" class="${n === markOf(c.item) ? 'on' : ''}">${M.fa(n)}</button>`).join('')}
        <button data-t="mark-custom">دلخواه</button><button data-t="mark" data-n="0" class="${markOf(c.item) ? '' : 'on'}">خاموش</button></div>` : ''}
      <div class="t-actions">
        <button class="btn" data-t="undo">${M.icon('minus')} یکی کم</button>
        <button class="btn" data-t="${c.seq ? 'restart' : 'reset'}">${c.seq ? 'از اول' : 'صفر کردن'}</button>
        ${textOf(c).length>=120?'':`<button class="btn primary${c.seq ? ' span' : ''}" data-t="focus">حالت تمرکز</button>`}
        ${c.seq ? '' : '<button class="btn" data-t="manual">ثبت دستی</button>'}</div></div>`;
    M.$('.chips .on', root)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    keepAwake();
  };

  function openFocus() {
    const m = model(current());
    M.sheet('حالت تمرکز', `<div class="focus-pad" data-t="tap">${dial(m)}<p class="t-foot">${E(m.foot)}</p>
      <p class="hint">هر جای صفحه را لمس کنید</p><button type="button" class="btn ghost" data-t="undo">یکی کم</button></div>`,
      root => root.addEventListener('click', e => count(e.target.closest('[data-t="undo"]') ? -1 : 1)),
      { full: true, onClose: () => { M.groupFlush?.(); if (M.view === 'tasbih') M.render(); } });
  }

  function editSequence(seq) {
    const list = counters();
    M.sheet(seq ? 'ویرایش دنباله' : 'دنبالهٔ جدید', `<form class="form">
      <label class="field"><span>نام</span><input class="input" name="name" maxlength="60" value="${E(seq?.name || '')}"></label>
      <label class="field"><span>مراحل: هر خط «ذکر | تعداد»</span><textarea class="input" name="steps" rows="5">${E((seq?.steps || []).map(s => `${s.text} | ${s.count}`).join('\n'))}</textarea></label>
      <label class="field"><span>پس از تکمیل، یک واحد اضافه شود به</span><select class="input" name="linked"><option value="">هیچ‌کدام</option>${list.map(i => `<option value="${i.id}" ${seq?.itemId === i.id ? 'selected' : ''}>${E(i.name)}</option>`).join('')}</select></label>
      <button class="btn primary">ذخیره</button>${seq ? '<button type="button" class="btn danger" data-del>حذف دنباله</button>' : ''}</form>`, (root, close) => {
      const form = root.firstElementChild;
      form.addEventListener('submit', e => {
        e.preventDefault();
        const name = form.elements.name.value.trim();
        const steps = form.elements.steps.value.split('\n').map(line => {
          const [text, n] = line.split('|');
          return { text: (text || '').trim(), count: Math.floor(M.parseNum(n || '') || 0) };
        }).filter(s => s.text || s.count);
        if (!name) return M.toast('نام دنباله را بنویسید.');
        if (!steps.length || steps.some(s => !s.text || s.count < 1)) return M.toast('هر خط باید «ذکر | تعداد» باشد.');
        const next = { updated:Date.now(), id: seq?.id || M.uid('seq'), name, steps, itemId: form.elements.linked.value };
        saveSequences(seq ? sequences().map(s => s.id === seq.id ? next : s) : [...sequences(), next]);
        if (seq) writeSeq(next, { date: M.todayKey(), step: 0, n: 0, done: readSeq(seq).done });
        setPref('selected', next.id);
        close(); M.render();
      });
      form.querySelector('[data-del]')?.addEventListener('click', async () => {
        if (!await M.confirm('حذف دنباله', `«${seq.name}» حذف شود؟`)) return;
        (cfg().removedSeq ||= []).push(seq.id);
        saveSequences(sequences().filter(s => s.id !== seq.id));
        close(); M.render();
      });
    });
  }

  function openSettings() {
    const p = prefs();
    const toggle = (k, label) => `<label class="check"><input type="checkbox" data-p="${k}" ${p[k] ? 'checked' : ''}> ${label}</label>`;
    M.sheet('تنظیمات ذکرشمار', `${toggle('vibrate', 'لرزش با هر ذکر')}${toggle('sound', 'صدای کوتاه')}${toggle('soon', 'هشدار دو ذکر مانده به پایان')}
      <div class="rounds"><span>شنیدن:</span>${['عادی', 'نزدیک پایان', 'پایان مرحله', 'اعلام پیشرفت', 'هدف', 'یکی کم'].map((n, i) => `<button type="button" data-play="${i}">${n}</button>`).join('')}</div>${toggle('awake', 'صفحه هنگام ذکر خاموش نشود')}
      <h3 class="sub">دنباله‌ها</h3>${sequences().map(s => `<button class="btn wide" data-seq="${s.id}">${M.icon('edit')} ${E(s.name)}</button>`).join('')}
      <button class="btn ghost wide" data-seq="">${M.icon('plus')} دنبالهٔ جدید</button>
      <p class="hint">برای ذکر جدیدِ ساده، در «تنظیمات ← فعالیت‌ها» یک فعالیت از نوع «شمارنده» بسازید.</p>`, (root, close) => {
      root.addEventListener('change', e => { if (e.target.dataset.p) { setPref(e.target.dataset.p, e.target.checked); M.tasbihLeave(); keepAwake(); } });
      root.addEventListener('click', e => {
        const play = e.target.closest('[data-play]');
        if (play) return feedback(Number(play.dataset.play));
        const b = e.target.closest('[data-seq]');
        if (!b) return;
        close();
        editSequence(sequences().find(s => s.id === b.dataset.seq));
      });
    });
  }

  async function restart(seq) {
    if (!await M.confirm('از اول', 'شمارش این دور از ابتدا شروع شود. مطمئنید؟', 'بله، از اول')) return;
    writeSeq(seq, { ...readSeq(seq), step: 0, n: 0 });
    paint();
  }

  async function reset(item) {
    const today = M.todayKey();
    const total = M.value(today, item.id) || 0, base = baseOf(item), n = total - base;
    if (!n) return M.toast('شمارش این نوبت صفر است.');
    const choice = await M.choose('صفر کردن', `در این نوبت ${M.num(n)} تا گفته‌اید. با این مقدار چه کنم؟`, [
      { label: 'ذخیره و صفر (در کارنامه بماند)', value: 'save', cls: 'primary' },
      { label: 'دور انداختن', value: 'drop', cls: 'danger' }]);
    if (choice === 'save') setBase(item, total);
    else if (choice === 'drop') {
      if (!await M.confirm('مطمئنید؟', `${M.num(n)} تای این نوبت از کارنامهٔ امروز کم می‌شود.`, 'بله، دور انداخته شود')) return;
      M.setValue(today, item.id, base || undefined);
    } else return;
    M.groupFlush?.();
    M.render();
  }

  M.openTasbih = id => { setPref('selected', id); M.go('tasbih'); };

  M.tasbihEvents = {
    click(e) {
      const b = e.target.closest('[data-t]');
      if (!b) return;
      const act = b.dataset.t;
      if (act === 'tap') count(1);
      else if (act === 'undo') count(-1);
      else if (act === 'pick') { setPref('selected', b.dataset.id); M.render(); }
      else if (act === 'mark') { current().item.mark = Number(b.dataset.n); M.saveConfig(); M.render(); }
      else if (act === 'mark-custom') {
        const { item } = current();
        M.prompt('اعلام پیشرفت هر چند تا؟', markOf(item) ? M.fa(markOf(item)) : '', text => {
          const n = M.parseNum(text);
          if (n == null || !Number.isInteger(n) || n < 1) return M.toast('یک عدد صحیح بنویسید.');
          item.mark = n; M.saveConfig(); M.render();
        });
      }
      else if (act === 'focus') openFocus();
      else if (act === 'read') openReading();
      else if (act === 'settings') openSettings();
      else if (act === 'restart') restart(current().seq);
      else if (act === 'reset') reset(current().item);
      else if (act === 'manual') {
        const { item } = current(), today = M.todayKey();
        M.prompt(`جمع امروزِ ${item.name}`, String(M.value(today, item.id) ?? ''), text => {
          const n = M.parseNum(text);
          if (n == null) return M.toast('عدد معتبر بنویسید.');
          if (n < baseOf(item)) setBase(item, n);
          M.setValue(today, item.id, n);
          M.render();
        });
      }
    }
  };
})();
/* MIZAN — calm: meditation timer with guided breathing. Minutes are added to the "meditation" habit automatically. */
(() => {
  const E = M.esc;
  const PATTERNS = {
    calm: ['تنفس آرام', 'دم ۴ · بازدم ۶', [['دم', 4, 1], ['بازدم', 6, 0.55]]],
    r478: ['۴-۷-۸', 'دم ۴ · نگه ۷ · بازدم ۸', [['دم', 4, 1], ['نگه دارید', 7, 1], ['بازدم', 8, 0.55]]],
    box: ['جعبه‌ای', 'دم ۴ · نگه ۴ · بازدم ۴ · نگه ۴', [['دم', 4, 1], ['نگه دارید', 4, 1], ['بازدم', 4, 0.55], ['نگه دارید', 4, 0.55]]],
    free: ['بدون راهنما', 'فقط زمان‌سنج', null]
  };
  const KEY = 'mizan-calm';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ mins: S.mins, pattern: S.pattern })); } catch {} };
  const S = { mins: 10, pattern: 'calm', running: false, acc: 0, seg: 0, timer: null, lock: null, phase: -1, ...load() };
  const elapsed = () => S.acc + (S.running ? Date.now() - S.seg : 0);
  const fmt = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return M.fa(String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')); };
  const item = () => M.state.config.items.find(i => !i.archivedAt && i.type === 'duration' && /مدیتیشن/.test(i.name));

  const lock = async () => { try { S.lock = await navigator.wakeLock?.request('screen'); } catch {} };
  const unlock = () => { try { S.lock?.release(); } catch {} S.lock = null; };
  const pause = () => { if (!S.running) return; S.acc = elapsed(); S.running = false; clearInterval(S.timer); unlock(); };
  M.calmLeave = pause;

  function tick() {
    const ms = S.mins * 60000, el = elapsed(), left = ms - el, t = document.getElementById('ctime'), orb = document.getElementById('corb'), lab = document.getElementById('clab');
    if (!t) return pause();
    t.textContent = fmt(left);
    const pat = PATTERNS[S.pattern][2];
    if (pat && orb) {
      const cyc = pat.reduce((a, p) => a + p[1], 0) * 1000, pos = el % cyc;
      let acc = 0, idx = 0;
      for (; idx < pat.length; idx++) { if (pos < acc + pat[idx][1] * 1000) break; acc += pat[idx][1] * 1000; }
      if (idx !== S.phase) { S.phase = idx; const [name, sec, scale] = pat[idx]; orb.style.transition = `transform ${name === 'دم' || name === 'بازدم' ? sec : 0.4}s ease-in-out`; orb.style.transform = `scale(${scale})`; lab.textContent = name; }
    }
    if (left <= 0) finish(true);
  }
  async function finish(auto) {
    const el = elapsed(); pause(); S.acc = 0; S.phase = -1;
    const mins = Math.round(Math.min(el, S.mins * 60000) / 60000);
    const it = item();
    if (mins >= 1 && it) { M.setValue(M.todayKey(), it.id, Math.round(((M.value(M.todayKey(), it.id) || 0) + mins) * 10) / 10); M.toast(`${M.fa(mins)} دقیقه در «${it.name}» ثبت شد.`); }
    else if (mins >= 1) M.toast('عادت «مدیتیشن» ندارید؛ از «تنظیمات ← فعالیت‌ها» یا دکمهٔ ساخت، آن را اضافه کنید.');
    if (auto) navigator.vibrate?.([200, 120, 200]);
    M.render();
  }

  M.renderCalm = root => {
    const it = item(), total = it ? M.value(M.todayKey(), it.id) || 0 : 0, started = S.acc > 0 || S.running;
    root.innerHTML = `<div class="calm">
      <section class="card calm-main">
        <h3>آرامش</h3>
        <div class="calm-stage"><div class="calm-orb" id="corb" style="transform:scale(.55)"></div><div class="calm-over"><b id="clab">${started ? '' : 'آماده'}</b><span id="ctime">${fmt(S.mins * 60000 - elapsed())}</span></div></div>
        ${started ? '' : `<div class="q-chips" aria-label="مدت">${[5, 10, 15, 20, 30].map(m => `<button class="q-chip ${S.mins === m ? 'on' : ''}" data-c="mins" data-v="${m}">${M.fa(m)} دقیقه</button>`).join('')}</div>
        <div class="q-chips" aria-label="روش تنفس">${Object.entries(PATTERNS).map(([k, p]) => `<button class="q-chip ${S.pattern === k ? 'on' : ''}" data-c="pat" data-v="${k}" title="${p[1]}">${p[0]}</button>`).join('')}</div>
        <p class="hint">${PATTERNS[S.pattern][1]}</p>`}
        <div class="row">${S.running ? '<button class="btn" data-c="pause">مکث</button>' : `<button class="btn primary" data-c="start">${started ? 'ادامه' : 'شروع'}</button>`}${started ? '<button class="btn" data-c="end">پایان و ثبت</button>' : ''}</div>
      </section>
      <section class="card"><h4>امروز</h4>${it ? `<p>مدیتیشن امروز: <b>${M.fa(M.fmtDuration(total))}</b></p>` : '<p class="hint">عادتی به نام «مدیتیشن» ندارید.</p><button class="btn wide" data-c="make">ساخت عادت «مدیتیشن»</button>'}
        <p class="hint">تنفس آرام و منظم برای شروع خوب است. اگر سرگیجه گرفتید، به حالت عادی برگردید. این برنامه جایگزین مشورت پزشکی نیست.</p></section></div>`;
    if (S.running) { S.phase = -1; tick(); clearInterval(S.timer); S.timer = setInterval(tick, 250); }
  };
  M.calmEvents = {
    async click(e) {
      const b = e.target.closest('[data-c]'); if (!b) return;
      const a = b.dataset.c;
      if (a === 'mins') { S.mins = Number(b.dataset.v); save(); }
      else if (a === 'pat') { S.pattern = b.dataset.v; save(); }
      else if (a === 'start') { S.running = true; S.seg = Date.now(); S.phase = -1; lock(); }
      else if (a === 'pause') pause();
      else if (a === 'end') return finish(false);
      else if (a === 'make') { M.addPack('mind', [0]); await M.saveConfig(); }
      M.render();
    }
  };
})();
/* MIZAN — one short saying about prayer per day (cycles through the list). Texts are Persian renderings with their source;
   the list is deliberately limited to well-known narrations/verses. */
(() => {
  const H = [
    ['امام صادق (ع): اول وقت نماز، خشنودی خداست و آخر وقتش، گذشتِ خدا.', 'وسائل‌الشیعه، ج۴، ابواب مواقیت', 'أَوَّلُ الْوَقْتِ رِضْوَانُ اللَّهِ وَآخِرُهُ عَفْوُ اللَّهِ'],
    ['امام صادق (ع): برای هر نماز دو وقت هست: اول و آخر؛ و اول وقت، برترین آن است.', 'وسائل‌الشیعه، ج۴، ابواب مواقیت'],
    ['پیامبر (ص) در پاسخ به پرسش از دوست‌داشتنی‌ترین کار نزد خدا فرمود: نماز در وقتش.', 'صحیح بخاری و مسلم؛ روایت ابن‌مسعود', 'الصَّلَاةُ عَلَى وَقْتِهَا'],
    ['امام صادق (ع): نخستین چیزی که از بنده حساب می‌شود نماز است؛ اگر پذیرفته شود، دیگر کارهایش هم پذیرفته می‌شود.', 'کافی، ج۳، ص۲۶۷'],
    ['امام علی (ع): نماز وسیلهٔ نزدیکی هر پرهیزگار به خداست.', 'نهج‌البلاغه، حکمت ۱۳۶', 'الصَّلَاةُ قُرْبَانُ كُلِّ تَقِيٍّ'],
    ['امام صادق (ع): دوست‌داشتنی‌ترین کارها نزد خدا نماز است و آن آخرین سفارش پیامبران بود.', 'کافی، ج۳، ص۲۶۴'],
    ['پیامبر (ص): نماز ستون دین است.', 'بحارالانوار؛ روایت مشهور', 'الصَّلَاةُ عَمُودُ الدِّينِ'],
    ['پیامبر (ص): روشنیِ چشمم در نماز قرار داده شده است.', 'وسائل‌الشیعه، ج۴؛ روایت مشهور', 'جُعِلَتْ قُرَّةُ عَيْنِي فِي الصَّلَاةِ'],
    ['امام علی (ع) دربارهٔ نماز: همان‌گونه که برگ خشک از درخت می‌ریزد، گناهان را فرو می‌ریزد و بندهای آن را باز می‌کند.', 'نهج‌البلاغه، خطبهٔ ۱۹۹'],
    ['پیامبر (ص): مثل نماز مثل چشمهٔ آب گرمی است بر در خانه که هر شبانه‌روز پنج بار در آن شست‌وشو کنید؛ آیا چیزی از آلودگی در تن می‌ماند؟', 'نهج‌البلاغه، خطبهٔ ۱۹۹'],
    ['امام صادق (ع): شیطان تا وقتی مؤمن بر نمازهای پنج‌گانه مراقبت کند، از او هراسان است.', 'وسائل‌الشیعه، ج۴؛ کافی، ج۳'],
    ['امام صادق (ع): شفاعت ما به کسی که نماز را سبک شمارد نمی‌رسد.', 'وسائل‌الشیعه، ج۴، ابواب اعداد الفرائض'],
    ['پیامبر (ص): کسی که نماز را سبک بشمارد از ما نیست.', 'کافی، ج۳، ص۲۶۹؛ روایت امام صادق (ع)'],
    ['امام صادق (ع): هر گاه وقت نماز برسد، فرشته‌ای ندا می‌دهد: برخیزید و آتشی را که بر پشت خود افروخته‌اید با نمازتان خاموش کنید.', 'من لایحضره الفقیه؛ وسائل‌الشیعه، ج۴'],
    ['امام باقر (ع): نمازی که در وقتش و با رعایت حدودش خوانده شود، سپید و نورانی بالا می‌رود و می‌گوید: خدا تو را حفظ کند، چنان‌که مرا حفظ کردی.', 'کافی، ج۳، ص۲۶۷'],
    ['«بر نمازها و (به‌ویژه) نماز میانه پایبند باشید و فروتنانه برای خدا بایستید.»', 'قرآن، بقره ۲۳۸', 'حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ'],
    ['«همانا نماز بر مؤمنان فریضه‌ای است دارای وقت معین.»', 'قرآن، نساء ۱۰۳', 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا'],
    ['«آنچه از کتاب به تو وحی شده بخوان و نماز را برپا دار؛ همانا نماز از زشتی و ناپسند باز می‌دارد.»', 'قرآن، عنکبوت ۴۵', 'اتْلُ مَا أُوحِيَ إِلَيْكَ مِنَ الْكِتَابِ وَأَقِمِ الصَّلَاةَ ۖ إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ'],
    ['«همانا من الله‌ام؛ معبودی جز من نیست؛ پس مرا بپرست و نماز را برای یاد من برپا دار.»', 'قرآن، طه ۱۴', 'إِنَّنِي أَنَا اللَّهُ لَا إِلَٰهَ إِلَّا أَنَا فَاعْبُدْنِي وَأَقِمِ الصَّلَاةَ لِذِكْرِي'],
    ['«از شکیبایی و نماز یاری بجویید؛ و این کار جز بر فروتنان، سنگین است.»', 'قرآن، بقره ۴۵', 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ'],
    ['«به‌راستی مؤمنان رستگار شدند؛ همان‌ها که در نمازشان خاشع‌اند.»', 'قرآن، مؤمنون ۱-۲', 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ'],
    ['«و کسانی که بر نمازهایشان مراقبت می‌کنند، آنان وارثانند؛ همان‌ها که بهشت برین را به ارث می‌برند و در آن جاودانه‌اند.»', 'قرآن، مؤمنون ۹ تا ۱۱', 'وَالَّذِينَ هُمْ عَلَىٰ صَلَوَاتِهِمْ يُحَافِظُونَ ۝ أُولَٰئِكَ هُمُ الْوَارِثُونَ ۝ الَّذِينَ يَرِثُونَ الْفِرْدَوْسَ هُمْ فِيهَا خَالِدُونَ'],
    ['«خانوادهٔ خود را به نماز فرمان ده و خود بر آن شکیبا باش.»', 'قرآن، طه ۱۳۲', 'وَأْمُرْ أَهْلَكَ بِالصَّلَاةِ وَاصْطَبِرْ عَلَيْهَا'],
    ['«پروردگارا، مرا و فرزندانم را برپادارندهٔ نماز قرار ده؛ پروردگارا، دعای مرا بپذیر.»', 'قرآن، ابراهیم ۴۰', 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ'],
  ];
  M.HADITH = H;
  /** Same saying all day; it changes with the date and starts over after the last one. */
  M.hadithOf = date => { const n = Math.floor(Date.parse(date + 'T00:00:00Z') / 864e5); return H[((n % H.length) + H.length) % H.length]; };
  M.hadithCard = date => {
    if (!M.mod?.('prayer')) return '';
    const [t, src] = M.hadithOf(date);
    return `<section class="card hadith"><p>${M.esc(t)}</p><small>${M.esc(src)}</small></section>`;
  };
})();
/* MIZAN — daily content under the prayer-time card: a hadith, a motivational quote, both (alternating days), or nothing.
   Every quote: [Persian text, author, original wording, source, paraphrase?]. A "paraphrase" is the idea of the passage, not a literal line,
   and is labelled as such in the details (the ✱ button). Only lines that can be traced to a book / speech are included. */
(() => {
  const Q = [
    ['ما آنچه را پیوسته انجام می‌دهیم هستیم؛ پس برتری یک کار نیست، یک عادت است.', 'ویل دورانت (در جمع‌بندی اندیشهٔ ارسطو)', 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', 'The Story of Philosophy (1926)'],
    ['تو تا سطح هدف‌هایت بالا نمی‌روی؛ تا سطح سیستمی که داری پایین می‌افتی.', 'جیمز کلیر', 'You do not rise to the level of your goals. You fall to the level of your systems.', 'Atomic Habits (2018)'],
    ['هر کاری که می‌کنی یک رأی است برای آنکه می‌خواهی چه جور آدمی باشی.', 'جیمز کلیر', 'Every action you take is a vote for the type of person you wish to become.', 'Atomic Habits (2018)'],
    ['عادت‌ها بهرهٔ مرکب خودسازی‌اند.', 'جیمز کلیر', 'Habits are the compound interest of self-improvement.', 'Atomic Habits (2018)'],
    ['وقتی ذهنت می‌گوید دیگر نمی‌شود، معمولاً هنوز حدود ۴۰٪ توانت را مصرف نکرده‌ای.', 'دیوید گاگینز', 'برداشت از «قانون ۴۰ درصد» در کتاب', 'Can\'t Hurt Me (2018)', 1],
    ['سخت بمان.', 'دیوید گاگینز', 'Stay hard.', 'شعار معروف او در سخنرانی‌ها و کتاب‌هایش'],
    ['مانع کار، خودش راه کار می‌شود؛ آنچه سد راه است راه می‌شود.', 'مارکوس اورلیوس', 'The impediment to action advances action. What stands in the way becomes the way.', 'Meditations, 5.20'],
    ['دیگر دربارهٔ اینکه انسان خوب چه کسی است بحث نکن؛ همان باش.', 'مارکوس اورلیوس', 'Waste no more time arguing about what a good man should be. Be one.', 'Meditations, 10.16'],
    ['اگر درست نیست انجامش نده؛ اگر راست نیست نگو.', 'مارکوس اورلیوس', 'If it is not right, do not do it; if it is not true, do not say it.', 'Meditations, 12.17'],
    ['مشکل این نیست که عمر کوتاه است؛ مشکل این است که بخش بزرگی از آن را هدر می‌دهیم.', 'سنکا', 'It is not that we have a short time to live, but that we waste a lot of it.', 'On the Shortness of Life, 1.3'],
    ['بیش از آنکه در واقعیت رنج بکشیم، در خیال رنج می‌کشیم.', 'سنکا', 'We suffer more often in imagination than in reality.', 'Letters to Lucilius, 13'],
    ['آنچه مردم را آشفته می‌کند خودِ چیزها نیست، برداشتی است که از آن‌ها دارند.', 'اپیکتتوس', 'برداشت از «راهنما»، بند ۵', 'Enchiridion, 5', 1],
    ['سفری هزار فرسنگی با یک گام آغاز می‌شود.', 'لائوتسه', 'A journey of a thousand miles begins with a single step.', 'Tao Te Ching, 64'],
    ['وقتی دیگر نمی‌توانیم وضعیتی را عوض کنیم، از ما خواسته می‌شود خودمان را تغییر دهیم.', 'ویکتور فرانکل', 'When we are no longer able to change a situation, we are challenged to change ourselves.', 'Man\'s Search for Meaning (1946)'],
    ['زمان تو محدود است؛ آن را با زندگی کردن به جای دیگری تلف نکن.', 'استیو جابز', 'Your time is limited, so don\'t waste it living someone else\'s life.', 'سخنرانی دانشگاه استنفورد، ۲۰۰۵'],
    ['گرسنه بمان، دیوانه بمان.', 'استیو جابز (نقل از «Whole Earth Catalog»)', 'Stay hungry. Stay foolish.', 'سخنرانی دانشگاه استنفورد، ۲۰۰۵'],
    ['بنی‌آدم اعضای یکدیگرند؛ که در آفرینش ز یک گوهرند.', 'سعدی', 'بنی‌آدم اعضای یکدیگرند / که در آفرینش ز یک گوهرند', 'گلستان، باب اول'],
    ['دوست آن است که در پریشانی و درماندگی دست دوست را بگیرد.', 'سعدی', 'دوست آن باشد که گیرد دست دوست / در پریشان‌حالی و درماندگی', 'گلستان'],
    ['ای برادر! تو همان اندیشه‌ای؛ باقی، استخوان و ریشه است.', 'مولانا', 'ای برادر تو همان اندیشه‌ای / مابقی خود استخوان و ریشه‌ای', 'مثنوی معنوی، دفتر دوم'],
    ['پیامبر فرمود: چون دری را بکوبی، سرانجام سری از آن بیرون می‌آید.', 'مولانا', 'گفت پیغمبر که چون کوبی دری / عاقبت زان در برون آید سری', 'مثنوی معنوی'],
    ['از محبت تلخ‌ها شیرین شود.', 'مولانا', 'از محبت تلخ‌ها شیرین شود / از محبت مس‌ها زرین شود', 'مثنوی معنوی، دفتر دوم'],
    ['توانا آن است که دانا باشد؛ و دانش، دل پیر را جوان می‌کند.', 'فردوسی', 'توانا بود هر که دانا بود / ز دانش دل پیر برنا بود', 'شاهنامه، آغاز'],
    ['سرزمین‌های نرم، مردان نرم می‌پرورند.', 'کوروش بزرگ (به روایت هرودوت)', 'Soft lands breed soft men.', 'Herodotus, Histories, 9.122'],
    ['من فرمان دادم هیچ‌کس مردم را نیازارد و مردم به خانه‌های خود بازگردند.', 'کوروش بزرگ', 'برداشت از متن استوانهٔ کوروش', 'استوانهٔ کوروش (حدود ۵۳۹ ق‌م)', 1]
  ];
  M.QUOTES = Q;
  /* Ayah of the day: short, well-known ayahs [surah, ayah, text]; the text is checked against quran.json by a test, so the home page never loads the full file. */
  const AYAT = [
    [2, 152, "فَٱذۡكُرُونِيٓ أَذۡكُرۡكُمۡ وَٱشۡكُرُواْ لِي وَلَا تَكۡفُرُونِ"],
    [2, 153, "يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ ٱسۡتَعِينُواْ بِٱلصَّبۡرِ وَٱلصَّلَوٰةِۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ"],
    [2, 156, "ٱلَّذِينَ إِذَآ أَصَٰبَتۡهُم مُّصِيبَةࣱ قَالُوٓاْ إِنَّا لِلَّهِ وَإِنَّآ إِلَيۡهِ رَٰجِعُونَ"],
    [2, 201, "وَمِنۡهُم مَّن يَقُولُ رَبَّنَآ ءَاتِنَا فِي ٱلدُّنۡيَا حَسَنَةࣰ وَفِي ٱلۡأٓخِرَةِ حَسَنَةࣰ وَقِنَا عَذَابَ ٱلنَّارِ"],
    [3, 31, "قُلۡ إِن كُنتُمۡ تُحِبُّونَ ٱللَّهَ فَٱتَّبِعُونِي يُحۡبِبۡكُمُ ٱللَّهُ وَيَغۡفِرۡ لَكُمۡ ذُنُوبَكُمۡۚ وَٱللَّهُ غَفُورࣱ رَّحِيمࣱ"],
    [3, 139, "وَلَا تَهِنُواْ وَلَا تَحۡزَنُواْ وَأَنتُمُ ٱلۡأَعۡلَوۡنَ إِن كُنتُم مُّؤۡمِنِينَ"],
    [8, 46, "وَأَطِيعُواْ ٱللَّهَ وَرَسُولَهُۥ وَلَا تَنَٰزَعُواْ فَتَفۡشَلُواْ وَتَذۡهَبَ رِيحُكُمۡۖ وَٱصۡبِرُوٓاْۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ"],
    [9, 51, "قُل لَّن يُصِيبَنَآ إِلَّا مَا كَتَبَ ٱللَّهُ لَنَا هُوَ مَوۡلَىٰنَاۚ وَعَلَى ٱللَّهِ فَلۡيَتَوَكَّلِ ٱلۡمُؤۡمِنُونَ"],
    [10, 62, "أَلَآ إِنَّ أَوۡلِيَآءَ ٱللَّهِ لَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ"],
    [13, 28, "ٱلَّذِينَ ءَامَنُواْ وَتَطۡمَئِنُّ قُلُوبُهُم بِذِكۡرِ ٱللَّهِۗ أَلَا بِذِكۡرِ ٱللَّهِ تَطۡمَئِنُّ ٱلۡقُلُوبُ"],
    [14, 7, "وَإِذۡ تَأَذَّنَ رَبُّكُمۡ لَئِن شَكَرۡتُمۡ لَأَزِيدَنَّكُمۡۖ وَلَئِن كَفَرۡتُمۡ إِنَّ عَذَابِي لَشَدِيدࣱ"],
    [15, 99, "وَٱعۡبُدۡ رَبَّكَ حَتَّىٰ يَأۡتِيَكَ ٱلۡيَقِينُ"],
    [16, 90, "۞إِنَّ ٱللَّهَ يَأۡمُرُ بِٱلۡعَدۡلِ وَٱلۡإِحۡسَٰنِ وَإِيتَآيِٕ ذِي ٱلۡقُرۡبَىٰ وَيَنۡهَىٰ عَنِ ٱلۡفَحۡشَآءِ وَٱلۡمُنكَرِ وَٱلۡبَغۡيِۚ يَعِظُكُمۡ لَعَلَّكُمۡ تَذَكَّرُونَ"],
    [16, 128, "إِنَّ ٱللَّهَ مَعَ ٱلَّذِينَ ٱتَّقَواْ وَّٱلَّذِينَ هُم مُّحۡسِنُونَ"],
    [20, 25, "قَالَ رَبِّ ٱشۡرَحۡ لِي صَدۡرِي"],
    [20, 114, "فَتَعَٰلَى ٱللَّهُ ٱلۡمَلِكُ ٱلۡحَقُّۗ وَلَا تَعۡجَلۡ بِٱلۡقُرۡءَانِ مِن قَبۡلِ أَن يُقۡضَىٰٓ إِلَيۡكَ وَحۡيُهُۥۖ وَقُل رَّبِّ زِدۡنِي عِلۡمࣰا"],
    [29, 69, "وَٱلَّذِينَ جَٰهَدُواْ فِينَا لَنَهۡدِيَنَّهُمۡ سُبُلَنَاۚ وَإِنَّ ٱللَّهَ لَمَعَ ٱلۡمُحۡسِنِينَ"],
    [39, 53, "۞قُلۡ يَٰعِبَادِيَ ٱلَّذِينَ أَسۡرَفُواْ عَلَىٰٓ أَنفُسِهِمۡ لَا تَقۡنَطُواْ مِن رَّحۡمَةِ ٱللَّهِۚ إِنَّ ٱللَّهَ يَغۡفِرُ ٱلذُّنُوبَ جَمِيعًاۚ إِنَّهُۥ هُوَ ٱلۡغَفُورُ ٱلرَّحِيمُ"],
    [40, 60, "وَقَالَ رَبُّكُمُ ٱدۡعُونِيٓ أَسۡتَجِبۡ لَكُمۡۚ إِنَّ ٱلَّذِينَ يَسۡتَكۡبِرُونَ عَنۡ عِبَادَتِي سَيَدۡخُلُونَ جَهَنَّمَ دَاخِرِينَ"],
    [49, 10, "إِنَّمَا ٱلۡمُؤۡمِنُونَ إِخۡوَةࣱ فَأَصۡلِحُواْ بَيۡنَ أَخَوَيۡكُمۡۚ وَٱتَّقُواْ ٱللَّهَ لَعَلَّكُمۡ تُرۡحَمُونَ"],
    [65, 3, "وَيَرۡزُقۡهُ مِنۡ حَيۡثُ لَا يَحۡتَسِبُۚ وَمَن يَتَوَكَّلۡ عَلَى ٱللَّهِ فَهُوَ حَسۡبُهُۥٓۚ إِنَّ ٱللَّهَ بَٰلِغُ أَمۡرِهِۦۚ قَدۡ جَعَلَ ٱللَّهُ لِكُلِّ شَيۡءࣲ قَدۡرࣰا"],
    [73, 8, "وَٱذۡكُرِ ٱسۡمَ رَبِّكَ وَتَبَتَّلۡ إِلَيۡهِ تَبۡتِيلࣰا"],
    [93, 5, "وَلَسَوۡفَ يُعۡطِيكَ رَبُّكَ فَتَرۡضَىٰٓ"],
    [93, 11, "وَأَمَّا بِنِعۡمَةِ رَبِّكَ فَحَدِّثۡ"],
    [94, 5, "فَإِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرًا"],
    [94, 6, "إِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرࣰا"],
    [112, 1, "قُلۡ هُوَ ٱللَّهُ أَحَدٌ"]
  ];
  M.AYAT = AYAT;
  M.quranDay = date => AYAT[((Math.floor(Date.parse(date + 'T00:00:00Z') / 864e5) % AYAT.length) + AYAT.length) % AYAT.length];
  const E = s => M.esc(s);
  const st = () => M.state.config.settings;
  const mode = () => st().daily || (M.mode?.() === 'general' ? 'quote' : 'hadith');
  const mine = () => (st().myQuotes || []).filter(Boolean);
  const favs = () => st().favQ || [];
  let shift = 0;
  /** Same text all day for the same date; "next" moves along the list. */
  const pick = (list, date) => { const n = Math.floor(Date.parse(date + 'T00:00:00Z') / 864e5) + shift; return list[((n % list.length) + list.length) % list.length]; };
  const pool = () => {
    const base = Q.map((q, i) => ({ t: q[0], who: q[1], orig: q[2], src: q[3], para: q[4], id: 'q' + i }));
    const own = mine().map((t, i) => ({ t, who: 'جملهٔ من', id: 'm' + i }));
    const f = base.concat(own).filter(x => favs().includes(x.id));
    return base.concat(own, f); // favourites come around twice as often
  };
  const kindFor = date => { const m = mode(); if (m === 'ayah') return M.mod?.('prayer') ? 'ayah' : 'quote'; if (m === 'both') return Math.floor(Date.parse(date + 'T00:00:00Z') / 864e5) % 2 ? 'hadith' : 'quote'; return m; };
  M.dailyCard = date => {
    const k = kindFor(date);
    if (k === 'none') return '';
    if (k === 'ayah') {
      const [s, n, t] = M.quranDay(date), name = M.quranNames?.[s - 1] || '';
      return `<section class="card hadith daily" data-dk="ayah"><p class="q-ar" lang="ar" dir="rtl">${E(t)} ﴿${n}﴾</p><small>قرآن، سورهٔ ${E(name)}، آیهٔ ${M.fa(n)}</small>
        <div class="dq-act"><button class="btn small" data-qopen="${s}:${n}">خواندن در قرآن</button></div></section>`;
    }
    if (k === 'hadith') {
      const [t, src, ar] = pick(M.HADITH, date);
      return `<section class="card hadith daily" data-dk="hadith"><p class="${ar ? 'tap' : ''}" ${ar ? 'data-dq="ar" tabindex="0" role="button" aria-expanded="false" title="برای دیدن متن عربی لمس کنید"' : ''}>${E(t)}</p><small>${E(src)}</small>
        ${ar ? `<div class="dq-info dq-ar" hidden dir="rtl" lang="ar">${E(ar)}</div>` : ''}
        <div class="dq-act"><button class="btn small" data-dq="next" aria-label="حدیث بعدی">↻ بعدی</button></div></section>`;
    }
    const q = pick(pool(), date);
    const star = q.orig || q.src ? `<button class="dq-star" data-dq="info" aria-label="متن اصلی و منبع">✱</button>` : '';
    return `<section class="card hadith daily" data-dk="quote"><p>${E(q.t)}${star}</p><small>— ${E(q.who)}</small>
      ${q.orig || q.src ? `<div class="dq-info" hidden>${q.orig ? `<div dir="auto">${E(q.orig)}</div>` : ''}${q.para ? '<div class="na">برداشت از متن، نه عبارت دقیق</div>' : ''}${q.src ? `<div class="na">منبع: ${E(q.src)}</div>` : ''}</div>` : ''}
      <div class="dq-act"><button class="icon-btn" data-dq="next" aria-label="بعدی">↻</button><button class="icon-btn" data-dq="copy" data-t="${E(q.t + ' — ' + q.who)}" aria-label="کپی">⧉</button><button class="icon-btn ${favs().includes(q.id) ? 'on' : ''}" data-dq="fav" data-id="${q.id}" aria-label="علاقه‌مندی">${favs().includes(q.id) ? '♥' : '♡'}</button></div></section>`;
  };
  M.hadithCard = M.dailyCard;
  document.addEventListener?.('click', e => { const b = e.target.closest?.('[data-qopen]'); if (b) { const [s, n] = b.dataset.qopen.split(':'); M.quranOpen?.(s, n); } });
  /** Settings card (Data tab): what to show, and the person's own lines. */
  M.dailySettings = () => {
    const m = mode(), o = [['hadith', 'حدیث'], ['quote', 'جملهٔ انگیزشی'], ['both', 'هر دو (روزها به‌نوبت)'], ...(M.mod?.('prayer') ? [['ayah', 'آیهٔ روز']] : []), ['none', 'هیچ']];
    return `<section class="card" id="daily-card"><h3>محتوای روزانه</h3>
      <p class="hint">زیر کادر امروز، یک حدیث یا جملهٔ انگیزشی نشان داده می‌شود. این انتخاب به حالت برنامه بستگی ندارد.</p>
      <select class="input" data-dq="mode" aria-label="محتوای روزانه">${o.map(([v, n]) => `<option value="${v}" ${m === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <h4 class="sub">جمله‌های خودم</h4>
      <div class="row"><input class="input" data-dq="own" maxlength="300" placeholder="یک جمله یا دعای دلخواه…"><button class="btn" data-dq="add">افزودن</button></div>
      ${mine().length ? `<ul class="history">${mine().map((t, i) => `<li><span>${E(t)}</span><button class="btn danger" data-dq="del" data-i="${i}">حذف</button></li>`).join('')}</ul>` : ''}</section>`;
  };
  const save = () => { M.saveConfig?.(); M.render?.(); };
  document.addEventListener('change', e => {
    const el = e.target.closest?.('[data-dq="mode"]');
    if (el) { st().daily = el.value; save(); }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-dq]');
    if (!b) return;
    const a = b.dataset.dq;
    if (a === 'next') { shift++; M.render?.(); }
    else if (a === 'ar') { const i = b.closest('.daily').querySelector('.dq-ar'); if (i) { i.hidden = !i.hidden; b.setAttribute('aria-expanded', String(!i.hidden)); } }
    else if (a === 'info') { const i = b.closest('.daily').querySelector('.dq-info'); if (i) i.hidden = !i.hidden; }
    else if (a === 'copy') { try { await navigator.clipboard.writeText(b.dataset.t); M.toast('کپی شد ✓'); } catch { M.toast('کپی ممکن نشد.'); } }
    else if (a === 'fav') { const s = st(), f = new Set(s.favQ || []); f.has(b.dataset.id) ? f.delete(b.dataset.id) : f.add(b.dataset.id); s.favQ = [...f]; save(); }
    else if (a === 'add') { const inp = b.parentElement.querySelector('[data-dq="own"]'), t = inp.value.trim(); if (!t) return; const s = st(); s.myQuotes = [...(s.myQuotes || []), t.slice(0, 300)].slice(-50); inp.value = ''; save(); }
    else if (a === 'del') { const s = st(); s.myQuotes = (s.myQuotes || []).filter((_, i) => i !== Number(b.dataset.i)); save(); }
  });
  /** Streak: consecutive fully-done days ending on `date` (or on the day before when `date` is today and not done yet). */
  M.streak = (item, date) => {
    if (item.type === 'text' || item.weekly > 0) return 0;
    const done = d => {
      const v = M.value(d, item.id);
      if (item.type === 'status') { const k = M.status(item, v)?.kind; if (k === 'ontime' || k === 'delay_ok') return true; }
      return M.evaluate(item, v, st().dayStart, d).state === 'full';
    };
    let d = date, n = 0;
    if (M.isRest(d) && !M.keepsOnRest(item)) d = M.addDays(d, -1);
    if (!done(d)) { if (date !== M.todayKey()) return 0; d = M.addDays(d, -1); }
    for (let k = 0; k < 800 && n < 400 && (!item.start || d >= item.start); k++) {
      if (M.isRest(d) && !M.keepsOnRest(item)) { d = M.addDays(d, -1); continue; }
      if (!done(d)) break;
      n++; d = M.addDays(d, -1);
    }
    return n;
  };
  /** Mood marker for status items: 😞 + count after 2+ lazy days in a row, 😐 when the day is a qaza. */
  M.moodBadge = (item, date) => {
    if (item.type !== 'status') return '';
    const kind = d => M.status(item, M.value(d, item.id))?.kind;
    const k = kind(date);
    if (k === 'missed' || k === 'qaza_done') return '<span class="streak mood" title="قضا">😐</span>';
    let d = date, n = 0;
    if (k !== 'delay_lazy') d = M.addDays(d, -1);
    for (let i = 0; i < 400 && kind(d) === 'delay_lazy'; i++) { n++; d = M.addDays(d, -1); }
    return n >= 2 ? `<span class="streak mood" title="تنبلی پشت‌سرهم">😞 ${M.fa(n)}</span>` : '';
  };
  M.streakBadge = (item, date) => {
    const mood = M.moodBadge(item, date);
    if (mood) return mood;
    const n = M.streak(item, date);
    if (n < 2) return '';
    const medal = n >= 40 ? '🏅' : n >= 21 ? '🥈' : n >= 7 ? '🥉' : '🔥';
    return `<span class="streak" title="روزهای پشت‌سرهم">${medal} ${M.fa(n)}</span>`;
  };
})();
/* MIZAN v3.3 — rest days, daily note, history search, insights (correlations), weekly goals, challenges. */
(() => {
  const E = M.esc, S = () => M.state.config.settings;
  const save = () => M.saveConfig?.();
  const live = () => M.state.config.items.filter(i => !i.archivedAt && i.type !== 'text');
  const done = (item, d) => M.evaluate(item, M.value(d, item.id), S().dayStart, d);

  /* ---------- rest days ---------- */
  const KINDS = { sick: '🤒 بیماری', trip: '🧳 سفر', off: '🏖 تعطیلی' };
  M.restCard = date => {
    const k = S().restDays?.[date];
    return k
      ? `<button class="banner rest" data-xt="rest" data-date="${date}">🛌 روز استراحت (${E(KINDS[k] || 'استراحت')}) — موارد «حساب‌شونده» (مثل نماز) همچنان ثبت می‌شوند. ویرایش ←</button>`
      : `<button class="btn ghost small rest-btn" data-xt="rest" data-date="${date}">🛌 روز استراحت / بیماری</button>`;
  };
  function restSheet(date) {
    const cur = S().restDays?.[date], items = live();
    const html = `<p class="hint">در روز استراحت، موارد انتخاب‌نشده در درصد و زنجیره حساب نمی‌شوند و زنجیره نمی‌شکند. مواردی که تیک دارند (مثل نماز) هر حال حساب می‌شوند.</p>
      <div class="chips" role="group">${Object.entries(KINDS).map(([k, n]) => `<button class="chip ${(cur || 'sick') === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>
      <h4 class="sub">کدام موارد حتی در روز استراحت حساب شوند؟</h4>
      <div class="rest-list">${items.map(i => `<label class="check"><input type="checkbox" data-keep="${E(i.id)}" ${M.keepsOnRest(i) ? 'checked' : ''}> ${E(i.name)}</label>`).join('')}</div>
      <button class="btn primary wide" data-save>${cur ? 'ذخیره' : 'ثبت روز استراحت'}</button>${cur ? '<button class="btn danger wide" data-clear>لغو روز استراحت</button>' : ''}`;
    M.sheet('روز استراحت', html, (root, close) => {
      let kind = cur || 'sick';
      root.addEventListener('click', e => {
        const k = e.target.closest('[data-k]');
        if (k) { kind = k.dataset.k; root.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b === k)); return; }
        if (e.target.closest('[data-clear]')) { delete S().restDays[date]; (S().restUpdated ||= {})[date]=Date.now(); save(); close(); M.render(); return; }
        if (!e.target.closest('[data-save]')) return;
        root.querySelectorAll('[data-keep]').forEach(c => { const it = M.item(c.dataset.keep); if (it) it.restKeep = c.checked; });
        (S().restDays ||= {})[date] = kind; (S().restUpdated ||= {})[date]=Date.now(); save(); close(); M.render();
      });
    });
  }

  /* ---------- daily note ---------- */
  M.noteCard = date => `<section class="card day-note"><label for="dnote"><b>یادداشت امروز</b> <small class="na">«امروز چه شد؟»</small></label>
    <textarea id="dnote" class="input" rows="2" maxlength="500" data-xt="note" data-date="${date}" placeholder="یک خط برای خودتان…">${E(M.entry(date, '_note')?.n || '')}</textarea></section>`;
  let nt;
  document.addEventListener('input', e => {
    const t = e.target.closest?.('[data-xt="note"]');
    if (!t) return;
    clearTimeout(nt); nt = setTimeout(() => M.setNote(t.dataset.date, '_note', t.value.trim()), 600);
  });
  document.addEventListener('focusout', e => { const t = e.target.closest?.('[data-xt="note"]'); if (t) { clearTimeout(nt); M.setNote(t.dataset.date, '_note', t.value.trim()); } });

  /* ---------- weekly goals ("N times a week") ---------- */
  const weekStart = date => M.addDays(date, -((M.weekday(date) + 0) % 7)); // Saturday = 0
  M.weeklyBadge = (item, date) => {
    if (!(item.weekly > 0)) return '';
    const from = weekStart(date), n = M.range(from, M.addDays(from, 6)).filter(d => done(item, d).score > 0).length;
    return `<span class="streak wk-goal ${n >= item.weekly ? 'ok' : ''}" title="هدف هفتگی">${M.fa(n)}/${M.fa(item.weekly)} این هفته${n >= item.weekly ? ' ✓' : ''}</span>`;
  };

  /* ---------- challenges ---------- */
  const PRESETS = [[7, '۷ روز'], [21, '۲۱ روز'], [40, 'چله (۴۰ روز)'], [100, '۱۰۰ روز']];
  const prog = c => {
    const it = M.item(c.itemId); if (!it) return null;
    const today = M.todayKey(); let n = 0;
    M.range(c.start, today).forEach(d => { if (M.isRest(d) && !M.keepsOnRest(it)) return; if (done(it, d).state === 'full') n++; });
    return { it, n: Math.min(n, c.days) };
  };
  M.challengeCards = () => {
    const list = S().challenges || [], out = [];
    list.forEach(c => {
      const p = prog(c); if (!p) return;
      if (p.n >= c.days && !c.doneAt) { c.doneAt = M.todayKey(); save(); M.toast(`🎉 تبریک! «${c.name}» کامل شد.`); }
      if (c.doneAt && M.diffDays(c.doneAt, M.todayKey()) > 3) return; // finished ones leave the page after a few days
      out.push(`<section class="card challenge ${c.doneAt ? 'won' : ''}"><div class="w-head"><b>${c.doneAt ? '🏆' : '🎯'} ${E(c.name)}</b><small>${M.fa(p.n)} از ${M.fa(c.days)}</small></div>
        <div class="bar"><i style="width:${Math.round(p.n / c.days * 100)}%"></i></div></section>`);
    });
    return out.join('');
  };
  function challengeSheet() {
    const items = live(), cur = S().challenges || [];
    const html = `${cur.length ? `<ul class="history">${cur.map(c => `<li><span>${E(c.name)}${c.doneAt ? ' ✓' : ''}</span><button class="btn danger" data-del="${E(c.id)}">حذف</button></li>`).join('')}</ul>` : '<p class="hint">چالش، پیشرفت یک عادت را در بازهٔ مشخص نشان می‌دهد و در پایان جشن می‌گیرد.</p>'}
      <h4 class="sub">چالش جدید</h4>
      <label class="field"><span>عادت</span><select class="input" name="item">${items.map(i => `<option value="${E(i.id)}">${E(i.name)}</option>`).join('')}</select></label>
      <label class="field"><span>طول چالش</span><select class="input" name="len">${PRESETS.map(([d, n]) => `<option value="${d}">${n}</option>`).join('')}</select></label>
      <button class="btn primary wide" data-add>شروع از امروز</button>`;
    M.sheet('چالش‌ها', html, (root, close) => root.addEventListener('click', e => {
      const del = e.target.closest('[data-del]')?.dataset.del;
      if (del) { S().challenges = cur.filter(c => c.id !== del); save(); close(); M.render(); return; }
      if (!e.target.closest('[data-add]')) return;
      const id = root.querySelector('[name="item"]').value, days = Number(root.querySelector('[name="len"]').value), it = M.item(id);
      if (!it) return;
      (S().challenges ||= []).push({ id: M.uid('ch'), itemId: id, days, start: M.todayKey(), name: `${PRESETS.find(p => p[0] === days)[1]} «${it.name}»` });
      save(); close(); M.render();
    }));
  }

  /* ---------- search in history ---------- */
  function searchSheet() {
    const items = live();
    const html = `<input class="input" name="q" placeholder="جست‌وجو در یادداشت‌ها و نام عادت‌ها…">
      <div class="row"><select class="input" name="item" aria-label="فیلتر بر اساس عادت"><option value="">همهٔ عادت‌ها</option>${items.map(i => `<option value="${E(i.id)}">${E(i.name)}</option>`).join('')}</select>
      <select class="input" name="st" aria-label="فیلتر بر اساس وضعیت"><option value="">هر وضعیت</option><option value="missed">انجام‌نشده</option><option value="full">انجام‌شده</option></select></div>
      <ul class="history" data-res></ul>`;
    M.sheet('جست‌وجو در تاریخچه', html, (root, close) => {
      const run = () => {
        const q = root.querySelector('[name="q"]').value.trim(), id = root.querySelector('[name="item"]').value, st = root.querySelector('[name="st"]').value;
        const rows = [];
        Object.keys(M.state.days).sort().reverse().forEach(d => {
          const e = M.state.days[d].e || {};
          if (!id && !st && !q) return;
          const dn = e._note?.n || '';
          if (q && dn.includes(q) && !id && !st) rows.push([d, '📝 ' + dn]);
          (id ? items.filter(i => i.id === id) : items).forEach(it => {
            const en = e[it.id]; if (!en) return;
            const s = M.evaluate(it, en.v, S().dayStart, d).state;
            if (st && s !== st) return;
            if (q && !(en.n?.includes(q) || it.name.includes(q))) return;
            if (!q && !id && !st) return;
            rows.push([d, `${it.name} — ${s === 'full' ? 'انجام شد' : s === 'missed' ? 'انجام نشد' : s === 'partial' ? 'ناقص' : 'ثبت شد'}${en.n ? ' · ' + en.n : ''}`]);
          });
        });
        root.querySelector('[data-res]').innerHTML = rows.slice(0, 60).map(([d, t]) => `<li><button class="link" data-go-date="${d}">${E(M.fmtDate(d, { weekday: true }))}</button><span>${E(t)}</span></li>`).join('') || '<li class="hint">نتیجه‌ای نیست.</li>';
      };
      root.addEventListener('input', run); root.addEventListener('change', run);
      root.addEventListener('click', e => { const d = e.target.closest('[data-go-date]')?.dataset.goDate; if (d) { close(); M.ui.date = d; M.go('today'); } });
    });
  }

  /* ---------- insights: "on days you did A, B was X% better" (last 60 days) ---------- */
  M.insights = () => {
    const end = M.todayKey(), days = M.range(M.addDays(end, -59), end).filter(d => !M.isRest(d)), items = live().filter(i => i.inScore);
    const sc = items.map(i => days.map(d => { const v = M.value(d, i.id); return v === undefined ? null : done(i, d); }));
    const out = [];
    for (let a = 0; a < items.length; a++) for (let b = 0; b < items.length; b++) {
      if (a === b) continue;
      const yes = [], no = [];
      days.forEach((_, k) => { const x = sc[a][k], y = sc[b][k]; if (!x || !y || y.score == null) return; (x.state === 'full' ? yes : no).push(y.score); });
      if (yes.length < 8 || no.length < 8) continue;
      const avg = l => l.reduce((s, v) => s + v, 0) / l.length, diff = avg(yes) - avg(no);
      if (diff >= 0.2) out.push({ diff, text: `روزهایی که «${items[a].name}» را کامل انجام داده‌اید، «${items[b].name}» حدود ${M.fa(Math.round(diff * 100))}٪ بهتر بوده است.` });
    }
    const seen = new Set();
    return out.sort((x, y) => y.diff - x.diff).filter(o => { const k = o.text.slice(0, 40); return !seen.has(k) && seen.add(k); }).slice(0, 4).map(o => o.text);
  };
  M.reportExtras = (from, to) => {
    const notes = M.range(from, to).map(d => [d, M.entry(d, '_note')?.n]).filter(x => x[1]);
    const rest = M.range(from, to).filter(M.isRest).length, ins = M.insights();
    return `${rest ? `<p class="hint">🛌 ${M.fa(rest)} روز استراحت در این دوره از محاسبه کنار گذاشته شد.</p>` : ''}
      ${ins.length ? `<section class="card"><h3>💡 بینش‌ها</h3><ul class="insights">${ins.map(t => `<li>${E(t)}</li>`).join('')}</ul><small class="na">بر اساس ۶۰ روز اخیر؛ این‌ها همبستگی‌اند نه علت.</small></section>` : ''}
      ${notes.length ? `<section class="card"><h3>📝 یادداشت‌ها</h3><ul class="history">${notes.map(([d, n]) => `<li><b>${E(M.fmtDate(d))}</b><span>${E(n)}</span></li>`).join('')}</ul></section>` : ''}`;
  };

  /* ---------- Data tab card + click routing ---------- */
  M.extrasCard = () => `<section class="card"><h3>ابزارها</h3><div class="actions row">
    <button class="btn" data-xt="search">🔎 جست‌وجو در تاریخچه</button><button class="btn" data-xt="chal">🎯 چالش‌ها</button></div></section>`;
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-xt]'); if (!b) return;
    const a = b.dataset.xt;
    if (a === 'rest') restSheet(b.dataset.date); else if (a === 'search') searchSheet(); else if (a === 'chal') challengeSheet();
  });
})();

/* ---------- drag to reorder (Manage tab): categories and items inside a category ---------- */
(() => {
  document.addEventListener('pointerdown', e => {
    const h = e.target.closest?.('[data-drag]'); if (!h) return;
    e.preventDefault();
    const kind = h.dataset.drag, el = h.closest(kind === 'cat' ? '.mcat' : '.mitem'), parent = el.parentElement;
    const sel = kind === 'cat' ? ':scope > .mcat' : ':scope > .mitem:not(.archived)';
    el.classList.add('dragging');
    try { h.setPointerCapture(e.pointerId); } catch {}
    const move = ev => {
      const sibs = [...parent.querySelectorAll(sel)].filter(x => x !== el);
      const next = sibs.find(x => ev.clientY < x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2);
      if (next) parent.insertBefore(el, next); else if (sibs.length) sibs[sibs.length - 1].after(el);
      const r = parent.getBoundingClientRect(); if (ev.clientY > innerHeight - 60) scrollBy(0, 12); else if (ev.clientY < 60) scrollBy(0, -12);
    };
    const up = () => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      el.classList.remove('dragging');
      const ids = [...parent.querySelectorAll(sel)].map(x => kind === 'cat' ? x.dataset.cat : x.dataset.id);
      const list = kind === 'cat' ? M.state.config.categories : M.state.config.items, key = x => x.id;
      const inSet = new Set(ids), slots = list.map((x, i) => inSet.has(key(x)) ? i : -1).filter(i => i >= 0);
      const byId = Object.fromEntries(list.map(x => [key(x), x]));
      ids.forEach((id, n) => { list[slots[n]] = byId[id]; });
      M.saveConfig(); M.render();
    };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  });
})();

/* ---------- archived items: select all → restore / delete forever ---------- */
(() => {
  const sel = () => [...document.querySelectorAll('#arch [data-asel]:not([data-asel="all"]):checked')].map(x => x.dataset.asel);
  const sync = () => {
    const boxes = [...document.querySelectorAll('#arch [data-asel]:not([data-asel="all"])')], on = sel().length;
    const all = document.querySelector('#arch [data-asel="all"]'); if (all) { all.checked = boxes.length > 0 && on === boxes.length; all.indeterminate = on > 0 && on < boxes.length; }
    document.querySelectorAll('#arch [data-aact]').forEach(b => { b.disabled = !on; });
  };
  document.addEventListener('change', e => {
    const c = e.target.closest?.('#arch [data-asel]'); if (!c) return;
    if (c.dataset.asel === 'all') document.querySelectorAll('#arch [data-asel]').forEach(x => { x.checked = c.checked; });
    sync();
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest?.('#arch [data-aact]'); if (!b || b.disabled) return;
    const ids = sel(); if (!ids.length) return;
    const y = scrollY;
    if (b.dataset.aact === 'restore') { ids.forEach(id => M.restoreItem(id)); M.saveConfig(); M.render(); scrollTo(0, y); return; }
    if (await M.confirm('حذف دائمی', `${M.fa(ids.length)} مورد و تمام سابقهٔ آن‌ها برای همیشه پاک می‌شود. این کار برگشت‌پذیر نیست.`, 'حذف دائمی')) {
      for (const id of ids) await M.purgeItem(id);
      M.render(); scrollTo(0, y);
    }
  });
})();
/* MIZAN — weekly review card: shown on Friday and Saturday (once per week, dismissible). Last 7 days vs the 7 before. */
(() => {
  const KEY = 'mizan-weekly';
  const seen = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };
  const mark = k => { try { localStorage.setItem(KEY, k); } catch {} };
  const E = s => M.esc(s);
  function review(end) {
    const cur = M.periodStats(M.addDays(end, -6), end), prev = M.periodStats(M.addDays(end, -13), M.addDays(end, -7));
    if (!cur.hasData) return null;
    const days = cur.days.filter(d => d.t.recorded > 0 && d.t.score != null).sort((a, b) => b.t.score - a.t.score);
    const habits = cur.items.filter(s => s.item.inScore && s.item.type !== 'text' && s.t.expected >= 3 && s.t.score != null).sort((a, b) => a.t.score - b.t.score);
    return { score: cur.total.score, prev: prev.total.score, cover: cur.total.coverage, best: days[0], weak: habits[0], strong: habits[habits.length - 1] };
  }
  M.weeklyCard = date => {
    if (date !== M.todayKey()) return '';
    const wd = M.weekday(date);
    if (wd !== 6 && wd !== 0) return '';
    const end = wd === 6 ? date : M.addDays(date, -1), id = end;
    if (seen() === id) return '';
    const r = review(end);
    if (!r) return '';
    const pc = v => M.pct(v), d = r.prev != null && r.score != null ? Math.round((r.score - r.prev) * 100) : null;
    const tip = r.weak ? `برای هفتهٔ بعد: فقط روی «${E(r.weak.item.name)}» تمرکز کنید و هدفش را کوچک و قابل‌انجام نگه دارید.` : 'هفتهٔ خوبی بود؛ همین روند را ادامه دهید.';
    return `<section class="card weekly"><div class="w-head"><b>🗓 مرور هفته</b><button class="icon-btn" data-wk="close" aria-label="بستن">✕</button></div>
      <p>میانگین هفته: <b>${r.score == null ? '—' : pc(r.score)}</b>${d ? ` <small class="${d > 0 ? 'ok' : 'bad'}">${d > 0 ? '▲' : '▼'}${M.fa(Math.abs(d))}٪ نسبت به هفتهٔ قبل</small>` : ''} · ثبت‌شده: ${r.cover == null ? '—' : pc(r.cover)}</p>
      <ul>${r.best ? `<li>بهترین روز: <b>${E(M.fmtDate(r.best.date, { weekday: true }))}</b></li>` : ''}
      ${r.strong && r.strong !== r.weak ? `<li>قوی‌ترین عادت: <b>${E(r.strong.item.name)}</b></li>` : ''}
      ${r.weak ? `<li>نیازمند توجه: <b>${E(r.weak.item.name)}</b></li>` : ''}</ul>
      <p class="hint">${tip}</p></section>`;
  };
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-wk="close"]')) return;
    const wd = M.weekday(M.todayKey());
    mark(wd === 6 ? M.todayKey() : M.addDays(M.todayKey(), -1)); M.render?.();
  });
})();
/* MIZAN — profile: which parts of the app a person uses (spiritual / general / custom) and the starter habit packs. */
(() => {
  const prof = () => M.state.config?.settings?.profile || null;
  const BASE = {
    religious: { prayer: 1, pt: 1, qibla: 1, tasbih: 1, calm: 0, money: 0, todo: 0 },
    general: { prayer: 0, pt: 0, qibla: 0, tasbih: 0, calm: 1, money: 1, todo: 1 },
    custom: { prayer: 0, pt: 0, qibla: 0, tasbih: 0, calm: 0, money: 0, todo: 0 }
  };
  M.MODS = { prayer: 'نمازها و عبادت‌ها', pt: 'اوقات نماز و اذان', qibla: 'قبله و زیارت', tasbih: 'ذکرشمار', calm: 'آرامش (مدیتیشن و تنفس)', money: 'دخل و خرج روزانه', todo: 'کارهای روزانه' };
  M.mode = () => prof()?.mode || 'religious';            // people who never chose keep the original (spiritual) app
  M.mod = name => { const v = prof()?.mods?.[name]; return v !== undefined ? !!v : !!BASE[M.mode()]?.[name]; };
  M.modLabel = () => ({ religious: 'معنوی', general: 'عمومی', custom: 'شخصی‌سازی‌شده' })[M.mode()];
  M.modsOf = mode => ({ ...BASE[mode] });

  /* ---------- starter packs: [name, type, unit, target, step] ---------- */
  M.PACKS = [
    { id: 'health', name: 'تندرستی', icon: '💧', text: 'آب، حرکت و تغذیه', on: true, items: [['نوشیدن آب', 'counter', 'لیوان', 8, 1], ['ورزش', 'duration', '', 30, 5], ['پیاده‌روی', 'duration', '', 30, 5], ['میوه و سبزی', 'counter', 'وعده', 5, 1]] },
    { id: 'mind', name: 'ذهن و آرامش', icon: '🧘', text: 'مدیتیشن، سپاسگزاری، خواب بهتر', on: true, items: [['مدیتیشن', 'duration', '', 10, 5], ['تنفس عمیق', 'bool'], ['سپاسگزاری', 'text'], ['ژورنال', 'text'], ['بدون صفحه‌نمایش قبل از خواب', 'bool']] },
    { id: 'growth', name: 'رشد فردی', icon: '📚', text: 'مطالعه و یادگیری', items: [['مطالعه', 'duration', '', 20, 5], ['یادگیری مهارت', 'duration', '', 30, 5], ['برنامه‌ریزی فردا', 'bool']] },
    { id: 'focus', name: 'کار و تمرکز', icon: '🎯', text: 'کار عمیق و اولویت‌ها', items: [['تمرکز عمیق', 'duration', '', 90, 15], ['مهم‌ترین کار امروز', 'bool']] },
    { id: 'people', name: 'روابط', icon: '🤝', text: 'خانواده و نزدیکان', items: [['تماس با خانواده', 'bool'], ['زمان کیفی با نزدیکان', 'duration', '', 30, 5]] },
    { id: 'money', name: 'مالی', icon: '💰', text: 'هزینه و پس‌انداز', items: [['ثبت هزینه‌ها', 'bool'], ['پس‌انداز امروز', 'bool']] },
    { id: 'spirit', name: 'معنوی', icon: '🕌', text: 'قرآن و دعا', only: 'religious', items: [['قرآن', 'duration', '', 10, 5], ['دعا و مناجات', 'bool'], ['صلوات مجازات', 'counter', 'مرتبه', null, 10, 'penalty']] }
  ];
  /** Adds the chosen items of a pack (index list; all when omitted). Existing ones are reused, archived ones restored. */
  /** Daily-use order of the cards: prayers, worship, the packs as a day goes by, then personal care and sleep at the very bottom. */
  const USE = ['c_prayer', 'c_worship', 'c_spirit', 'c_mind', 'c_health', 'c_focus', 'c_growth', 'c_people', 'c_money', 'c_personal', 'c_sleep'];
  const placeCategory = (cfg, cat) => {
    const r = USE.indexOf(cat.id);
    const at = cfg.categories.findIndex(c => USE.indexOf(c.id) > r);
    if (at < 0) cfg.categories.push(cat); else cfg.categories.splice(at, 0, cat);
  };
  M.addPack = (packId, which) => {
    const p = M.PACKS.find(x => x.id === packId), cfg = M.state.config;
    if (!p) return 0;
    const catId = 'c_' + packId;
    let n = 0;
    p.items.forEach(([name, type, unit, target, step, flag], i) => {
      if (which && !which.includes(i)) return;
      const id = flag === 'penalty' ? 'h_penalty' : `pk_${packId}_${i}`, old = cfg.items.find(x => x.id === id);
      if (old) { if (old.archivedAt) { old.archivedAt = null; n++; } return; }
      if (!cfg.categories.some(c => c.id === catId)) placeCategory(cfg, { id: catId, name: p.name });
      cfg.categories.find(c => c.id === catId).deleted && delete cfg.categories.find(c => c.id === catId).deleted;
      cfg.items.push({ ...M.newItem(catId, type), id, name, unit: unit || '', target: target || null, step: step || 1, ...(flag === 'penalty' ? { inScore: false, penalty: { ...M.PENALTY, from: M.today() } } : {}) });
      n++;
    });
    return n;
  };

  const WORSHIP = ['h_faraj', 'h_salawat', 'h_penalty', 'h_wudu'];
  /** Applies a profile. fresh: a brand-new person, so religious defaults are simply not created. Otherwise prayers are
   *  archived (history kept) or restored. */
  M.setProfile = async (mode, mods, opt = {}) => {
    const cfg = M.state.config, s = cfg.settings, old = s.profile || {};
    s.profile = { mode, mods: mods ? { ...mods } : undefined, hid: old.hid || [], at: M.todayKey(), done: true };
    if (!mods) delete s.profile.mods;
    const wantPrayer = M.mod('prayer'), hid = s.profile.hid, today = M.todayKey();
    if (!wantPrayer) {
      if (opt.fresh) {
        const gone = i => i.prayer || WORSHIP.includes(i.id);
        cfg.items = cfg.items.filter(i => !gone(i));
        cfg.categories = cfg.categories.filter(c => !['c_prayer', 'c_worship'].includes(c.id));
      } else cfg.items.forEach(i => { if ((i.prayer || WORSHIP.includes(i.id)) && !i.archivedAt) { i.archivedAt = today; hid.push(i.id); } });
    } else if (hid.length) {
      hid.splice(0).forEach(id => { const it = cfg.items.find(x => x.id === id); if (it?.archivedAt) { it.archivedAt = null; const c = cfg.categories.find(x => x.id === it.catId); if (c) delete c.deleted; } });
    }
    if (!M.mod('pt')) {
      // A Qibla-only profile still needs the location, with all prayer alerts off.
      s.pt = M.mod('qibla') ? { ...s.pt, adhan: false, late: 0, skipRecorded: false } : {};
      if (M.pushActive?.()) await M.pushDisable?.();
    }
    await M.saveConfig();
    M.renderNav?.();
  };
})();
/* MIZAN — first-run guide: pick a mode, tour the app one feature at a time, choose starter habits. Re-openable from the Data tab. */
(() => {
  const E = M.esc;
  const TOUR = {
    today: ['today', 'امروز', 'هر روز کارهایتان را اینجا ثبت می‌کنید: «انجام شد»، چندوضعیتی، شمارنده، مدت یا ساعت. روزهای قبل را هم می‌توانید ببینید و ویرایش کنید.'],
    manage: ['manage', 'تنظیمات · فعالیت‌ها', 'دسته‌ها و عادت‌ها را کاملاً خودتان می‌سازید، نام و ترتیبشان را عوض می‌کنید یا حذف می‌کنید. سابقه هرگز از بین نمی‌رود.'],
    reports: ['chart', 'گزارش‌ها', 'پیشرفت هفتگی، ماهانه، دوره‌های ۴۰ روزه و بازهٔ دلخواه را با درصد و نمودار ببینید.'],
    calm: ['leaf', 'آرامش', 'زمان‌سنج مدیتیشن با تنفس هدایت‌شده. مدتی که می‌گذرانید خودکار در عادت «مدیتیشن» ثبت می‌شود.'],
    tasbih: ['beads', 'ابزار · ذکرشمار', 'شمارش بی‌حد با لرزش و صدای ملایم. هر ذکر را خودتان تعریف می‌کنید.'],
    qibla: ['compass', 'ابزار · قبله و زیارت', 'جهت قبله، بیت‌المقدس و حرم‌ها با قطب‌نمای گوشی، همراه فاصله و سلام کوتاه.'],
    pt: ['today', 'اوقات نماز', 'اوقات هر نماز آفلاین محاسبه می‌شود و می‌توانید اعلان سر وقت اذان بگیرید. فقط مکانتان را یک بار انتخاب می‌کنید.'],
    group: ['group', 'گروه', 'با خانواده یا دوستان گروه بسازید و پیشرفت را ببینید. گروه می‌تواند معنوی (با نماز) یا عمومی (بدون نماز) باشد. کاملاً اختیاری است و فقط آنچه اجازه دهید دیده می‌شود.'],
    data: ['data', 'تنظیمات · داده و ظاهر', 'پشتیبان‌گیری، حساب اختیاری برای همگام‌سازی رمزگذاری‌شده بین دستگاه‌ها، ظاهر و یادآور.']
  };
  M.MODES_FA = { religious: 'معنوی', general: 'عمومی', custom: 'شخصی‌سازی' };
  const MODES = [
    ['religious', '🕌', 'معنوی', 'نمازها، اوقات و اذان، ذکرشمار و قبله، همراه عادت‌های روزانه.'],
    ['general', '🌿', 'عمومی', 'فقط عادت‌ها و عملکرد روزانه: سلامت، ذهن، رشد و کار. بدون موارد مذهبی.'],
    ['custom', '🎛', 'شخصی‌سازی', 'خودتان تعیین می‌کنید کدام بخش‌ها باشد.']
  ];

  M.onboard = (opt = {}) => {
    const st = { fresh: !!opt.fresh, i: 0, mode: opt.fresh ? null : M.mode(), mods: M.modsOf(opt.fresh ? 'religious' : M.mode()), packs: {}, modsTouched: false, closed: false };
    if (!opt.fresh) st.mods = { ...M.modsOf(st.mode), ...(M.state.config.settings.profile?.mods || {}) };
    const packOn = (p, i) => st.packs[p.id] ? st.packs[p.id].includes(i) : false;
    const setMode = m => { st.mode = m; st.mods = M.modsOf(m); st.packs = {}; if (m !== 'religious') M.PACKS.filter(p => p.on).forEach(p => st.packs[p.id] = p.items.map((_, i) => i)); };
    const mod = n => !!st.mods[n];
    const steps = () => {
      const s = ['welcome', 'mode'];
      if (st.mode === 'custom') s.push('mods');
      if (!st.fresh) {
        s.push('t:today','t:manage','t:reports');
        for (const k of ['calm','tasbih','qibla','pt']) if (mod(k)) s.push('t:'+k);
        s.push('t:group','t:data');
      }
      s.push('packs','done');
      return s;
    };
    const el = document.createElement('div');
    el.className = 'onb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'راهنمای میزان');
    document.body.appendChild(el); document.body.classList.add('locked');

    const close = (finished) => { if (st.closed) return; st.closed = true; el.remove(); document.body.classList.remove('locked'); if (!finished && opt.fresh) M.setProfile('religious', null, { fresh: true }).then(() => M.render()); };
    const finish = async (register=false) => {
      if (st.saving || st.closed) return;
      st.saving=true;
      const modeToSet = st.mode || 'religious';
      await M.setProfile(modeToSet, modeToSet === 'custom' ? st.mods : null, { fresh: st.fresh });
      let n = 0;
      for (const p of M.PACKS) if (st.packs[p.id]?.length) n += M.addPack(p.id, st.packs[p.id]);
      await M.saveConfig(); M.renderNav(); M.render();
      close(true);
      M.toast(n ? `آماده شد — ${M.fa(n)} عادت اضافه شد.` : 'آماده شد.');
      if (register && !M.sync.state()) { M.setSettingsTab?.('account'); M.go('data'); M.sync.openRegister(); return; }
      if (st.fresh) {
        M.go('today');
        if ((M.mod('pt') || M.mod('qibla')) && !M.ptLoc?.()) M.toast('مکان رو از «تنظیمات ← اذان و یادآور» انتخاب کن.');
      }
    };

    const dots = (list) => `<div class="onb-dots" aria-hidden="true">${list.map((_, k) => `<i class="${k === st.i ? 'on' : ''}"></i>`).join('')}</div>`;
    const draw = () => {
      const list = steps(), cur = list[Math.min(st.i, list.length - 1)];
      let body = '', next = 'بعدی', canNext = true, skip = '';
      if (cur === 'welcome') {
        body = `<div class="onb-hero" aria-hidden="true"><i></i><i></i><div class="onb-logo"></div><i></i><i></i></div>
          <h1>به میزان خوش اومدی</h1>
          <p>از یک عادت کوچک شروع کن. امروز ثبتش کن و آخر هفته ببین چند روز بهش پایبند بودی.</p>
          ${st.fresh ? `<div class="onb-note"><b>گوشی عوض کردی؟</b><br>با حسابت وارد شو تا آخرین ثبت‌های همگام‌شده برگردن.
          <button class="btn wide" data-o="login">ورود به حساب قبلی</button>
          <button class="btn wide" data-o="account">ساخت حساب جدید</button></div>
          <button class="onb-link" data-o="restore">فایل پشتیبان دارم</button>` : ''}`;
        next=st.fresh?'شروع بدون حساب (آفلاین)':'مرور راهنما';
      } else if (cur === 'mode') {
        body = `<h2>چه چیزی رو می‌خوای پیگیری کنی؟</h2><p>بعداً از «تنظیمات ← ظاهر و عمومی» می‌تونی انتخابت رو عوض کنی.</p>
          <div class="onb-modes">${MODES.map(([k, ic, n, t]) => `<button class="onb-mode ${st.mode === k ? 'on' : ''}" data-o="mode" data-v="${k}" aria-pressed="${st.mode === k}"><span class="e">${ic}</span><b>${n}</b><small>${t}</small></button>`).join('')}</div>`;
        canNext = !!st.mode;
      } else if (cur === 'mods') {
        body = `<h2>چه بخش‌هایی باشد؟</h2><p>هر کدام را که می‌خواهید روشن کنید.</p><div class="onb-list">${Object.entries(M.MODS).map(([k, n]) => `<label class="check"><input type="checkbox" data-o="mod" data-v="${k}" ${st.mods[k] ? 'checked' : ''}> ${n}</label>`).join('')}</div>`;
      } else if (cur.startsWith('t:')) {
        const k = cur.slice(2), [ic, title, text] = TOUR[k];
        body = `<div class="onb-ic">${M.icon(ic)}</div><h2>${title}</h2><p>${text}</p>`;
        skip = '<button class="onb-link" data-o="skip">رد کردن راهنما</button>';
      } else if (cur === 'packs') {
        const ps = M.PACKS.filter(p => !p.only || p.only === 'religious' && mod('prayer'));
        body = `<h2>اولین عادت‌ها رو انتخاب کن</h2><p>پیشنهادها رو باز کن و هر چیزی رو که می‌خوای نگه دار. می‌تونی بدون انتخاب هم ادامه بدی.</p>
          <div class="onb-packs">${ps.map(p => `<details class="onb-pack" ${st.packs[p.id]?.length ? 'open' : ''}><summary><span class="e">${p.icon}</span><b>${p.name}</b><small>${p.text}</small></summary>${p.items.map(([n], i) => `<label class="check"><input type="checkbox" data-o="item" data-p="${p.id}" data-i="${i}" ${packOn(p, i) ? 'checked' : ''}> ${E(n)}</label>`).join('')}</details>`).join('')}</div>`;
        next = 'ادامه';
      } else {
        const n = Object.values(st.packs).reduce((a, v) => a + v.length, 0);
        const suggest=st.fresh && !!st.wantAccount && !M.sync?.state?.();
        body=`<div class="onb-ic ok">${M.icon('check')}</div><h2>${suggest?'ثبت‌هات رو همراهت داشته باش':'همه‌چیز آماده است'}</h2>
          <p>${M.MODES_FA[st.mode||'religious']}${n?' · '+M.fa(n)+' عادت انتخاب‌شده':''}</p>
          ${suggest?`<div class="onb-note"><b>ساخت حساب رو پیشنهاد می‌کنیم</b><br>میزان تغییراتت رو وقتی آنلاین باشی، رمزگذاری و همگام می‌کنه. بعد از همگام‌سازی موفق، روی گوشی یا کامپیوتر دیگه با ورود به حساب ادامه بده. لازم نیست هر بار فایل جابه‌جا کنی.</div>
          <p class="hint">رمزت قابل بازیابی نیست. برای روزی که سرور در دسترس نباشه، گاهی یک نسخهٔ پشتیبان هم نگه دار.</p>`:'<p>از صفحهٔ «امروز» شروع کن. راهنمای کامل در «تنظیمات ← ظاهر و عمومی» در دسترسه.</p>'}`;
        next=suggest?'ساخت حساب و همگام‌سازی':'شروع استفاده';
        if(suggest) skip='<button class="onb-link" data-o="local">ادامه آفلاین روی این دستگاه</button>';
      }
      el.innerHTML = `<div class="onb-card"><span class="onb-step">قدم ${M.fa(st.i+1)} از ${M.fa(list.length)}</span>${body}</div>
        <div class="onb-foot">${dots(list)}<div class="onb-btns">${st.i > 0 ? '<button class="btn" data-o="prev">قبلی</button>' : '<span></span>'}<button class="btn primary" data-o="next" ${canNext ? '' : 'disabled'}>${next}</button></div>${skip}</div>`;
      el.scrollTop=0;
    };

    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-o]'); if (!b) return;
      const a = b.dataset.o, list = steps();
      if (a === 'next') { if (list[st.i] === 'done') return finish(st.fresh && !!st.wantAccount && !M.sync?.state?.()); st.i = Math.min(st.i + 1, list.length - 1); }
      else if (a === 'prev') st.i = Math.max(0, st.i - 1);
      else if (a === 'account') { st.wantAccount = true; st.i = Math.min(st.i + 1, list.length - 1); }
      else if (a === 'mode') setMode(b.dataset.v);
      else if (a === 'skip') st.i = list.indexOf('packs');
      else if (a === 'local') return finish(false);
      else if (a==='login' || a==='restore') {
        close(true); M.render(); M.setSettingsTab?.('account'); M.go('data');
        if(a==='login') M.sync.openLogin();
        else document.querySelector('input[data-d="restore"]')?.click();
        return;
      }
      else return;
      draw();
    });
    el.addEventListener('change', e => {
      const c = e.target.closest('[data-o]'); if (!c) return;
      if (c.dataset.o === 'mod') st.mods[c.dataset.v] = c.checked;
      else if (c.dataset.o === 'item') {
        const arr = st.packs[c.dataset.p] || (st.packs[c.dataset.p] = []), i = Number(c.dataset.i);
        if (c.checked && !arr.includes(i)) arr.push(i); else if (!c.checked) arr.splice(arr.indexOf(i), 1);
      }
    });
    document.addEventListener('keydown', function k(e) { if (st.closed) return document.removeEventListener('keydown', k); if (e.key === 'Escape' && !st.saving) { close(false); document.removeEventListener('keydown', k); } });
    draw();
  };

  /** Data-tab card. */
  M.profileCard = () => `<section class="card"><h3>حالت برنامه</h3>
    <p class="hint">حالت فعلی: <b>${M.modLabel()}</b>. تغییر حالت چیزی را پاک نمی‌کند؛ نمازها فقط بایگانی می‌شوند و با برگشتن به حالت معنوی برمی‌گردند.</p>
    <button class="btn wide" data-prof="open">راهنما و تغییر حالت</button></section>`;
  M.profileEvent = e => { const b = e.target.closest('[data-prof]'); if (!b || e.type !== 'click') return false; M.onboard({ fresh: false }); return true; };
})();
/* MIZAN — qibla, Bayt al-Maqdis and the holy shrines: direction + distance from the prayer-time location, with a live compass. */
(() => {
  const E = M.esc, KEY = 'mizan-qibla', rad = Math.PI / 180;
  // [id, name, subtitle, lat, lng, people]; people = [[label, salam (Arabic), translation, optional hint]] — one entry per person greeted there.
  const REZA_SPECIAL = 'اللّٰهُمَّ صَلِّ عَلَىٰ عَلِيِّ بْنِ مُوسَىٰ الرِّضَا الْمُرْتَضَىٰ الْإِمامِ التَّقِيِّ النَّقِيِّ، وَحُجَّتِكَ عَلَىٰ مَنْ فَوْقَ الْأَرْضِ وَمَنْ تَحْتَ الثَّرَىٰ الصِّدِيقِ الشَّهِيدِ، صَلاةً كَثِيرَةً تامَّةً زاكِيَةً مُتَواصِلَةً مُتَواتِرَةً مُتَرادِفَةً كَأَفْضَلِ مَا صَلَّيْتَ عَلَىٰ أَحَدٍ مِنْ أَوْلِيَائِكَ.';
  const PLACES = [
    ['qibla', 'قبله (کعبه)', 'مکهٔ مکرمه', 21.4225, 39.8262],
    ['quds', 'بیت‌المقدس', 'قبلهٔ اول مسلمانان · مسجد الاقصی', 31.7761, 35.2358],
    ['reza', 'امام رضا (ع)', 'مشهد مقدس', 36.2881, 59.6164, [
      ['سلام ساده', 'السَّلَامُ عَلَيْكَ يَا عَلِيَّ بْنَ مُوسَى الرِّضَا الْمُرْتَضَى', 'سلام بر تو ای علی بن موسی الرضا، ای پسندیدهٔ خدا.'],
      ['سلام مخصوص', REZA_SPECIAL, '', 'مفاتیح الجنان، زیارت دیگری به نقل ابن‌قولویه']]],
    ['hussain', 'امام حسین (ع)', 'کربلای معلی', 32.6164, 44.0325, [['سلام', 'السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللهِ وَ عَلَى الْأَرْوَاحِ الَّتِي حَلَّتْ بِفِنَائِكَ، عَلَيْكَ مِنِّي سَلَامُ اللهِ أَبَداً مَا بَقِيتُ وَ بَقِيَ اللَّيْلُ وَ النَّهَارُ', 'سلام بر تو ای اباعبدالله و بر جان‌هایی که در آستانهٔ تو فرود آمدند؛ سلام خدا از جانب من بر تو باد تا هنگامی که شب و روز باقی است.']]],
    ['masoumeh', 'حضرت معصومه (س)', 'قم', 34.6411, 50.8778, [['سلام', 'السَّلَامُ عَلَيْكِ يَا فَاطِمَةَ بِنْتَ مُوسَى بْنِ جَعْفَرٍ', 'سلام بر تو ای فاطمه، دختر موسی بن جعفر.']]],
    ['ali', 'امام علی (ع)', 'نجف اشرف', 31.9958, 44.3153, [['سلام', 'السَّلَامُ عَلَيْكَ يَا أَمِيرَ الْمُؤْمِنِينَ وَ رَحْمَةُ اللهِ وَ بَرَكَاتُهُ', 'سلام بر تو ای امیر مؤمنان، و رحمت و برکات خدا بر تو باد.']]],
    ['medina', 'مدینهٔ منوره', 'مسجد النبی', 24.4672, 39.6111, [['پیامبر (ص)', 'السَّلَامُ عَلَيْكَ يَا رَسُولَ اللهِ وَ رَحْمَةُ اللهِ وَ بَرَكَاتُهُ', 'سلام بر تو ای رسول خدا، و رحمت و برکات خدا بر تو باد.']]],
    ['baqi', 'ائمهٔ بقیع (ع)', 'قبرستان بقیع، مدینه', 24.4673, 39.6143, [
      ['امام حسن (ع)', 'السَّلَامُ عَلَيْكَ يَا أَبَا مُحَمَّدٍ الْحَسَنَ بْنَ عَلِيٍّ أَيُّهَا الْإِمَامُ الْمُجْتَبَى', 'سلام بر تو ای ابومحمد، حسن بن علی، ای امام مجتبی.'],
      ['امام سجاد (ع)', 'السَّلَامُ عَلَيْكَ يَا عَلِيَّ بْنَ الْحُسَيْنِ زَيْنَ الْعَابِدِينَ', 'سلام بر تو ای علی بن الحسین، زینت عبادت‌کنندگان.'],
      ['امام باقر (ع)', 'السَّلَامُ عَلَيْكَ يَا مُحَمَّدَ بْنَ عَلِيٍّ بَاقِرَ عِلْمِ النَّبِيِّينَ', 'سلام بر تو ای محمد بن علی، شکافندهٔ دانش پیامبران.'],
      ['امام صادق (ع)', 'السَّلَامُ عَلَيْكَ يَا جَعْفَرَ بْنَ مُحَمَّدٍ الصَّادِقَ', 'سلام بر تو ای جعفر بن محمد، ای صادق.'],
      ['ام‌البنین (س)', 'السَّلَامُ عَلَيْكِ يَا أُمَّ الْبَنِينَ', 'سلام بر تو ای ام‌البنین.'],
      ['فاطمه بنت اسد (س)', 'السَّلَامُ عَلَيْكِ يَا فَاطِمَةَ بِنْتَ أَسَدٍ', 'سلام بر تو ای فاطمه، دختر اسد.'],
      ['اهل بقیع', 'السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَ الْمُسْلِمِينَ', 'سلام بر شما ای ساکنان این دیار از مؤمنان و مسلمانان.', 'برای دیگر مدفونان بقیع، از جمله عباس بن عبدالمطلب و ابراهیم فرزند پیامبر.']]],
    ['kazimayn', 'امام کاظم و امام جواد (ع)', 'کاظمین', 33.3797, 44.3394, [
      ['امام کاظم (ع)', 'السَّلَامُ عَلَيْكَ يَا مُوسَى بْنَ جَعْفَرٍ أَيُّهَا الْإِمَامُ الْكَاظِمُ', 'سلام بر تو ای موسی بن جعفر، ای امام کاظم (ع).'],
      ['امام جواد (ع)', 'السَّلَامُ عَلَيْكَ يَا أَبَا جَعْفَرٍ مُحَمَّدَ بْنَ عَلِيٍّ أَيُّهَا الْإِمَامُ الْجَوَادُ', 'سلام بر تو ای ابوجعفر، محمد بن علی، ای امام جواد (ع).']]],
    ['samarra', 'امام هادی و امام عسکری (ع)', 'سامرا', 34.1983, 43.8739, [
      ['امام هادی (ع)', 'السَّلَامُ عَلَيْكَ يَا أَبَا الْحَسَنِ عَلِيَّ بْنَ مُحَمَّدٍ أَيُّهَا الْهَادِي', 'سلام بر تو ای ابوالحسن، علی بن محمد، ای امام هادی (ع).'],
      ['امام عسکری (ع)', 'السَّلَامُ عَلَيْكَ يَا أَبَا مُحَمَّدٍ الْحَسَنَ بْنَ عَلِيٍّ أَيُّهَا الْعَسْكَرِيُّ', 'سلام بر تو ای ابومحمد، حسن بن علی، ای امام عسکری (ع).']]]
  ].map(([id, name, sub, lat, lng, people]) => ({ id, name, sub, lat, lng, people, salam: people?.[0][1], tr: people?.[0][2] }));
  // Shown at first; everything else sits behind «بیشتر» (the selected place is always visible).
  const BASIC = ['qibla', 'reza', 'hussain'];
  let showAll = false;

  /** Initial great-circle bearing (degrees from true north) and distance (km). */
  M.qiblaCalc = (lat, lng, p) => {
    const f1 = lat * rad, f2 = p.lat * rad, dl = (p.lng - lng) * rad;
    const brg = (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / rad + 360) % 360;
    const a = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
    return { bearing: brg, km: 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a))) };
  };
  const WORDS = ['شمال', 'شمال‌شرق', 'شرق', 'جنوب‌شرق', 'جنوب', 'جنوب‌غرب', 'غرب', 'شمال‌غرب'];
  const word = d => WORDS[Math.round(d / 45) % 8];
  const get = () => { try { return localStorage.getItem(KEY) || 'qibla'; } catch { return 'qibla'; } };
  const put = v => { try { localStorage.setItem(KEY, v); } catch {} };

  /* ----- live compass ----- */
  let heading = null, listening = false, smooth = null, aligned = false, current = null, generation = 0, sensorTimer;
  const flat = (a, b, g) => {                 // direction the top of the phone / its back camera points, clockwise from north
    const r = Math.PI / 180, A = a * r, B = b * r, G = g * r;
    if (Math.abs(b) < 45) return (360 - a) % 360;
    const e = -(Math.cos(A) * Math.sin(G) + Math.sin(A) * Math.sin(B) * Math.cos(G)), n = -(Math.sin(A) * Math.sin(G) - Math.cos(A) * Math.sin(B) * Math.cos(G));
    return (Math.atan2(e, n) / r + 360) % 360;
  };
  const onOrient = e => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (typeof e.alpha === 'number' && (e.type === 'deviceorientationabsolute' || e.absolute)) h = flat(e.alpha, e.beta || 0, e.gamma || 0);
    if (!listening || !Number.isFinite(h) || h < 0 || h > 360) return;
    clearTimeout(sensorTimer);
    smooth = smooth == null ? h : (smooth + ((h - smooth + 540) % 360 - 180) * 0.25 + 360) % 360;   // circular low-pass
    heading = smooth;
    paint();
  };
  function paint() {
    const dial = document.getElementById('qdial'), hint = document.getElementById('qlive');
    if (!dial || !current) return;
    dial.style.transform = `rotate(${(-(heading || 0)).toFixed(1)}deg)`;
    if (heading == null) return;
    const diff = Math.abs((current.bearing - heading + 540) % 360 - 180), on = diff < 3;
    dial.closest('.q-wrap').classList.toggle('hit', on);
    if (hint) hint.textContent = on ? '✓ رو به ' + current.name + ' هستید' : `${M.fa(Math.round(diff))}° تا ${current.name}`;
    if (on && !aligned) navigator.vibrate?.(35);
    aligned = on;
  }
  const stop = () => {
    generation++; clearTimeout(sensorTimer); window.removeEventListener('deviceorientationabsolute', onOrient, true); window.removeEventListener('deviceorientation', onOrient, true);
    listening = false; smooth = null; heading = null; aligned = false;
  };
  function compassUI(message) {
    const b = document.querySelector('[data-q="compass"]'), h = document.getElementById('qlive'), dial = document.getElementById('qdial');
    if (b) { b.textContent = listening ? 'غیرفعال‌سازی قطب‌نما' : '🧭 فعال‌سازی قطب‌نما'; b.setAttribute('aria-pressed',String(listening)); }
    if (h && message) h.textContent = message;
    if (!listening && dial) { dial.style.transform = 'rotate(0deg)'; dial.closest('.q-wrap')?.classList.remove('hit'); }
  }
  M.qiblaLeave = stop;
  async function start(ask) {
    stop();
    const request = generation;
    if (typeof DeviceOrientationEvent === 'undefined') return false;
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {          // iPhone: needs a tap
      if (!ask) return false;
      try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return false; } catch { return false; }
    }
    if (request !== generation || M.view !== 'qibla') return false;
    smooth = null; heading = null; aligned = false;
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    listening = true;
    sensorTimer=setTimeout(()=>{
      if(request!==generation || !listening || heading!=null)return;
      stop();
      compassUI('جهتی از حسگر دریافت نشد. مجوز حسگر را بررسی کنید یا جهت عددی را نسبت به شمال بگیرید.');
    },10000);
    return true;
  }

  const dialSvg = brg => {
    const ticks = Array.from({ length: 72 }, (_, i) => { const a = i * 5, big = i % 18 === 0, mid = i % 6 === 0, r1 = 92, r2 = big ? 80 : mid ? 84 : 88; return `<line x1="0" y1="${-r1}" x2="0" y2="${-r2}" transform="rotate(${a})" class="${big ? 'b' : ''}"/>`; }).join('');
    return `<div class="q-wrap"><svg viewBox="-100 -100 200 200" class="q-svg" role="img" aria-label="قطب‌نما">
      <circle r="97" class="q-ring"/><g id="qdial" style="transform:rotate(0deg)"><g class="q-ticks">${ticks}</g>
        <text x="0" y="-70" class="q-north">N</text>
        <g transform="rotate(${brg.toFixed(1)})"><path d="M0 -58 L9 -34 L0 -40 L-9 -34 Z" class="q-needle"/><line x1="0" y1="-40" x2="0" y2="0" class="q-stem"/><circle cx="0" cy="-62" r="4" class="q-dot"/></g></g>
      <path d="M0 -104 L7 -93 L-7 -93 Z" class="q-fixed"/><circle r="3" class="q-hub"/></svg></div>`;
  };

  M.renderQibla = root => {
    const l = M.ptLoc?.();
    if (!l) {
      stop();
      root.innerHTML = `<div class="qibla"><section class="card"><h3>قبله و زیارت</h3><p class="hint">برای نشان دادن جهت، ابتدا مکان خود را انتخاب کنید (همان مکان اوقات نماز).</p><button class="btn primary wide" data-stab="alerts" data-location>انتخاب مکان</button></section><section class="card"><button type="button" class="btn wide" data-go="duas">📖 ادعیه و زیارت‌نامه‌ها</button></section></div>`;
      return;
    }
    const all = PLACES.map(p => ({ ...p, ...M.qiblaCalc(l.lat, l.lng, p) })), duasCard = '<section class="card"><button type="button" class="btn wide" data-go="duas">📖 ادعیه و زیارت‌نامه‌ها</button></section>';
    let sel = all.find(p => p.id === get()) || all[0];
    current = sel;
    root.innerHTML = `<div class="qibla">
      <section class="card q-head"><h3>قبله و زیارت</h3><p class="hint">از «${E(l.name || 'مکان من')}»</p>
        <div class="q-chips${showAll ? ' all' : ''}" role="tablist">${all.filter(p => showAll || BASIC.includes(p.id) || p.id === sel.id).map(p => `<button class="q-chip ${p.id === sel.id ? 'on' : ''}" role="tab" data-q="${p.id}">${E(p.name)}</button>`).join('')}</div>
        <button type="button" class="q-more" data-q="more" aria-expanded="${showAll}">${showAll ? 'کمتر ▴' : 'بیشتر ▾'}</button></section>
      <section class="card q-main">${dialSvg(sel.bearing)}
        <div class="q-info"><b>${E(sel.name)}</b><small>${E(sel.sub)}</small>
          <div class="q-nums"><span><small>جهت</small><b>${M.fa(Math.round(sel.bearing))}°</b><i>${word(sel.bearing)}</i></span><span><small>فاصله</small><b>${M.fa(Math.round(sel.km).toLocaleString('en-US'))}</b><i>کیلومتر</i></span></div></div>
        <p class="q-live" id="qlive" aria-live="polite">${typeof DeviceOrientationEvent === 'undefined' ? 'قطب‌نما در این دستگاه نیست؛ جهت را با زاویهٔ بالا نسبت به شمال بگیرید.' : 'برای زنده شدن عقربه، قطب‌نما را فعال کنید.'}</p>
        <div class="row"><button class="btn primary" data-q="compass" aria-pressed="${listening}">${listening ? 'غیرفعال‌سازی قطب‌نما' : '🧭 فعال‌سازی قطب‌نما'}</button>${sel.salam ? '<button class="btn" data-q="salam">🤲 سلام</button>' : ''}</div>
        <p class="hint">گوشی را صاف و دور از فلز و آهنربا نگه دارید؛ اگر عقربه می‌پرد، آن را چند بار به شکل ۸ بچرخانید. دقت قطب‌نمای گوشی محدود است و برای نماز، جهت عددی را هم با نشانه‌های محل مقایسه کنید.</p></section>${duasCard}</div>`;
    if (listening) { compassUI('در انتظار حسگر قطب‌نما…'); paint(); }
  };

  M.qiblaEvents = {
    async click(e) {
      const b = e.target.closest('[data-q]');
      if (!b) return;
      const k = b.dataset.q, l = M.ptLoc?.();
      if (k === 'compass') {
        if (listening) { stop(); compassUI('قطب‌نما غیرفعال است؛ جهت عددی را استفاده کنید.'); return; }
        b.disabled = true;
        const ok = await start(true); b.disabled = false;
        if (M.view === 'qibla') compassUI(ok ? 'در انتظار حسگر قطب‌نما… گوشی را کمی حرکت دهید.' : 'اجازه یا حسگر قطب‌نما در دسترس نیست؛ جهت عددی را استفاده کنید.');
      } else if (k === 'more') { showAll = !showAll; M.render();
      } else if (k === 'salam') {
        const p = PLACES.find(x => x.id === get());
        const body = x => `<p class="q-ar" lang="ar" dir="rtl">${E(x[1])}</p>${x[2] ? `<p>${E(x[2])}</p>` : ''}<p class="hint">${E(x[3] || 'برای زیارت کامل از متن‌های معتبر استفاده کنید.')}</p>`;
        if (p?.people?.length > 1) {
          M.sheet('سلام به ' + p.name, `<div class="row q-salam-tabs">${p.people.map((x, n) => `<button class="btn ${n ? '' : 'primary'}" data-salam="${n}">${E(x[0])}</button>`).join('')}</div><div data-salam-body>${body(p.people[0])}</div>`, root => {
            root.addEventListener('click', e => {
              const b = e.target.closest('[data-salam]'); if (!b) return;
              root.querySelectorAll('[data-salam]').forEach(x => x.classList.toggle('primary', x === b));
              root.querySelector('[data-salam-body]').innerHTML = body(p.people[+b.dataset.salam]);
            });
          });
        } else if (p?.people) M.sheet('سلام به ' + p.name, body(p.people[0]));
      } else if (l) { put(k); M.render(); }
    }
  };
})();
/* MIZAN — Quran reader: Arabic text only. quran.json (CC BY-SA 4.0, Uthmani text from the Noble Quran Encyclopedia via the quran-json package) and the
 * Amiri Quran font are loaded the first time the tool is opened and kept for offline use by the service worker. Bookmarks, the last position and the khatm
 * plan travel with the account settings (end-to-end encrypted sync, newest settings win); text size, line spacing and the reading background stay on the
 * device like the other display settings. The 604-page table (Madinah mushaf layout) is derived from quran-meta (MIT). */
(() => {
  const E = M.esc, KEY = 'mizan-quran';
  const NAMES = ['فاتحه', 'بقره', 'آل‌عمران', 'نساء', 'مائده', 'انعام', 'اعراف', 'انفال', 'توبه', 'یونس', 'هود', 'یوسف', 'رعد', 'ابراهیم', 'حجر', 'نحل', 'اسراء', 'کهف', 'مریم', 'طه',
    'انبیاء', 'حج', 'مؤمنون', 'نور', 'فرقان', 'شعراء', 'نمل', 'قصص', 'عنکبوت', 'روم', 'لقمان', 'سجده', 'احزاب', 'سبأ', 'فاطر', 'یس', 'صافات', 'ص', 'زمر', 'غافر',
    'فصلت', 'شوری', 'زخرف', 'دخان', 'جاثیه', 'احقاف', 'محمد', 'فتح', 'حجرات', 'ق', 'ذاریات', 'طور', 'نجم', 'قمر', 'رحمن', 'واقعه', 'حدید', 'مجادله', 'حشر', 'ممتحنه',
    'صف', 'جمعه', 'منافقون', 'تغابن', 'طلاق', 'تحریم', 'ملک', 'قلم', 'حاقه', 'معارج', 'نوح', 'جن', 'مزمل', 'مدثر', 'قیامت', 'انسان', 'مرسلات', 'نبأ', 'نازعات', 'عبس',
    'تکویر', 'انفطار', 'مطففین', 'انشقاق', 'بروج', 'طارق', 'اعلی', 'غاشیه', 'فجر', 'بلد', 'شمس', 'لیل', 'ضحی', 'شرح', 'تین', 'علق', 'قدر', 'بینه', 'زلزله', 'عادیات',
    'قارعه', 'تکاثر', 'عصر', 'همزه', 'فیل', 'قریش', 'ماعون', 'کوثر', 'کافرون', 'نصر', 'مسد', 'اخلاص', 'فلق', 'ناس'];
  /* Where each juz' (para) starts: [surah, ayah]. */
  const JUZ = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21],
    [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
  /* First ayah of each of the 604 pages, "surah:ayah". */
  const PAGES = '1:1,2:1,2:6,2:17,2:25,2:30,2:38,2:49,2:58,2:62,2:70,2:77,2:84,2:89,2:94,2:102,2:106,2:113,2:120,2:127,2:135,2:142,2:146,2:154,2:164,2:170,2:177,2:182,2:187,2:191,2:197,2:203,2:211,2:216,2:220,2:225,2:231,2:234,2:238,2:246,2:249,2:253,2:257,2:260,2:265,2:270,2:275,2:282,2:283,3:1,3:10,3:16,3:23,3:30,3:38,3:46,3:53,3:62,3:71,3:78,3:84,3:92,3:101,3:109,3:116,3:122,3:133,3:141,3:149,3:154,3:158,3:166,3:174,3:181,3:187,3:195,4:1,4:7,4:12,4:15,4:20,4:24,4:27,4:34,4:38,4:45,4:52,4:60,4:66,4:75,4:80,4:87,4:92,4:95,4:102,4:106,4:114,4:122,4:128,4:135,4:141,4:148,4:155,4:163,4:171,4:176,5:3,5:6,5:10,5:14,5:18,5:24,5:32,5:37,5:42,5:46,5:51,5:58,5:65,5:71,5:77,5:83,5:90,5:96,5:104,5:109,5:114,6:1,6:9,6:19,6:28,6:36,6:45,6:53,6:60,6:69,6:74,6:82,6:91,6:95,6:102,6:111,6:119,6:125,6:132,6:138,6:143,6:147,6:152,6:158,7:1,7:12,7:23,7:31,7:38,7:44,7:52,7:58,7:68,7:74,7:82,7:88,7:96,7:105,7:121,7:131,7:138,7:144,7:150,7:156,7:160,7:164,7:171,7:179,7:188,7:196,8:1,8:9,8:17,8:26,8:34,8:41,8:46,8:53,8:62,8:70,9:1,9:7,9:14,9:21,9:27,9:32,9:37,9:41,9:48,9:55,9:62,9:69,9:73,9:80,9:87,9:94,9:100,9:107,9:112,9:118,9:123,10:1,10:7,10:15,10:21,10:26,10:34,10:43,10:54,10:62,10:71,10:79,10:89,10:98,10:107,11:6,11:13,11:20,11:29,11:38,11:46,11:54,11:63,11:72,11:82,11:89,11:98,11:109,11:118,12:5,12:15,12:23,12:31,12:38,12:44,12:53,12:64,12:70,12:79,12:87,12:96,12:104,13:1,13:6,13:14,13:19,13:29,13:35,13:43,14:6,14:11,14:19,14:25,14:34,14:43,15:1,15:16,15:32,15:52,15:71,15:91,16:7,16:15,16:27,16:35,16:43,16:55,16:65,16:73,16:80,16:88,16:94,16:103,16:111,16:119,17:1,17:8,17:18,17:28,17:39,17:50,17:59,17:67,17:76,17:87,17:97,17:105,18:5,18:16,18:21,18:28,18:35,18:46,18:54,18:62,18:75,18:84,18:98,19:1,19:12,19:26,19:39,19:52,19:65,19:77,19:96,20:13,20:38,20:52,20:65,20:77,20:88,20:99,20:114,20:126,21:1,21:11,21:25,21:36,21:45,21:58,21:73,21:82,21:91,21:102,22:1,22:6,22:16,22:24,22:31,22:39,22:47,22:56,22:65,22:73,23:1,23:18,23:28,23:43,23:60,23:75,23:90,23:105,24:1,24:11,24:21,24:28,24:32,24:37,24:44,24:54,24:59,24:62,25:3,25:12,25:21,25:33,25:44,25:56,25:68,26:1,26:20,26:40,26:61,26:84,26:112,26:137,26:160,26:184,26:207,27:1,27:14,27:23,27:36,27:45,27:56,27:64,27:77,27:89,28:6,28:14,28:22,28:29,28:36,28:44,28:51,28:60,28:71,28:78,28:85,29:7,29:15,29:24,29:31,29:39,29:46,29:53,29:64,30:6,30:16,30:25,30:33,30:42,30:51,31:1,31:12,31:20,31:29,32:1,32:12,32:21,33:1,33:7,33:16,33:23,33:31,33:36,33:44,33:51,33:55,33:63,34:1,34:8,34:15,34:23,34:32,34:40,34:49,35:4,35:12,35:19,35:31,35:39,35:45,36:13,36:28,36:41,36:55,36:71,37:1,37:25,37:52,37:77,37:103,37:127,37:154,38:1,38:17,38:27,38:43,38:62,38:84,39:6,39:11,39:22,39:32,39:41,39:48,39:57,39:68,39:75,40:8,40:17,40:26,40:34,40:41,40:50,40:59,40:67,40:78,41:1,41:12,41:21,41:30,41:39,41:47,42:1,42:11,42:16,42:23,42:32,42:45,42:52,43:11,43:23,43:34,43:48,43:61,43:74,44:1,44:19,44:40,45:1,45:14,45:23,45:33,46:6,46:15,46:21,46:29,47:1,47:12,47:20,47:30,48:1,48:10,48:16,48:24,48:29,49:5,49:12,50:1,50:16,50:36,51:7,51:31,51:52,52:15,52:32,53:1,53:27,53:45,54:7,54:28,54:50,55:17,55:41,55:68,56:17,56:51,56:77,57:4,57:12,57:19,57:25,58:1,58:7,58:12,58:22,59:4,59:10,59:17,60:1,60:6,60:12,61:6,62:1,62:9,63:5,64:1,64:10,65:1,65:6,66:1,66:8,67:1,67:13,67:27,68:16,68:43,69:9,69:35,70:11,70:40,71:11,72:1,72:14,73:1,73:20,74:18,74:48,75:20,76:6,76:26,77:20,78:1,78:31,79:16,80:1,81:1,82:1,83:7,83:35,85:1,86:1,87:16,89:1,89:24,91:1,92:15,95:1,97:1,98:8,100:10,103:1,106:1,109:1,112:1'.split(',').map(x => x.split(':').map(Number));
  const PKEY = PAGES.map(([s, a]) => s * 1000 + a);
  const PSTART = new Map(PKEY.map((k, i) => [k, i + 1]));
  /* The four obligatory prostration ayahs (32:15, 41:38, 53:62, 96:19). */
  const SAJDA = new Set(['32:15', '41:38', '53:62', '96:19']);
  const BISMILLAH = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  /* Letters only: drop vowel marks, Quranic annotation signs and tatweel, and fold the letter variants people type differently. */
  const norm = t => String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2\u0640\u200C\u200D]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/[ىیي]/g, 'ي').replace(/[ةه]/g, 'ه').replace(/[ک]/g, 'ك').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
  const juzOf = (s, a) => { let j = 0; JUZ.forEach(([js, ja], i) => { if (js < s || (js === s && ja <= a)) j = i + 1; }); return j; };
  const pageOf = (s, a) => { const k = s * 1000 + a; let lo = 0, hi = 603; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (PKEY[m] <= k) lo = m; else hi = m - 1; } return lo + 1; };
  const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  /* Khatm plan: days, start (YYYY-MM-DD), base (page the plan began on), at ([surah, ayah] reached). Day N must end on page base-1+ceil(total*N/days). */
  const planStatus = (p, today, at) => {
    const base = Math.min(604, Math.max(1, p.base || 1)), total = 604 - base + 1, cur = pageOf(at[0], at[1]);
    const done = at[0] === 114 && at[1] >= 6, elapsed = dayDiff(p.start, today) + 1, day = Math.min(p.days, Math.max(1, elapsed));
    const target = base - 1 + Math.ceil(total * day / p.days);
    return { done, day, target, cur, late: elapsed > p.days, pct: done ? 100 : Math.max(0, Math.min(99, Math.floor((cur - base) / total * 100))), left: done ? 0 : Math.max(0, target - cur + 1) };
  };
  M.quranNorm = norm; M.quranJuzOf = juzOf; M.quranNames = NAMES; M.quranJuz = JUZ; M.quranPageOf = pageOf; M.quranPages = PAGES; M.quranSajda = SAJDA; M.quranPlan = planStatus;

  let data = null, pending = null, index = null, trData = null, trPending = null;
  const ui = { tab: 'surah', s: 0, focus: 0, q: '', failed: false };
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const SYNCED = ['marks', 'last', 'plan'];
  let flushT = 0, dirty = false;
  const flush = () => { clearTimeout(flushT); if (dirty) { dirty = false; M.saveConfig?.(); } };
  /* Synced values live in the account settings (saved a few seconds after the last change); a local copy is the fallback and the offline mirror. */
  const save = patch => {
    const cfg = M.state?.config?.settings, j = read();
    if (cfg && typeof cfg === 'object' && SYNCED.some(k => k in patch)) {
      const mine = {}; SYNCED.forEach(k => { if (k in patch) mine[k] = patch[k]; });
      cfg.quran = { marks: j.marks, last: j.last, plan: j.plan, ...(cfg.quran && typeof cfg.quran === 'object' ? cfg.quran : {}), ...mine };
      dirty = true; clearTimeout(flushT); flushT = setTimeout(flush, 4000);
    }
    try { localStorage.setItem(KEY, JSON.stringify({ ...j, ...patch })); } catch { /* private mode: keeps working for this visit */ }
  };
  document.addEventListener?.('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  const LH = { tight: 2, normal: 2.35, loose: 2.8 }, THEMES = ['auto', 'paper', 'night'];
  const state = () => {
    const j = read(), c = M.state?.config?.settings?.quran, src = c && typeof c === 'object' ? c : j;
    const ok = (s, a) => Number.isInteger(s) && Number.isInteger(a) && s >= 1 && s <= 114 && a >= 1 && (!data || a <= data.s[s - 1][2].length);
    const p = src.plan, plan = p && typeof p === 'object' && Number.isInteger(p.days) && p.days >= 1 && p.days <= 365 && /^\d{4}-\d\d-\d\d$/.test(p.start) && Number.isInteger(p.base) && p.base >= 1 && p.base <= 604
      && Array.isArray(p.at) && ok(p.at[0], p.at[1]) ? p : null;
    return { last: src.last && ok(src.last.s, src.last.a) ? src.last : null,
      marks: (Array.isArray(src.marks) ? src.marks : []).filter(m => Array.isArray(m) && ok(m[0], m[1])).slice(0, 300), plan,
      size: Number.isInteger(j.size) && j.size >= 80 && j.size <= 200 ? j.size : 120, lh: LH[j.lh] ? j.lh : 'normal', theme: THEMES.includes(j.theme) ? j.theme : 'auto', tr: j.tr === true };
  };
  const load = () => pending || (pending = fetch('quran.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(d => {
    if (!d || !Array.isArray(d.s) || d.s.length !== 114) throw new Error('bad data');
    data = d; return d;
  }).catch(e => { pending = null; throw e; }));
  /* Persian translation (Khorramshahi), loaded only when switched on; same cache-first offline handling as the Arabic text. */
  const loadTr = () => trPending || (trPending = fetch('fa-khorramshahi.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(d => {
    if (!d || !Array.isArray(d.t) || d.t.length !== 114 || d.t.some((r, i) => !Array.isArray(r) || (data && r.length !== data.s[i][2].length))) throw new Error('bad translation');
    trData = d.t; return d.t;
  }).catch(e => { trPending = null; throw e; }));
  const trOn = () => !!trData && state().tr;
  const searchIndex = () => index || (index = data.s.flatMap((c, i) => c[2].map((t, j) => [i + 1, j + 1, norm(t)])));

  const head = () => `<header class="page-head"><div><h1>قرآن</h1><p>متن عربی کامل، بدون نیاز به اینترنت</p></div></header>`;
  const credit = `<p class="hint q-credit">ترجمهٔ فارسی (اختیاری): بهاءالدین خرمشاهی، از پروژهٔ Tanzil · متن: quran-json (مجوز CC BY-SA 4.0)، برگرفته از دانشنامهٔ قرآن · فونت: Amiri Quran (مجوز OFL) · صفحه‌بندی: quran-meta (MIT)</p>`;
  const rowHtml = (s, a) => {
    const c = data.s[s - 1];
    return `<button type="button" class="q-row" data-qr="open" data-s="${s}" data-a="${a || 1}"><span class="q-n">${M.fa(s)}</span><span class="q-t"><b>${E(NAMES[s - 1])}${a ? ` · آیهٔ ${M.fa(a)}` : ''}</b><small>${M.fa(c[2].length)} آیه · ${c[1] === 'meccan' ? 'مکی' : 'مدنی'}</small></span><span class="q-an" lang="ar">${E(c[0])}</span></button>`;
  };
  const results = () => {
    const q = norm(ui.q);
    if (q.length < 2) return '<p class="hint">حداقل دو حرف بنویس. نیازی به اعراب نیست؛ مثلاً «الرحمن».</p>';
    const hits = [];
    for (const [s, a, t] of searchIndex()) { if (t.includes(q)) { hits.push([s, a]); if (hits.length >= 60) break; } }
    if (!hits.length) return '<p class="hint">نتیجه‌ای پیدا نشد.</p>';
    return hits.map(([s, a]) => `<button type="button" class="q-row q-hit" data-qr="open" data-s="${s}" data-a="${a}"><span class="q-n">${M.fa(s)}:${M.fa(a)}</span><span class="q-t"><b>${E(NAMES[s - 1])} · آیهٔ ${M.fa(a)}</b></span><span class="q-an q-snip" lang="ar">${E(data.s[s - 1][2][a - 1])}</span></button>`).join('')
      + (hits.length >= 60 ? '<p class="hint">فقط ۶۰ نتیجهٔ اول نشان داده شد؛ عبارت دقیق‌تری بنویس.</p>' : '');
  };
  const planHtml = st => {
    const p = st.plan;
    if (!p) return `<section class="card q-plan"><div class="row q-plan-row"><div><b>برنامهٔ ختم</b><p class="hint">قرآن را در چند روز تمام کن؛ پیشرفتت خودکار ثبت می‌شود.</p></div><button type="button" class="btn" data-qr="plan">شروع برنامه</button></div></section>`;
    const r = planStatus(p, M.todayKey(), p.at);
    const line = r.done ? 'ختم کامل شد. قبول باشد 🎉' : r.left === 0 ? 'امروز به هدفت رسیده‌ای ✓' : `${M.fa(r.left)} صفحه تا هدف امروز مانده${r.late ? ' (مهلت برنامه گذشته است)' : ''}`;
    return `<section class="card q-plan"><div class="row q-plan-row"><b>ختم ${M.fa(p.days)} روزه</b><span class="hint">${r.done ? '' : `روز ${M.fa(r.day)} از ${M.fa(p.days)} · `}صفحهٔ ${M.fa(r.cur)} از ۶۰۴</span></div>
      <div class="q-prog" role="progressbar" aria-label="پیشرفت ختم" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.pct}"><i style="width:${r.pct}%"></i></div>
      <p class="q-plan-t">${M.fa(r.pct)}٪ · ${line}</p>
      <div class="row">${r.done ? '' : `<button type="button" class="btn primary" data-qr="open" data-s="${p.at[0]}" data-a="${p.at[1]}">ادامهٔ برنامه</button>`}<button type="button" class="btn" data-qr="plan">${r.done ? 'برنامهٔ تازه' : 'تغییر'}</button></div></section>`;
  };
  const listHtml = () => {
    const st = state();
    const tabs = [['surah', 'سوره‌ها'], ['juz', 'جزءها'], ['page', 'صفحه'], ['search', 'جست‌وجو'], ['marks', 'نشانه‌ها']];
    let body;
    if (ui.tab === 'juz') body = JUZ.map(([s, a], i) => `<button type="button" class="q-row" data-qr="open" data-s="${s}" data-a="${a}"><span class="q-n">${M.fa(i + 1)}</span><span class="q-t"><b>جزء ${M.fa(i + 1)}</b><small>از سورهٔ ${E(NAMES[s - 1])}، آیهٔ ${M.fa(a)}</small></span></button>`).join('');
    else if (ui.tab === 'page') body = `<label class="field"><span>رفتن به صفحه (۱ تا ۶۰۴، چاپ مدینه)</span><div class="row"><input class="input" data-qr="page" type="number" inputmode="numeric" min="1" max="604" placeholder="مثلاً ۵۰۰" aria-label="شمارهٔ صفحه"><button type="button" class="btn primary" data-qr="gopage">برو</button></div></label>${st.last ? `<p class="hint">آخرین جایی که خواندی صفحهٔ ${M.fa(pageOf(st.last.s, st.last.a))} بود.</p>` : ''}`;
    else if (ui.tab === 'search') body = `<label class="field"><span>جست‌وجو در متن قرآن</span><input class="input" data-qr="search" type="search" dir="rtl" lang="ar" autocomplete="off" value="${E(ui.q)}" placeholder="مثلاً الرحمن"></label><div data-qr-results>${results()}</div>`;
    else if (ui.tab === 'marks') body = st.marks.length ? st.marks.map(([s, a]) => `<div class="q-mark"><button type="button" class="q-row q-hit" data-qr="open" data-s="${s}" data-a="${a}"><span class="q-n">${M.fa(s)}:${M.fa(a)}</span><span class="q-t"><b>${E(NAMES[s - 1])} · آیهٔ ${M.fa(a)}</b></span><span class="q-an q-snip" lang="ar">${E(data.s[s - 1][2][a - 1])}</span></button><button type="button" class="icon-btn" data-qr="unmark" data-s="${s}" data-a="${a}" aria-label="برداشتن نشانهٔ ${E(NAMES[s - 1])} آیهٔ ${M.fa(a)}">${M.icon('trash')}</button></div>`).join('')
      : '<p class="hint">هنوز نشانه‌ای نداری. هنگام خواندن، روی شمارهٔ آیه بزن و «نشانه‌گذاری» را انتخاب کن.</p>';
    else body = `<label class="field"><span>یافتن سوره (نام یا شماره)</span><input class="input" data-qr="filter" autocomplete="off" placeholder="مثلاً بقره یا ۱۸"></label><div class="q-rows" data-qr-rows>${data.s.map((_, i) => rowHtml(i + 1)).join('')}</div>`;
    return `${head()}
      ${st.last ? `<section class="card q-resume"><button type="button" class="btn primary wide" data-qr="open" data-s="${st.last.s}" data-a="${st.last.a}">ادامه از سورهٔ ${E(NAMES[st.last.s - 1])}، آیهٔ ${M.fa(st.last.a)}</button></section>` : ''}
      ${planHtml(st)}
      <nav class="stabs q-tabs" aria-label="بخش‌های قرآن">${tabs.map(([id, n]) => `<button type="button" data-qr="tab" data-t="${id}" class="${id === ui.tab ? 'on' : ''}" aria-current="${id === ui.tab ? 'page' : 'false'}">${n}</button>`).join('')}</nav>
      <section class="card q-list">${body}</section>${credit}`;
  };
  const QIC = { play: '<path d="M8 5v14l11-7z"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', back: '<path d="m9 5 7 7-7 7"/>' };
  const qic = k => `<svg viewBox="0 0 24 24" class="ic d-ic" aria-hidden="true" fill="${k === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${QIC[k]}</svg>`;
  const whereText = (s, a) => `صفحهٔ ${M.fa(pageOf(s, a))} · جزء ${M.fa(juzOf(s, a))}`;
  const readHtml = () => {
    const st = state(), c = data.s[ui.s - 1], n = c[2].length, marks = new Set(st.marks.filter(m => m[0] === ui.s).map(m => m[1]));
    const tr = st.tr && trData ? trData[ui.s - 1] : null;
    const one = (t, i) => {
      const pg = PSTART.get(ui.s * 1000 + i + 1);
      return `${pg ? `<span class="q-pg">صفحهٔ ${M.fa(pg)}</span>` : ''}<span class="qv" data-a="${i + 1}">${E(t)}</span> <button type="button" class="qn ${marks.has(i + 1) ? 'on' : ''}" data-qr="ayah" data-a="${i + 1}" aria-label="آیهٔ ${M.fa(i + 1)}${marks.has(i + 1) ? '، نشانه‌دار' : ''}">﴿${ar(i + 1)}﴾</button>${SAJDA.has(ui.s + ':' + (i + 1)) ? ' <span class="q-sj">۩ سجدهٔ واجب</span>' : ''} `;
    };
    const body = tr ? c[2].map((t, i) => `<div class="q-ayah"><div class="q-text" lang="ar" dir="rtl">${one(t, i)}</div><p class="q-tr" lang="fa" dir="rtl">${E(tr[i])}</p></div>`).join('')
      : `<div class="q-text" lang="ar" dir="rtl">${c[2].map(one).join('')}</div>`;
    return `<div class="q-reader" data-qt="${st.theme}" style="--q-size:${st.size}%;--q-lh:${LH[st.lh]}">
      <header class="q-bar d-bar"><button type="button" class="d-ib" data-qr="back" aria-label="بازگشت به فهرست">${qic('back')}</button><span class="q-where d-jump" aria-live="off" data-qr-where>${whereText(ui.s, Math.max(1, ui.focus || 1))}</span><button type="button" class="d-ib" data-autoscroll aria-label="پیمایش خودکار">${qic('play')}</button><button type="button" class="d-ib" data-qr="view" aria-label="تنظیمات نمایش">${qic('gear')}</button></header>
      <div class="d-prog" aria-hidden="true"><i style="width:${Math.round(Math.max(1, ui.focus || 1) / n * 100)}%"></i></div>
      <section class="card q-sura"><h1 class="q-title" lang="ar">سورة ${E(c[0])}</h1><p class="hint">${E(NAMES[ui.s - 1])} · ${M.fa(n)} آیه · ${c[1] === 'meccan' ? 'مکی' : 'مدنی'} · جزء ${M.fa(juzOf(ui.s, 1))}</p>
        ${ui.s !== 1 && ui.s !== 9 ? `<p class="q-text q-bism" lang="ar" dir="rtl">${E(BISMILLAH)}</p>` : ''}
        ${body}${tr ? '<p class="hint q-trcredit">ترجمه: بهاءالدین خرمشاهی (از پروژهٔ Tanzil). عبارت‌های داخل [ ] توضیح خود مترجم است.</p>' : ''}</section>
      <nav class="row q-next">${ui.s > 1 ? `<button type="button" class="btn" data-qr="open" data-s="${ui.s - 1}" data-a="1">${M.icon('right')} ${E(NAMES[ui.s - 2])}</button>` : ''}${ui.s < 114 ? `<button type="button" class="btn" data-qr="open" data-s="${ui.s + 1}" data-a="1">${E(NAMES[ui.s])} ${M.icon('left')}</button>` : ''}</nav>
    </div>`;
  };

  let watch = null, timer = 0;
  const firstVisible = () => [...document.querySelectorAll('.q-text .qn')].find(b => b.getBoundingClientRect().bottom > 70);
  /* Reading progress: the plan moves forward only for ordinary reading (at most 8 pages ahead); jumping elsewhere never counts as reading. */
  const advance = (a, bottom) => {
    const st = state(), patch = { last: { s: ui.s, a } };
    if (st.plan) {
      const reach = bottom ? data.s[ui.s - 1][2].length : a, at = st.plan.at;
      if (ui.s * 1000 + reach > at[0] * 1000 + at[1] && pageOf(ui.s, reach) - pageOf(at[0], at[1]) <= 8) patch.plan = { ...st.plan, at: [ui.s, reach] };
    }
    save(patch);
  };
  const track = () => {
    if (watch) return;
    watch = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (M.view !== 'quran' || !ui.s || !data) return;
        const marker = firstVisible();
        if (!marker) return;
        const a = +marker.dataset.a, bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
        const w = document.querySelector('[data-qr-where]'); if (w) w.textContent = whereText(ui.s, a);
        const pr = document.querySelector('.d-prog i'); if (pr) pr.style.width = Math.round(a / data.s[ui.s - 1][2].length * 100) + '%';
        advance(a, bottom);
      }, 350);
    };
    window.addEventListener('scroll', watch, { passive: true });
  };
  M.quranLeave = () => { if (M.view === 'quran') M.autoScroll?.stop(); if (watch) { window.removeEventListener('scroll', watch); watch = null; } clearTimeout(timer); flush(); };
  M.quranOpen = (s, a = 1) => {
    s = +s; a = +a;
    if (!(s >= 1 && s <= 114 && a >= 1 && a <= 286)) return;
    ui.s = s; ui.focus = a; save({ last: { s, a } }); M.go('quran');
  };

  M.renderQuran = root => {
    if (!data) {
      root.innerHTML = `<div class="quran">${head()}<section class="card">${ui.failed
        ? '<p>بارگذاری متن قرآن ممکن نشد. برای بار اول به اینترنت نیاز است؛ بعد از آن بدون اینترنت هم کار می‌کند.</p><button type="button" class="btn primary" data-qr="retry">تلاش دوباره</button>'
        : '<p role="status">در حال بارگذاری متن قرآن…</p>'}</section></div>`;
      if (!ui.failed) load().then(() => { if (M.view === 'quran') M.render(); }, () => { ui.failed = true; if (M.view === 'quran') M.render(); });
      return;
    }
    if (ui.s && ui.focus > data.s[ui.s - 1][2].length) ui.focus = 1;
    if (ui.s && state().tr && !trData && !ui.trFailed) loadTr().then(() => { if (M.view === 'quran' && ui.s) { const l = state().last; ui.focus = ui.focus || (l && l.s === ui.s ? l.a : 0); M.render(); } }, () => { ui.trFailed = true; M.toast('ترجمه بارگذاری نشد؛ برای بار اول به اینترنت نیاز است.'); });
    root.innerHTML = `<div class="quran">${ui.s ? readHtml() : listHtml()}</div>`;
    if (ui.s) {
      track();
      const a = ui.focus; ui.focus = 0;
      const el = a > 1 && root.querySelector(`.qv[data-a="${a}"]`);
      if (el) { el.classList.add('hit'); el.scrollIntoView({ block: 'start' }); } else window.scrollTo(0, 0);
    }
  };

  const wrap = (x, text, max) => {
    const lines = []; let line = '';
    for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (line && x.measureText(t).width > max) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    return lines;
  };
  /** Ayah card as a 1080×1350 PNG: shared through the system sheet when possible, otherwise downloaded. */
  const shareImage = async (s, a) => {
    const text = data.s[s - 1][2][a - 1];
    if (text.length > 480) { M.toast('این آیه برای تصویر زیادی طولانی است.'); return; }
    try { await document.fonts.load('64px "Amiri Quran"'); } catch { /* falls back to a system Arabic font */ }
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0f2a2e'); g.addColorStop(1, '#0a1418'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#d9b45a'; x.lineWidth = 6; x.strokeRect(40, 40, W - 80, H - 80); x.lineWidth = 2; x.strokeRect(58, 58, W - 116, H - 116);
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f5efe0';
    const full = `${text} ﴿${ar(a)}﴾`; let px = text.length > 300 ? 44 : text.length > 160 ? 54 : 66, lines;
    for (;;) { x.font = `${px}px "Amiri Quran", serif`; lines = wrap(x, full, W - 240); if (lines.length * px * 1.9 <= H - 520 || px <= 28) break; px -= 4; }
    const lh = px * 1.9, top = 150 + (H - 500 - lines.length * lh) / 2 + lh / 2;
    lines.forEach((l, i) => x.fillText(l, W / 2, top + i * lh));
    const sans = getComputedStyle(document.body).fontFamily || 'sans-serif';
    x.fillStyle = '#d9b45a'; x.font = `36px ${sans}`; x.fillText(`قرآن، سورهٔ ${NAMES[s - 1]}، آیهٔ ${M.fa(a)}`, W / 2, H - 200);
    x.fillStyle = '#8fa3a8'; x.font = `28px ${sans}`; x.fillText('میزان', W / 2, H - 130);
    await exportReadingCard(cv,`quran-${s}-${a}.png`);
  };

  // Lay out long bilingual cards by content height, using the same PNG export as an ayah.
  M.duaImage = async (text,title,fa,id) => {
    try { await document.fonts.load('54px "Amiri Quran"'); } catch { /* use the fallback */ }
    const cv = document.createElement('canvas'), x = cv.getContext('2d');
    const sans = getComputedStyle(document.body).fontFamily || 'sans-serif';
    const arabic = '54px "Amiri Quran", serif', persian = '38px '+sans;
    x.font = arabic;
    const arLines = wrap(x,text,900);
    x.font = persian;
    const faLines = fa ? wrap(x,fa,900) : [];
    const body = arLines.length*104 + (fa ? 66 + faLines.length*72 : 0);
    cv.width=1080;cv.height=Math.max(1080,body+388);
    const h=cv.height, g=x.createLinearGradient(0,0,1080,h);
    g.addColorStop(0,'#103439');g.addColorStop(1,'#0a1418');
    x.fillStyle=g;x.fillRect(0,0,1080,h);
    x.strokeStyle='#cfae60';x.lineWidth=3;x.strokeRect(38,38,1004,h-76);
    x.direction='rtl';x.textAlign='center';x.textBaseline='middle';
    x.font='36px '+sans;x.fillStyle='#edcc83';x.fillText(title,540,119,900);
    let y=(h-body)/2;
    x.font=arabic;x.fillStyle='#fff7e6';
    for (const l of arLines) {x.fillText(l,540,y+46,910);y+=104;}
    if(fa) {
      x.fillStyle='#cfae60';x.fillRect(454,y+28,172,3);y+=66;
      x.font=persian;x.fillStyle='#ceebed';
      for(const l of faLines){x.fillText(l,540,y+36,910);y+=72;}
    }
    x.fillStyle='#edcc83';x.font='30px '+sans;
    x.fillText('مفاتیح‌الجنان · '+(fa?'ترجمهٔ پیشنهادی میزان':'میزان'),540,h-110,900);
    await exportReadingCard(cv,'mizan-'+id+'.png');
  };


  async function exportReadingCard(cv,filename) {
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    if (!blob) { M.toast('ساخت تصویر ممکن نشد.'); return; }
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = file.name; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000); M.toast('تصویر ذخیره شد ✓');
  };

  const ayahSheet = a => {
    const s = ui.s, text = data.s[s - 1][2][a - 1], title = `${NAMES[s - 1]} · آیهٔ ${M.fa(a)}`;
    const marked = () => state().marks.some(m => m[0] === s && m[1] === a);
    M.sheet(title, `<div class="actions"><button type="button" class="btn" data-qa="mark">${marked() ? 'برداشتن نشانه' : 'نشانه‌گذاری'}</button><button type="button" class="btn" data-qa="last">ادامه از اینجا</button>${state().plan ? '<button type="button" class="btn" data-qa="progress">ثبت پیشرفت ختم تا اینجا</button>' : ''}<button type="button" class="btn" data-qa="copy">کپی آیه</button><button type="button" class="btn" data-qa="image">ساخت تصویر</button></div>`, (root, close) => {
      root.addEventListener('click', async e => {
        const b = e.target.closest('[data-qa]'); if (!b) return;
        const k = b.dataset.qa, st = state();
        if (k === 'mark') save({ marks: marked() ? st.marks.filter(m => !(m[0] === s && m[1] === a)) : [...st.marks, [s, a]].slice(-300) });
        else if (k === 'last') { save({ last: { s, a } }); M.toast('ذخیره شد؛ از فهرست می‌توانی ادامه بدهی.'); }
        else if (k === 'progress') { if (st.plan) { save({ plan: { ...st.plan, at: [s, a] } }); M.toast('پیشرفت ختم ثبت شد ✓'); } }
        else if (k === 'image') { close(); await shareImage(s, a); return; }
        else { try { await navigator.clipboard.writeText(`${text} ﴿${ar(a)}﴾${trOn() ? '\n' + trData[s - 1][a - 1] : ''}\n[${NAMES[s - 1]}: ${M.fa(a)}]`); M.toast('کپی شد ✓'); } catch { M.toast('کپی نشد.'); } }
        close(); if (k === 'mark') M.render();
      });
    });
  };
  const viewSheet = () => {
    const st = state(),
      radio = (name, val, label, on) => `<label class="q-radio reader-option"><input type="radio" name="${name}" value="${val}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    M.sheet('نمایش متن', `<div class="reader-settings">
      <label class="reader-range"><span>اندازهٔ نوشته <output>${M.fa(st.size)}٪</output></span><input type="range" min="80" max="200" step="10" name="qsize" value="${st.size}" aria-label="اندازهٔ نوشته"></label>
      <fieldset class="q-opt"><legend>فاصلهٔ سطرها</legend>${[['tight', 'فشرده'], ['normal', 'معمولی'], ['loose', 'باز']].map(([v, n]) => radio('qlh', v, n, st.lh === v)).join('')}</fieldset>
      <fieldset class="q-opt"><legend>پس‌زمینهٔ خواندن</legend>${[['auto', 'مثل برنامه'], ['paper', 'کاغذی'], ['night', 'شب (سیاه)']].map(([v, n]) => radio('qtheme', v, n, st.theme === v)).join('')}</fieldset>
      <label class="q-radio reader-option"><input type="checkbox" name="qtr" ${st.tr ? 'checked' : ''}><span>ترجمهٔ فارسی زیر هر آیه (خرمشاهی)</span></label>
      <p class="hint">اندازه، فاصله و پس‌زمینه فقط روی همین دستگاه ذخیره می‌شوند. بار اول که ترجمه را روشن کنی حدود ۱٫۲ مگابایت دانلود می‌شود و بعد آفلاین هم کار می‌کند.</p>
    </div>`, root => {
      root.addEventListener('input', e => {
        if (e.target.name !== 'qsize') return;
        const size = Math.min(200, Math.max(80, +e.target.value));
        const output = root.querySelector('output');
        if (output) output.textContent = M.fa(size) + '٪';
        save({ size });
        document.querySelector('.q-reader')?.style.setProperty('--q-size', size + '%');
      });
      root.addEventListener('change', e => {
        if (e.target.name === 'qtr') {
          save({ tr: e.target.checked }); ui.trFailed = false;
          const keep = firstVisible(); ui.focus = +keep?.dataset.a || 0; M.render(); return;
        }
        const r = e.target.closest('input[type=radio]'); if (!r) return;
        const box = document.querySelector('.q-reader'); if (!box) return;
        if (r.name === 'qlh' && LH[r.value]) { save({ lh: r.value }); box.style.setProperty('--q-lh', LH[r.value]); }
        else if (r.name === 'qtheme' && THEMES.includes(r.value)) { save({ theme: r.value }); box.dataset.qt = r.value; }
      });
    });
  };
  const planSheet = () => {
    const st = state(), last = st.last;
    M.sheet('برنامهٔ ختم', `<label class="field"><span>در چند روز تمام شود؟</span><select class="input" data-qp="days">${[7, 10, 15, 30, 60, 90].map(d => `<option value="${d}" ${(st.plan?.days || 30) === d ? 'selected' : ''}>${M.fa(d)} روز</option>`).join('')}</select></label>
      ${last ? `<label class="q-radio"><input type="checkbox" data-qp="here"> از آخرین جای خواندن شروع کن (صفحهٔ ${M.fa(pageOf(last.s, last.a))})</label>` : ''}
      <p class="hint">پیشرفت با خواندن در همین بخش ثبت می‌شود و به حساب‌ات هم‌گام است.</p>
      <div class="actions"><button type="button" class="btn primary" data-qp="go">${st.plan ? 'شروع برنامهٔ تازه' : 'شروع'}</button>${st.plan ? '<button type="button" class="btn danger" data-qp="drop">حذف برنامه</button>' : ''}</div>`, (root, close) => {
      root.addEventListener('click', e => {
        const b = e.target.closest('button[data-qp]'); if (!b) return;
        if (b.dataset.qp === 'drop') save({ plan: null });
        else {
          const days = +root.querySelector('[data-qp="days"]').value, here = root.querySelector('[data-qp="here"]')?.checked && last;
          const base = here ? pageOf(last.s, last.a) : 1;
          save({ plan: { days, start: M.todayKey(), base, at: PAGES[base - 1].slice() } });
        }
        close(); M.render();
      });
    });
  };
  const goPage = () => {
    const el = document.querySelector('[data-qr="page"]'), p = Math.floor(+el?.value);
    if (!(p >= 1 && p <= 604)) { M.toast('شمارهٔ صفحه باید بین ۱ تا ۶۰۴ باشد.'); return; }
    ui.s = PAGES[p - 1][0]; ui.focus = PAGES[p - 1][1]; save({ last: { s: ui.s, a: ui.focus } }); M.render();
  };
  document.addEventListener?.('keydown', e => { if (e.key === 'Enter' && e.target.matches?.('[data-qr="page"]')) { e.preventDefault(); goPage(); } });

  M.quranEvents = {
    click(e) {
      const b = e.target.closest('[data-qr]'); if (!b || !data && b.dataset.qr !== 'retry') return;
      const k = b.dataset.qr;
      if (k === 'retry') { ui.failed = false; M.render(); }
      else if (k === 'tab') { ui.tab = b.dataset.t; M.render(); }
      else if (k === 'open') { ui.s = +b.dataset.s; ui.focus = +b.dataset.a || 1; save({ last: { s: ui.s, a: ui.focus } }); M.render(); }
      else if (k === 'back') { ui.s = 0; M.quranLeave(); M.render(); }
      else if (k === 'view') viewSheet();
      else if (k === 'plan') planSheet();
      else if (k === 'gopage') goPage();
      else if (k === 'ayah') ayahSheet(+b.dataset.a);
      else if (k === 'unmark') { save({ marks: state().marks.filter(m => !(m[0] === +b.dataset.s && m[1] === +b.dataset.a)) }); M.render(); }
    },
    input(e) {
      const t = e.target.closest?.('[data-qr]'); if (!t || !data) return;
      if (t.dataset.qr === 'filter') {
        const q = norm(t.value), digits = String(t.value).replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) & 15)).trim();
        document.querySelectorAll('[data-qr-rows] .q-row').forEach((r, i) => { r.hidden = !!q && !(norm(NAMES[i]).includes(q) || norm(data.s[i][0]).includes(q) || String(i + 1) === digits); });
      } else if (t.dataset.qr === 'search') { ui.q = t.value; const box = document.querySelector('[data-qr-results]'); if (box) box.innerHTML = results(); }
    }
  };
})();

/* MIZAN — supplications and ziyarat texts. The Arabic and Persian travel together,
 * including offline. A location is a stable text id and a one-based paragraph. */
(() => {
  const E = M.esc, KEY = 'mizan-duas', cats = { all:'همه', dua:'دعاها', ziyarat:'زیارات', week:'ایام هفته', ramadan:'رمضان', fav:'محبوب‌ها', marks:'نشانک‌ها' };
  const ui = { id:'', filter:'all', q:'', focus:0, y:0 };
  const texts = new Map(), index = new Map();
  let pending, failed = false, watching = false, timer, saveTimer, dirty = false, memory;
  const valid = (id, n) => Number.isInteger(n) && n > 0 && n <= texts.get(id)?.segs.length;
  const locationOf = (id,n) => 'بند ' + M.fa(n) + ' از ' + M.fa(texts.get(id).segs.length);
  const local = () => {
    if (memory) return memory;
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  };
  const prefs = () => {
    const j = local(), st = M.state?.config?.settings?.duas || j, p = st.plan;
    return {
      size: Number.isInteger(j.size) && j.size >= 80 && j.size <= 200 ? j.size : 120,
      theme: ['paper','night'].includes(j.theme) ? j.theme : 'auto',
      lh: [2,2.35,2.8].includes(j.lh) ? j.lh : 2.35, tr: j.tr !== false,
      fav: Array.isArray(st.fav) ? st.fav.filter(id => texts.has(id)) : [],
      marks: Array.isArray(st.marks) ? st.marks.filter(m => Array.isArray(m) && valid(m[0],m[1])).slice(-300) : [],
      last: valid(st.last?.id, st.last?.n) ? st.last : null,
      plan: p && valid(p.id,p.days) && (p.at === 0 || valid(p.id,p.at)) && typeof p.start === 'string' &&
        /^\d{4}-\d\d-\d\d$/.test(p.start) && Number.isFinite(Date.parse(p.start)) ? p : null
    };
  };
  function flush() {
    clearTimeout(saveTimer);
    if (dirty) { dirty = false; M.saveConfig?.(); }
  }
  function save(patch) {
    const next = { ...prefs(), ...patch }, cfg = M.state?.config?.settings;
    if (cfg && ['marks','last','fav','plan'].some(k => k in patch)) {
      const { marks, last, fav, plan } = next;
      cfg.duas = { marks, last, fav, plan };
      dirty = true; clearTimeout(saveTimer);
      if ('last' in patch) saveTimer = setTimeout(flush, 3000); else flush();
    }
    try { localStorage.setItem(KEY, JSON.stringify(next)); memory = null; } catch { memory = next; }
  }
  const norm = s => M.quranNorm(M.en(s)).replace(/[\s،,.؛:؟!()«»]/g,'');
  async function load() {
    const res = await fetch('duas.json?v=3', {cache:'no-store'});
    if (!res.ok) throw Error('HTTP '+res.status);
    const db = await res.json();
    if (db?.v !== 2 || !Array.isArray(db.d) || !db.d.length || new Set(db.d.map(x=>x.id)).size !== db.d.length ||
        db.d.some(x => !/^[a-z0-9-]+$/.test(x.id) || typeof x.t !== 'string' || !Array.isArray(x.segs) || !x.segs.length ||
          x.segs.some(s=>!Array.isArray(s) || !['d','n'].includes(s[0]) || ![s[1],s[2]].every(t=>typeof t==='string' && t.trim()))))
      throw Error('Invalid bilingual library');
    for (const x of db.d) {
      texts.set(x.id,x);
      index.set(x.id,{title:norm(x.t+' '+x.s), bands:x.segs.map(s=>[norm(s[1]),norm(s[2])])});
    }
  }
  const head = () => `<header class="page-head"><div><h1>ادعیه و زیارات</h1><p>مفاتیح‌الجنان · ${M.fa(texts.size)} عنوان با ترجمهٔ فارسی</p></div></header>`;
  function credit(x) {
    const changes = x?.edits?.map(([a,b])=>`<li>«<span lang="ar">${E(a)}</span>» به «<span lang="ar">${E(b)}</span>»</li>`).join('');
    return `<details class="d-source"><summary>منبع متن و ترجمه</summary>
      <p>متن‌ها از «مفاتیح‌الجنان» شیخ عباس قمی است (برگرفته از نسخهٔ دیجیتال <bdi dir="ltr">OpenShiaLib/mafatih-al-jinan</bdi>). رسم‌الخط عربی یکدست شده است.</p>
      <p>ترجمهٔ پیشنهادی میزان جداگانه تهیه شده و نیاز به بازبینی انسانی دارد. برای نقل دقیق با چاپ معتبر تطبیق دهید.</p>
      ${changes?`<p>اصلاحات این متن نسبت به نسخهٔ دیجیتال</p><ul>${changes}</ul>`:''}</details>`;
  }
  const IC = { play: '<path d="M8 5v14l11-7z"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', tr: '<path d="M4 5h9M8.5 3v2M6 5c.6 3 2.6 5.4 5.5 7M12 5c-.6 3-3 6-7 8"/><path d="m13 20 4-9 4 9M14.5 17h5"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', back: '<path d="m9 5 7 7-7 7"/>' };
  const ic = n => `<svg viewBox="0 0 24 24" class="ic d-ic" aria-hidden="true" fill="${n === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
  const button = (k,label,attr='',cls='btn') => `<button type="button" class="${cls}" data-du="${k}" ${attr}>${label}</button>`;
  const openButton = (x,n,label,cls='btn') => button('open',label,`data-id="${x.id}" data-n="${n}"`,cls);
  const isMarked = (st,id,n) => st.marks.some(m=>m[0]===id && m[1]===n);
  function planCard(p) {
    const x = texts.get(p.id), total = x.segs.length;
    const day = Math.max(1, Math.min(p.days, 1 + Math.round((Date.parse(M.todayKey())-Date.parse(p.start))/86400000)));
    const target = Math.ceil(day*total/p.days), done = p.at === total;
    return `<section class="card d-plan"><div><strong>${E(x.t)}</strong> · ${done?'تمام شد':`روز ${M.fa(day)} از ${M.fa(p.days)}`}
      <progress value="${p.at}" max="${total}" aria-label="پیشرفت مطالعه"></progress>
      <span class="hint">${M.fa(p.at)} از ${M.fa(total)} بند خوانده شده${done?'':p.at>=target?' · سهم امروز کامل شد':` · امروز تا بند ${M.fa(target)}`}</span></div>
      <div class="d-actions">${done?'':openButton(x,p.at+1,'ادامهٔ برنامه','btn primary')}${button('stop','پایان برنامه','','btn ghost')}</div></section>`;
  }
  function results() {
    const st = prefs(), q = norm(ui.q), filter = ui.filter;
    const today = M.todayKey(), weekday = M.weekday(today), h = M.toHijri(today);
    const daily = x => x.day === weekday || (h.hm === 9 && x.ram === h.hd);
    const rows = [];
    function row(x,n,hit,fa) {
      const line = n ? x.segs[n-1][fa?2:1] : '';
      let sample = '';
      if (line) {
        const pos = q ? norm(line).indexOf(q) : 0;
        // Locate the match in the original text, keeping vowel marks for display.
        let start = 0;
        if (pos > 28) while (start < line.length && norm(line.slice(0,start)).length < pos-28) start++;
        sample = `<span lang="${fa?'fa':'ar'}">${start?'…':''}${E(line.slice(start,start+115))}${line.length>start+115?'…':''}</span>`;
      }
      const meta = n ? locationOf(x.id,n)+(hit?fa?' · ترجمه':' · متن':'') : E(x.s);
      rows.push(openButton(x,n||1,`<b>${st.fav.includes(x.id)?'★ ':''}${E(x.t)}</b><small>${meta}</small>${sample}`,'card d-item'));
    }
    if (filter==='marks') {
      for (const [id,n] of st.marks.slice().reverse()) {
        const x = texts.get(id), ix = index.get(id);
        const i = q ? ix.bands[n-1].findIndex(t=>t.includes(q)) : -1;
        if (!q || i>=0 || ix.title.includes(q)) row(x,n,i>=0,i===1);
      }
    } else {
      for (const x of texts.values()) {
        if (filter==='fav' ? !st.fav.includes(x.id) : filter==='week' ? x.day==null : filter!=='all' && filter!==x.cat) continue;
        const ix = index.get(x.id);
        if (!q || ix.title.includes(q)) row(x);
        else ix.bands.forEach(([a,f],i)=>{if(a.includes(q)||f.includes(q)) row(x,i+1,true,!a.includes(q));});
      }
    }
    let top = '';
    if (!q && filter==='all') {
      if (st.last) {
        const {id,n} = st.last, x = texts.get(id);
        top += openButton(x,n,`<span>ادامهٔ مطالعه</span><strong>${E(x.t)}</strong><small>${locationOf(id,n)}</small>${M.icon('left')}`,'card d-resume');
      }
      if (st.plan) top += planCard(st.plan);
      const picks = [...texts.values()].filter(daily);
      if (picks.length) top += `<div class="d-actions d-picks"><b>برای امروز</b>${picks.map(x=>openButton(x,1,E(x.t))).join('')}</div>`;
    }
    const empty = q?'نتیجه‌ای پیدا نشد.':filter==='fav'?'برای افزودن به محبوب‌ها، ستارهٔ کنار عنوان دعا را بزن.':'شمارهٔ هر بند را بزن و «افزودن نشانک» را انتخاب کن.';
    return top + (rows.length ? `<p class="hint" role="status">${q?M.fa(rows.length)+' نتیجه':cats[filter]+' · '+M.fa(rows.length)}</p><div class="d-list">${rows.join('')}</div>` : `<p class="card" role="status">${empty}</p>`);
  }
  function list() {
    return head()+`<section class="card d-find">
      <input class="input" type="search" data-d-search maxlength="100" value="${E(ui.q)}" placeholder="جست‌وجو در نام، متن عربی یا ترجمه" aria-label="جست‌وجو در ادعیه و زیارات">
      <div class="d-actions">${Object.entries(cats).map(([k,v])=>button('filter',v,`data-filter="${k}" aria-pressed="${ui.filter===k}"`,'d-chip')).join('')}</div></section>
      <div data-d-results>${results()}</div>`+credit();
  }
  function reader(x) {
    const st = prefs(), fav = st.fav.includes(x.id), plan = st.plan?.id===x.id ? st.plan : null;
    const text = x.segs.map(([k,a,f],i)=>{
      const n = i+1, marked = isMarked(st,x.id,n), note = k==='n';
      return `<section data-band="${n}" class="q-ayah${note?' d-rubric':''}">
        <div class="d-band-head">${button('part',`${marked?'★ ':''}بند ${M.fa(n)} ···`,`data-n="${n}" aria-label="گزینه‌های بند ${M.fa(n)}"`,marked?'qn on':'qn')}
        ${note?'<b>راهنمای خواندن</b>':''}${plan?.at===n?'<small>تا اینجا خواندی</small>':''}</div>
        <p class="q-text d-p" lang="ar" dir="rtl">${E(a)}</p>
        ${st.tr||note?`<p class="q-tr" lang="fa">${E(f)}</p>`:''}</section>`;
    }).join('');
    return `<div class="q-reader d-reader" data-qt="${st.theme}" style="--ar-size:${1.55*st.size/100}rem;--fa-size:${st.size/120}rem;--q-lh:${st.lh}">
      <header class="q-bar d-bar">${button('back',ic('back'),'aria-label="بازگشت به فهرست"','d-ib')}
      ${button('jump',locationOf(x.id,ui.focus||1),'aria-label="رفتن به بند"','d-jump')}
      <button type="button" class="d-ib" data-autoscroll aria-label="پیمایش خودکار">${ic('play')}</button>${button('options',ic('gear'),'aria-label="تنظیمات نمایش"','d-ib')}</header>
      <div class="d-prog" aria-hidden="true"><i style="width:${Math.round((ui.focus||1)/x.segs.length*100)}%"></i></div>
      <h1 class="d-title">${E(x.t)}</h1><p class="hint d-sub">${E(x.n)}</p>
      <div class="d-tools" role="group" aria-label="ابزار متن">${button('favorite',ic('star')+`<span>${fav?'محبوب':'افزودن به محبوب'}</span>`,`aria-pressed="${fav}"`,'d-tool'+(fav?' on':''))}
      ${button('tr',ic('tr')+`<span>ترجمه ${st.tr?'روشن':'خاموش'}</span>`,`aria-pressed="${st.tr}"`,'d-tool')}
      ${!plan && x.segs.length>1 ? button('plan',ic('plan')+'<span>برنامهٔ مطالعه</span>','','d-tool'):''}${button('copy',ic('copy')+'<span>کپی عربی</span>','','d-tool')}</div>
      ${plan?planCard(plan):''}
      <p class="hint d-sub">${st.tr?'ترجمهٔ پیشنهادی میزان · ':''}برای نشانک، کپی یا تصویر، شمارهٔ بند را بزن.</p>
      <article class="card q-sura">${text}</article>
      <div class="d-actions d-controls">${plan&&plan.at<x.segs.length?button('finish','تا آخر خواندم','','btn primary'):''}${button('back','بازگشت به فهرست')}</div>
      ${credit(x)}</div>`;
  }
  function position() {
    const bar = document.querySelector('.d-reader .q-bar');
    const y = (bar?.getBoundingClientRect().bottom || 72)+5;
    const visible = [...document.querySelectorAll('.d-reader [data-band]')].find(el=>el.getBoundingClientRect().bottom>y);
    return visible ? +visible.dataset.band : texts.get(ui.id)?.segs.length || 1;
  }
  function remember() {
    clearTimeout(timer); timer = 0;
    if (!watching || !ui.id) return;
    const n = position(), last = prefs().last;
    const jump = document.querySelector('.d-jump');
    if (jump) jump.textContent = locationOf(ui.id,n);
    const pr = document.querySelector('.d-prog i'), cnt = texts.get(ui.id)?.segs.length || 1; if (pr) pr.style.width = Math.round(n / cnt * 100) + '%';
    if (last?.id !== ui.id || last.n !== n) save({last:{id:ui.id,n}});
  }
  function onScroll() {
    clearTimeout(timer); timer = setTimeout(remember, 280);
  }
  function stopWatching() {
    if (timer) remember();
    if (watching) {window.removeEventListener('scroll',onScroll); document.removeEventListener('visibilitychange',onVisibility);}
    watching = false; flush();
  }
  function onVisibility(){if(document.hidden && watching){if(timer)remember();flush();}}
  M.duasLeave = () => { stopWatching(); ui.id=''; ui.focus=0; ui.y=0; };
  function jumpTo(n) {
    const el = document.querySelector(`.d-reader [data-band="${n}"]`);
    if (!el) return;
    const bar = document.querySelector('.d-reader .q-bar');
    el.style.scrollMarginTop = ((bar?.offsetHeight||60)+12)+'px';
    document.querySelector('.d-reader .d-hit')?.classList.remove('d-hit');
    el.classList.add('d-hit'); el.scrollIntoView({block:'start'});
    if (bar) bar.querySelector('.d-jump').textContent=locationOf(ui.id,n);
  }
  function open(id,n) {
    if (!valid(id,n)) return;
    const l = prefs().last; if (n === 1 && l?.id === id && l.n > 1 && valid(id, l.n)) { n = l.n; M.toast?.(`از ${locationOf(id, n)} ادامه می‌دهیم؛ برای ابتدا «رفتن به بند» را بزن.`); }
    if (!ui.id) ui.y=window.scrollY;
    clearTimeout(timer); timer=0; ui.id=id; ui.focus=n;
    save({last:{id,n}});
    M.render();
  }
  function redraw() {
    const n = position(), block = document.querySelector(`.d-reader [data-band="${n}"]`);
    const start = block?.getBoundingClientRect().top || 0;
    M.render();
    const next = document.querySelector(`.d-reader [data-band="${n}"]`);
    if (next && start<110) window.scrollBy(0,next.getBoundingClientRect().top-start);
  }
  M.renderDuas = root => {
    if (!texts.size) {
      root.innerHTML = `<div class="duas"><h1>ادعیه و زیارات</h1><section class="card">${failed
        ? '<p>دریافت مجموعه ممکن نشد. برای بار اول اینترنت و نسخهٔ به‌روز برنامه لازم است.</p>'+button('retry','تلاش دوباره')
        : '<p role="status">در حال دریافت متن‌ها و ترجمه‌ها…</p>'}</section></div>`;
      if (!failed && !pending) pending = load().catch(()=>{failed=true;}).finally(()=>{pending=null;if(M.view==='duas')M.render();});
      return;
    }
    const x = texts.get(ui.id), n = ui.focus; ui.focus=0;
    root.innerHTML = `<div class="quran duas">${x?reader(x):list()}</div>`;
    if (!x) return;
    if (!watching) { watching=true; window.addEventListener('scroll',onScroll,{passive:true});document.addEventListener('visibilitychange',onVisibility); }
    if (n) {
      if(n===1) window.scrollTo(0,0);
      else requestAnimationFrame(()=>{if(ui.id===x.id)jumpTo(n);});
    }
  };
  function options() {
    const st = prefs(),
      radio = (name, val, label, on) => `<label class="q-radio reader-option"><input type="radio" name="${name}" value="${val}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    M.sheet('نمایش متن', `<div class="reader-settings">
      <label class="reader-range"><span>اندازهٔ نوشته <output>${M.fa(st.size)}٪</output></span><input type="range" min="80" max="200" step="10" name="size" value="${st.size}" aria-label="اندازهٔ نوشته"></label>
      <fieldset class="q-opt"><legend>فاصلهٔ سطرها</legend>${[[2,'فشرده'],[2.35,'معمولی'],[2.8,'باز']].map(([v,n])=>radio('lh',v,n,st.lh===v)).join('')}</fieldset>
      <fieldset class="q-opt"><legend>پس‌زمینهٔ خواندن</legend>${[['auto','مثل برنامه'],['paper','کاغذی'],['night','شب (سیاه)']].map(([v,n])=>radio('theme',v,n,st.theme===v)).join('')}</fieldset>
      <label class="q-radio reader-option"><input type="checkbox" name="tr" ${st.tr?'checked':''}><span>ترجمهٔ فارسی پیشنهادی میزان</span></label>
      <p class="hint">این تنظیم‌ها روی همین دستگاه ذخیره می‌شوند. ترجمهٔ فارسی با روشن‌بودن این گزینه زیر متن عربی نمایش داده می‌شود.</p>
    </div>`, root => {
      root.addEventListener('input', e => {
        if (e.target.name !== 'size') return;
        const size = Math.min(200, Math.max(80, +e.target.value));
        const output = root.querySelector('output');
        if (output) output.textContent = M.fa(size) + '٪';
        save({ size });
        const box = document.querySelector('.d-reader');
        if (box) {
          box.style.setProperty('--ar-size', 1.55 * size / 100 + 'rem');
          box.style.setProperty('--fa-size', size / 120 + 'rem');
        }
      });
      root.addEventListener('change', e => {
        const box = document.querySelector('.d-reader');
        if (e.target.name === 'theme' && ['auto','paper','night'].includes(e.target.value)) {
          save({ theme: e.target.value }); if (box) box.dataset.qt = e.target.value;
        } else if (e.target.name === 'lh' && [2,2.35,2.8].includes(+e.target.value)) {
          save({ lh: +e.target.value }); box?.style.setProperty('--q-lh', +e.target.value);
        } else if (e.target.name === 'tr') {
          save({ tr: e.target.checked }); redraw();
        }
      });
    });
  }
  function askNumber(x,plan) {
    const count=x.segs.length, initial=plan?Math.min(count,7):position();
    M.sheet(plan?'برنامهٔ مطالعه':'رفتن به بند',`<form class="form"><p>${E(x.t)} · ${M.fa(count)} بند</p>
      ${plan?'<p class="hint">هر روز بخشی از متن را بخوان و با زدن شمارهٔ بند، «تا اینجا خواندم» را ثبت کن. برنامه از امروز و از بند اول شروع می‌شود.</p>':''}
      <label class="field"><span>${plan?'تعداد روز':'شمارهٔ بند'} (۱ تا ${M.fa(count)})</span><input class="input" inputmode="numeric" enterkeyhint="done" name="n" required autocomplete="off" value="${M.fa(initial)}"></label>
      <button class="btn primary">${plan?'شروع برنامه':'برو'}</button></form>`,(root,close)=>{
        root.querySelector('form').onsubmit = e=>{
          e.preventDefault();
          const v = M.en(e.target.elements.n.value.trim()), n = Number(v);
          if (!/^\d+$/.test(v) || !valid(x.id,n)) return M.toast('عدد داخل بازه را وارد کن.');
          close();
          if (plan) {save({plan:{id:x.id,start:M.todayKey(),days:n,at:0}}); M.render(); window.scrollTo(0,0);}
          else {save({last:{id:x.id,n}}); jumpTo(n);}
        };
      });
  }
  async function copy(t) {
    try { await navigator.clipboard.writeText(t); M.toast('کپی شد ✓'); }
    catch { M.toast('کپی نشد. می‌توانی متن را انتخاب کنی.'); }
  }
  function part(x,n) {
    const id=x.id, [kind,a,f]=x.segs[n-1], st=prefs(), marked=isMarked(st,id,n);
    const title = x.t+' · بند '+M.fa(n)+(kind==='n'?' · راهنما':'');
    const translated = st.tr || kind==='n';
    M.sheet(title,`<div class="actions">
      ${button('mark',marked?'برداشتن نشانک':'افزودن نشانک')}
      ${button('last','ادامه از اینجا')}
      ${st.plan?.id===id?button('progress','تا اینجا خواندم'):''}
      ${button('copy','کپی بند')}${button('image','ساخت تصویر')}</div>`,(root,close)=>{
        root.addEventListener('click',async e=>{
          const k=e.target.closest('[data-du]')?.dataset.du;
          if (!k || ui.id!==id) return;
          close();
          const now=prefs();
          if (k==='mark') {
            save({marks:marked?now.marks.filter(m=>m[0]!==id||m[1]!==n):[...now.marks,[id,n]].slice(-300)});
            redraw(); M.toast(marked?'نشانک برداشته شد':'نشانک اضافه شد');
          } else if(k==='last') {
            clearTimeout(timer); timer=0;
            save({last:{id,n}}); flush(); M.toast('جای مطالعه ذخیره شد.');
          } else if(k==='progress' && now.plan?.id===id) {
            save({plan:{...now.plan,at:n}}); redraw(); M.toast('پیشرفت ثبت شد ✓');
          } else if(k==='copy') await copy(a+(translated?'\n'+f:'')+'\n['+title+' · مفاتیح‌الجنان'+(translated?' · ترجمهٔ پیشنهادی میزان':'')+']');
          else if(k==='image') {
            try { await M.duaImage(a,title,translated?f:'',id+'-'+n); }
            catch { M.toast('ساخت تصویر ممکن نشد.'); }
          }
        });
      });
  }
  M.duasEvents = {
    input(e) {
      if (!e.target.matches('[data-d-search]')) return;
      ui.q=e.target.value;
      document.querySelector('[data-d-results]').innerHTML=results();
    },
    async click(e) {
      const b=e.target.closest('[data-du]'); if(!b)return;
      const {du:k,id,n,filter}=b.dataset, x=texts.get(ui.id), st=prefs();
      if(k==='retry'){failed=false;M.render();}
      else if(k==='filter' && Object.prototype.hasOwnProperty.call(cats,filter)){ui.filter=filter;M.render();}
      else if(k==='open')open(id,+n);
      else if(k==='back'){M.autoScroll?.stop();stopWatching();ui.id='';M.render();window.scrollTo(0,ui.y);}
      else if(k==='stop' && await M.confirm('پایان برنامه','پیشرفت این برنامه پاک می‌شود. نشانک‌ها باقی می‌مانند.','پایان برنامه')){save({plan:null});M.render();}
      else if(!x)return;
      else if(k==='part' && valid(x.id,+n))part(x,+n);
      else if(k==='favorite'){save({fav:st.fav.includes(x.id)?st.fav.filter(t=>t!==x.id):[...st.fav,x.id]});redraw();}
      else if(k==='tr'){save({tr:!st.tr});redraw();}
      else if(k==='options')options();
      else if(k==='jump')askNumber(x,false);
      else if(k==='plan' && (!st.plan || await M.confirm('تغییر برنامه','برنامه و پیشرفت قبلی با برنامهٔ جدید جایگزین می‌شود.','ادامه')))askNumber(x,true);
      else if(k==='finish' && st.plan?.id===x.id){save({plan:{...st.plan,at:x.segs.length}});redraw();M.toast('مطالعه کامل شد ✓');}
      else if(k==='copy')await copy(x.t+'\n\n'+x.segs.filter(s=>s[0]==='d').map(s=>s[1]).join('\n'));
    }
  };
})();

/* MIZAN — family group: sync own snapshot, show ranking. Prayer timing is always shared (it decides the rank);
 * everything else is opt-in per item. Identity (token) lives only in this device's localStorage. */
(() => {
  const E = M.esc, KEY = 'mizan-group';
  const G = { group: null, fetched: 0, busy: false, error: '', period: 7, open: null };
  const PERIODS = [[1, 'امروز'], [7, '۷ روز'], [30, '۳۰ روز'], [40, '۴۰ روز']];
  /* A person can be in several groups; each membership has its own token and its own sharing choices.
   * `me` is the membership currently shown. Stored format v2: { active, list }; the old single-membership format is upgraded on read. */
  let all = [], me = null, gone = [];
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && Array.isArray(j.list)) { gone = Array.isArray(j.gone) ? j.gone : []; all = j.list.filter(x => x && x.token); me = all.find(x => x.id === j.active) || all[0] || null; }
    else if (j && j.token) { all = [j]; me = j; }
  } catch {}
  const save = () => { try { all.length || gone.length ? localStorage.setItem(KEY, JSON.stringify({ v: 2, active: me?.id, list: all, gone })) : localStorage.removeItem(KEY); } catch {} };
  const addMembership = m => { all.push(m); me = m; G.group = null; G.fetched = 0; G.error = ''; G.open = null; save(); M.syncChanged?.({ grp: true }); };
  const removeMembership = m => { all = all.filter(x => x !== m); gone = [...new Set([...gone, m.id])].slice(-100); M.syncChanged?.({ grp: true }); if (me === m) { me = all[0] || null; G.group = null; G.fetched = 0; G.error = ''; G.open = null; } save(); };

  /* ---------- network ---------- */
  /** The hosting platform answers 502/503/504 (an HTML page, no JSON) when an instance is out of capacity.
   * Such a request was never processed, so it is safe to repeat; our own errors (JSON) are never retried. */
  const CANCELLED = 'لغو شد.';
  /** No network at all: say so at once instead of pretending the server is "waking up". */
  const OFFLINE = 'اینترنت شما قطع است. پس از وصل شدن، خودکار دوباره تلاش می‌شود.';
  const offline = () => Object.assign(new Error(OFFLINE), { offline: true });
  async function api(server, path, opt = {}) {
    for (let i = 0; ; i++) {
      if (opt.job?.cancelled) throw Object.assign(new Error(CANCELLED), { cancelled: true });
      if (navigator.onLine === false) throw offline();
      try { return await once(server, path, opt); }
      catch (e) {
        if (opt.job?.cancelled) throw Object.assign(new Error(CANCELLED), { cancelled: true });
        if (navigator.onLine === false) throw offline();
        const readOnly=(opt.method||'GET')==='GET'||['/api/sync/stat','/api/sync/pull','/api/sync/list','/api/sync/get','/api/sync/revision'].includes(path);
        if (!readOnly || !e.retryable || i >= 7) throw e;
        opt.say?.(`سرور هنوز آماده نیست؛ تلاش دوباره (${M.fa(i + 2)} از ${M.fa(8)})…`);
        await new Promise(r => setTimeout(r, i < 2 ? 2000 : 4000));
      }
    }
  }
  async function once(server, path, { method = 'GET', body, auth, job, keepalive } = {}) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 45000); // a sleeping server needs a moment
    if (job) job.ctl = ctl;
    try {
      // No custom headers and a text/plain body: browsers send this without a CORS preflight request.
      const plain = path === '/api/health';
      const res = await fetch(server + path + (plain ? '' : '?_m=' + method), plain ? { signal: ctl.signal } : {
        method: 'POST', signal: ctl.signal, keepalive: !!keepalive, headers: { 'content-type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ ...(body || {}), auth: auth ? { id: auth.id, token: auth.token } : undefined }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(json.error || (res.status >= 502 && res.status <= 504
        ? `سرور رایگان هنوز بیدار نشد (کد ${M.fa(res.status)}). یک دقیقه صبر کنید و دوباره دکمه را بزنید؛ معمولاً بار دوم فوری جواب می‌دهد.` : `خطای سرور (کد ${M.fa(res.status)})`)), { status: res.status, retryable: !json.error && res.status >= 502 && res.status <= 504 });
      return json;
    } catch (e) {
      if (e.status) throw e;
      if (navigator.onLine === false) throw offline();
      let host = server;
      try { host = new URL(server).host; } catch {}
      throw new Error(`اتصال به ${host} برقرار نشد. ممکن است سرور در حال بیدار شدن باشد؛ یک دقیقه بعد دوباره امتحان کنید. اگر ادامه داشت، برنامه را از خود سرور باز کنید (${host}).\n[v${M.VERSION} · ${e.name}: ${String(e.message).slice(0, 80)} · ${location.origin}]`);
    } finally { clearTimeout(timer); }
  }
  /** A free server and its database sleep when idle; poll until both answer (up to ~2 minutes). */
  async function wake(server, say, job) {
    for (let i = 0; i < 24; i++) {
      if (job?.cancelled) throw Object.assign(new Error(CANCELLED), { cancelled: true });
      say?.(i ? `بیدار کردن سرور و پایگاه‌داده… (بررسی ${M.fa(i + 1)})` : 'مرحلهٔ ۱: اتصال به سرور…');
      try { const h = await api(server, '/api/health', { job }); if (h.ready && h.db) return true; }
      catch (e) { if (e.cancelled || e.offline) throw e; if (e.status && e.status < 500) return true; }
      await new Promise(r => setTimeout(r, 4000));
    }
    return false;
  }
  /** When the app is opened from the server itself, that address is the right default. */
  const sameOrigin = () => /^https?:$/.test(location.protocol) && !/github\.io$|^localhost$/.test(location.hostname) ? location.origin : '';
  const normServer = s => {
    let t = String(s).trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(t)) t = 'https://' + t;
    try { const u = new URL(t); return u.origin; } catch { return null; }
  };
  const parseInvite = text => {
    const m = String(text).trim().match(/^([A-Za-z0-9]{8})@((?:https?:\/\/)?[\w.:-]+)$/);
    const server = m && normServer(m[2]);
    return server ? { code: m[1].toUpperCase(), server } : null;
  };
  const inviteOf = () => `${me.code}@${new URL(me.server).host}`;

  /* ---------- what leaves this phone ---------- */
  /** A "general" group has no prayer data at all: ranking is by the owner's criteria only. */
  const keyName = s => String(s).normalize('NFC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]+/g,' ').trim();
  const isGen = (ms=me) => ms?.kind === 'general';
  /** No prayer columns when the group is general, or when nobody in it shares any prayer data (e.g. nobody enabled prayers). */
  /** Prayer data is only shared / shown when the group is religious AND (no ranking rules yet, or the rules use prayer, or the owner switched it on). */
  function prayerOn(ms=me) {
    const r=ms?.rules;
    return !isGen(ms) && (!r?.crit?.length || r.crit.some(c=>c.k==='prayer') || r.showPrayer===true);
  }
  const noPrayer = list => isGen() || !prayerOn() || !(list || G.group?.members || []).some(m => Object.keys(m.snapshot?.prayer?.days || {}).length);
  const KINDS = ['ontime', 'delay_ok', 'delay_lazy', 'qaza_done', 'missed', 'excused'];
  M.groupSalawatIntents = () => {
    const seen = new Set();
    return all.flatMap(ms => {
      const p = ms.rules?.pgoal;
      if (!p?.i || !p?.in || seen.has(p.i)) return [];
      seen.add(p.i);
      return [{ id:p.i, name:p.in, group:ms.groupName || 'گروه' }];
    });
  };
  function olderIntentTotal(goal,before) {
    let total=0;
    for (const [date,day] of Object.entries(M.state.days)) {
      if (date<goal.s || date>=before || (goal.e && date>goal.e)) continue;
      const n=day.e?.h_salawat?.by?.[goal.i];
      if (Number.isFinite(n) && n>0) total+=n;
    }
    return total;
  }
  M.prayerDayKey = (now = Date.now()) => {
    const d = new Date(now), civil = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    const fajr = Number(M.ptTimes?.(civil)?.fajr);
    return Number.isFinite(fajr) ? (now < fajr ? M.addDays(civil, -1) : civil) : M.todayKey();
  };
  function snapshot(ms = me) {
    const today = M.prayerDayKey(), g0 = M.globalStart(), first = M.addDays(today, -39);
    const dates = M.range(first, today), storageDates = M.range(M.addDays(first, -1), M.addDays(today, 1));
    const items = M.state.config.items, prayerItems = items.filter(i => i.prayer && prayerOn(ms));
    const goal = ms.rules?.goal, pg = ms.rules?.pgoal;
    const days = {}, events = {}, legacy = {};
    const localDate = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    const logicalDateAt = (stamp, fallback) => {
      const civil = localDate(new Date(stamp)), fajr = Number(M.ptTimes?.(civil)?.fajr);
      return Number.isFinite(fajr) ? (stamp < fajr ? M.addDays(civil, -1) : civil) : fallback;
    };
    const storageDateBucket = date => logicalDateAt(new Date(date + 'T12:00:00').getTime(), date);
    const byPrayerDay = new Map(dates.map(date => [date, new Map()])), byStorageDate = new Map();
    const prayerExpected = (item, date, value) => {
      if (date > today) return false;
      if (value !== undefined) return date >= (item.start || g0) &&
        (!item.archivedAt || date < item.archivedAt) &&
        (!M.isRest(date) || M.keepsOnRest(item));
      if (date === today && M.notYetDue?.(item, date)) return false;
      return M.expected(item, date, today, g0);
    };
    storageDates.forEach(storageDate => {
      prayerItems.forEach(item => {
        const storedEntry = M.entry(storageDate, item.id);
        const value = storedEntry?.v !== undefined ? storedEntry.v : M.value(storageDate, item.id);
        if (value === undefined) return;
        const entry = storedEntry ? { ...storedEntry, v: value } : { v: value };
        const stored = byStorageDate.get(storageDate) || new Map();
        stored.set(item.id, entry); byStorageDate.set(storageDate, stored);
        const stamp = Number(entry.at), date = Number.isSafeInteger(stamp) && stamp > 0
          ? logicalDateAt(stamp, storageDateBucket(storageDate)) : storageDateBucket(storageDate);
        const target = byPrayerDay.get(date);
        if (!target) return;
        const previous = target.get(item.id), previousAt = Number(previous?.entry?.at);
        const hasStamp = Number.isSafeInteger(stamp) && stamp > 0;
        const previousHasStamp = Number.isSafeInteger(previousAt) && previousAt > 0;
        if (!previous || (hasStamp && (!previousHasStamp || stamp > previousAt)) || (!hasStamp && !previousHasStamp))
          target.set(item.id, { entry, storageDate });
      });
    });
    dates.forEach(date => {
      const a = [0, 0, 0, 0, 0, 0, 0, 0, 0], records = [];
      let any = false, unknownTime = 0;
      prayerItems.forEach(item => {
        const found = byPrayerDay.get(date)?.get(item.id), entry = found?.entry, v = entry?.v;
        const historicalOverride = byStorageDate.get(date)?.has(item.id);
        if (historicalOverride && !found) return;
        if (!prayerExpected(item, date, v)) return;
        let idx;
        if (!found) idx = date < today ? 8 : 7;
        else if (item.type === 'status') { idx = KINDS.indexOf(M.status(item, v)?.kind); if (idx < 0) idx = 6; }
        else idx = v ? 0 : 4;
        a[idx]++; any = true;
        const nextDay = M.addDays(date, 1), nextFajr = idx === 8 ? Number(M.ptTimes?.(nextDay)?.fajr) : NaN;
        const at = idx === 8 ? (Number.isFinite(nextFajr) ? nextFajr - 1 : NaN) : Number(entry?.at);
        if (idx !== 7 && Number.isFinite(at) && at > 0) records.push([Math.trunc(at), idx]);
        else if (idx !== 7) unknownTime++;
      });
      if (any) days[date] = a;
      events[date] = records;
      if (unknownTime) legacy[date] = unknownTime;
    });
    const share = ms.share || {};
    const extras = [...items, ...(!isGen(ms) ? M.fastingItems?.() || [] : [])]
      .filter(i => (share.items?.[i.id] || (pg?.i && i.id === 'h_salawat')) && !i.deleted && !i.archivedAt &&
        !i.prayer && i.type !== 'text' && i.type !== 'status').slice(0, 40).map(item => {
        const d = {}, ts = {}, ev = {}, base = {}, pi = pg?.i && item.id === 'h_salawat' ? {} : null;
        const add = (target, key, amount) => { target[key] = (target[key] || 0) + amount; };
        storageDates.forEach(storageDate => {
          const v = M.groupValue ? M.groupValue(storageDate, item) : M.value(storageDate, item.id);
          if (v === undefined) return;
          const entry = M.entry(storageDate, item.id), storedBucket = storageDateBucket(storageDate);
          if (item.type === 'counter' || item.type === 'duration') {
            const intent = pi ? pg.i : null;
            const rows = intent ? (entry?.intentDeltas?.[intent] || []) : (entry?.deltas || []);
            const totalDelta = rows.reduce((sum, pair) => sum + Number(pair[1] || 0), 0);
            const current = intent ? M.salawatBucket(storageDate, intent) : Number(v) || 0;
            const knownBase = intent ? Number(entry?.intentBase?.[intent]) : Number(entry?.deltaBase);
            const baseline = Number.isFinite(knownBase) ? knownBase : Math.max(0, current - totalDelta);
            const baselineBucket = dates.includes(storedBucket) ? storedBucket :
              (rows.length ? logicalDateAt(Number(rows[0][0]), storageDate) : logicalDateAt(Date.now(), storageDate));
            if (dates.includes(baselineBucket)) {
              add(base, baselineBucket, baseline);
              add(d, baselineBucket, baseline);
              ev[baselineBucket] ||= [];
              if (pi) add(pi, baselineBucket, baseline);
            }
            rows.forEach(pair => {
              const stamp = Number(pair[0]), delta = Number(pair[1]), bucket = logicalDateAt(stamp, storageDate);
              if (!dates.includes(bucket) || !Number.isSafeInteger(stamp) || !Number.isFinite(delta)) return;
              ev[bucket] ||= [];
              base[bucket] ??= 0;
              add(d, bucket, delta);
              ev[bucket].push([Math.trunc(stamp), delta]);
              if (pi) add(pi, bucket, delta);
            });
          } else {
            const at = Number(entry?.at), bucket = Number.isSafeInteger(at) && at > 0 ? logicalDateAt(at, storageDate) : storedBucket;
            if (!dates.includes(bucket)) return;
            d[bucket] = v;
            if ((item.type === 'bool' || item.type === 'time') && Number.isSafeInteger(at) && at > 0) ts[bucket] = Math.trunc(at);
          }
        });
        Object.keys(d).forEach(date => {
          if (item.type === 'counter' || item.type === 'duration') { ev[date] ||= []; base[date] ??= 0; }
        });
        const gi = item.goal ? M.goalInfo(item) : null;
        return { n: keyName(item.name), t: item.type, d, ...(Object.keys(ts).length ? { ts } : {}),
          ...(Object.keys(ev).length ? { ev } : {}), ...(Object.keys(base).length ? { base } : {}),
          ...(pi ? { pi } : {}), ...(item.type === 'counter' && item.target > 0 ? { g: item.target } : {}),
          ...(goal && item.type === 'counter' && keyName(item.name) === keyName(goal.n) && goal.s < dates[0]
            ? { carry: { s: goal.s, e: goal.e, before: dates[0], value: olderTotal(item, goal, dates[0]) } } : {}),
          ...(pg && pg.m !== 'day' && item.type === 'counter' && keyName(item.name) === keyName(pg.n) && pg.s < dates[0]
            ? { carryP: { s: pg.s, e: pg.e, before: dates[0], value: pg.i ? olderIntentTotal(pg, dates[0]) : olderTotal(item, pg, dates[0]) } } : {}),
          ...(gi ? { gp: { s: Math.round(gi.sum), t: gi.total, e: gi.end ? gi.daysLeft : null } } : {}) };
      });
    const stats = {}, storageToday = M.todayKey();
    if (share.streak) {
      let n = 0, d = storageToday;
      if (!M.dayStats(d, g0, storageToday).recorded) d = M.addDays(d, -1);
      while (d >= g0 && M.dayStats(d, g0, storageToday).recorded) { n++; d = M.addDays(d, -1); }
      stats.streak = n;
    }
    if (share.score) {
      const scoreDates = M.range(M.addDays(storageToday, -39), storageToday);
      const s = M.periodStats(scoreDates[0], storageToday).total.score;
      if (s != null) stats.score = Math.round(s * 100);
    }
    return { v: 1, since: dates[0], prayer: { days, events, ...(Object.keys(legacy).length ? { legacy } : {}) }, stats, extras };
  }

  const SENT = new WeakMap(); // membership -> snapshot text the server already has
  // Serialize writes per membership. Rebuild the payload when its turn arrives.
  const sending = new WeakMap();
  function push(extra = {}, ms = me) {
    const run = async () => {
      if (!all.includes(ms)) return;
      if (ms.needsVerify) {
        const g=await api(ms.server,'/api/group',{auth:ms,body:{today:M.todayKey()}});
        if(g.you!==ms.id || g.code!==ms.code) throw Error('عضویت جدول هم‌خوانی ندارد.');
        ms.rules=g.rules; ms.kind=g.kind; ms.groupName=g.name; delete ms.needsVerify; save(); M.syncChanged?.({grp:true});
      }
      for (let pass=0; pass<2; pass++) {
        const snap=snapshot(ms), text=JSON.stringify(snap);
        const result=await api(ms.server, '/api/me', {method:'PUT',auth:ms,body:{snapshot:snap},...extra});
        SENT.set(ms,text);
        if ('rules' in result) { ms.rules=result.rules; ms.kind=result.kind; }
        ms.lastSync=Date.now(); save();
        if (text===JSON.stringify(snapshot(ms))) break;
      }
    };
    const task=(sending.get(ms)||Promise.resolve()).then(run,run);
    sending.set(ms,task);
    return task;
  }

  const pushAll = () => Promise.all(all.map(ms => push({}, ms).catch(e => { if (e.status === 401) removeMembership(ms); })));
  const changed = () => all.filter(ms => SENT.get(ms) !== JSON.stringify(snapshot(ms)));
  /* Sending to the group: 3 s after the last change, but at most 30 s while changes keep coming (e.g. a long dhikr),
   * immediately at important moments (flush), and nothing at all when the shared content did not change. */
  let gTimer = null, gFirst = 0, gBusy = false;
  async function flush(opts = {}) {
    clearTimeout(gTimer); gTimer = null; gFirst = 0;
    if (gBusy) { gTimer = setTimeout(flush, 1500); return; }
    const list = changed();
    if (!list.length) { M.saveStatus?.group('none'); return; }
    gBusy = true; M.saveStatus?.group('sending');
    let fail = false;
    await Promise.all(list.map(ms => push({ keepalive: opts.keepalive }, ms).catch(e => { if (e.status === 401) removeMembership(ms); else fail = true; })));
    gBusy = false;
    M.saveStatus?.group(fail ? 'offline' : 'done');
    if (fail) gTimer = setTimeout(flush, 20000); // try again; also triggered when the network comes back
  }
  M.groupFlush = opts => { if (all.length) return flush(opts); };
  M.onDataChange = () => {
    if (M.holdSync) return;
    if (!all.length || !changed().length) return;
    G.fetched=0;
    M.saveStatus?.group('pending');
    const now = Date.now();
    if (!gFirst) gFirst = now;
    clearTimeout(gTimer);
    gTimer = setTimeout(flush, Math.max(0, Math.min(3000, gFirst + 30000 - now)));
  };
  addEventListener('online', () => { if (me) { G.fetched = 0; setTimeout(() => M.view === 'group' && refresh(), 800); } M.syncKick?.(); });
  async function refresh() {
    if (!me || G.busy) return;
    const cur = me;
    G.busy = true; G.error = '';
    if (M.view === 'group') M.render();
    try {
      const say = t => { G.note = t; if (M.view === 'group' && !M.overlayOpen()) M.render(); };
      if (M.syncEnabled?.() && (Date.now()-(M.sync.state()?.last||0)>60000)) await M.sync.syncNow();
      if (me!==cur) throw new Error('گروه تغییر کرد.');
      if (M.sync?.state?.()?.error) G.error='همگام‌سازی حساب کامل نشد. جدول آخرین اطلاعات رسیده به گروه را نشان می‌دهد.';
      else await push({say},cur);
      const g = await api(cur.server,'/api/group',{auth:cur,say,body:{today:M.todayKey()}});
      if (g.you!==cur.id || g.code!==cur.code) throw new Error('عضویت جدول هم‌خوانی ندارد. دوباره همگام کنید.');
      cur.rules=g.rules; cur.kind=g.kind; cur.groupName=g.name; save();
      if (me===cur) {
        if (!G.group || JSON.stringify([G.group.rules?.range,G.group.rules?.cycle])!==JSON.stringify([g.rules?.range,g.rules?.cycle])) G.period=g.rules?.cycle?'cycle':g.rules?.range?0:7;
        G.group=g;
      }

    } catch (e) {
      if (me === cur) G.error = e.message;
      if (e.status === 401) { removeMembership(cur); M.toast(`دسترسی شما به گروه «${cur.groupName}» پایان یافته است (حذف یا خروج).`); }
    }
    G.busy = false; G.note = ''; G.fetched = Date.now();
    if (me && me !== cur) { G.fetched = 0; setTimeout(refresh, 0); } // the person switched groups meanwhile
    if (M.view === 'group' && !M.overlayOpen()) M.render();
  }
  /* The account keeps the list of groups (with tokens, encrypted on the device) so another device gets the same member. */
  M.groupSync = {
    export: () => ({ list: all.map(({ lastSync, ...m }) => m), gone }),
    merge(remote) {
      if (!remote || !Array.isArray(remote.list)) return false;
      let changed = false;
      const goneSet = new Set([...gone, ...(Array.isArray(remote.gone) ? remote.gone : [])]);
      if (goneSet.size !== gone.length) { gone = [...goneSet].slice(-100); changed = true; }
      for (const r of remote.list) {
        if (!r || !r.token || goneSet.has(r.id)) continue;
        const l = all.find(x => x.id === r.id);
        if (l) { if ((r.su || 0) > (l.su || 0)) { l.share = r.share; l.su = r.su; changed = true; } continue; }
        const dup = all.find(x => x.code === r.code && x.server === r.server);
        if (dup) {
          // A different member in the same group may belong to a different person.
          // Never delete a server membership or redirect this device's entries automatically.
          M.toast?.('این گروه روی دستگاه و حساب دو عضویت متفاوت دارد. عضویت همین دستگاه حفظ شد.');
          continue;
        }
        all.push({ ...r }); changed = true;
      }
      const before = all.length;
      all = all.filter(x => !goneSet.has(x.id));
      if (all.length !== before) changed = true;
      if (changed) {
        if (!all.includes(me)) { me = all[0] || null; G.group = null; G.fetched = 0; G.open = null; }
        save(); setTimeout(() => { if (M.view === 'group') M.render(); if (me) pushAll(); }, 0);
      }
      return changed;
    }
  };
  /** Server operator: list every group and member name (needs the ADMIN_KEY set in the hosting panel). */
  M.serverAdmin = () => {
    const server = me?.server || sameOrigin();
    const stored = (() => { try { const x = JSON.parse(localStorage.getItem('mizan-admin') || 'null'); return x && x.tok && x.srv ? x : null; } catch { return null; } })();
    const forget = () => { try { localStorage.removeItem('mizan-admin'); } catch {} };
    const show = async (srv, key, close, say, job) => {
        const r = await api(srv, '/api/admin/groups', { method: 'GET', body: { key }, job, say });
        const ac = (await api(srv, '/api/admin/accounts', { method: 'GET', body: { key } })).accounts;
        close?.();
        const when = iso => iso ? M.fmtDate(M.today(0, new Date(iso)), { year: true }) : '';
        const kb = n => M.fa(Math.max(1, Math.round(n / 1024))) + ' کیلوبایت';
        const draw = (groups, accounts) => `<p class="hint">${M.fa(groups.length)} گروه · ${M.fa(groups.reduce((a, g) => a + g.members.length, 0))} عضو · ${M.fa(accounts.length)} حساب</p>
          <h3 class="sub">گروه‌ها</h3>` + (groups.map(g => `<div class="adm"><div class="row"><h3 class="sub">${E(g.name)} <small class="na">${M.fa(g.members.length)} عضو${g.created ? ' · ' + when(g.created) : ''}</small></h3><span class="row"><button class="btn small" data-ren-group="${E(g.ref)}" data-name="${E(g.name)}">نام</button><button class="btn danger small" data-del-group="${E(g.ref)}" data-name="${E(g.name)}">حذف گروه</button></span></div>
          <ul class="history">${g.members.map(m => `<li class="adm-m"><span>${E(m.name)}${m.owner ? ' <small class="na">(مدیر)</small>' : ''}<br><small class="na">${m.updated ? 'آخرین ارسال: ' + when(m.updated) : 'هنوز دادهٔ ارسال نکرده'}</small></span>
            <span class="row"><button class="btn small" data-ren-m="${E(m.mref)}" data-g="${E(g.ref)}" data-name="${E(m.name)}">نام</button>${m.owner ? '' : `<button class="btn small" data-own-m="${E(m.mref)}" data-g="${E(g.ref)}" data-name="${E(m.name)}">مدیر کن</button>`}<button class="btn danger small" data-del-m="${E(m.mref)}" data-g="${E(g.ref)}" data-name="${E(m.name)}">حذف</button></span></li>`).join('')}</ul></div>`).join('') || '<p class="hint">هنوز گروهی ساخته نشده است.</p>') +
          `<h3 class="sub">حساب‌ها <small class="na">(فقط نام کاربری و حجم؛ داده‌ها رمزگذاری‌شده‌اند)</small></h3>` + (accounts.map(a => `<div class="adm"><div class="row"><span><b dir="ltr">${E(a.user)}</b><br><small class="na">${M.fa(a.days)} روز · ${kb(a.bytes)}${a.last ? ' · آخرین همگام‌سازی ' + when(new Date(a.last).toISOString()) : ' · هنوز دادهای ندارد'}</small></span><button class="btn danger small" data-del-acct="${E(a.user)}">حذف حساب</button></div></div>`).join('') || '<p class="hint">حسابی ساخته نشده است.</p>');
        let groups = r.groups, accounts = ac;
        setTimeout(() => M.sheet('مدیر سرور', '<div data-adm></div><div data-devs></div><div data-fbadm></div>', (root) => {
          const box = root.querySelector('[data-adm]'), paint = () => { box.innerHTML = draw(groups, accounts); };
          paint(); M.adminDevices?.(srv, key, root.querySelector('[data-devs]'), () => { try { localStorage.removeItem('mizan-admin'); } catch {} }); M.fbAdmin?.(srv, key, root.querySelector('[data-fbadm]')).catch(() => {});
          const reload = async () => { groups = (await api(srv, '/api/admin/groups', { method: 'GET', body: { key } })).groups; paint(); };
          box.addEventListener('click', async e => {
            const g = e.target.closest('[data-del-group]'), a = e.target.closest('[data-del-acct]');
            const rg = e.target.closest('[data-ren-group]'), rm = e.target.closest('[data-ren-m]'), om = e.target.closest('[data-own-m]'), dm = e.target.closest('[data-del-m]');
            try {
              if (rg) return M.prompt(`نام جدید گروه «${rg.dataset.name}»`, rg.dataset.name, async v => { try { await api(srv, '/api/admin/group', { method: 'PUT', body: { key, ref: rg.dataset.renGroup, name: v } }); await reload(); M.toast('نام گروه تغییر کرد.'); } catch (ex) { M.toast(ex.message); } });
              if (rm) return M.prompt(`نام جدید برای «${rm.dataset.name}»`, rm.dataset.name, async v => { try { await api(srv, '/api/admin/member', { method: 'PUT', body: { key, ref: rm.dataset.g, mref: rm.dataset.renM, name: v } }); await reload(); M.toast('نام تغییر کرد.'); } catch (ex) { M.toast(ex.message); } });
              if (om && await M.confirm('تغییر مدیر', `«${om.dataset.name}» مدیر این گروه شود؟`, 'مدیرش کن')) { await api(srv, '/api/admin/owner', { method: 'PUT', body: { key, ref: om.dataset.g, mref: om.dataset.ownM } }); await reload(); return M.toast('مدیر گروه تغییر کرد.'); }
              if (dm && await M.confirm('حذف عضو', `«${dm.dataset.name}» از گروه حذف شود؟ داده‌های او از سرور پاک می‌شود.`, 'حذف عضو')) { await api(srv, '/api/admin/member', { method: 'DELETE', body: { key, ref: dm.dataset.g, mref: dm.dataset.delM } }); await reload(); return M.toast('عضو حذف شد.'); }
              if (g && await M.confirm('حذف گروه', `گروه «${g.dataset.name}» و داده‌های همهٔ اعضا از سرور پاک می‌شود. اعضا دسترسی‌شان قطع می‌شود. مطمئنید؟`, 'حذف گروه')) {
                await api(srv, '/api/admin/group', { method: 'DELETE', body: { key, ref: g.dataset.delGroup } }); groups = groups.filter(x => x.ref !== g.dataset.delGroup); paint(); M.toast('گروه حذف شد.');
              } else if (a && await M.confirm('حذف حساب', `حساب «${a.dataset.delAcct}» و همهٔ داده‌های ابری‌اش پاک می‌شود (داده‌های روی دستگاه‌ها می‌ماند). مطمئنید؟`, 'حذف حساب')) {
                await api(srv, '/api/admin/account', { method: 'DELETE', body: { key, user: a.dataset.delAcct } }); accounts = accounts.filter(x => x.user !== a.dataset.delAcct); paint(); M.toast('حساب حذف شد.');
              }
            } catch (ex) { M.toast(ex.message); }
          });
        }), 250);
    };
    if (stored) {
      show(stored.srv, 'tok:' + stored.tok).catch(ex => { if (ex.status === 403) { forget(); M.toast('نشست مدیر پایان یافته؛ دوباره با کلید وارد شو.'); M.serverAdmin(); } else if (ex.status === 409) { forget(); M.toast('این دستگاه هنوز تأیید نشده. اگر مدیر اصلی را از دست داده‌ای (یا ADMIN_RESET را تازه گذاشته‌ای) با کلید دوباره وارد شو.'); M.serverAdmin(); } else M.toast(ex.message); });
      return;
    }
    const label = (M.desktop ? 'ویندوز' : M.androidShell ? 'اندروید' : 'مرورگر') + ' · ' + (navigator.userAgent.match(/(Edg|Chrome|Firefox|Safari)\//)?.[1] || '');
    formSheet('ورود مدیر سرور', field('server', 'آدرس سرور', server, 'dir="ltr"') + `<label class="field"><span>کلید مدیر سرور (ADMIN_KEY)</span><input class="input" type="password" name="key" autocomplete="off" dir="ltr"></label>
      <p class="hint">فقط یک‌بار لازم است؛ بعد از ورود، این دستگاه شناخته می‌شود و کلید ذخیره نمی‌شود. اولین دستگاهی که وارد شود «مدیر اصلی» است؛ دستگاه‌های بعدی باید مدیر اصلی تأییدشان کند. کلید را خودتان در متغیرهای محیطی هاست با نام ADMIN_KEY می‌سازید.</p>`, 'ورود', async (f, close, say, job) => {
      const srv = normServer(f.server.value);
      if (!srv) throw new Error('آدرس سرور معتبر نیست.');
      const lg = await api(srv, '/api/admin/login', { method: 'POST', body: { key: f.key.value, label }, job, say });
      try { localStorage.setItem('mizan-admin', JSON.stringify({ srv, tok: lg.tok })); } catch {}
      if (lg.pending) { close(); M.toast('درخواست ثبت شد؛ مدیر اصلی باید از دستگاه خودش تأیید کند. بعداً دوباره «مدیر سرور» را باز کن.'); return; }
      await show(srv, 'tok:' + lg.tok, close, say, job);
    });
  };
  M.groupKit = { api, wake, formSheet: (...a) => formSheet(...a), field: (...a) => field(...a), normServer, defaultServer: () => me?.server || sameOrigin() };
  M.hasGroups = () => all.length>0;
  M.groupInit = () => {
    if (me) {
      // Give a linked account a chance to pull recent changes before publishing from this device.
      if (M.syncEnabled?.()) M.sync.syncNow().then(()=>{if(!M.sync.state()?.error) pushAll();});
      else pushAll();
    }
    // listeners are always installed: the person may create or join a group later in the same session
    document.addEventListener('visibilitychange', () => {
      if (!all.length) return;
      if (document.hidden) { if (gTimer || changed().length) flush({ keepalive: true }); }
      else if (all.some(x => Date.now() - (x.lastSync || 0) > 60000)) pushAll();
    });
    addEventListener('pagehide', () => { if (all.length && changed().length) flush({ keepalive: true }); });
    addEventListener('online', () => { if (all.length && changed().length) flush(); });
    // the group page stays fresh while it is open
    setInterval(() => { if (me && M.view === 'group' && !document.hidden && !G.busy && !M.overlayOpen() && Date.now() - G.fetched > 30000) refresh(); }, 15000);
  };

  /* ---------- ranking ---------- */
  /** The group's own window (owner-set): start day, optional end day. Period 0 = "the group's window". */
  const grange = () => G.group?.rules?.range || null;
  const cycleConfig = () => G.group?.rules?.cycle || null;
  function cycleWindow(today = M.todayKey()) {
    const c = cycleConfig();
    if (!c) return null;
    if (c.period === 'forty') {
      const anchor = c.anchor || today;
      if (today < anchor) return { s: anchor, e: anchor };
      const offset = Math.floor(M.diffDays(anchor, today) / 40) * 40;
      const s = M.addDays(anchor, offset);
      return { s, e: M.addDays(s, 39) };
    }
    if (c.period === 'month') {
      const C = M.CALS[c.calendar] || M.CALS.jalali;
      const shift = c.calendar === 'hijri' ? (c.hijriOffset || 0) - M.hijriOffset() : 0;
      const key = shift ? M.addDays(today, shift) : today, [y, m] = C.pack(key);
      const s0 = C.from(y, m, 1), s = shift ? M.addDays(s0, -shift) : s0;
      return { s, e: M.addDays(s, C.len(y, m) - 1) };
    }
    const dow = new Date(today + 'T00:00:00Z').getUTCDay();
    const first = c.calendar === 'gregorian' ? 1 : 6; // Gregorian Monday; Iranian calendar weeks Saturday–Friday.
    const s = M.addDays(today, -((dow - first + 7) % 7));
    return { s, e: M.addDays(s, 6) };
  }
  const endKey = () => {
    const t = M.todayKey();
    if (G.period === 'cycle') { const w = cycleWindow(t); return w && w.e < t ? w.e : t; }
    const e = G.period===0 && grange()?.e;
    return e && e < t ? e : t;
  };
  const per = () => {
    if (G.period === 'cycle') { const w = cycleWindow(); return Math.max(1, M.diffDays(w.s, endKey()) + 1); }
    if (G.period !== 0) return G.period;
    const r = grange();
    return r ? Math.max(1, M.diffDays(r.s<M.addDays(M.todayKey(),-39)?M.addDays(M.todayKey(),-39):r.s, endKey()) + 1) : 7;
  };
  const range = (n, end = endKey()) => {
    if (G.period === 'cycle' && end === endKey()) return M.range(cycleWindow().s, end);
    return M.range(M.addDays(end, 1 - n), end);
  };
  function tally(member, n, offset = 0, end = endKey()) { // offset: shift the window back by that many days (previous week etc.)
    const t = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    const days = member.snapshot?.prayer?.days || {};
    range(n, M.addDays(end, -offset)).forEach(d => days[d]?.forEach((x, i) => { t[i] += x; }));
    const recorded = t.slice(0, 7).reduce((a, b) => a + b, 0) + (t[8] || 0), rated = recorded - t[5];
    const qaza = t[3] + (t[8] || 0), missed = t[4], weightedQaza = qaza + missed;
    // One qaza has the same ranking weight as three lazy delays; first opportunity counts as on time.
    const weightedRated = rated + 2 * weightedQaza;
    return { ontime: t[0], first: t[0] + t[1], delayed: t[2], lazy: t[2], ok: t[1], qaza, missed, autoQaza: t[8] || 0,
      weightedPenalty: t[2] + 3 * weightedQaza, none: t[7], recorded, rated,
      rate: weightedRated > 0 ? (t[0] + t[1]) / weightedRated : null, coverage: recorded + t[7] ? recorded / (recorded + t[7]) : 0 };
  }
  const extraKey = e => e.t + '|' + e.n;
  let COLS, columnOwner;
  function loadCols() {
    if (COLS && columnOwner===me.id) return;
    columnOwner=me.id;
    COLS={all:false,keys:[]};
    try {
      const c=JSON.parse(localStorage.getItem('mizan-group-cols:'+me.id) || localStorage.getItem('mizan-group-cols'));
      if (c && Array.isArray(c.keys)) COLS={all:!!c.all,keys:c.keys};
    } catch {}
  }
  const saveCols=()=>{try{localStorage.setItem('mizan-group-cols:'+columnOwner,JSON.stringify(COLS));}catch{}};
  /** Every optional column anyone in the group shares (key, label). */
  function extraOptions(members) {
    const opts = [['streak', 'زنجیرهٔ روزها'], ['score', 'عملکرد کل']];
    const seen = new Set();
    members.forEach(m => m.snapshot?.extras?.forEach(e => { if (!seen.has(extraKey(e))) { seen.add(extraKey(e)); opts.push([extraKey(e), e.n]); } }));
    const gseen = new Set();
    members.forEach(m => m.snapshot?.extras?.forEach(e => { if (e.gp && !gseen.has(e.n)) { gseen.add(e.n); opts.push(['goal|' + e.n, 'هدف بزرگ ٪ — ' + e.n]); } }));
    return opts;
  }
  const pad2 = x => String(x).padStart(2, '0');
  const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return M.fa(pad2(Math.floor(m / 60)) + ':' + pad2(m % 60)); };
  /** Summary of one shared item over the last n days. Unrecorded days are left out, never counted as "no". */
  function agg(e, n, end = endKey()) {
    const vals = range(n, end).map(d => e.d[d]).filter(v => v !== undefined);
    const r = { e, n: vals.length };
    if (!vals.length) return r;
    if (e.t === 'bool') { r.yes = vals.filter(Boolean).length; return r; }
    if (e.t === 'time') {
      const ms = vals.filter(v => typeof v === 'string').map(v => M.minutes(v));
      r.n = ms.length; if (!ms.length) return r;
      let x = 0, y = 0; // circular mean, so 23:30 and 00:30 average to 00:00
      ms.forEach(m => { const a = m / 1440 * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); });
      r.mean = (Math.atan2(y, x) / (2 * Math.PI) * 1440 + 1440) % 1440;
      const diffs = ms.map(m => (((m - r.mean + 720) % 1440) + 1440) % 1440 - 720);
      r.dev = diffs.reduce((s, d) => s + Math.abs(d), 0) / diffs.length;
      r.early = r.mean + Math.min(...diffs); r.late = r.mean + Math.max(...diffs);
      return r;
    }
    const nums = vals.filter(v => typeof v === 'number');
    r.n = nums.length; if (!nums.length) return r;
    r.sum = nums.reduce((a, b) => a + b, 0); if (e.t === "counter" && e.totals?.end === end && Number.isFinite(e.totals[n])) r.sum=e.totals[n]; r.avg = r.sum / nums.length; r.max = Math.max(...nums); r.min = Math.min(...nums);
    return r;
  }
  const fmtVal = (e, v) => e.t === 'duration' ? M.fmtDuration(v) : M.num(v);
  /** Short cell for the table: { main, sub }, or null when the member did not share this column. */
  function cell(member, key, n) {
    const s = member.snapshot;
    if (key === 'streak') return s?.stats?.streak == null ? null : { main: M.fa(s.stats.streak) + ' روز' };
    if (key === 'score') return s?.stats?.score == null ? null : { main: M.fa(s.stats.score) + '٪' };
    if (key.startsWith('goal|')) {
      const g = s?.extras?.find(x => x.n === key.slice(5) && x.gp)?.gp;
      return g ? { main: M.fa(Math.min(100, Math.floor(g.s / g.t * 100))) + '٪', sub: g.e == null ? '' : g.e > 0 ? M.fa(g.e) + ' روز مانده' : 'مهلت تمام' } : null;
    }
    const e = s?.extras?.find(x => extraKey(x) === key);
    if (!e) return null;
    const a = agg(e, n);
    if (!a.n) return { main: '—' };
    if (e.t === 'bool') return n === 1 ? { main: a.yes ? '✓' : '✗' } : { main: `${M.fa(a.yes)} از ${M.fa(a.n)}` };
    if (e.t === 'time') return { main: hm(a.mean), sub: a.n >= 3 && a.dev >= 1 ? '±' + M.fa(Math.round(a.dev)) + ' دقیقه' : '' };
    if (e.t === 'counter') return {main:M.num(a.sum),sub:n>1?'جمع بازه':'امروز'};
    const v = n === 1 ? a.sum : a.avg;
    const sub = e.g ? M.fa(Math.round(a.avg / e.g * 100)) + '٪ هدف' : (n === 1 ? '' : 'میانگین روزانه');
    return { main: fmtVal(e, v), sub };
  }
  /** Long text for the expanded row and the profile sheet. */
  function detail(member, key, n) {
    const s = member.snapshot;
    if (key === 'streak') return s?.stats?.streak == null ? null : M.fa(s.stats.streak) + ' روز';
    if (key === 'score') return s?.stats?.score == null ? null : M.fa(s.stats.score) + '٪';
    if (key.startsWith('goal|')) {
      const g = s?.extras?.find(x => x.n === key.slice(5) && x.gp)?.gp;
      return g ? `${M.num(g.s)} از ${M.num(g.t)} (${M.fa(Math.min(100, Math.floor(g.s / g.t * 100)))}٪)` + (g.e == null ? '' : g.e > 0 ? ` · ${M.fa(g.e)} روز مانده` : ' · مهلت تمام شد') : null;
    }
    const e = s?.extras?.find(x => extraKey(x) === key);
    if (!e) return null;
    const a = agg(e, n);
    if (!a.n) return 'در این بازه ثبت نشده';
    if (e.t === 'bool') return `${M.fa(a.yes)} از ${M.fa(a.n)} روز ثبت‌شده (${M.fa(Math.round(a.yes / a.n * 100))}٪)`;
    if (e.t === 'time') return `میانگین ${hm(a.mean)}` + (a.n > 1 ? ` · زودترین ${hm(a.early)} · دیرترین ${hm(a.late)} · پراکندگی ±${M.fa(Math.round(a.dev))} دقیقه` : '');
    let t = `میانگین روزانه ${fmtVal(e, a.avg)}`;
    if (a.n > 1) t += ` · بیشترین ${fmtVal(e, a.max)} · کمترین ${fmtVal(e, a.min)} · مجموع ${fmtVal(e, a.sum)}`;
    if (e.g) t += ` · ${M.fa(Math.round(a.avg / e.g * 100))}٪ هدف`;
    return t;
  }

  /* ---------- owner's ranking criteria ---------- */
  const KIND_LABEL = { prayer: 'نماز اول وقت', bool: 'انجام روزانه', counter: 'شمارنده (جمع بازه)', duration: 'مدت (میانگین/هدف)', time: 'ساعت (تا موعد)' };
  const critLabel = c => c.k === 'prayer' ? 'نماز اول وقت' : c.n;
  /** The owner's rules. A criterion whose kind does not match what members actually share under that name
   *  (e.g. saved as a daily yes/no but shared as a counter) follows the shared kind, so it ranks like the manual choice does. */
  const rulesOf = () => {
    return rulesFor(per(), endKey());
  };
  function rulesFor(n, end, from = null) {
    const r = G.group?.rules;
    if (!r?.crit?.length) return null;
    const list = members();
    const crit = r.crit.map(c => {
      if (c.k === 'prayer') return c;
      const all = list.flatMap(m => m.snapshot?.extras || []), nm = keyName(c.n);
      const same = all.some(e => e.t === c.k && e.n === nm);
      if (same && (c.k === 'bool' || c.g > 0)) return c;
      const alt = same ? { t: c.k } : all.find(e => e.n === nm && ['counter', 'bool', 'duration'].includes(e.t));
      if (!alt) return c;
      const o = { ...c, k: alt.t };
      if (alt.t !== 'bool' && !(o.g > 0)) {
        const best = Math.max(0, ...list.map(m => {
          const e = m.snapshot?.extras?.find(x => x.t === alt.t && x.n === nm);
          if (from && e) {
            const vals = Object.entries(e.d || {}).filter(([d]) => d >= from && d <= end).map(([,v]) => v).filter(Number.isFinite);
            return vals.length ? (alt.t === 'counter' ? vals.reduce((a,b)=>a+b,0) / n : vals.reduce((a,b)=>a+b,0) / vals.length) : 0;
          }
          const a = e && agg(e, n, end);
          return a && a.n ? (alt.t === 'counter' ? a.sum / n : a.avg) : 0;
        }));
        o.g = best > 0 ? best : 1;
      }
      return o;
    });
    return { ...r, crit };
  }
  /** Fraction 0..1 of one criterion for a member over n days, or null when it cannot be computed (not shared / nothing recorded). */
  function critFrac(m, c, n, end) {
    if (c.k === 'prayer') { const t = tally(m, n, 0, end); return t.rate; }
    const e = m.snapshot?.extras?.find(x => x.t === c.k && x.n === keyName(c.n));
    if (!e) return null;
    const a = agg(e, n, end);
    if (!a.n) return null;
    if (c.k === 'bool') return a.yes / a.n;
    if (c.k === 'time') {
      const dl = M.minutes(c.tm);
      const ms = range(n, end).map(d => e.d[d]).filter(v => typeof v === 'string').map(v => M.minutes(v));
      return ms.length ? ms.filter(v => ((v - dl + 720) % 1440 + 1440) % 1440 - 720 <= 0).length / ms.length : null;
    }
    return Math.min(1, (c.k==='counter' ? a.sum/n : a.avg) / c.g);
  }

  function score(m, rules, n, end = endKey()) {
    const parts = rules.crit.map(c => { const f = critFrac(m, c, n, end); return { c, f, pts: (f == null ? 0 : f) * c.w }; });
    const counters=rules.crit.filter(c=>c.k==='counter');
    const volume=counters.length===1 ? counterValue(m,counters[0],n,end) : null;
    return {total:parts.reduce((a,p)=>a+p.pts,0),parts,ok:parts.some(p=>p.f!=null),volume:volume??-1};
  }
  function olderTotal(item,goal,before) {
    let total=0;
    for (const date of Object.keys(M.state.days)) {
      if (date<goal.s || date>=before || (goal.e && date>goal.e)) continue;
      const v=M.groupValue?M.groupValue(date,item):M.value(date,item.id);
      if (Number.isFinite(v) && v>0) total+=v;
    }
    return total;
  }
  function members() {
    return G.group?.you===me?.id && G.group?.code===me?.code ? G.group.members : [];
  }
  function goalRows(list,g) {
    return list.map(m=>({m,s:m.snapshot?.extras?.find(e=>e.t==='counter' && e.n===keyName(g.n))?.gs}))
      .filter(p=>Number.isFinite(p.s)).sort((a,b)=>b.s-a.s || a.m.id.localeCompare(b.m.id));
  }
  function counterValue(m,c,n,end) {
    const e=m.snapshot?.extras?.find(x=>x.t==='counter' && x.n===keyName(c.n));
    return e ? agg(e,n,end).sum ?? null : null;
  }
  function compareScores(a,b) {
    return Number(b.sc.ok)-Number(a.sc.ok) || b.sc.total-a.sc.total || b.sc.volume-a.sc.volume;
  }
  function rankedRows(rows,compare) {
    let rank=0;
    return rows.map((r,i)=>{
      if (!i || compare(rows[i-1],r)!==0) rank=i+1;
      return [r,rank];
    });
  }

  const chosenCols = opts => opts.filter(o => COLS.all || COLS.keys.includes(o[0]));

  /** One-line highlight for the last 7 days: best on-time rate and biggest improvement over the week before. */
  /** Shared goal: everyone's part added up. Shown above the table. */
  function goalSection(list) {
    const g = G.group?.rules?.goal;
    if (!g) return '';
    const parts=goalRows(list,g), sum=parts.reduce((a,p)=>a+p.s,0);
    const pct = Math.min(100, Math.floor(sum / g.t * 100)), today = M.todayKey();
    const left = g.e ? M.diffDays(today, g.e) : null;
    const breakdown=parts.map(p=>`<li><bdi>${E(p.m.name)}</bdi><strong dir="ltr">${M.num(p.s)}</strong></li>`).join('');

    return `<div class="g-goal"><div class="goal-top"><b>🎯 هدف گروه: ${E(g.n)}</b><span>${M.fa(pct)}٪</span></div>
      <div class="t-bar"><i style="width:${pct}%"></i></div>
      <small class="na">${M.num(sum)} از ${M.num(g.t)} · از ${E(M.fmtDate(g.s,{year:true}))}${left==null?'':left>=0?' · '+M.fa(left)+' روز مانده':' · پایان یافته'}</small>
      ${parts.length?`<details open><summary>سهم اعضا از شروع هدف</summary><ul class="g-parts">${breakdown}</ul></details>`:''}
      ${parts.length<list.length?`<small class="na">برای ${M.fa(list.length-parts.length)} نفر دادهٔ کافی نرسیده. اشتراک شمارنده و همگام‌سازی را بررسی کنید.</small>`:''}</div>`;

  }
  /** General groups: the report ranks members by the owner's criteria. */
  function reportGeneral(days, end, periodLabel, rules) {
    const list=members();
    const rows=list.map(m=>({m,sc:rules?score(m,rules,days,end):null})).sort((a,b)=>(rules?compareScores(a,b):0)||a.m.id.localeCompare(b.m.id));
    const ranks=rankedRows(rows,rules?compareScores:()=>0).map(([r,n])=>r.sc?.ok?M.fa(n):'—');
    const result=r=>!r.sc?.ok?'بدون رتبه':M.fa(Math.round(r.sc.total*10)/10)+' امتیاز'+(r.sc.volume>=0?' · '+M.num(r.sc.volume)+' '+critLabel(rules.crit.find(c=>c.k==='counter')):'');
    const line=(r,i)=>ranks[i]+'. '+r.m.name+' · '+result(r);


    const text = `گزارش ${days === 7 ? 'هفتگی' : 'ماهانه'} گروه «${G.group.name}»\n${periodLabel}\n` + rows.map(line).join('\n');
    M.sheet('گزارش مدیر', `<div class="tabs"><button class="${days === 7 ? 'on' : ''}" data-rd="7">۷ روز اخیر</button><button class="${days === 30 ? 'on' : ''}" data-rd="30">۳۰ روز اخیر</button><button data-mode="month">از امروز تا پایان ماه</button><button data-mode="shared">از اولین ثبت مشترک</button></div><p class="hint">${E(periodLabel)}</p>
      <ul class="history">${rows.map((r,i)=>`<li><span>${ranks[i]}. ${E(r.m.name)}</span><b>${E(result(r))}</b></li>`).join('')}</ul>
      ${rules ? '' : '<p class="hint">ابتدا معیارهای رتبه‌بندی را تعیین کنید.</p>'}
      <button class="btn primary wide" data-copy>کپی متن گزارش</button>`, (root, close) => {
      root.addEventListener('click', async e => {
        const d = e.target.closest('[data-rd]')?.dataset.rd;
        if (d) { close(); setTimeout(() => reportSheet(Number(d)), 200); return; }
        const mode=e.target.closest('[data-mode]')?.dataset.mode;
        if(mode){close();setTimeout(()=>reportTimed(mode==='shared'?{type:'shared'}:{type:'month',calendar:'jalali',start:'fajr',end:'sunset'}),200);return;}
        if (e.target.closest('[data-copy]')) { try { await navigator.clipboard.writeText(text); M.toast('کپی شد ✓'); } catch { M.toast('کپی ممکن نشد.'); } }
      });
    });
  }
  /** Owner: weekly / monthly summary of every member, copyable as text for the family chat. */
  const localDayStart = key => new Date(key + 'T00:00:00').getTime();
  const localDateKey = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  const logicalDayStart = key => {
    const fajr = Number(M.ptTimes?.(key)?.fajr);
    return Number.isFinite(fajr) ? fajr : null;
  };
  const prayerDateKeyAt = timestamp => {
    const civil = localDateKey(new Date(timestamp)), boundary = logicalDayStart(civil);
    return boundary == null ? null : (timestamp < boundary ? M.addDays(civil, -1) : civil);
  };
  const isFullReportDay = (date, start, end) => {
    const first = logicalDayStart(date), next = logicalDayStart(M.addDays(date, 1));
    return first != null && next != null && start <= first && end >= next - 1;
  };
  function summarizeTimedPrayer(t) {
    const recorded=t.slice(0,7).reduce((a,b)=>a+b,0)+(t[8]||0), rated=recorded-t[5];
    const qaza=t[3]+(t[8]||0), missed=t[4], weightedQaza=qaza+missed, weightedRated=rated+2*weightedQaza;
    return {ontime:t[0],first:t[0]+t[1],delayed:t[2],lazy:t[2],ok:t[1],qaza,missed,autoQaza:t[8]||0,weightedPenalty:t[2]+3*weightedQaza,none:t[7],recorded,rated,rate:weightedRated>0?(t[0]+t[1])/weightedRated:null,coverage:recorded+t[7]?recorded/(recorded+t[7]):0};
  }
  function timedPrayer(member, start, end) {
    const t=[0,0,0,0,0,0,0,0,0], p=member.snapshot?.prayer||{}, days=p.days||{}, events=p.events, legacy=p.legacy||{}; let unknown=0;
    const first=prayerDateKeyAt(start), last=prayerDateKeyAt(end);
    const inRange=date=>(!first||date>=first)&&(!last||date<=last);
    const keys=new Set([...Object.keys(days),...Object.keys(events||{})]);
    for(const date of keys) {
      if(!inRange(date)) continue;
      const daily=days[date];
      if(events && Array.isArray(events[date])) {
        events[date].forEach(pair=>{if(pair[0]>=start&&pair[0]<=end)t[pair[1]]++;});
        unknown+=Number(legacy[date])||0;
      } else if(daily) unknown+=daily.reduce((a,b)=>a+b,0);
    }
    return {...summarizeTimedPrayer(t),unknown};
  }
  function timedValues(e, start, end) {
    const values=[]; let unknown=0;
    const first=prayerDateKeyAt(start), last=prayerDateKeyAt(end);
    const inRange=date=>(!first||date>=first)&&(!last||date<=last);
    for(const [date,value] of Object.entries(e?.d||{})) {
      if(!inRange(date)) continue;
      const full=isFullReportDay(date,start,end),at=Number(e.ts?.[date]);
      if(e.t==='counter'||e.t==='duration') {
        const rows=e.ev?.[date], baseline=Number(e.base?.[date]);
        if(!Array.isArray(rows) || !Number.isFinite(baseline)) { unknown++; continue; }
        const selected=rows.filter(pair=>pair[0]>=start&&pair[0]<=end);
        if(selected.length) values.push([date,selected.reduce((sum,pair)=>sum+pair[1],0)]);
        if(Math.abs(baseline)>1e-9) unknown++;
        continue;
      }
      if(Number.isFinite(at)) {if(at>=start&&at<=end)values.push([date,value]);}
      else if(full) values.push([date,value]); else unknown++;
    }
    return {values,unknown};
  }
  function timedAgg(e,start,end) {
    const found=timedValues(e,start,end), vals=found.values.map(x=>x[1]), r={e,n:vals.length,unknown:found.unknown};
    if(!vals.length)return r;
    if(e.t==='bool'){r.yes=vals.filter(Boolean).length;return r;}
    if(e.t==='time'){
      const ms=vals.filter(v=>typeof v==='string').map(v=>M.minutes(v));r.n=ms.length;if(!ms.length)return r;
      let x=0,y=0;ms.forEach(m=>{const a=m/1440*2*Math.PI;x+=Math.cos(a);y+=Math.sin(a);});r.mean=(Math.atan2(y,x)/(2*Math.PI)*1440+1440)%1440;
      const diffs=ms.map(m=>(((m-r.mean+720)%1440)+1440)%1440-720);r.dev=diffs.reduce((s,d)=>s+Math.abs(d),0)/diffs.length;r.early=r.mean+Math.min(...diffs);r.late=r.mean+Math.max(...diffs);return r;
    }
    const nums=vals.filter(Number.isFinite);r.n=nums.length;if(!nums.length)return r;r.sum=nums.reduce((a,b)=>a+b,0);r.avg=r.sum/nums.length;r.max=Math.max(...nums);r.min=Math.min(...nums);return r;
  }
  function timedCritFrac(member,c,start,end) {
    if(c.k==='prayer')return timedPrayer(member,start,end).rate;
    const e=member.snapshot?.extras?.find(x=>x.t===c.k&&x.n===keyName(c.n));if(!e)return null;
    const a=timedAgg(e,start,end);if(!a.n)return null;if(c.k==='bool')return a.yes/a.n;
    if(c.k==='time'){const dl=M.minutes(c.tm),vals=timedValues(e,start,end).values.map(x=>x[1]).filter(v=>typeof v==='string').map(v=>M.minutes(v));return vals.length?vals.filter(v=>((v-dl+720)%1440+1440)%1440-720<=0).length/vals.length:null;}
    const first=prayerDateKeyAt(start),last=prayerDateKeyAt(end);
    const span=Math.max(1,M.diffDays(first||localDateKey(new Date(start)),last||localDateKey(new Date(end)))+1);
    return Math.max(0,Math.min(1,(c.k==='counter'?a.sum/span:a.avg)/c.g));
  }
  function timedScore(member,rules,start,end) {
    const parts=rules.crit.map(c=>{const f=timedCritFrac(member,c,start,end);return {c,f,pts:(f==null?0:f)*c.w};}), counters=rules.crit.filter(c=>c.k==='counter');
    const volume=counters.length===1?timedAgg(member.snapshot?.extras?.find(x=>x.t==='counter'&&x.n===keyName(counters[0].n)),start,end).sum??null:null;
    return {total:parts.reduce((a,p)=>a+p.pts,0),parts,ok:parts.some(p=>p.f!=null),volume:volume??-1};
  }
  function hasSharedRegistration(member,date) {
    const start=logicalDayStart(date), next=logicalDayStart(M.addDays(date,1));
    if(start==null||next==null)return false;
    const inDay=at=>Number.isFinite(Number(at))&&Number(at)>=start&&Number(at)<next;
    const p=member.snapshot?.prayer||{};
    if(Object.values(p.events||{}).some(rows=>Array.isArray(rows)&&rows.some(pair=>inDay(pair[0]))))return true;
    if((Number(p.legacy?.[date])||0)>0)return true;
    if(!p.events && (p.days?.[date]||[]).some(n=>n>0))return true;
    for(const e of member.snapshot?.extras||[]) {
      if(Object.values(e.ev||{}).some(rows=>Array.isArray(rows)&&rows.some(pair=>inDay(pair[0]))))return true;
      if(Object.values(e.ts||{}).some(inDay))return true;
      if(Number(e.base?.[date])>0)return true;
      if(Object.prototype.hasOwnProperty.call(e.d||{},date)&&!e.ev?.[date]&&!e.ts?.[date])return true;
    }
    return false;
  }
  function reportWindow(config) {
    const now=Date.now(),today=M.prayerDayKey(now),list=members();
    if(!M.ptLoc?.())return {error:'برای مرزبندی دقیق روز بر اساس اذان صبح، ابتدا موقعیت مکانی و اوقات شرعی را در تنظیمات فعال کن.'};
    if(config.type==='shared'){
      const dates=M.range(M.addDays(today,-39),today),common=dates.find(date=>list.length&&list.every(m=>hasSharedRegistration(m,date)));
      if(!common)return {error:'در ۴۰ روز اخیر روزی پیدا نشد که همهٔ اعضای فعلی گروه در آن حداقل یک مورد اشتراکی ثبت کرده باشند.'};
      const start=logicalDayStart(common),endDate=prayerDateKeyAt(now);
      if(start==null||!endDate)return {error:'زمان اذان صبح برای محاسبهٔ این بازه در دسترس نیست.'};
      return {start,end:now,startDate:common,endDate,label:'از اولین روز ثبت مشترک اعضای فعلی تا همین لحظه'};
    }
    const civilToday=today,cal=M.CALS[config.calendar]||M.CALS.jalali,[year,month]=cal.pack(civilToday),last=cal.from(year,month,cal.len(year,month)),next=M.addDays(last,1),todayTimes=M.ptTimes?.(civilToday),lastTimes=M.ptTimes?.(last),nextTimes=M.ptTimes?.(next);
    let start;
    if(config.start==='now')start=now;
    else if(!todayTimes)return {error:'برای محاسبهٔ اذان صبح یا مغرب، اوقات شرعی امروز در دسترس نیست.'};
    else start=+(config.start==='maghrib'?todayTimes.maghrib:todayTimes.fajr);
    let end;
    if(config.end==='sunset'){if(!lastTimes)return {error:'برای محاسبهٔ غروب آخرین روز ماه، اوقات شرعی آخرین روز در دسترس نیست.'};end=+lastTimes.sunset;}
    else if(config.end==='beforeFajr'){if(!nextTimes)return {error:'برای محاسبهٔ اذان صبح فردای آخر ماه، اوقات شرعی در دسترس نیست.'};end=+nextTimes.fajr-1;}
    else {const hour=Number(config.end);if(![1,2,3,4,5].includes(hour))return {error:'ساعت پایان گزارش معتبر نیست.'};end=localDayStart(next)+hour*3600000-1;}
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<start)return {error:'بازهٔ زمانی انتخاب‌شده معتبر نیست؛ ساعت شروع باید پیش از پایان باشد.'};
    const startDate=prayerDateKeyAt(start),endDate=prayerDateKeyAt(end);
    if(!startDate||!endDate)return {error:'مرز اذان صبح برای این بازه قابل محاسبه نیست.'};
    const startLabel=config.start==='now'?'همین لحظه':config.start==='maghrib'?'اذان مغرب امروز':'اذان صبح امروز',endLabel=config.end==='sunset'?'غروب آخرین روز ماه':config.end==='beforeFajr'?'پیش از اذان صبح فردا':M.fa(config.end)+' بامداد روز بعد';
    return {start,end,startDate,endDate,label:'از '+startLabel+' تا '+endLabel+' · '+M.fmtCal(civilToday,config.calendar,{year:true})};
  }
  function reportTimed(config) {
    const w=reportWindow(config),list=members(),tabs='<div class="tabs"><button data-mode="days" data-days="7">۷ روز اخیر</button><button data-mode="days" data-days="30">۳۰ روز اخیر</button><button class="'+(config.type==='month'?'on':'')+'" data-mode="month">از امروز تا پایان ماه</button><button class="'+(config.type==='shared'?'on':'')+'" data-mode="shared">از اولین ثبت مشترک</button></div>';
    const controls=config.type==='month'?'<div class="g-report-options">'+
      '<label class="field"><span>نوع تقویم</span><select class="input" data-opt="calendar"><option value="jalali" '+(config.calendar==='jalali'?'selected':'')+'>شمسی</option><option value="hijri" '+(config.calendar==='hijri'?'selected':'')+'>قمری</option><option value="gregorian" '+(config.calendar==='gregorian'?'selected':'')+'>میلادی</option></select></label>'+
      '<label class="field"><span>شروع بازه</span><select class="input" data-opt="start"><option value="fajr" '+(config.start==='fajr'?'selected':'')+'>از اذان صبح امروز</option><option value="maghrib" '+(config.start==='maghrib'?'selected':'')+'>از اذان مغرب امروز</option><option value="now" '+(config.start==='now'?'selected':'')+'>از همین لحظه</option></select></label>'+
      '<label class="field"><span>پایان بازه</span><select class="input" data-opt="end"><option value="sunset" '+(config.end==='sunset'?'selected':'')+'>غروب آخرین روز ماه</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(config.end===String(n)?'selected':'')+'>تا ساعت '+M.fa(n)+' بامداد روز بعد</option>').join('')+'<option value="beforeFajr" '+(config.end==='beforeFajr'?'selected':'')+'>تا قبل از اذان صبح فردا</option></select></label></div>':'';
    if(w.error){M.sheet('گزارش مدیر',tabs+controls+'<p class="hint">'+E(w.error)+'</p>',(root,close)=>{root.addEventListener('change',e=>{if(!e.target.dataset.opt)return;const c={type:'month',calendar:root.querySelector('[data-opt="calendar"]').value,start:root.querySelector('[data-opt="start"]').value,end:root.querySelector('[data-opt="end"]').value};close();setTimeout(()=>reportTimed(c),180);});root.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b){close();setTimeout(()=>reportSheet(b.dataset.mode==='days'?Number(b.dataset.days):b.dataset.mode==='shared'?{type:'shared'}:{type:'month',calendar:'jalali',start:'fajr',end:'sunset'}),180);}});});return;}
    const days=Math.max(1,M.diffDays(w.startDate,w.endDate)+1),rules=rulesFor(days,w.endDate,w.startDate);
    const rows=rules?list.map(m=>({m,sc:timedScore(m,rules,w.start,w.end)})).sort((a,b)=>compareScores(a,b)||a.m.id.localeCompare(b.m.id)):list.map(m=>({m,a:timedPrayer(m,w.start,w.end)})).sort((a,b)=>(b.a.rate??-1)-(a.a.rate??-1)||(a.a.qaza+a.a.missed)-(b.a.qaza+b.a.missed));
    const unknown=rules?rows.reduce((sum,r)=>sum+rules.crit.reduce((n,c)=>n+(c.k==='prayer'?timedPrayer(r.m,w.start,w.end).unknown:(timedValues(r.m.snapshot?.extras?.find(x=>x.t===c.k&&x.n===keyName(c.n)),w.start,w.end).unknown||0)),0),0):rows.reduce((n,r)=>n+r.a.unknown,0);
    const ranks=rules?rankedRows(rows,compareScores).map(([r,n])=>r.sc?.ok?M.fa(n):'—'):null;
    const line=rules?(r,i)=>ranks[i]+'. '+r.m.name+' · '+(!r.sc?.ok?'بدون رتبه':M.fa(Math.round(r.sc.total*10)/10)+' امتیاز'):(r,i)=>M.fa(i+1)+'. '+r.m.name+': '+(r.a.rate==null?'ثبت نشده':M.pct(r.a.rate)+' اول وقت')+' · قضا/ترک '+M.fa(r.a.qaza+r.a.missed);
    const text='گزارش گروه «'+G.group.name+'»\n'+w.label+'\n'+rows.map(line).join('\n');
    const listHtml=rules?rows.map((r,i)=>'<li><span>'+ranks[i]+'. '+E(r.m.name)+'</span><b>'+E(!r.sc?.ok?'بدون رتبه':M.fa(Math.round(r.sc.total*10)/10)+' امتیاز')+'</b></li>').join(''):rows.map(r=>'<li><span>'+E(r.m.name)+'</span><b>'+(r.a.rate==null?'ثبت نشده':M.pct(r.a.rate))+' <small class="na">قضا/ترک '+M.fa(r.a.qaza+r.a.missed)+' · پوشش '+M.pct(r.a.coverage)+'</small></b></li>').join('');
    const info=config.type==='shared'?'روز شروع نخستین تاریخی است که همهٔ اعضای فعلی گروه در آن حداقل یک مورد اشتراکی ثبت کرده‌اند.':'روز از اذان صبح تا پیش از اذان صبح روز بعد محاسبه می‌شود و قضای خودکار در آستانهٔ فجر بعدی قطعی می‌شود.';
    const warning=unknown?'<p class="hint">برای '+M.fa(unknown)+' مورد زمان دقیق ثبت در دسترس نیست؛ بنابراین در محاسبهٔ این بازه لحاظ نشده‌اند.</p>':'';
    const retention='<p class="hint">اطلاعات قدیمی‌تر از ۴۰ روز در سرور نگهداری نمی‌شود و فقط روی گوشی اعضا قرار دارد؛ بنابراین امکان بررسی ثبت‌های مشترک پیش از این بازه وجود ندارد.</p>';
    M.sheet('گزارش مدیر',tabs+controls+'<p class="hint">'+E(w.label)+'</p><ul class="history">'+listHtml+'</ul><p class="hint">'+E(info)+'</p>'+warning+retention+'<p class="hint">این گزارش فقط از داده‌هایی ساخته می‌شود که اعضا با اجازهٔ خودشان در جدول گروه به اشتراک گذاشته‌اند.</p><button class="btn primary wide" data-copy>کپی متن گزارش</button>',(root,close)=>{
      root.addEventListener('change',e=>{if(!e.target.dataset.opt)return;const c={type:'month',calendar:root.querySelector('[data-opt="calendar"]').value,start:root.querySelector('[data-opt="start"]').value,end:root.querySelector('[data-opt="end"]').value};close();setTimeout(()=>reportTimed(c),180);});
      root.addEventListener('click',async e=>{const b=e.target.closest('[data-mode]');if(b){close();setTimeout(()=>reportSheet(b.dataset.mode==='days'?Number(b.dataset.days):b.dataset.mode==='shared'?{type:'shared'}:{type:'month',calendar:'jalali',start:'fajr',end:'sunset'}),180);return;}if(e.target.closest('[data-copy]')){try{await navigator.clipboard.writeText(text);M.toast('کپی شد ✓');}catch{M.toast('کپی ممکن نشد.');}}});
    });
  }
  function reportSheet(days = 7) {
    if (days && typeof days === 'object') return reportTimed(days);
    const end = M.todayKey(), rules = rulesFor(days, end);
    const periodLabel = M.fmtDate(M.addDays(end, 1-days), {year:true}) + ' تا ' + M.fmtDate(end, {year:true});
    if (rules || noPrayer()) return reportGeneral(days, end, periodLabel, rules);
    const list = G.group.members, rows = list.map(m => ({ m, a: tally(m, days, 0, end), b: tally(m, days, days, end) })).sort((x, y) => (y.a.rate ?? -1) - (x.a.rate ?? -1) || (x.a.qaza + x.a.missed) - (y.a.qaza + y.a.missed));
    const dlt = r => r.a.rate != null && r.b.rate != null ? Math.round((r.a.rate - r.b.rate) * 100) : null;
    const line = (r, i) => `${M.fa(i + 1)}. ${r.m.name}: ${r.a.rate == null ? 'ثبت نشده' : M.pct(r.a.rate) + ' اول وقت'}${dlt(r) == null ? '' : dlt(r) === 0 ? '' : ` (${dlt(r) > 0 ? '▲' : '▼'}${M.fa(Math.abs(dlt(r)))})`}${r.a.rated ? ` · قضا/ترک ${M.fa(r.a.qaza + r.a.missed)}` : ''}`;
    const idle = rows.filter(r => !r.a.rated).map(r => r.m.name);
    const g=G.group.rules?.goal, gsum=g?goalRows(list,g).reduce((a,p)=>a+p.s,0):0;
    const text = `گزارش ${days === 7 ? 'هفتگی' : 'ماهانه'} گروه «${G.group.name}»\n${periodLabel}\n` + rows.map(line).join('\n') + (idle.length ? `\nبدون ثبت: ${idle.join('، ')}` : '') + (g ? `\nهدف مشترک «${g.n}»: ${M.num(gsum)} از ${M.num(g.t)} (${M.fa(Math.min(100, Math.floor(gsum / g.t * 100)))}٪)` : '');
    M.sheet(`گزارش مدیر`, `<div class="tabs"><button class="${days === 7 ? 'on' : ''}" data-rd="7">۷ روز اخیر</button><button class="${days === 30 ? 'on' : ''}" data-rd="30">۳۰ روز اخیر</button><button data-mode="month">از امروز تا پایان ماه</button><button data-mode="shared">از اولین ثبت مشترک</button></div><p class="hint">${E(periodLabel)}</p>
      <ul class="history">${rows.map((r, i) => `<li><span>${M.fa(i + 1)}. ${E(r.m.name)}</span><b>${r.a.rate == null ? 'ثبت نشده' : M.pct(r.a.rate)}${dlt(r) ? ` <small class="${dlt(r) > 0 ? 'ok' : 'bad'}">${dlt(r) > 0 ? '▲' : '▼'}${M.fa(Math.abs(dlt(r)))}</small>` : ''} <small class="na">قضا/ترک ${M.fa(r.a.qaza + r.a.missed)} · پوشش ${M.pct(r.a.coverage)}</small></b></li>`).join('')}</ul>
      ${idle.length ? `<p class="hint">⚠ بدون ثبت نماز در این بازه: ${E(idle.join('، '))}</p>` : ''}
      <p class="hint">این گزارش فقط از داده‌هایی ساخته می‌شود که اعضا با اجازهٔ خودشان در جدول گروه به اشتراک گذاشته‌اند.</p>
      <button class="btn primary wide" data-copy>کپی متن گزارش</button>`, (root, close) => {
      root.addEventListener('click', async e => {
        const d = e.target.closest('[data-rd]')?.dataset.rd;
        if (d) { close(); setTimeout(() => reportSheet(Number(d)), 200); return; }
        const mode=e.target.closest('[data-mode]')?.dataset.mode;
        if(mode){close();setTimeout(()=>reportTimed(mode==='shared'?{type:'shared'}:{type:'month',calendar:'jalali',start:'fajr',end:'sunset'}),200);return;}
        if (e.target.closest('[data-copy]')) { try { await navigator.clipboard.writeText(text); M.toast('کپی شد ✓'); } catch { M.toast('کپی ممکن نشد.'); } }
      });
    });
  }

  function goalSheet() {
    const mine = [...M.state.config.items,...(!isGen()?M.fastingItems?.()||[]:[])].filter(i => !i.prayer && !i.archivedAt && i.type === 'counter'), cur = G.group.rules?.goal;
    M.sheet('هدف مشترک گروه', `<p class="hint">مجموع یک شمارنده (مثلاً صلوات) را برای کل گروه هدف بگذارید. جمع از روز شروع هدف و فقط از شمارنده‌های هم‌نامِ به‌اشتراک‌گذاشته‌شده محاسبه می‌شود.</p>
      <label class="field"><span>نام شمارنده (دقیقاً مثل نام آن در میزان)</span><input class="input" name="n" list="goal-names" value="${E(cur?.n || '')}" maxlength="40"></label>
      <datalist id="goal-names">${mine.map(i => `<option value="${E(i.name)}">`).join('')}</datalist>
      <label class="field"><span>مجموع هدف</span><input class="input" name="t" type="number" inputmode="numeric" min="1" value="${cur?.t || ''}"></label>
      <label class="field"><span>مدت از شروع هدف (روز، اختیاری)</span><input class="input" name="days" type="number" inputmode="numeric" min="1" value="${cur?.e ? M.diffDays(cur.s,cur.e)+1 : ''}"></label>
      <p class="g-error" data-err hidden></p>
      <button class="btn primary wide" data-save>ذخیره و اعمال در جدول</button>${cur ? '<button class="btn danger wide" data-clear>حذف هدف</button>' : ''}`, (root, close) => {
      const send = async body => {
        const err = root.querySelector('[data-err]'); err.hidden = true;
        try { await api(me.server, '/api/group', { method: 'PUT', auth: me, body }); G.fetched = 0; await refresh(); M.toast('ذخیره شد ✓'); close(); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      };
      root.addEventListener('click', e => {
        if (e.target.closest('[data-clear]')) return send({ goal: null });
        if (!e.target.closest('[data-save]')) return;
        const n = root.querySelector('[name="n"]').value.trim(), t = Number(root.querySelector('[name="t"]').value), dd = Number(root.querySelector('[name="days"]').value);
        const err = root.querySelector('[data-err]');
        if (!n || !(t > 0)) { err.textContent = 'نام شمارنده و مجموع هدف لازم است.'; err.hidden = false; return; }
        if (!Number.isInteger(dd) || dd<0 || dd>36500 || !Number.isFinite(t) || t>=1e12) {err.hidden=false;err.textContent='تعداد روز یا هدف نامعتبر است.';return;}
        const s = cur && keyName(cur.n)===keyName(n) ? cur.s : M.todayKey();
        send({ goal: { n, t, s, e: dd > 0 ? M.addDays(s, dd-1) : null } });
      });
    });
  }

  /* ---------- individual goal: every member aims for the same amount ---------- */
  function pgoalSection(list) {
    const g = G.group?.rules?.pgoal;
    if (!g) return '';
    const nm = keyName(g.n), day = g.m === 'day';
    const rows = list.map(m => {
      const e = m.snapshot?.extras?.find(x => x.t === 'counter' && x.n === nm);
      if (day) return { m, ok: e?.pd?.ok, of: e?.pd?.of || 0 };
      return { m, v: Number.isFinite(e?.ps) ? e.ps : null };
    });
    // Sort by distance from the target; members without comparable data stay at the bottom.
    const distance = r => day ? (r.of > 0 && Number.isFinite(r.ok) ? 1 - Math.min(1, r.ok / r.of) : Infinity)
      : (r.v == null ? Infinity : Math.abs(r.v - g.t) / g.t);
    rows.sort((a,b) => distance(a) - distance(b) || a.m.name.localeCompare(b.m.name, 'fa'));
    const reached = r => day ? r.of > 0 && r.ok === r.of : r.v != null && r.v >= g.t;
    const done = rows.filter(reached).length, left = g.e ? M.diffDays(M.todayKey(), g.e) : null;
    const text = r => day
      ? (r.of ? M.fa(r.ok) + ' از ' + M.fa(r.of) + ' روز' : '—')
      : (r.v == null ? '—' : M.num(r.v) + ' / ' + M.num(g.t) + ' (' + M.fa(Math.min(100, Math.floor(r.v / g.t * 100))) + '٪)');
    const intent = typeof g.in === 'string' ? g.in.trim() : '';
    const intentHtml = intent ? `<p class="g-goal-intent"><span>نیت تعیین‌شده:</span> ${E(intent)}</p>` : '';
    return `<div class="g-goal"><div class="goal-top"><b>👤 هدف فردی: ${E(g.n)}</b><span>${M.fa(done)} از ${M.fa(rows.length)} نفر</span></div>
      ${intentHtml}
      <small class="na">${day ? 'هر نفر هر روز حداقل ' : 'هر نفر در کل مدت '}${M.num(g.t)} · از ${E(M.fmtDate(g.s, { year: true }))}${left == null ? '' : left >= 0 ? ' · ' + M.fa(left) + ' روز مانده' : ' · پایان یافته'}${day ? '<br>فقط روزهای ثبت‌شده در ۴۰ روز اخیر شمرده می‌شود.' : ''}</small>
      <details open><summary>وضعیت اعضا</summary><ul class="g-parts">${rows.map(r => `<li><bdi>${E(r.m.name)}${reached(r) ? ' ✓' : ''}</bdi><strong dir="ltr">${text(r)}</strong></li>`).join('')}</ul></details></div>`;
  }
  function pgoalSheet() {
    const mine = [...M.state.config.items,...(!isGen()?M.fastingItems?.()||[]:[])].filter(i => !i.prayer && !i.archivedAt && i.type === 'counter'), cur = G.group.rules?.pgoal;
    M.sheet('هدف فردی اعضا', `<p class="hint">هر عضو جداگانه به یک مقدار برسد؛ مثلاً هر نفر ۱۰۰۰ صلوات. وضعیت هر نفر در بالای جدول دیده می‌شود. فقط شمارنده‌های هم‌نامِ به‌اشتراک‌گذاشته‌شده حساب می‌شوند.</p>
      <label class="field"><span>نام شمارنده (دقیقاً مثل نام آن در میزان)</span><input class="input" name="n" list="pgoal-names" value="${E(cur?.n || '')}" maxlength="40"></label>
      <datalist id="pgoal-names">${mine.map(i => `<option value="${E(i.name)}">`).join('')}</datalist>
      <label class="field"><span>مقدار برای هر نفر</span><input class="input" name="t" type="number" inputmode="numeric" min="1" value="${cur?.t || ''}"></label>
      <label class="field"><span>نیت صلوات برای اعضا (اختیاری)</span><textarea class="input" name="intent" maxlength="200" rows="2" placeholder="متن کامل نیت را با احترام بنویسید">${E(cur?.in || '')}</textarea></label>
      <small class="hint">اگر نیت وارد شود، فقط صلوات‌هایی که اعضا با همین نیت می‌فرستند در این هدف محاسبه می‌شود.</small>
      <label class="field"><span>نوع هدف</span><select class="input" name="m"><option value="total" ${cur?.m !== 'day' ? 'selected' : ''}>جمع در کل مدت</option><option value="day" ${cur?.m === 'day' ? 'selected' : ''}>هر روز حداقل این مقدار</option></select></label>
      <label class="field"><span>مدت از شروع هدف (روز، اختیاری)</span><input class="input" name="days" type="number" inputmode="numeric" min="1" value="${cur?.e ? M.diffDays(cur.s, cur.e) + 1 : ''}"></label>
      <p class="g-error" data-err hidden></p>
      <button class="btn primary wide" data-save>ذخیره و اعمال</button>${cur ? '<button class="btn danger wide" data-clear>حذف هدف فردی</button>' : ''}`, (root, close) => {
      const send = async body => {
        const err = root.querySelector('[data-err]'); err.hidden = true;
        try { await api(me.server, '/api/group', { method: 'PUT', auth: me, body }); G.fetched = 0; await refresh(); M.toast('ذخیره شد ✓'); close(); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      };
      root.addEventListener('click', e => {
        if (e.target.closest('[data-clear]')) return send({ pgoal: null });
        if (!e.target.closest('[data-save]')) return;
        const n = root.querySelector('[name="n"]').value.trim(), t = Number(root.querySelector('[name="t"]').value),
          dd = Number(root.querySelector('[name="days"]').value), mode = root.querySelector('[name="m"]').value,
          intent = root.querySelector('[name="intent"]').value.trim();
        const err = root.querySelector('[data-err]');
        if (!n || !(t > 0) || !Number.isFinite(t) || t >= 1e12) { err.textContent = 'نام شمارنده و مقدار هدف لازم است.'; err.hidden = false; return; }
        const salawat = mine.find(i => i.id === 'h_salawat');
        if (intent && (!salawat || keyName(n) !== keyName(salawat.name))) { err.textContent = 'نیت گروهی فقط برای شمارندهٔ صلوات قابل استفاده است.'; err.hidden = false; return; }
        if (!Number.isInteger(dd) || dd < 0 || dd > 36500) { err.textContent = 'تعداد روز نامعتبر است.'; err.hidden = false; return; }
        const s = cur && keyName(cur.n) === keyName(n) && cur.m === mode ? cur.s : M.todayKey();
        const pgoal = { n, t, s, e: dd > 0 ? M.addDays(s, dd - 1) : null, m: mode };
        if (intent) { pgoal.i = cur?.in === intent && cur?.i ? cur.i : M.uid('gi'); pgoal.in = intent; }
        send({ pgoal });
      });
    });
  }

  /* ---------- by default everyone follows the manager's basis; a viewer may switch to a personal one (kept on this phone only) ---------- */
  const viewKey = () => 'mizan-group-view:' + me.id + ':' + me.code;
  const viewGet = () => { try { return localStorage.getItem(viewKey()) || ''; } catch { return ''; } };
  const viewSet = v => { try { v ? localStorage.setItem(viewKey(), v) : localStorage.removeItem(viewKey()); } catch {} };
  function viewOpts(list) {
    const o = [], seen = new Set();
    if (prayerOn()) o.push(['prayer', 'نماز اول وقت']);
    list.forEach(m => m.snapshot?.extras?.forEach(e => {
      const k = e.t + '|' + e.n;
      if (['counter', 'bool', 'duration'].includes(e.t) && !seen.has(k)) { seen.add(k); o.push([k, (e.t === 'counter' ? 'جمع ' : '') + e.n]); }
    }));
    return o;
  }
  /** The viewer's own choice, or '' while following the manager (also when the chosen item is no longer shared). */
  function viewCurrent(list) {
    const v = viewGet();
    return v && viewOpts(list).some(o => o[0] === v) ? v : '';
  }
  function managerLabel() {
    const r = rulesOf();
    if (!r) return prayerOn() ? 'نماز اول وقت' : 'بدون معیار';
    return r.crit.map(c => c.k === 'counter' ? 'جمع ' + c.n : critLabel(c)).join(' + ');
  }
  function viewLabel(list) {
    const v = viewCurrent(list);
    return v ? viewOpts(list).find(o => o[0] === v)[1] : managerLabel() + ' (پیش‌فرض مدیر)';
  }
  function viewRules(list) {
    const base = rulesOf(), v = viewCurrent(list);
    if (!v) return base;
    if (v === 'prayer') return null;
    const [k, ...rest] = v.split('|'), n = rest.join('|'), crit = { k, n, w: 100 };
    if (k !== 'bool') {
      const best = Math.max(0, ...list.map(m => {
        const e = m.snapshot?.extras?.find(x => x.t === k && x.n === n), a = e && agg(e, per());
        return a && a.n ? (k === 'counter' ? a.sum / per() : a.avg) : 0;
      }));
      crit.g = best > 0 ? best : 1;
    }
    return { crit: [crit] };
  }
  function viewSheet() {
    const list = members(), opts = viewOpts(list), cur = viewCurrent(list), r = rulesOf();
    const first = r?.crit.length === 1 ? (r.crit[0].k === 'prayer' ? 'prayer' : r.crit[0].k + '|' + keyName(r.crit[0].n)) : '';
    const start = opts.some(o => o[0] === first) ? first : (opts[0]?.[0] || '');
    M.sheet('نمایش بر حسب', `<p class="hint">به‌طور پیش‌فرض همهٔ اعضا جدول را بر حسب انتخاب مدیر می‌بینند: <b>${E(managerLabel())}</b>. اگر بخواهید می‌توانید برای خودتان مورد دیگری را انتخاب کنید؛ این انتخاب فقط روی گوشی شما اعمال می‌شود و فقط موارد به‌اشتراک‌گذاشته‌شده را شامل می‌شود. ستون‌های نماز را مدیر تعیین می‌کند.</p>
      <label class="check"><input type="checkbox" data-pv ${cur ? 'checked' : ''}> انتخاب نمایش دلخواه خودم (به‌جای پیش‌فرض مدیر)</label>
      <div data-pl ${cur ? '' : 'hidden'}>${opts.map(o => `<label class="check"><input type="radio" name="gv" value="${E(o[0])}" ${o[0] === cur ? 'checked' : ''}> ${E(o[1])}</label>`).join('')}</div>`, (root, close) => {
      const done = () => { close(); setTimeout(() => M.view === 'group' && M.render(), 50); };
      root.addEventListener('change', e => {
        if (e.target.dataset.pv !== undefined) {
          if (e.target.checked && start) {
            viewSet(start);
            root.querySelector('[data-pl]').hidden = false;
            const radio = [...root.querySelectorAll('[name="gv"]')].find(x => x.value === start);
            if (radio) radio.checked = true;
            M.render();
          } else { viewSet(''); done(); }
        } else if (e.target.name === 'gv') { viewSet(e.target.value); done(); }
      });
    });
  }
  function weekly(list) {
    if (list.length < 2) return '';
    const end = M.todayKey();
    const rows = list.map(m => ({ m, a: tally(m, 7, 0, end), b: tally(m, 7, 7, end) }));
    const top = rows.filter(r => r.a.rated >= 3).sort((x, y) => y.a.rate - x.a.rate || (x.a.qaza + x.a.missed) - (y.a.qaza + y.a.missed))[0];
    const up = rows.filter(r => r.a.rated >= 3 && r.b.rated >= 3 && r.a.rate - r.b.rate > 0.04).sort((x, y) => (y.a.rate - y.b.rate) - (x.a.rate - x.b.rate))[0];
    if (!top) return '';
    return `<p class="g-week">🏆 بالاترین درصد نماز اول وقت این هفته: <b>${E(top.m.name)}</b> (${M.pct(top.a.rate)})${up ? ` · 📈 بیشترین پیشرفت: <b>${E(up.m.name)}</b> (+${M.fa(Math.round((up.a.rate - up.b.rate) * 100))}٪)` : ''}</p>`;
  }

  let lastWidth = 0, resizeT = 0;
  /** Width the table can use: the page area without its side padding. */
  const boardWidth = () => {
    const v = globalThis.document?.querySelector('#view');
    if (!v) return globalThis.innerWidth || 0;
    const cs = globalThis.getComputedStyle?.(v);
    return v.clientWidth - (parseFloat(cs?.paddingLeft) || 0) - (parseFloat(cs?.paddingRight) || 0);
  };
  globalThis.addEventListener?.('resize', () => {   // rotating the phone or resizing the window re-fits the columns
    globalThis.clearTimeout(resizeT);
    resizeT = globalThis.setTimeout(() => {
      const w = boardWidth();
      if (M.view === 'group' && w > 0 && w !== lastWidth && !M.overlayOpen?.()) M.render();
    }, 200);
  });

  function table() {
    loadCols();
    const list = members();
    const earliest=M.addDays(M.todayKey(),-39);
    if (G.period===0 && grange() && (grange().s>M.todayKey() || endKey()<earliest))
      return goalSection(list)+'<p class="g-week">بازهٔ گروه خارج از ۴۰ روز اخیر است. برای دیدن ثبت‌ها یک بازهٔ دیگر انتخاب کنید.</p>';
    const rules = viewRules(list);
    const gen = noPrayer(list);
    const rows = list.map(m => ({ m, t: tally(m, per()), sc: rules ? score(m, rules, per()) : null }));
    const byPrayer = (a, b) =>
      // A qaza weighs exactly three lazy delays; equal weighted records remain tied.
      b.t.rate - a.t.rate || a.t.weightedPenalty - b.t.weightedPenalty || a.t.ok - b.t.ok;
    const byName=(a,b)=>a.m.name.localeCompare(b.m.name,'fa');
    const ranked=rules ? rows.filter(r=>r.sc.ok).sort((a,b)=>compareScores(a,b)||a.m.id.localeCompare(b.m.id))
      :gen?[]:rows.filter(r=>r.t.rated>0).sort(byPrayer);
    const unranked=rows.filter(r=>!ranked.includes(r)).sort(byName);
    const opts=extraOptions(list), primary=[...new Set((rules?.crit||[]).filter(c=>c.k==='counter').map(c=>'counter|'+keyName(c.n)))];
    const cols=[...primary.map(key=>[key,key.slice(8)]),...chosenCols(opts).filter(o=>!primary.includes(o[0]))], k=cols.length;
    const none='<span class="na">—</span>';

    const cellHtml = (m, key) => { const c = cell(m, key, per()); return c ? `<span class="ex">${E(c.main)}${c.sub ? `<small>${E(c.sub)}</small>` : ''}</span>` : `<span class="ex">${none}</span>`; };
    const open = id => {
      const m = list.find(x => x.id === id), t = tally(m, per());
      const sc = rules ? score(m, rules, per()) : null;
      const crit = sc ? sc.ok ? sc.parts.map(p => [`${critLabel(p.c)} (وزن ${M.fa(p.c.w)})`, p.f == null ? 'ثبت یا نمایش داده نشده ← ۰ امتیاز' : `${M.fa(Math.round(p.f * 100))}٪ ← ${M.fa(Math.round(p.pts * 10) / 10)} امتیاز`])
        : [['معیارهای مدیر', 'بدون ثبت در این بازه']] : [];
      const prayerLines = gen ? [] : [['نماز', t.rated ? `${M.pct(t.rate)} اول وقت · ${M.fa(t.first)} از ${M.fa(t.rated)} نماز (${M.fa(t.ontime)} دقیقاً اول وقت، ${M.fa(t.ok)} در اولین فرصت) · ثبت‌نشده ${M.fa(t.none)}` : 'نماز ثبت‌نشده'], ...(t.autoQaza ? [['قضای خودکار', `${M.fa(t.autoQaza)} نماز؛ به‌علت ثبت‌نشدن تا پایان روز. ثبت دستیِ دیرهنگام جایگزین این محاسبه می‌شود.`]] : [])];
      const lines = crit.concat(prayerLines).concat(opts.map(o => [o[1], detail(m, o[0], per())]));
      const daily=(m.snapshot?.extras||[]).filter(e=>e.t==='counter').map(e=>{
        const dates=range(per()).filter(d=>Number.isFinite(e.d[d]));
        if(!dates.length)return '';
        return `<details><summary>ریز روزانهٔ ${E(e.n)} · ${M.num(agg(e,per()).sum)}</summary><ul class="g-parts">${dates.reverse().map(d=>`<li><span>${E(M.fmtDate(d,{year:true}))}</span><strong dir="ltr">${M.num(e.d[d])}</strong></li>`).join('')}</ul></details>`;
      }).join('');
      return `<div class="g-detail"><bdi>${E(m.name)}</bdi>${daily}<ul class="history">${lines.map(([l, v]) => `<li><span>${E(l)}</span><b>${v == null ? none : E(v)}</b></li>`).join('')}</ul>
        ${gen ? '' : `<button class="btn" data-g="profile" data-id="${id}">جدول نمازها در بازه‌های مختلف</button>`}${id !== G.group.you ? `<button class="btn" data-g="cheer" data-id="${id}">✋ آفرین</button>` : ''}</div>`;
    };
    const line = (r, rank) => `<button class="g-row ${r.m.id === G.group.you ? 'me' : ''} ${G.open === r.m.id ? 'open' : ''}" data-g="row" data-id="${r.m.id}" aria-expanded="${G.open === r.m.id}">
      <span class="rkc"><b class="rk r${rank}">${rank ? M.fa(rank) : '—'}</b></span><span class="nm">${E(r.m.name)}</span>
      ${rules ? `<strong>${r.sc.ok ? M.fa(Math.round(r.sc.total * 10) / 10) : '—'}</strong>` : ''}${gen ? '' : r.t.rated > 0 ? `<span>${rules ? M.pct(r.t.rate) : `<strong>${M.pct(r.t.rate)}</strong>`}</span><span>${M.fa(r.t.delayed)}</span><span title="${r.t.autoQaza ? M.fa(r.t.autoQaza) + ' مورد قضا خودکار' : 'قضای ثبت‌شده'}">${M.fa(r.t.qaza + r.t.missed)}${r.t.autoQaza ? `<small>${M.fa(r.t.autoQaza)} خودکار</small>` : ''}</span>`
        : `<span class="none" ${rules ? 'style="grid-column:4/7"' : ''}>نماز ثبت‌نشده</span>`}${cols.map(o => cellHtml(r.m, o[0])).join('')}</button>${G.open === r.m.id ? open(r.m.id) : ''}`;
    const body=(rules?rankedRows(ranked,compareScores):rankedRows(ranked,byPrayer)).concat(unranked.map(r=>[r,0]));

    /* The columns share the window: stretch them to fill it, squeeze them (compact) and only then scroll sideways. */
    const tracks = 2 + (rules ? 1 : 0) + (gen ? 0 : 3) + k;
    const tier = width => {
      if (!k || !(width > 0)) return 'none';
      const wide = 48 + 104 + (rules ? 52 : 0) + (gen ? 0 : 140) + 6 * (tracks - 1) + 24;
      if ((width - wide) / k >= 64) return 'wide';
      const compact = 40 + 88 + (rules ? 44 : 0) + (gen ? 0 : 120) + 4 * (tracks - 1) + 16;
      return (width - compact) / k >= 52 ? 'compact' : 'scroll';
    };
    const win = boardWidth(), mode = tier(win), fit = mode === 'wide' || mode === 'compact';
    lastWidth = win;
    const coarse = globalThis.matchMedia?.('(pointer:coarse)').matches, portrait = globalThis.innerHeight > globalThis.innerWidth;
    const rotateHint = '';
    const sw = rules ? (mode === 'compact' ? ' 44px' : ' 52px') : '', pc = gen ? '' : mode === 'compact' ? ' 48px 36px 36px' : ' 56px 42px 42px';
    const tpl = mode === 'wide' ? `48px minmax(104px,1.4fr)${sw}${pc} repeat(${k}, minmax(64px,1fr))`
      : mode === 'compact' ? `40px minmax(88px,1.2fr)${sw}${pc} repeat(${k}, minmax(52px,1fr))`
      : k ? `48px 104px${sw}${pc} repeat(${k}, 88px)` : `48px minmax(0,1fr)${sw}${pc}`;
    const goalBox = goalSection(list) + pgoalSection(list);
    const missing=(rules?.crit||[]).filter(c=>c.k!=='prayer' && !list.find(m=>m.id===me.id)?.snapshot?.extras?.some(x=>x.t===c.k && x.n===keyName(c.n)));
    const shareHint=missing.length?`<p class="hint">در جدول شما هنوز ${missing.map(c=>E(c.n)).join('، ')} دیده نمی‌شود. نام مورد و انتخاب‌های اشتراک‌گذاری را بررسی کنید.</p><button class="btn small" data-g="settings">تنظیمات گروه</button>`:'';
    const info=rules?`<p class="g-week">رتبه بر اساس ${rules.crit.map(c=>E(critLabel(c))+' '+M.fa(c.w)+'٪').join(' · ')}${primary.length===1?'<br>در امتیاز برابر، جمع بیشتر شمارنده بالاتر است.':''}<br>امتیاز از ۱۰۰ است. خط تیره یعنی داده‌ای در این بازه نرسیده.</p>`:'';
    const issues=list.some(m=>m.snapshot?.ambiguous)?'<p class="g-error">دو مورد هم‌نام پیدا شد. برای محاسبهٔ دقیق، نام یکی را تغییر دهید و همگام کنید.</p>':'';

    const genHint = gen && !rules ? `<p class="g-week">📋 هنوز معیار رتبه‌بندی تعیین نشده است. ${G.group.owner === me.id ? 'از «تنظیمات گروه ← معیار رتبه‌بندی» معیارها را تعیین کنید.' : 'مدیر گروه باید معیارها را تعیین کند.'}</p>` : '';
    const start=M.addDays(endKey(),1-per());
    const cal = G.period === 'cycle' ? cycleConfig().calendar : 'jalali';
    const shift = G.period === 'cycle' && cal === 'hijri' ? (cycleConfig().hijriOffset || 0) - M.hijriOffset() : 0;
    const fmt = d => M.fmtCal(shift ? M.addDays(d, shift) : d, cal, { year: true });
    const rangeNote=`<p class="g-week">بازهٔ جدول · ${E(fmt(start))} تا ${E(fmt(endKey()))}${G.period===0 && grange()?.s<earliest?'<br>جدول فقط ثبت‌های ۴۰ روز اخیر را دارد. جمع هدف جداگانه محاسبه می‌شود.':''}</p>`;
    const cheerBox = G.group.cheers?.length ? `<p class="g-week">✋ امروز ${E(G.group.cheers.join('، '))} به شما آفرین گفت${G.group.cheers.length > 1 ? 'ند' : ''}.</p>` : '';
    return `${cheerBox}${genHint}${info}${shareHint}${goalBox}${issues}${gen || rules || goalBox ? '' : weekly(list)}${rotateHint}${viewOpts(list).length ? `<button class="btn wide" data-g="view">نمایش بر حسب: ${E(viewLabel(list))}</button>` : ''}${rangeNote}<div class="g-table"><div class="g-scroll"><div class="g-inner ${fit ? 'fit' : ''} ${mode === 'compact' ? 'compact' : ''}" style="--cols:${tpl}">
      <div class="g-row head"><span class="rkc"></span><span class="nm">عضو</span>${rules ? '<strong>امتیاز نهایی</strong>' : ''}${gen ? '' : '<strong>اول وقت</strong><span>تأخیر</span><span>قضا</span>'}${cols.map(o => `<span class="ex">${o[0].startsWith('counter|')?'جمع ':''}${E(o[1])}</span>`).join('')}</div>
      ${body.map(([r, rank]) => line(r, rank)).join('')}</div></div></div>
      <button class="btn wide" data-g="cols">${k ? `ستون‌ها (${M.fa(k)})` : 'ستون‌ها'}</button>`;
  }

  function colsSheet() {
    loadCols();
    const opts = extraOptions(members()).filter(([k])=>!rulesOf()?.crit.some(c=>c.k==='counter' && k==='counter|'+keyName(c.n)));
    const html = () => `<label class="check all"><input type="checkbox" data-all ${COLS.all ? 'checked' : ''}> <b>همه موارد</b></label>
      ${opts.map(o => `<label class="check"><input type="checkbox" data-col="${E(o[0])}" ${COLS.all || COLS.keys.includes(o[0]) ? 'checked' : ''}> ${E(o[1])}</label>`).join('')}
      <p class="hint">شمارنده‌های معیار رتبه‌بندی همیشه در جدول هستند. ستون‌ها فقط برای اعضایی پر می‌شوند که آن مورد را به اشتراک گذاشته‌اند. روی نام هر عضو بزنید تا همهٔ مواردش را ببینید.</p>`;
    M.sheet('ستون‌های جدول', html(), root => {
      root.addEventListener('change', e => {
        if (e.target.dataset.all !== undefined) { COLS = { all: e.target.checked, keys: [] }; }
        else if (e.target.dataset.col) {
          const keys = new Set(COLS.all ? opts.map(o => o[0]) : COLS.keys);
          e.target.checked ? keys.add(e.target.dataset.col) : keys.delete(e.target.dataset.col);
          COLS = { all: false, keys: [...keys] };
        } else return;
        saveCols();
        root.innerHTML = html();
        M.render();
      });
    });
  }

  const CHAT_NAMES = [[/(^|\.)t(elegram)?\.(me|dog)$/, 'تلگرام'], [/(^|\.)(wa\.me|whatsapp\.com)$/, 'واتساپ'], [/rubika\.ir$/, 'روبیکا'], [/eitaa\.com$/, 'ایتا'], [/(ble\.ir|bale\.ai)$/, 'بله']];
  const chatName = url => { try { const h = new URL(url).hostname; return (CHAT_NAMES.find(([re]) => re.test(h)) || [0, 'گفت‌وگو'])[1]; } catch { return 'گفت‌وگو'; } };
  const chatButton = () => { const u = G.group?.rules?.chat; return u ? `<a class="btn primary wide g-chat" data-chat href="${E(u)}" target="_blank" rel="noopener noreferrer">💬 گفت‌وگو با مدیر و اعضا در ${E(chatName(u))}</a>` : ''; };
  globalThis.document?.addEventListener?.('click', async e => {
    const a = e.target.closest?.('a[data-chat]');
    if (!a || !(M.androidShell || M.desktop)) return;
    e.preventDefault();
    try { await navigator.clipboard.writeText(a.href); M.toast('لینک کپی شد ✓ آن را در برنامهٔ پیام‌رسان یا مرورگر باز کن.'); } catch { M.toast('کپی ممکن نشد: ' + a.href); }
  });
  M.renderGroup = root => {
    const head = `<header class="page-head"><div><h1>گروه</h1><p>${me ? E(me.groupName) : 'رتبه‌بندی با خانواده'}</p></div>
      ${me ? `<button class="icon-btn" data-g="settings" aria-label="تنظیمات گروه">${M.icon('manage')}</button>` : ''}</header>`;
    if (!me) {
      root.innerHTML = `<div class="group">${head}<section class="card"><h3>گروه خانوادگی</h3>
        <p class="hint">برای دیدن رتبه و پیشرفت هم، یک گروه بسازید یا با کد دعوت وارد شوید. <b>در گروه معنوی، نمایش آمار نماز به تنظیمات گروه بستگی دارد</b>. بقیهٔ موارد اختیاری است.</p>
        <button class="btn primary wide" data-g="create">ساخت گروه</button><button class="btn wide" data-g="join">ورود با کد دعوت</button></section></div>`;
      return;
    }
    if (!G.busy && Date.now() - G.fetched > 30000) setTimeout(refresh, 0);
    setTimeout(() => { const sc = root.querySelector('.g-scroll'); if (sc) sc.style.setProperty('--gw', sc.clientWidth + 'px'); }, 0);
    const synced = me.lastSync ? `آخرین همگام‌سازی: ${M.fa(new Date(me.lastSync).toTimeString().slice(0, 5))}` : 'هنوز همگام نشده';
    root.innerHTML = `<div class="group">${head}
      <div class="chips g-groups" aria-label="گروه‌های شما">${all.map(m => `<button data-g="switch" data-id="${m.id}" class="${m === me ? 'on' : ''}" aria-pressed="${m === me}">${E(m.groupName)}</button>`).join('')}<button data-g="add" aria-label="گروه جدید">＋ گروه</button></div>
      <div class="chips" role="tablist">${(cycleConfig() ? [['cycle', 'دورهٔ جاری'], ...PERIODS] : grange() ? [[0, 'بازهٔ گروه'], ...PERIODS] : PERIODS).map(([n, l]) => `<button role="tab" data-g="period" data-n="${n}" class="${n === G.period ? 'on' : ''}" aria-selected="${n === G.period}">${l}</button>`).join('')}</div>
      ${G.error ? `<p class="g-error" role="alert">${E(G.error)}</p>` : ''}
      ${G.group ? chatButton() : ''}
      ${G.group ? table() : `<div class="empty"><h3>${G.busy ? 'در حال دریافت…' : 'دریافت نشد'}</h3><p>${G.busy ? 'اگر سرور خواب بوده باشد تا چند ثانیه طول می‌کشد.' : 'دکمهٔ همگام‌سازی را بزنید.'}</p></div>`}
      <div class="t-actions"><button class="btn" data-g="sync" ${G.busy ? 'disabled' : ''}>${G.busy ? E(G.note || 'در حال همگام‌سازی…') : 'همگام‌سازی'}</button><button class="btn primary" data-g="invite">کد دعوت</button></div>
      <p class="hint center">${synced}</p></div>`;
  };

  /* ---------- sheets ---------- */
  function formSheet(title, fields, submitLabel, onSubmit) {
    const job = { cancelled: false };
    M.sheet(title, `<form class="form">${fields}<p class="g-error" data-err hidden></p>
      <div class="g-progress" data-prog hidden role="status"><span class="spin"></span><div><b data-msg></b><small data-sec></small></div></div>
      <button class="btn primary">${submitLabel}</button><button type="button" class="btn" data-cancel hidden>انصراف</button></form>`, (root, close) => {
      const form = root.firstElementChild, err = form.querySelector('[data-err]'), btn = form.querySelector('.btn.primary');
      const prog = form.querySelector('[data-prog]'), msg = form.querySelector('[data-msg]'), sec = form.querySelector('[data-sec]'), cancel = form.querySelector('[data-cancel]');
      const label = btn.textContent;
      form.querySelector('[data-local-entry]')?.addEventListener('click', () => { close(); M.go('today'); M.toast('در حال استفاده از داده‌های همین دستگاه'); });
      let tick;
      const busy = on => {
        btn.disabled = on; btn.textContent = on ? 'در حال انجام…' : label; prog.hidden = !on; cancel.hidden = !on;
        form.querySelectorAll('.input').forEach(i => { i.disabled = on; });
        clearInterval(tick);
        if (on) { const t0 = Date.now(); const upd = () => { sec.textContent = `${M.fa(Math.floor((Date.now() - t0) / 1000))} ثانیه · سرور رایگان بعد از بی‌کاری می‌خوابد و بیدار شدنش تا ۳۰ ثانیه طول می‌کشد. لطفاً صبر کنید.`; }; upd(); tick = setInterval(upd, 1000); }
      };
      cancel.addEventListener('click', () => { job.cancelled = true; job.ctl?.abort(); });
      form.addEventListener('submit', async e => {
        e.preventDefault();
        err.hidden = true; job.cancelled = false; msg.textContent = 'در حال شروع…'; busy(true);
        try { await onSubmit(form.elements, close, t => { msg.textContent = t; }, job); }
        catch (ex) { if (!ex.cancelled) { err.textContent = ex.message; err.hidden = false; } }
        busy(false);
      });
    }, { onClose: () => { job.cancelled = true; job.ctl?.abort(); } });
  }
  const field = (name, label, value = '', extra = '') => `<label class="field"><span>${label}</span><input class="input" name="${name}" value="${E(value)}" maxlength="80" autocomplete="off" ${extra}></label>`;
  const privacy = '<p class="hint">در گروه معنوی، آمار نماز طبق تنظیمات گروه دیده می‌شود. بقیهٔ موارد را بعداً خودتان انتخاب می‌کنید. هر زمان از گروه خارج شوید، داده‌هایتان از سرور پاک می‌شود.</p>';

  function showInvite() {
    const text = inviteOf();
    M.sheet('کد دعوت', `<p class="hint">این کد را برای اعضای خانواده بفرستید. هر کس در «گروه ← ورود با کد دعوت» آن را وارد می‌کند.</p>
      <div class="invite" dir="ltr">${E(text)}</div>
      <button class="btn primary wide" data-copy>کپی و ارسال</button>`, root => {
      root.querySelector('[data-copy]').onclick = async () => {
        const msg = `به گروه «${me.groupName}» در میزان بپیوندید:\nکد دعوت: ${text}`;
        try { if (navigator.share) { await navigator.share({ text: msg }); return; } } catch { return; }
        try { await navigator.clipboard.writeText(text); M.toast('کپی شد.'); } catch { M.toast('کد را دستی کپی کنید.'); }
      };
    });
  }

  function addSheet() {
    M.sheet('گروه جدید', `<p class="hint">می‌توانید هم‌زمان در چند گروه باشید (مثلاً خانواده و دوستان). انتخاب «چه چیزهایی دیده شود» برای هر گروه جدا است.</p>
      <button class="btn primary wide" data-add="create">ساخت گروه جدید</button><button class="btn wide" data-add="join">ورود با کد دعوت</button>`, (root, close) => {
      root.addEventListener('click', e => {
        const a = e.target.closest('[data-add]')?.dataset.add;
        if (!a) return;
        close(); setTimeout(a === 'create' ? createGroup : joinGroup, 250);
      });
    });
  }
  function createGroup() {
    formSheet('ساخت گروه', field('group', 'نام گروه', 'خانواده') + field('name', 'نام نمایشی شما') +
      `<label class="field"><span>نوع گروه</span><select class="input" name="kind"><option value="religious" ${M.mode?.() === 'general' ? '' : 'selected'}>معنوی (با نمازها)</option><option value="general" ${M.mode?.() === 'general' ? 'selected' : ''}>عمومی (بدون نماز؛ رتبه با معیارهای مدیر)</option></select></label>` +
      field('server', 'آدرس سرور', me?.server || sameOrigin(), 'dir="ltr" placeholder="https://mizan-xxxx.enzonic.dev"') + privacy, 'ساخت گروه', async (f, close, say, job) => {
      const server = normServer(f.server.value);
      if (!server) throw new Error('آدرس سرور معتبر نیست.');
      await wake(server, say, job);
      say('مرحلهٔ ۲: ساخت گروه…');
      const r = await api(server, '/api/groups', { method: 'POST', body: { name: f.group.value, displayName: f.name.value, kind: f.kind.value }, job, say });
      addMembership({ server, code: r.code, id: r.memberId, token: r.token, groupName: r.groupName, kind: r.kind, share: {} });
      close(); M.render(); refresh(); setTimeout(showInvite, 250);
    });
  }
  function joinGroup() {
    formSheet('ورود با کد دعوت', field('invite', 'کد دعوت', '', 'dir="ltr" placeholder="ABCD2345@mizan-xxxx.enzonic.dev"') + field('name', 'نام نمایشی شما') + privacy, 'ورود به گروه', async (f, close, say, job) => {
      const inv = parseInvite(f.invite.value);
      if (!inv) throw new Error('کد دعوت درست نیست. شکل درست: ABCD2345@آدرس-سرور');
      if (all.some(x => x.code === inv.code && x.server === inv.server)) throw new Error('شما قبلاً عضو این گروه هستید. از نوار بالای صفحه به آن بروید.');
      await wake(inv.server, say, job);
      say('مرحلهٔ ۲: ورود به گروه…');
      const r = await api(inv.server, '/api/join', { method: 'POST', body: { code: inv.code, displayName: f.name.value }, job, say });
      addMembership({ server: inv.server, code: r.code, id: r.memberId, token: r.token, groupName: r.groupName, kind: r.kind, share: {} });
      close(); M.render(); refresh();
    });
  }

  /** Plain-language list of what the other members and the owner can see of this person, and what this person sees of them. */
  function visibleSummary() {
    const r = G.group?.rules, crit = (r?.crit || []).filter(c => c.k !== 'prayer');
    const sh = me.share || {}, chosen = [sh.streak && 'زنجیرهٔ روزها', sh.score && 'عملکرد کل', ...[...M.state.config.items,...(!isGen()?M.fastingItems?.()||[]:[])].filter(i => sh.items?.[i.id]).map(i => i.name)].filter(Boolean);
    const li = [];
    li.push(prayerOn() ? '🕌 <b>نمازها</b>: تعداد اول وقت، با تأخیر و قضا (۴۰ روز اخیر) — اجباری' : '🕌 <b>نمازها</b>: ارسال نمی‌شود و نشان داده نمی‌شود');
    if (crit.length) li.push(`📏 <b>معیارهای رتبه‌بندی مدیر</b>: ${crit.map(c => E(c.n)).join('، ')}`);
    if (chosen.length) li.push(`✅ <b>انتخاب شما</b>: ${chosen.map(E).join('، ')}`);
    li.push('🙈 چیز دیگری از شما دیده نمی‌شود (یادداشت‌ها، سایر عادت‌ها و تنظیمات).');
    return `<div class="card g-vis"><h3>👁 چه چیزی دیده می‌شود؟</h3><ul>${li.map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="hint">مدیر و همهٔ اعضا دقیقاً همین موارد را از شما می‌بینند و شما هم همین موارد را از آن‌ها. مدیر فقط معیارها و ستون‌ها را تعیین می‌کند و به چیز دیگری از شما دسترسی ندارد. با خروج از گروه، داده‌های شما از سرور حذف می‌شود.</p></div>`;
  }
  function settings() {
    const items = [...M.state.config.items,...(!isGen()?M.fastingItems?.()||[]:[])].filter(i => !i.prayer && !i.archivedAt && i.type !== 'text' && i.type !== 'status');
    const sh = JSON.parse(JSON.stringify(me.share || {}));
    let saved = JSON.stringify(sh);
    const dirtyNow = () => JSON.stringify(sh) !== saved;
    const box = (k, label, on) => `<label class="check"><input type="checkbox" data-k="${k}" ${on ? 'checked' : ''}> ${E(label)}</label>`;
    M.sheet('تنظیمات گروه', `<form class="form" data-name>${field('name', 'نام نمایشی', G.group?.members.find(m => m.id === me.id)?.name || '')}
        <p class="g-error" data-err hidden></p><button class="btn">ذخیرهٔ نام</button></form>
      ${visibleSummary()}
      <h3 class="sub">چه چیزهایی دیده شود؟</h3>
      <p class="hint">${!prayerOn() ? 'موارد زیر را خودتان انتخاب کنید.' : 'زمان و وضعیت نمازها همیشه نمایش داده می‌شود. موارد زیر را خودتان انتخاب کنید.'}</p>
      ${box('streak', 'زنجیرهٔ روزها', sh.streak)}${box('score', 'عملکرد کل', sh.score)}
      ${items.map(i => box('i:' + i.id, i.name, sh.items?.[i.id])).join('')}
      <p class="g-error" data-serr hidden></p>
      <button class="btn primary wide" data-x="apply" disabled>ذخیرهٔ اشتراک‌گذاری</button>
      ${G.group && G.group.owner === me.id ? `<h3 class="sub">مدیریت گروه <small class="na">(شما مدیر هستید)</small></h3>
        <form class="form" data-gname>${field('gname', 'نام گروه', G.group.name)}<p class="g-error" data-gerr hidden></p><button class="btn">تغییر نام گروه</button></form>
        <h3 class="sub">لینک گفت‌وگوی گروه</h3>
        <form class="form" data-gchat><p class="hint">اگر گروهی در تلگرام، واتساپ، روبیکا، ایتا یا بله داری، لینک دعوتش را اینجا بگذار تا همهٔ اعضا دکمهٔ ورود به آن را در صفحهٔ گروه ببینند. خالی بگذاری، برداشته می‌شود.</p>
          <label class="field"><span>لینک (https)</span><input class="input" name="gchat" dir="ltr" inputmode="url" maxlength="200" placeholder="https://t.me/…" value="${E(G.group.rules?.chat || '')}" autocomplete="off"></label>
          <p class="g-error" data-gcerr hidden></p><button class="btn">ذخیرهٔ لینک</button></form>
        <h3 class="sub">معیار رتبه‌بندی</h3>
        <p class="hint">${rulesOf() ? 'فعلی: ' + rulesOf().crit.map(c => `${E(critLabel(c))} ${M.fa(c.w)}٪`).join(' · ') : isGen() ? 'هنوز معیاری تعیین نشده؛ برای رتبه‌بندی، معیارها را تعیین کنید.' : 'فعلاً رتبه فقط بر اساس نماز اول وقت است.'}</p>
        <button class="btn wide" data-x="criteria">${rulesOf() ? 'تغییر معیارها' : 'تعیین معیارها'}</button>
        <h3 class="sub">هدف مشترک و گزارش</h3>
        <p class="hint">${G.group.rules?.goal ? `هدف فعلی: «${E(G.group.rules.goal.n)}» — ${M.num(G.group.rules.goal.t)}` : 'هدفی تعیین نشده است.'}</p>
        <button class="btn wide" data-x="goal">${G.group.rules?.goal ? 'تغییر هدف مشترک' : 'تعیین هدف مشترک'}</button>
        <p class="hint">${G.group.rules?.pgoal ? `هدف فردی: «${E(G.group.rules.pgoal.n)}» — هر نفر ${M.num(G.group.rules.pgoal.t)}${G.group.rules.pgoal.m === 'day' ? ' در روز' : ''}` : 'هدف فردی تعیین نشده است.'}</p>
        <button class="btn wide" data-x="pgoal">${G.group.rules?.pgoal ? 'تغییر هدف فردی' : 'تعیین هدف فردی (هر عضو)'}</button>
        <button class="btn wide" data-x="report">گزارش هفتگی / ماهانه</button>
        <h3 class="sub">دورهٔ ریست جدول</h3>
        <p class="hint">${cycleConfig() ? `ریست خودکار: ${cycleConfig().period === 'week' ? 'هفتگی' : cycleConfig().period === 'month' ? 'ماهانه' : 'هر ۴۰ روز'} · تقویم ${M.CALS[cycleConfig().calendar].name}` : 'هنوز دورهٔ خودکار برای جدول تعیین نشده است.'}</p>
        <button class="btn wide" data-x="cycle">تنظیم دورهٔ ریست</button>
        <h3 class="sub">بازهٔ زمانی جدول${G.group.suggestions?.length ? ` <small class="na">(${M.fa(G.group.suggestions.length)} پیشنهاد)</small>` : ''}</h3>
        <p class="hint">${grange() ? `از ${E(M.fmtDate(grange().s, { year: true }))}${grange().e ? ' تا ' + E(M.fmtDate(grange().e, { year: true })) : ' (بدون پایان)'}` : 'بازه‌ای تعیین نشده؛ جدول بر اساس ۷ / ۳۰ / ۴۰ روز اخیر است. تعیین بازه اختیاری است.'}</p>
        <button class="btn wide" data-x="range">تعیین / پیشنهادها</button>
        <ul class="history g-members">${G.group.members.filter(x => x.id !== me.id).map(x => `<li><span>${E(x.name)}</span><span class="row"><button class="btn" data-rename="${E(x.id)}" data-kname="${E(x.name)}">تغییر نام</button><button class="btn danger" data-kick="${E(x.id)}" data-kname="${E(x.name)}">حذف</button></span></li>`).join('') || '<li><span class="na">عضو دیگری نیست.</span></li>'}</ul>` : ''}
      ${G.group && G.group.owner !== me.id ? `<button class="btn wide" data-x="suggest">پیشنهاد بازهٔ زمانی به مدیر</button>` : ''}
      <div class="actions row"><button class="btn" data-x="backup">خروجی جدول گروه</button><button class="btn danger" data-x="leave">${G.group && G.group.members.length <= 1 ? 'حذف گروه' : 'خروج از گروه'}</button></div>
      ${G.group && G.group.owner === me.id && G.group.members.length > 1 ? '<button class="btn danger wide" data-x="delete">حذف کامل گروه برای همه</button>' : ''}`, (root, close) => {
      const apply = root.querySelector('[data-x="apply"]'), serr = root.querySelector('[data-serr]');
      const dirty = () => JSON.stringify(sh) !== saved;
      const refreshBtn = () => { apply.disabled = !dirty(); apply.textContent = 'ذخیرهٔ اشتراک‌گذاری'; };
      root.addEventListener('change', e => {
        const k = e.target.dataset.k;
        if (!k) return;
        if (k.startsWith('i:')) { sh.items = { ...sh.items, [k.slice(2)]: e.target.checked }; }
        else sh[k] = e.target.checked;
        serr.hidden = true; refreshBtn();
      });
      apply.onclick = async () => {
        const old = me.share; me.share = JSON.parse(JSON.stringify(sh)); // the snapshot is built from me.share
        apply.disabled = true; apply.textContent = 'در حال ارسال…'; serr.hidden = true;
        try {
          await push({ say: t => { apply.textContent = t; } }); // updates SENT too
          me.su = Date.now(); save(); M.syncChanged?.({ grp: true }); saved = JSON.stringify(sh); M.toast('ذخیره شد ✓ — انتخاب‌های شما برای اعضا فعال شد.'); refreshBtn();
        } catch (ex) { me.share = old; serr.textContent = ex.message; serr.hidden = false; refreshBtn(); }
      };
      root.querySelector('[data-name]').addEventListener('submit', async e => {
        e.preventDefault();
        const err = root.querySelector('[data-err]');
        try { await api(me.server, '/api/me', { method: 'PUT', auth: me, body: { displayName: e.target.name.value } }); err.hidden = true; M.toast('ذخیره شد.'); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      });
      root.querySelector('[data-gname]')?.addEventListener('submit', async e => {
        e.preventDefault();
        const err = root.querySelector('[data-gerr]');
        try { await api(me.server, '/api/group', { method: 'PUT', auth: me, body: { name: e.target.gname.value } }); me.groupName = e.target.gname.value.trim(); save(); M.syncChanged?.({ grp: true }); err.hidden = true; M.toast('نام گروه تغییر کرد.'); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      });
      root.querySelector('[data-gchat]')?.addEventListener('submit', async e => {
        e.preventDefault();
        const err = root.querySelector('[data-gcerr]'), v = e.target.gchat.value.trim();
        try { await api(me.server, '/api/group', { method: 'PUT', auth: me, body: { chat: v || null } }); G.fetched = 0; await refresh(); err.hidden = true; M.toast(v ? 'لینک گفت‌وگو ذخیره شد ✓' : 'لینک برداشته شد.'); close(); setTimeout(() => M.view === 'group' && M.render(), 50); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      });
      root.querySelector('[data-x="criteria"]')?.addEventListener('click', () => { close(); setTimeout(criteriaSheet, 250); });
      root.querySelector('[data-x="goal"]')?.addEventListener('click', () => { close(); setTimeout(goalSheet, 250); });
      root.querySelector('[data-x="pgoal"]')?.addEventListener('click', () => { close(); setTimeout(pgoalSheet, 250); });
      root.querySelector('[data-x="cycle"]')?.addEventListener('click', () => { close(); setTimeout(cycleSheet, 250); });
      root.querySelector('[data-x="range"]')?.addEventListener('click', () => { close(); setTimeout(rangeSheet, 250); });
      root.querySelector('[data-x="suggest"]')?.addEventListener('click', () => { close(); setTimeout(suggestSheet, 250); });
      root.querySelector('[data-x="report"]')?.addEventListener('click', () => { close(); setTimeout(() => reportSheet(7), 250); });
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-rename]');
        if (!b) return;
        M.prompt(`نام جدید برای «${b.dataset.kname}»`, b.dataset.kname, async v => {
          try { await api(me.server, '/api/member', { method: 'PUT', auth: me, body: { memberId: b.dataset.rename, name: v } }); b.dataset.kname = v; b.closest('li').firstElementChild.textContent = v; M.toast('نام تغییر کرد.'); G.fetched = 0; }
          catch (ex) { M.toast(ex.message); }
        });
      });
      root.addEventListener('click', async e => {
        const b = e.target.closest('[data-kick]');
        if (!b) return;
        if (!await M.confirm('حذف عضو', `«${b.dataset.kname}» از گروه حذف شود؟ داده‌های او از سرور پاک می‌شود.`, 'حذف')) return;
        try { await api(me.server, '/api/kick', { method: 'DELETE', auth: me, body: { memberId: b.dataset.kick } }); b.closest('li').remove(); M.toast('حذف شد.'); G.fetched = 0; }
        catch (ex) { M.toast(ex.message); }
      });
      root.querySelector('[data-x="backup"]').onclick = () => {
        if (!G.group) return M.toast('اول همگام‌سازی کنید.');
        M.download(`mizan-group-${G.group.code}-${M.todayKey()}.json`, JSON.stringify(G.group), 'application/json');
      };
      root.querySelector('[data-x="delete"]')?.addEventListener('click', async () => {
        if (!await M.confirm('حذف کامل گروه', `گروه «${me.groupName}» و داده‌های همهٔ اعضا از سرور پاک می‌شود و قابل بازگشت نیست. مطمئنید؟`, 'حذف گروه برای همه')) return;
        try { await api(me.server, '/api/group', { method: 'DELETE', auth: me }); }
        catch (ex) { if (ex.status !== 401) return M.toast(ex.message); }
        removeMembership(me); close(); M.render(); if (me) refresh(); M.toast('گروه حذف شد.');
      });
      root.querySelector('[data-x="leave"]').onclick = async () => {
        const last = G.group && G.group.members.length <= 1, owner = G.group && G.group.owner === me.id;
        const text = last ? 'شما آخرین عضو هستید؛ گروه و همهٔ داده‌هایش برای همیشه پاک می‌شود. مطمئنید؟'
          : owner ? 'همهٔ داده‌های شما از سرور پاک می‌شود. مدیریت گروه به قدیمی‌ترین عضو باقی‌مانده می‌رسد. مطمئنید؟'
          : 'همهٔ داده‌های شما از سرور پاک می‌شود و دیگر رتبه‌ها را نمی‌بینید. مطمئنید؟';
        if (!await M.confirm(last ? 'حذف گروه' : 'خروج از گروه', text, last ? 'حذف گروه' : 'خروج از گروه')) return;
        try { await api(me.server, '/api/me', { method: 'DELETE', auth: me }); }
        catch (ex) { if (ex.status !== 401) return M.toast(ex.message); }
        removeMembership(me); close(); M.render(); if (me) refresh();
      };
      root.addEventListener('close', () => {});
    }, { onClose: () => { if (dirtyNow()) M.toast('تغییرات ارسال‌نشده ذخیره نشد.'); if (me) refresh(); } });
  }

  /** Owner: configure the automatic table reset cycle. */
  function cycleSheet() {
    const cur = cycleConfig() || { period: 'week', calendar: 'jalali', anchor: M.todayKey() };
    const cal = M.CALS[cur.calendar] ? cur.calendar : 'jalali';
    const html = `<p class="hint">جدول در آغاز هر دوره به‌طور خودکار از ابتدا محاسبه می‌شود؛ داده‌های روزانهٔ اعضا پاک نمی‌شوند. این تنظیم فقط روی همین گروه اثر دارد.</p>
      <label class="field"><span>بازهٔ ریست</span><select class="input" name="period">
        <option value="week" ${cur.period === 'week' ? 'selected' : ''}>هفتگی</option>
        <option value="month" ${cur.period === 'month' ? 'selected' : ''}>ماهانه</option>
        <option value="forty" ${cur.period === 'forty' ? 'selected' : ''}>هر ۴۰ روز</option>
      </select></label>
      <label class="field"><span>مبنای تقویم</span><select class="input" name="calendar">
        ${Object.entries(M.CALS).map(([id, c]) => `<option value="${id}" ${id === cal ? 'selected' : ''}>${c.name}</option>`).join('')}
      </select></label>
      <div data-anchor-wrap ${cur.period === 'forty' ? '' : 'hidden'}>
        <p class="dp-title">شروع نخستین دورهٔ ۴۰ روزه</p>${M.datePicker({ name: 'anchor', value: cur.anchor || M.todayKey(), cal, max: M.todayKey(), label: 'روز شروع' })}
        <p class="hint">دوره‌های بعدی دقیقاً هر ۴۰ روز از همین تاریخ آغاز می‌شوند.</p>
      </div>
      <p class="g-error" data-err hidden></p>
      <button class="btn primary wide" data-save>ذخیره و اعمال</button>
      ${cycleConfig() ? '<button class="btn danger wide" data-clear>غیرفعال‌کردن ریست خودکار</button>' : ''}`;
    M.sheet('دورهٔ ریست جدول', html, (root, close) => {
      root.addEventListener('change', e => {
        M.dpChange(e);
        if (e.target.name === 'period') root.querySelector('[data-anchor-wrap]').hidden = e.target.value !== 'forty';
        if (e.target.name === 'calendar') {
          const wrap = root.querySelector('[data-anchor-wrap]'), value = root.querySelector('[name="anchor"]')?.value || cur.anchor || M.todayKey();
          wrap.innerHTML = `<p class="dp-title">شروع نخستین دورهٔ ۴۰ روزه</p>${M.datePicker({ name: 'anchor', value, cal: e.target.value, max: M.todayKey(), label: 'روز شروع' })}<p class="hint">دوره‌های بعدی دقیقاً هر ۴۰ روز از همین تاریخ آغاز می‌شوند.</p>`;
        }
      });
      root.addEventListener('click', async e => {
        const err = root.querySelector('[data-err]');
        const send = async body => {
          err.hidden = true;
          try {
            await api(me.server, '/api/group', { method: 'PUT', auth: me, body });
            G.fetched = 0; G.period = body.cycle ? 'cycle' : 7;
            await refresh(); M.toast(body.cycle ? 'دورهٔ ریست جدول ذخیره شد ✓' : 'ریست خودکار غیرفعال شد.');
            close(); setTimeout(() => M.view === 'group' && M.render(), 50);
          } catch (ex) { err.textContent = ex.message; err.hidden = false; }
        };
        if (e.target.closest('[data-clear]')) return send({ cycle: null });
        if (!e.target.closest('[data-save]')) return;
        const period = root.querySelector('[name="period"]').value, calendar = root.querySelector('[name="calendar"]').value;
        const anchor = root.querySelector('[name="anchor"]')?.value || '';
        if (period === 'forty' && !anchor) { err.textContent = 'روز شروع دورهٔ ۴۰ روزه را انتخاب کنید.'; err.hidden = false; return; }
        send({ cycle: { period, calendar, ...(calendar === 'hijri' ? { hijriOffset: cur.hijriOffset ?? M.hijriOffset() } : {}), ...(period === 'forty' ? { anchor } : {}) } });
      });
    });
  }

  /** Owner: set the table window (start day mandatory for a window, end day optional) and review members' proposals. */
  function rangeSheet() {
    const cur = grange(), sug = G.group.suggestions || [];
    const html = `<p class="hint">روز شروع، جدول و رتبه را از آن روز حساب می‌کند. روز پایان اختیاری است. اگر نمی‌خواهید، بازه را خالی بگذارید یا حذف کنید.</p>
      <p class="dp-title">روز شروع (تقویم قمری)</p>${M.datePicker({ name: 's', value: cur?.s || '', cal: 'hijri', future: 3, label: 'روز شروع' })}
      <p class="dp-title">روز پایان</p>${M.datePicker({ name: 'e', value: cur?.e || '', cal: 'hijri', future: 3, none: true, noneLabel: 'بدون روز پایان', label: 'روز پایان' })}
      <p class="g-error" data-err hidden></p>
      <button class="btn primary wide" data-save>ذخیره</button>${cur ? '<button class="btn danger wide" data-clear>حذف بازه</button>' : ''}
      ${sug.length ? `<h3 class="sub">پیشنهاد اعضا</h3><ul class="history g-members">${sug.map(x => `<li><span>${E(x.n)}: ${E(M.fmtDate(x.s, { year: true }))}${x.e ? ' تا ' + E(M.fmtDate(x.e, { year: true })) : ''}${x.note ? `<br><small class="na">${E(x.note)}</small>` : ''}</span>
        <span class="row"><button class="btn" data-use="${E(x.id)}">اعمال</button><button class="btn danger" data-no="${E(x.id)}">رد</button></span></li>`).join('')}</ul>` : ''}`;
    M.sheet('بازهٔ زمانی جدول', html, (root, close) => {
      root.addEventListener('change', M.dpChange);
      const err = root.querySelector('[data-err]');
      const send = async (body, msg) => {
        err.hidden = true;
        try { await api(me.server, '/api/group', { method: 'PUT', auth: me, body }); G.fetched = 0; await refresh(); M.toast(msg || 'ذخیره شد ✓'); close(); setTimeout(() => M.view === 'group' && M.render(), 50); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      };
      root.addEventListener('click', e => {
        if (e.target.closest('[data-clear]')) return send({ range: null, dismiss: 'all' });
        const use = e.target.closest('[data-use]')?.dataset.use, no = e.target.closest('[data-no]')?.dataset.no;
        if (use) { const x = sug.find(y => y.id === use); return send({ range: { s: x.s, e: x.e || null }, dismiss: use }); }
        if (no) return send({ dismiss: no }, 'رد شد');
        if (!e.target.closest('[data-save]')) return;
        const s0 = root.querySelector('[name="s"]').value, e0 = root.querySelector('[name="e"]').value;
        if (!s0) { err.textContent = 'روز شروع را انتخاب کنید (یا «حذف بازه» را بزنید).'; err.hidden = false; return; }
        send({ range: { s: s0, e: e0 || null } });
      });
    });
  }
  /** Member: propose a window to the owner. */
  function suggestSheet() {
    M.sheet('پیشنهاد بازهٔ زمانی', `<p class="hint">پیشنهاد شما فقط برای مدیر گروه نمایش داده می‌شود و تصمیم با اوست.</p>
      <p class="dp-title">روز شروع (تقویم قمری)</p>${M.datePicker({ name: 's', cal: 'hijri', future: 3, label: 'روز شروع' })}
      <p class="dp-title">روز پایان</p>${M.datePicker({ name: 'e', cal: 'hijri', future: 3, none: true, noneLabel: 'بدون روز پایان', label: 'روز پایان' })}
      <label class="field"><span>توضیح (اختیاری)</span><input class="input" name="note" maxlength="120"></label>
      <p class="g-error" data-err hidden></p><button class="btn primary wide" data-send>ارسال پیشنهاد</button>`, (root, close) => {
      root.addEventListener('change', M.dpChange);
      root.addEventListener('click', async e => {
        if (!e.target.closest('[data-send]')) return;
        const err = root.querySelector('[data-err]'); err.hidden = true;
        const s0 = root.querySelector('[name="s"]').value, e0 = root.querySelector('[name="e"]').value;
        if (!s0) { err.textContent = 'روز شروع را انتخاب کنید.'; err.hidden = false; return; }
        try { await api(me.server, '/api/group/suggest', { method: 'POST', auth: me, body: { range: { s: s0, e: e0 || null }, note: root.querySelector('[name="note"]').value } }); M.toast('پیشنهاد برای مدیر ارسال شد ✓'); close(); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      });
    });
  }

  function criteriaSheet() {
    const mine = [...M.state.config.items,...(!isGen()?M.fastingItems?.()||[]:[])].filter(i => !i.prayer && !i.archivedAt);
    const cur = rulesOf();
    let crit = cur ? cur.crit.map(c => ({ ...c })) : isGen() ? [{ k: 'bool', w: 100 }] : [{ k: 'prayer', w: 100 }];
    let sp = cur ? cur.showPrayer === true : false;
    const row = (c, i) => {
      const pool = c.k === 'prayer' ? [] : mine.filter(x => x.type === c.k);
      return `<div class="crit" data-i="${i}"><div class="row">
        <select class="input" data-f="k" aria-label="نوع">${Object.entries(KIND_LABEL).filter(([k]) => !(isGen() && k === 'prayer')).map(([k, l]) => `<option value="${k}" ${k === c.k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <label class="w"><input class="input" type="number" inputmode="numeric" min="1" max="100" data-f="w" value="${c.w || ''}" aria-label="وزن"><small>٪ وزن</small></label>
        <button class="btn danger" data-del="${i}" aria-label="حذف معیار">✕</button></div>
        ${c.k === 'prayer' ? '' : `<input class="input" data-f="n" list="crit-names" value="${E(c.n || '')}" placeholder="نام مورد (دقیقاً مثل نام آن در میزان)" maxlength="40">`}
        ${c.k === 'counter' ? `<input class="input" type="number" inputmode="decimal" min="0" data-f="g" value="${c.g || ''}" placeholder="هدف روزانه (عدد)">` : ''}
        ${c.k === 'duration' ? `<input class="input" type="number" inputmode="decimal" min="0" data-f="g" value="${c.g || ''}" placeholder="هدف روزانه (دقیقه)">` : ''}
        ${c.k === 'time' ? `<label class="field"><span>موعد (ساعت ثبت‌شده تا این زمان درست است)</span><input class="input" type="time" data-f="tm" value="${c.tm || '06:00'}"></label>` : ''}
        ${pool.length ? `<div class="chips">${pool.map(x => `<button type="button" data-pick="${i}" data-name="${E(x.name)}">${E(x.name)}</button>`).join('')}</div>` : ''}</div>`;
    };
    const html = () => `<p class="hint">حداکثر ۳ معیار؛ جمع وزن‌ها باید ۱۰۰ باشد. امتیاز نهایی هر عضو بین ۰ تا ۱۰۰ است. اگر عضوی معیاری را ثبت نکرده یا نمایش نداده باشد، امتیاز آن معیار برایش صفر حساب می‌شود. برای شمارنده، جمع بازه با هدف روزانه ضربدر تعداد روزهای بازه سنجیده می‌شود. بدون داده، رتبه‌ای نمایش داده نمی‌شود.</p>
      ${crit.map(row).join('')}
      ${crit.length < 3 ? '<button class="btn wide" data-add>＋ معیار</button>' : ''}
      <datalist id="crit-names">${mine.map(x => `<option value="${E(x.name)}">`).join('')}</datalist>
      ${isGen() ? '' : `<label class="check"><input type="checkbox" data-sp ${crit.some(c => c.k === 'prayer') || sp ? 'checked' : ''} ${crit.some(c => c.k === 'prayer') ? 'disabled' : ''}> نمایش وضعیت نمازها (اول وقت، تأخیر، قضا) در جدول و دریافتشان از اعضا</label>
      <p class="hint">${crit.some(c => c.k === 'prayer') ? 'چون نماز جزو معیارهاست، همیشه فعال است.' : 'اگر خاموش باشد، نمازهای اعضا نه ارسال می‌شود و نه نشان داده می‌شود.'}</p>`}
      <p class="g-error" data-err hidden></p><p class="hint center" data-sum></p>
      <button class="btn primary wide" data-save>ذخیره و اعمال در جدول</button>
      ${cur ? `<button class="btn danger wide" data-clear>${isGen() ? 'حذف معیارها' : 'حذف معیارها (فقط نماز)'}</button>` : ''}`;
    const total = () => crit.reduce((a, c) => a + (Number(c.w) || 0), 0);
    M.sheet('معیارهای رتبه‌بندی', '<div data-root></div>', (root, close) => {
      const box = root.querySelector('[data-root]'), draw = () => { box.innerHTML = html(); sum(); };
      const sum = () => { const t = total(); const el = box.querySelector('[data-sum]'); el.textContent = `جمع وزن‌ها: ${M.fa(t)} از ۱۰۰`; el.style.color = t === 100 ? '' : 'var(--danger-fg, #e55)'; };
      const send = async body => {
        const err = box.querySelector('[data-err]'); err.hidden = true;
        try { await api(me.server, '/api/group', { method: 'PUT', auth: me, body }); G.fetched = 0; await refresh(); M.toast('جدول به‌روز شد.'); close(); }
        catch (ex) { err.textContent = ex.message; err.hidden = false; }
      };
      draw();
      box.addEventListener('input', e => {
        const f = e.target.dataset.f, i = e.target.closest('[data-i]')?.dataset.i;
        if (!f || i == null) return;
        crit[i][f] = ['w', 'g'].includes(f) ? Number(e.target.value) : e.target.value;
        if (f === 'w') sum();
      });
      box.addEventListener('change', e => {
        const f = e.target.dataset.f, i = e.target.closest('[data-i]')?.dataset.i;
        if (e.target.dataset.sp !== undefined) { sp = e.target.checked; return; }
        if (f === 'k') { const w = crit[i].w; crit[i] = { k: e.target.value, w }; if (e.target.value === 'time') crit[i].tm = '06:00'; draw(); }
      });
      box.addEventListener('click', e => {
        const t = e.target;
        if (t.closest('[data-add]')) { crit.push({ k: 'bool', w: 0 }); draw(); }
        else if (t.closest('[data-del]')) { crit.splice(Number(t.closest('[data-del]').dataset.del), 1); draw(); }
        else if (t.closest('[data-pick]')) { crit[Number(t.dataset.pick)].n = t.dataset.name; draw(); }
        else if (t.closest('[data-clear]')) send({ rules: null });
        else if (t.closest('[data-save]')) {
          const err = box.querySelector('[data-err]'), bad = m => { err.textContent = m; err.hidden = false; };
          if (!crit.length) return bad('حداقل یک معیار لازم است.');
          if (total() !== 100) return bad('جمع وزن‌ها باید دقیقاً ۱۰۰ باشد.');
          if (crit.filter(c => c.k === 'prayer').length > 1) return bad('معیار نماز فقط یک بار می‌تواند باشد.');
          for (const c of crit) {
            if (c.k !== 'prayer' && !String(c.n || '').trim()) return bad('برای هر معیار نام مورد را بنویسید.');
            if ((c.k === 'counter' || c.k === 'duration') && !(c.g > 0)) return bad('برای شمارنده و مدت، هدف روزانه لازم است.');
          }
          send({ showPrayer: crit.some(c => c.k === 'prayer') || sp, rules: crit.map(c => ({ k: c.k, w: Number(c.w), ...(c.k !== 'prayer' ? { n: String(c.n).trim() } : {}), ...(c.g ? { g: c.g } : {}), ...(c.k === 'time' ? { tm: c.tm || '06:00' } : {}) })) });
        }
      });
    });
  }

  function profile(id) {
    const m = members().find(x => x.id === id);
    if (!m) return;
    const sn = m.snapshot, extras = sn?.extras || [];
    const rows = PERIODS.map(([n, l]) => { const t = tally(m, n);
      return `<tr><th>${l}</th><td>${M.pct(t.rate)}</td><td>${M.fa(t.ontime)}</td><td>${M.fa(t.ok)}</td><td>${M.fa(t.lazy)}</td><td>${M.fa(t.qaza + t.missed)}</td><td>${M.fa(t.none)}</td></tr>`; }).join('');
    const none = '<span class="na">دسترسی نداده</span>';
    const st = (label, v) => `<li><span>${label}</span><b>${v == null ? none : E(v)}</b></li>`;
    M.sheet(m.name, `<div class="table"><table><thead><tr><th></th><th>اول وقت</th><th>تعداد</th><th>اولین فرصت</th><th>تنبلی</th><th>قضا</th><th>ثبت‌نشده</th></tr></thead><tbody>${rows}</tbody></table></div>
      <h3 class="sub">موارد اختیاری (${M.fa(per())} روز)</h3>
      <ul class="history">${st('زنجیرهٔ روزها', detail(m, 'streak', per()))}${st('عملکرد کل', detail(m, 'score', per()))}
      ${extras.map(e => st(e.n, detail(m, extraKey(e), per()))).join('')}</ul>
      <p class="hint">${m.updatedAt ? 'آخرین به‌روزرسانی: ' + M.fmtDate(M.today(0, new Date(m.updatedAt))) : 'هنوز دادهٔ ارسال نکرده'}</p>`);
  }

  M.groupEvents = {
    async click(e) {
      const b = e.target.closest('[data-g]');
      if (!b || b.disabled) return;
      const a = b.dataset.g;
      if (a === 'create') createGroup();
      else if (a === 'join') joinGroup();
      else if (a === 'sync') refresh();
      else if (a === 'invite') showInvite();
      else if (a === 'settings') settings();
      else if (a === 'period') { G.open=null; G.period = b.dataset.n === 'cycle' ? 'cycle' : Number(b.dataset.n); M.render(); }
      else if (a === 'profile') profile(b.dataset.id);
      else if (a === 'cheer') {
        try { await api(me.server, '/api/group/cheer', { method: 'POST', auth: me, body: { to: b.dataset.id } }); M.toast('✋ آفرین فرستاده شد'); }
        catch (ex) { M.toast(ex.message); }
      }
      else if (a === 'row') { G.open = G.open === b.dataset.id ? null : b.dataset.id; M.render(); }
      else if (a === 'cols') colsSheet();
      else if (a === 'view') viewSheet();

      else if (a === 'switch') { const m = all.find(x => x.id === b.dataset.id); if (m && m !== me) { G.open=null; G.period=7; me = m; G.group = null; G.fetched = 0; G.error = ''; G.open = null; save(); M.render(); } }
      else if (a === 'add') addSheet();
    },
  };
})();
/* MIZAN — Iran provinces → counties → cities with coordinates (generated by tools/gen_places.js from the npm packages iran-cities and @code-plate/iran-cities). A 4th number 1 marks an approximate position (county average). */
M.IR = [["آذربایجان شرقی",[["آذرشهر",[["آذرشهر",37.759,45.978],["تیمورلو",37.806,45.899],["گوگان",37.783,45.904],["ممقان",37.843,45.976]]],["اسکو",[["اسکو",37.915,46.123],["ایلخچی",37.937,45.979],["سهند",37.951,46.11]]],["اهر",[["اهر",38.477,47.07],["هوراند",38.861,47.368]]],["بستان آباد",[["بستان آباد",37.846,46.835],["تیکمه داش",37.846,46.835,1]]],["بناب",[["بناب",37.34,46.056]]],["تبریز",[["باسمنج",37.996,46.475],["تبریز",38.052,46.285],["خسروشاه",37.95,46.053],["سردرود",38.026,46.148]]],["جلفا",[["جلفا",38.938,45.633],["سیه رود",38.869,45.997],["هادیشهر",38.848,45.662]]],["چاراویماق",[["قره آغاج",37.219,47.217]]],["خداآفرین",[["خمارلو",39.159,47.033]]],["سراب",[["دوزدوزان",37.95,47.12],["سراب",37.941,47.537],["شربیان",37.882,47.095],["مهربان",38.081,47.132]]],["شبستر",[["تسوج",38.316,45.36],["خامنه",38.193,45.631],["سیس",38.2,45.813],["شبستر",38.18,45.703],["شرفخانه",38.177,45.488],["شندآباد",38.144,45.63],["صوفیان",38.278,45.981],["کوزه کنان",38.191,45.58],["وایقان",38.129,45.713]]],["عجب شیر",[["جوان قلعه",37.497,45.973],["عجب شیر",37.478,45.894]]],["کلیبر",[["آبش احمد",39.05,47.308],["کلیبر",38.865,47.039]]],["مراغه",[["خداجو(خراجو)",37.392,46.239,1],["مراغه",37.392,46.239]]],["مرند",[["بناب مرند",38.428,45.907],["زنوز",38.589,45.826],["کشکسرای",38.46,45.557],["مرند",38.433,45.775],["یامچی",38.523,45.638]]],["ملکان",[["لیلان",37.011,46.206],["مبارک شهر",37.182,46.058],["ملکان",37.143,46.103]]],["میانه",[["آقکند",37.258,48.065],["اچاچی",37.396,47.796],["ترک",37.617,47.767],["ترکمانچای",37.585,47.39],["میانه",37.421,47.715]]],["ورزقان",[["خاروانا",38.683,46.169],["ورزقان",38.675,46.112]]],["هریس",[["بخشایش",38.133,46.946],["خواجه",38.151,46.581],["زرنق",38.091,47.083],["کلوانق",38.1,46.989],["هریس",38.248,47.117]]],["هشترود",[["نظرکهریزی",37.347,46.763],["هشترود",37.478,47.051]]]]],["آذربایجان غربی",[["ارومیه",[["ارومیه",37.53,45.047],["سرو",37.727,44.643],["سیلوانه",37.422,44.853],["قوشچی",37.992,45.038],["نوشین",37.735,45.051]]],["اشنویه",[["اشنویه",37.04,45.098],["نالوس",36.983,45.144]]],["بوکان",[["بوکان",36.521,46.209],["سیمینه",36.73,46.151]]],["پلدشت",[["پلدشت",39.348,45.071],["نازک علیا",39.348,45.071,1]]],["پیرانشهر",[["پیرانشهر",36.701,45.141],["گردکشانه",36.811,45.248]]],["تکاب",[["تکاب",36.401,47.113]]],["چالدران",[["آواجیق",39.332,44.154],["سیه چشمه",39.332,44.154,1]]],["چایپاره",[["قره ضیاءالدین",38.892,45.026]]],["خوی",[["ایواوغلی",38.715,45.206],["خوی",38.55,44.952],["دیزج دیز",38.462,45.024],["زرآباد",38.556,44.885,1],["فیرورق",38.58,44.836],["قطور",38.471,44.408]]],["سردشت",[["ربط",36.28,45.425,1],["سردشت",36.155,45.479],["میرآباد",36.405,45.372]]],["سلماس",[["تازه شهر",38.176,44.692],["سلماس",38.197,44.765]]],["شاهین دژ",[["شاهین دژ",36.679,46.567],["کشاورز",36.836,46.356],["محمودآباد",36.758,46.462,1]]],["شوط",[["شوط",39.219,44.77],["مرگنلر",39.219,44.77,1]]],["ماکو",[["بازرگان",39.392,44.388],["ماکو",39.29,44.46]]],["مهاباد",[["خلیفان",36.507,45.797],["مهاباد",36.763,45.722]]],["میاندوآب",[["باروق",36.958,46.325],["چهاربرج",37.122,45.959],["میاندوآب",36.967,46.11]]],["نقده",[["محمدیار",36.986,45.517],["نقده",36.955,45.388]]]]],["اردبیل",[["اردبیل",[["اردبیل",38.246,48.295],["هیر",38.078,48.504]]],["بیله سوار",[["بیله سوار",39.38,48.355],["جعفرآباد",39.435,48.094]]],["پارس آباد",[["اسلام اباد",34.05,46.667],["اصلاندوز",39.444,47.406],["پارس آباد",39.648,47.917],["تازه کند",37.714,47.33,1]]],["خلخال",[["خلخال",37.618,48.529],["کلور",37.618,48.529,1],["هشتجین",37.618,48.529,1]]],["سرعین",[["سرعین",38.146,48.057]]],["کوثر",[["گیوی",38.246,48.295,1]]],["گرمی",[["تازه کندانگوت",39.044,47.745],["گرمی",39.022,48.08]]],["مشگین شهر",[["رضی",38.514,47.734,1],["فخراباد",38.524,47.863],["قصابه",38.389,47.545],["لاهرود",38.509,47.832],["مرادلو",38.747,47.748],["مشگین شهر",38.399,47.682]]],["نمین",[["آبی بیگلو",38.281,48.551],["عنبران",38.487,48.432],["نمین",38.427,48.484]]],["نیر",[["کوراییم",37.955,48.236],["نیر",38.035,47.999]]]]],["اصفهان",[["آران وبیدگل",[["آران وبیدگل",34.058,51.483],["ابوزیدآباد",33.904,51.769],["سفیدشهر",34.127,51.352],["نوش آباد",34.08,51.437]]],["اردستان",[["اردستان",33.379,52.37],["زواره",33.447,52.493],["مهاباد",33.527,52.213]]],["اصفهان",[["اژیه",32.438,52.379],["اصفهان",32.651,51.679],["بهارستان",32.488,51.773],["تودشک",32.721,52.671],["حسن اباد",32.139,52.629],["زیار",32.51,51.938],["سجزی",32.699,52.067],["قهجاورستان",32.702,51.839],["کوهپایه",32.715,52.439],["محمدآباد",32.32,52.101],["نصرآباد",32.279,52.063],["نیک آباد",32.303,52.206],["ورزنه",33.542,50.501],["هرند",32.565,52.437]]],["برخوار",[["حبیب آباد",32.831,51.776],["خورزوق",32.778,51.647],["دستگرد",32.802,51.664],["دولت آباد",32.8,51.696],["سین",32.853,51.656],["شاپورآباد",32.843,51.739],["کمشچه",32.818,51.696,1]]],["بو یین و میاندشت",[["افوس",33.024,50.093],["بویین ومیاندشت",33.024,50.093,1]]],["تیران وکرون",[["تیران",32.703,51.154],["رضوانشهر",32.706,51.104],["عسگران",32.865,50.853]]],["چادگان",[["چادگان",32.768,50.629],["رزوه",32.768,50.629,1]]],["خمینی شهر",[["اصغرآباد",32.652,51.48],["خمینی شهر",32.686,51.536],["درچه",32.66,51.505,1],["کوشک",32.642,51.5]]],["خوانسار",[["خوانسار",33.221,50.315]]],["خور و بیابانک",[["جندق",34.039,54.414],["خور",33.775,55.083],["فرخی",33.844,54.946]]],["دهاقان",[["دهاقان",31.94,51.647],["گلشن",31.94,51.647,1]]],["سمیرم",[["حنا",31.199,51.723],["سمیرم",31.417,51.567],["کمه",31.381,51.538,1],["ونک",31.527,51.326]]],["شاهین شهرومیمه",[["شاهین شهر",32.858,51.553],["گرگاب",32.866,51.597],["گزبرخوار",33.209,51.238,1],["لای بید",33.46,50.694],["میمه",33.446,51.168],["وزوان",33.417,51.18]]],["شهرضا",[["شهرضا",32.009,51.864],["منظریه",31.945,51.872]]],["فریدن",[["داران",32.987,50.411],["دامنه",33.016,50.489]]],["فریدونشهر",[["برف انبار",33.003,50.194],["فریدونشهر",32.942,50.12]]],["فلاورجان",[["ابریشم",32.556,51.573],["ایمانشهر",32.474,51.477],["بهاران شهر",32.512,51.542],["پیربکران",32.468,51.56],["زازران",32.604,51.498],["فلاورجان",32.555,51.51],["قهدریجان",32.577,51.454],["کلیشادوسودرجان",32.551,51.528]]],["کاشان",[["برزک",33.777,51.197],["جوشقان قالی",33.936,51.296,1],["قمصر",33.75,51.432],["کاشان",34.002,51.439],["کامو و چوگان",33.936,51.296,1],["مشکات",34.177,51.265],["نیاسر",33.973,51.149]]],["گلپایگان",[["گلپایگان",33.454,50.288],["گلشهر",33.507,50.463],["گوگد",33.476,50.352]]],["لنجان",[["باغ بهادران",32.377,51.188],["باغشاد",32.389,51.309,1],["چرمهین",32.339,51.195],["چمگردان",32.393,51.339],["زاینده رود",32.393,51.281],["زرین شهر",32.391,51.377],["سده لنجان",32.379,51.316],["فولادشهر",32.487,51.397],["ورنامخواست",32.356,51.379]]],["مبارکه",[["دیزیچه",32.388,51.51],["زیباشهر",32.382,51.568],["طالخونچه",32.25,51.519],["کرکوند",32.342,51.446],["مبارکه",32.346,51.502],["مجلسی",32.199,51.5]]],["نایین",[["انارک",33.311,53.699],["بافران",32.837,53.142],["نایین",32.86,53.087]]],["نجف آباد",[["جوزدان",32.556,51.373],["دهق",33.107,50.939],["علویجه",32.711,51.32,1],["کهریزسنگ",32.627,51.482],["گلدشت",32.628,51.439],["نجف آباد",32.635,51.365]]],["نطنز",[["بادرود",33.691,52.008],["خالدآباد",33.701,51.988],["طرق رود",33.347,51.791],["نطنز",33.511,51.918]]]]],["البرز",[["اشتهارد",[["اشتهارد",35.725,50.366]]],["ساوجبلاغ",[["چهارباغ",35.839,50.848],["شهرجدیدهشتگرد",36,50.753],["کوهسار",35.934,50.76,1],["گلسار",35.934,50.76,1],["هشتگرد",35.962,50.68]]],["طالقان",[["طالقان",36.174,50.769]]],["فردیس",[["فردیس",35.729,50.985],["مشکین دشت",35.729,50.985,1]]],["کرج",[["آسارا",36.037,51.195],["کرج",35.821,50.962],["کمال شهر",35.862,50.874],["گرمدره",35.748,51.069],["ماهدشت",35.72,50.766],["محمدشهر",35.763,50.917]]],["نظرآباد",[["تنکمان",35.954,50.606,1],["نظرآباد",35.954,50.606]]]]],["ایلام",[["آبدانان",[["آبدانان",32.993,47.42],["سراب باغ",32.899,47.57],["مورموری",32.726,47.678]]],["ایلام",[["ایلام",33.639,46.423],["چوار",33.695,46.298]]],["ایوان",[["ایوان",33.827,46.31],["زرنه",33.93,46.182]]],["بدره",[["بدره",33.306,47.037]]],["چرداول",[["آسمان آباد",33.853,46.461],["بلاوه",33.774,46.683,1],["توحید",33.727,47.067],["سرابله",33.768,46.566],["شباب",33.748,46.638]]],["دره شهر",[["دره شهر",33.144,47.38],["ماژین",33.144,47.38,1]]],["دهلران",[["پهله",33.01,46.884],["دهلران",32.694,47.268],["موسیان",32.522,47.375],["میمه",33.228,46.92]]],["سیروان",[["لومار",33.565,46.814]]],["ملکشاهی",[["ارکواز",33.383,46.598],["دلگشا",33.406,46.595],["مهر",33.437,46.461]]],["مهران",[["صالح آباد",33.47,46.188],["مهران",33.122,46.165]]]]],["بوشهر",[["بوشهر",[["بوشهر",28.922,50.833],["چغادک",28.986,51.036],["خارک",29.261,50.331],["عالی شهر",29.056,50.733,1]]],["تنگستان",[["آباد",29.025,51.253],["اهرم",28.883,51.275],["دلوار",28.763,51.07]]],["جم",[["انارستان",28.031,52.062],["جم",27.83,52.325],["ریز",28.052,52.072]]],["دشتستان",[["آب پخش",29.359,51.074],["برازجان",29.27,51.219],["بوشکان",28.831,51.7],["تنگ ارم",29.152,51.526],["دالکی",29.429,51.293],["سعد آباد",29.384,51.115],["شبانکاره",29.472,50.995],["کلمه",28.94,51.452],["وحدتیه",29.484,51.231]]],["دشتی",[["بادوله",28.397,51.501],["خورموج",28.654,51.38],["شنبه",28.463,51.468,1],["کاکی",28.339,51.524]]],["دیر",[["آبدان",28.08,51.768],["بردخون",27.935,51.907,1],["بردستان",27.873,51.961],["بندردیر",27.84,51.938],["دوراهک",27.947,51.961]]],["دیلم",[["امام حسن",29.843,50.263],["بندردیلم",30.054,50.159]]],["عسلویه",[["عسلویه",27.474,52.608],["نخل تقی",27.498,52.587]]],["کنگان",[["بندرکنگان",27.834,52.063],["بنک",27.834,52.063,1],["سیراف",27.834,52.063,1]]],["گناوه",[["بندرریگ",29.488,50.627],["بندرگناوه",29.579,50.517]]]]],["تهران",[["اسلامشهر",[["احمد آباد مستوفی",35.64,51.213],["اسلامشهر",35.552,51.235],["چهاردانگه",35.603,51.31]]],["بهارستان",[["صالحیه",35.505,51.191],["گلستان",35.518,51.182],["نسیم شهر",35.565,51.163]]],["پاکدشت",[["پاکدشت",35.479,51.683],["شریف آباد",35.427,51.785],["فرون اباد",35.516,51.623]]],["پردیس",[["بومهن",35.73,51.869],["پردیس",35.747,51.812]]],["پیشوا",[["پیشوا",35.308,51.727]]],["تهران",[["تهران",35.7,51.338]]],["دماوند",[["آبسرد",35.623,52.153],["آبعلی",35.763,51.965],["دماوند",35.718,52.07],["رودهن",35.733,51.906],["کیلان",35.55,52.168]]],["رباطکریم",[["پرند",35.472,50.975],["رباطکریم",35.485,51.083],["نصیرشهر",35.492,51.138]]],["ری",[["باقرشهر",35.532,51.405],["حسن آباد",35.367,51.235],["ری",35.472,51.333,1],["کهریزک",35.517,51.361]]],["شمیرانات",[["تجریش",35.805,51.431],["شمشک",36.011,51.487],["فشم",35.931,51.527],["لواسان",35.822,51.644]]],["شهریار",[["اندیشه",35.747,51.277],["باغستان",35.647,51.134],["شاهدشهر",35.573,51.085],["شهریار",35.659,51.058],["صباشهر",35.58,51.114],["فردوسیه",35.601,51.065],["وحیدیه",35.607,51.035]]],["فیروزکوه",[["ارجمند",35.815,52.512],["فیروزکوه",35.757,52.771]]],["قدس",[["قدس",35.721,51.109]]],["قرچک",[["قرچک",35.429,51.578]]],["ملارد",[["صفادشت",35.692,50.848],["ملارد",35.666,50.977]]],["ورامین",[["جوادآباد",35.213,51.67],["ورامین",35.324,51.646]]]]],["چهارمحال وبختیاری",[["اردل",[["اردل",32,50.662],["دشتک",32.163,50.453],["سرخون",31.75,50.55],["کاج",32.058,50.583]]],["بروجن",[["بروجن",31.965,51.287],["بلداجی",31.974,51.238,1],["سفیددشت",32.132,51.182],["فرادبنه",31.974,51.238,1],["گندمان",31.866,51.154],["نقنه",31.932,51.329]]],["بن",[["بن",32.54,50.745],["وردنجان",32.474,50.768]]],["سامان",[["سامان",32.45,50.911]]],["شهرکرد",[["سودجان",32.522,50.399],["سورشجان",32.316,50.677],["شهرکرد",32.356,50.827],["طاقانک",32.224,50.839],["فرخ شهر",32.272,50.98],["کیان",32.284,50.892],["نافچ",32.424,50.787],["هارونی",32.392,50.57],["هفشجان",32.227,50.793]]],["فارسان",[["باباحیدر",32.329,50.468],["پردنجان",32.253,50.599],["جونقان",32.151,50.688],["چلیچه",32.231,50.629],["فارسان",32.257,50.561],["گوجان",32.246,50.542]]],["کوهرنگ",[["بازفت",32.167,50.275,1],["چلگرد",32.167,50.275,1],["صمصامی",32.167,50.275]]],["کیار",[["دستنا",31.995,50.811,1],["شلمزار",32.047,50.816],["گهرو",32.003,50.885],["ناغان",31.936,50.732]]],["لردگان",[["آلونی",31.553,51.06],["سردشت",36.217,45.483],["لردگان",31.513,50.827],["مال خلیفه",31.291,51.26],["منج",32.643,49.658,1]]]]],["خراسان جنوبی",[["بشرویه",[["ارسک",33.701,57.374],["بشرویه",33.868,57.429]]],["بیرجند",[["بیرجند",32.846,59.291]]],["خوسف",[["خوسف",32.781,58.89],["محمدشهر",32.781,58.89,1]]],["درمیان",[["اسدیه",32.943,59.72],["طبس مسینا",32.807,60.222],["قهستان",32.875,59.971,1],["گزیک",32.875,59.971,1]]],["زیرکوه",[["حاجی آباد",33.605,59.993],["زهان",33.415,59.799]]],["سرایان",[["آیسک",33.887,58.382],["سرایان",33.86,58.522],["سه قلعه",33.668,58.397]]],["سربیشه",[["سربیشه",32.576,59.798],["مود",32.708,59.523]]],["طبس",[["دیهوک",33.294,57.519],["طبس",33.596,56.924],["عشق آباد",34.366,56.93]]],["فردوس",[["اسلامیه",34.046,58.22],["فردوس",34.019,58.172]]],["قاینات",[["آرین شهر",33.762,59.297,1],["اسفدن",33.646,59.777],["خضری دشت بیاض",33.762,59.297,1],["قاین",33.727,59.184],["نیمبلوک",33.914,58.931]]],["نهبندان",[["شوسف",31.804,60.008],["نهبندان",31.542,60.036]]]]],["خراسان رضوی",[["باخرز",[["باخرز",36.3,59.6,1]]],["بجستان",[["بجستان",34.516,58.184],["یونسی",34.805,58.438]]],["بردسکن",[["انابد",35.205,57.953,1],["بردسکن",35.262,57.971],["شهراباد",35.148,57.935]]],["بینالود",[["شاندیز",36.395,59.296],["طرقبه",36.31,59.373]]],["تایباد",[["تایباد",34.74,60.776],["کاریز",34.813,60.824],["مشهدریزه",34.792,60.505]]],["تربت جام",[["احمدابادصولت",35.617,59.545,1],["تربت جام",35.244,60.623],["صالح آباد",36.19,57.698],["نصرآباد",35.418,60.316],["نیل شهر",35.617,59.545,1]]],["تربت حیدریه",[["بایک",35.468,59.097,1],["تربت حیدریه",35.274,59.219],["رباط سنگ",35.546,59.194],["کدکن",35.586,58.878]]],["جغتای",[["جغتای",36.636,57.073]]],["جوین",[["نقاب",36.708,57.421]]],["چناران",[["چناران",36.645,59.121],["گلبهار",36.563,59.14,1],["گلمکان",36.481,59.159]]],["خلیل آباد",[["خلیل آباد",35.254,58.286],["کندر",35.254,58.286,1]]],["خواف",[["خواف",34.572,60.144],["سلامی",34.744,59.976],["سنگان",34.399,60.258],["قاسم آباد",35.911,58.58],["نشتیفان",34.435,60.178]]],["خوشاب",[["سلطان آباد",36.404,58.039]]],["داورزن",[["داورزن",36.351,56.875]]],["درگز",[["چاپشلو",37.352,59.077],["درگز",37.444,59.108],["لطف آباد",36.179,58.735],["نوخندان",37.52,58.989]]],["رشتخوار",[["جنگل",34.703,59.223],["رشتخوار",34.975,59.625]]],["زاوه",[["دولت آباد",35.282,59.52]]],["سبزوار",[["روداب",35.616,57.303],["سبزوار",36.213,57.682],["ششتمد",35.96,57.767]]],["سرخس",[["سرخس",36.545,61.158],["مزدآوند",36.156,60.526]]],["فریمان",[["سفیدسنگ",35.659,60.095],["فرهادگرد",35.766,59.734],["فریمان",35.707,59.85],["قلندرآباد",35.599,59.95]]],["فیروزه",[["فیروزه",36.286,58.586],["همت آباد",36.298,58.463]]],["قوچان",[["باجگیران",37.622,58.418],["قوچان",37.106,58.51]]],["کاشمر",[["ریوش",35.238,58.466,1],["کاشمر",35.238,58.466]]],["کلات",[["شهرزو",36.749,59.927],["کلات",36.995,59.765]]],["گناباد",[["بیدخت",34.347,58.757],["کاخک",34.148,58.646],["گناباد",34.353,58.684]]],["مشهد",[["رضویه",36.15,59.596,1],["مشهد",36.3,59.6],["مشهد ثامن",36.15,59.596,1],["ملک آباد",36,59.591]]],["مه ولات",[["شادمهر",35.173,59.036],["فیض آباد",35.019,58.783]]],["نیشابور",[["بار",36.492,58.717],["چکنه",36.23,58.607,1],["خرو",35.463,58.057],["درود",36.23,58.607,1],["عشق آباد",36.876,58.403],["قدمگاه",36.107,59.061],["نیشابور",36.213,58.796]]]]],["خراسان شمالی",[["اسفراین",[["اسفراین",37.076,57.51],["صفی آباد",36.695,57.928]]],["بجنورد",[["بجنورد",37.452,57.324],["چناران شهر",37.486,57.403,1],["حصارگرمخان",37.52,57.483]]],["جاجرم",[["جاجرم",36.95,56.38],["سنخواست",37.099,56.852],["شوقان",37.342,56.887]]],["راز و جرگلان",[["راز",37.934,57.113]]],["شیروان",[["زیارت",37.444,57.89],["شیروان",37.397,57.93],["قوشخانه",37.42,57.91,1],["لوجلی",37.42,57.91,1]]],["فاروج",[["تیتکانلو",37.281,58.289],["فاروج",37.231,58.219]]],["گرمه",[["ایور",36.987,56.289,1],["درق",36.987,56.289,1],["گرمه",36.987,56.289]]],["مانه وسملقان",[["آشخانه",37.562,56.921],["آوا",37.477,56.741],["پیش قلعه",37.652,57.002],["قاضی",37.847,57.317]]]]],["خوزستان",[["آبادان",[["آبادان",30.339,48.304],["اروندکنار",29.978,48.518],["چویبده",30.203,48.554]]],["آغاجاری",[["آغاجاری",30.701,49.831]]],["امیدیه",[["امیدیه",30.763,49.702],["جایزان",30.875,49.853]]],["اندیکا",[["آبژدان",32.206,49.445,1],["قلعه خواجه",32.206,49.445]]],["اندیمشک",[["آزادی",32.585,48.32,1],["اندیمشک",32.462,48.354],["بیدروبه",32.753,48.239],["چم گلک",32.445,48.442],["حسینیه",32.682,48.246]]],["اهواز",[["الهایی",31.654,48.595],["اهواز",31.319,48.684]]],["ایذه",[["ایذه",31.83,49.868],["دهدز",31.71,50.288]]],["باغ ملک",[["باغ ملک",31.524,49.886],["صیدون",31.367,50.083],["قلعه تل",31.632,49.89],["میداود",31.375,49.818]]],["باوی",[["شیبان",31.408,48.795],["ملاثانی",31.585,48.886],["ویس",31.486,48.875]]],["بندرماهشهر",[["بندرامام خمینی",30.437,49.103],["بندرماهشهر",30.557,49.189],["چمران",30.497,49.146,1]]],["بهبهان",[["بهبهان",30.596,50.242],["تشان",30.829,50.198],["سردشت",36.217,45.483],["منصوریه",30.629,50.304]]],["حمیدیه",[["حمیدیه",31.483,48.433]]],["خرمشهر",[["خرمشهر",30.441,48.184],["مقاومت",30.397,48.203,1],["مینوشهر",30.352,48.222]]],["دزفول",[["چغامیش",32.209,48.546],["حمزه",32.152,48.257],["دزفول",32.381,48.406],["سالند",32.256,48.427,1],["سیاه منصور",32.332,48.495],["شمس آباد",32.298,48.429],["شهر امام",32.256,48.427,1],["صفی آباد",32.263,48.419],["میانرود",32.154,48.44]]],["دشت آزادگان",[["ابوحمیظه",31.58,48.187,1],["بستان",31.719,47.991],["سوسنگرد",31.564,48.19],["کوت سیدنعیم",31.458,48.381]]],["رامشیر",[["رامشیر",30.893,49.408],["مشراگه",31.009,49.437]]],["رامهرمز",[["رامهرمز",31.28,49.604]]],["شادگان",[["خنافره",30.611,48.607],["دارخوین",30.744,48.423],["شادگان",30.649,48.665]]],["شوش",[["الوان",32.112,48.459],["حر",32.145,48.391],["شاوور",32.15,48.364,1],["شوش",32.194,48.244],["فتح المبین",32.15,48.364,1]]],["شوشتر",[["سرداران",32.021,48.791],["شرافت",32.088,48.768],["شوشتر",32.05,48.848],["گوریه",31.857,48.757]]],["کارون",[["کوت عبداله",31.319,48.684,1]]],["گتوند",[["ترکالکی",32.244,48.847],["جنت مکان",32.185,48.815],["سماله",32.201,48.861],["صالح شهر",32.213,48.672],["گتوند",32.246,48.813]]],["لالی",[["لالی",32.33,49.093]]],["مسجدسلیمان",[["گلگیر",31.765,49.498],["مسجدسلیمان",31.936,49.304]]],["هفتگل",[["هفتگل",31.319,48.684,1]]],["هندیجان",[["زهره",30.236,49.712,1],["هندیجان",30.236,49.712]]],["هویزه",[["رفیع",31.596,47.895],["هویزه",31.462,48.074]]]]],["زنجان",[["ابهر",[["ابهر",36.147,49.218],["صایین قلعه",36.303,49.064],["هیدج",36.256,49.133]]],["ایجرود",[["حلب",36.294,48.06],["زرین آباد",36.426,48.282]]],["خدابنده",[["زرین رود",35.759,48.472],["سجاس",36.239,48.549],["سهرورد",36.072,48.44],["قیدار",36.119,48.591],["کرسف",36.045,48.505],["گرماب",35.849,48.196],["نوربهار",36.014,48.459,1]]],["خرمدره",[["خرمدره",36.208,49.195]]],["زنجان",[["ارمغانخانه",36.978,48.373],["زنجان",36.671,48.485],["نیک پی",36.85,48.178]]],["سلطانیه",[["سلطانیه",36.433,48.795]]],["طارم",[["آب بر",36.926,48.958],["چورزق",36.926,48.958,1]]],["ماهنشان",[["دندی",36.553,47.622],["ماه نشان",36.744,47.672]]]]],["سمنان",[["آرادان",[["آرادان",35.249,52.494],["کهن آباد",35.222,52.521]]],["دامغان",[["امیریه",36.028,54.14],["دامغان",36.168,54.343],["دیباج",36.427,54.224],["کلاته",36.208,54.236,1]]],["سرخه",[["سرخه",35.463,53.214]]],["سمنان",[["سمنان",35.572,53.396]]],["شاهرود",[["بسطام",36.485,55],["بیارجمند",36.081,55.81],["رودیان",36.427,55.146,1],["شاهرود",36.418,54.976],["کلاته خیج",36.671,55.297],["مجن",36.48,54.646]]],["گرمسار",[["ایوانکی",35.343,52.068],["گرمسار",35.218,52.341]]],["مهدی شهر",[["درجزین",35.644,53.333],["شهمیرزاد",35.769,53.334],["مهدی شهر",35.711,53.354]]],["میامی",[["میامی",36.411,55.65]]]]],["سیستان وبلوچستان",[["ایرانشهر",[["ایرانشهر",27.202,60.685],["بزمان",27.856,60.181],["بمپور",27.194,60.456],["محمدان",27.418,60.44,1]]],["چابهار",[["چابهار",25.292,60.643],["نگور",25.389,61.138]]],["خاش",[["خاش",28.221,61.216],["نوک آباد",28.54,60.76]]],["دلگان",[["گلمورتی",27.482,59.447]]],["زابل",[["بنجار",31.043,61.568],["زابل",31.031,61.495]]],["زاهدان",[["زاهدان",29.455,60.854],["نصرت آباد",29.859,59.981]]],["زهک",[["زهک",30.867,61.567]]],["سراوان",[["جالق",27.603,62.71],["سراوان",27.371,62.331],["سیرکان",26.829,62.641],["گشت",27.787,61.955],["محمدی",27.317,62.38]]],["سرباز",[["پیشین",26.079,61.754],["راسک",26.237,61.399],["سرباز",26.632,61.258]]],["سیب و سوران",[["سوران",27.285,61.996],["هیدوچ",27.285,61.996,1]]],["فنوج",[["فنوج",26.575,59.641]]],["قصرقند",[["قصرقند",26.232,60.739]]],["کنارک",[["زرآباد",25.583,59.362],["کنارک",25.36,60.4]]],["مهرستان",[["مهرستان",27.134,61.655]]],["میرجاوه",[["میرجاوه",29.015,61.45]]],["نیک شهر",[["اسپکه",26.84,60.173],["بنت",26.293,59.518],["نیک شهر",26.226,60.214]]],["نیمروز",[["ادیمی",31.115,61.393]]],["هامون",[["شهرک علی اکبر",30.883,61.457,1],["محمدآباد",30.883,61.457]]],["هیرمند",[["دوست محمد",31.145,61.792]]]]],["فارس",[["آباده",[["آباده",31.161,52.651],["ایزدخواست",31.52,52.128],["بهمن",31.193,52.484],["سورمق",31.032,52.83],["صغاد",31.193,52.518]]],["ارسنجان",[["ارسنجان",29.912,53.309]]],["استهبان",[["استهبان",29.127,54.042],["ایج",29.021,54.246],["رونیز",29.192,53.769]]],["اقلید",[["اقلید",30.899,52.697],["حسن اباد",30.521,52.456],["دژکرد",30.721,51.959],["سده",30.711,52.176]]],["بوانات",[["بوانات",29.013,54.264,1],["حسامی",29.969,53.874],["کره ای",29.013,54.264,1],["مزایجان",28.056,54.654]]],["پاسارگاد",[["سعادت شهر",30.079,53.135],["مادرسلیمان",30.191,53.175]]],["جهرم",[["باب انار",28.975,53.217],["جهرم",28.5,53.56],["خاوران",28.938,53.313],["دوزه",28.701,52.961],["قطب آباد",28.641,53.638]]],["خرامه",[["خرامه",29.499,53.312],["سلطان شهر",29.63,53.233]]],["خرم بید",[["صفاشهر",30.613,53.195],["قادراباد",30.278,53.266]]],["خنج",[["خنج",27.891,53.434]]],["داراب",[["جنت شهر",28.654,54.685],["داراب",28.752,54.541],["دوبرجی",28.307,55.193],["فدامی",28.216,55.135]]],["رستم",[["کوپن",30.245,51.522,1],["مصیری",30.245,51.522]]],["زرین دشت",[["حاجی آباد",28.357,54.423],["دبیران",28.334,54.379,1],["شهرپیر",28.31,54.335]]],["سپیدان",[["اردکان",30.26,51.985],["بیضا",29.972,52.401],["هماشهر",30.116,52.193,1]]],["سروستان",[["سروستان",29.273,53.22],["کوهنجان",29.23,52.959]]],["شیراز",[["خانه زنیان",29.672,52.148],["داریان",29.564,52.929],["زرقان",29.772,52.719],["شهرصدرا",29.664,52.576,1],["شیراز",29.65,52.509],["لپویی",29.664,52.576,1]]],["فراشبند",[["دهرم",28.491,52.303],["فراشبند",28.86,52.095],["نوجین",29.124,52.013]]],["فسا",[["زاهدشهر",28.75,53.802],["ششده",28.947,53.995],["فسا",28.938,53.648],["قره بلاغ",28.841,53.826,1],["میانشهر",28.718,53.858],["نوبندگان",28.854,53.826]]],["فیروزآباد",[["فیروزآباد",28.845,52.572],["میمند",28.869,52.75]]],["قیروکارزین",[["افزر",28.346,52.961],["امام شهر",28.447,53.153],["قیر",28.483,53.035],["کارزین (فتح آباد)",28.425,53.05,1],["مبارک آباددیز",28.425,53.05,1]]],["کازرون",[["بالاده",29.047,52.045,1],["خشت",27.235,53.435],["قایمیه",29.047,52.045,1],["کازرون",29.619,51.654],["کنارتخته",29.533,51.397],["نودان",29.802,51.695]]],["کوار",[["کوار",29.205,52.69]]],["گراش",[["گراش",27.67,54.136]]],["لارستان",[["اوز",27.762,54.004],["بنارویه",28.085,54.047],["بیرم",27.796,54.135,1],["جویم",28.259,53.96],["خور",27.646,54.344],["عمادده",27.448,53.861],["لار",27.683,54.342],["لطیفی",27.69,54.387]]],["لامرد",[["اشکنان",27.272,53.419,1],["اهل",27.211,53.659],["علامرودشت",27.272,53.419,1],["لامرد",27.334,53.179]]],["مرودشت",[["خانیمن",30.349,52.242],["رامجرد",30.075,52.593],["سیدان",30.004,53.006],["کامفیروز",30.076,52.661,1],["مرودشت",29.874,52.803]]],["ممسنی",[["بابامنیر",30.072,51.206],["خومه زار",30.093,51.364,1],["نورآباد",30.114,51.522]]],["مهر",[["اسیر",27.724,52.665],["خوزی",27.448,52.973],["گله دار",27.657,52.63],["مهر",27.552,52.882],["وراوی",27.466,53.054]]],["نی ریز",[["آباده طشک",29.811,53.727],["قطرویه",29.145,54.705],["مشکان",29.477,54.333],["نی ریز",29.199,54.328]]]]],["قزوین",[["آبیک",[["آبیک",36.04,50.531],["خاکعلی",36.13,50.176]]],["آوج",[["آبگرم",35.757,49.286],["آوج",35.58,49.223]]],["البرز",[["الوند",36.189,50.064],["بیدستان",36.231,50.124],["شریفیه",36.212,50.15],["محمدیه",36.224,50.182]]],["بویین زهرا",[["ارداق",35.828,49.816,1],["بویین زهرا",35.828,49.816,1],["دانسفهان",35.812,49.743],["سگزآباد",35.773,49.937],["شال",35.898,49.769]]],["تاکستان",[["اسفرورین",35.935,49.749],["تاکستان",36.071,49.696],["خرمدشت",35.927,49.515],["ضیاڈآباد",35.981,49.646,1],["نرجه",35.991,49.625]]],["قزوین",[["اقبالیه",36.231,49.925],["رازمیان",36.542,50.211],["سیردان",36.648,49.191],["قزوین",36.267,50.004],["کوهین",36.371,49.663],["محمودآبادنمونه",36.29,49.901],["معلم کلایه",36.452,50.475]]]]],["قم",[["قم",[["جعفریه",34.775,50.517],["دستجرد",34.551,50.248],["سلفچگان",34.478,50.459],["قم",34.644,50.891],["قنوات",34.613,51.026],["کهک",34.394,50.864]]]]],["کردستان",[["بانه",[["آرمرده",35.932,45.796],["بانه",35.998,45.885],["بویین سفلی",35.939,45.936],["کانی سور",35.956,45.872,1]]],["بیجار",[["بابارشانی",35.993,47.824,1],["بیجار",35.867,47.605],["پیرتاج",35.772,48.12],["توپ آغاج",36.049,47.824],["یاسوکند",36.284,47.746]]],["دهگلان",[["بلبان آباد",35.141,47.321],["دهگلان",35.278,47.418]]],["دیواندره",[["دیواندره",35.914,47.024],["زرینه",36.061,46.92]]],["سروآباد",[["اورامان تخت",35.253,46.262],["سروآباد",35.313,46.367]]],["سقز",[["سقز",36.25,46.273],["صاحب",36.203,46.461]]],["سنندج",[["سنندج",35.303,47.003],["شویشه",35.357,46.678]]],["قروه",[["دزج",35.064,47.966],["دلبران",35.246,47.986],["سریش آباد",35.25,47.78],["قروه",35.166,47.806]]],["کامیاران",[["کامیاران",34.795,46.937],["موچش",35.057,47.152]]],["مریوان",[["برده رشه",35.538,46.233,1],["چناره",35.633,46.305],["کانی دینار",35.462,46.212],["مریوان",35.518,46.183]]]]],["کرمان",[["ارزوییه",[["ارزوییه",30.28,57.067,1]]],["انار",[["امین شهر",30.871,55.27,1],["انار",30.871,55.27]]],["بافت",[["بافت",29.233,56.602],["بزنجان",29.255,56.697]]],["بردسیر",[["بردسیر",29.923,56.574],["دشتکار",29.907,56.663],["گلزار",29.711,57.039],["لاله زار",29.522,56.818],["نگار",29.857,56.8]]],["بم",[["بروات",29.066,58.405],["بم",29.106,58.357]]],["جیرفت",[["بلوک",28.231,57.505],["جبالبارز",28.906,57.886],["جیرفت",28.678,57.741],["درب بهشت",29.236,57.332]]],["رابر",[["رابر",29.291,56.913],["هنزا",29.301,57.19]]],["راور",[["راور",31.266,56.805],["هجدک",30.759,57.003]]],["رفسنجان",[["بهرمان",30.898,55.721],["رفسنجان",30.407,55.994],["صفاییه",30.809,55.332],["کشکوییه",30.705,55.683,1],["مس سرچشمه",30.705,55.683,1]]],["رودبارجنوب",[["رودبار",28.029,57.996],["زهکلوت",27.793,58.587]]],["ریگان",[["گنبکی",28.669,59.073,1],["محمدآباد",28.669,59.073]]],["زرند",[["خانوک",30.723,56.78],["ریحان",30.735,56.687],["زرند",30.813,56.564],["یزدان شهر",30.868,56.333]]],["سیرجان",[["بلورد",29.42,56.049],["پاریز",29.872,55.75],["خواجو شهر",29.546,55.747,1],["زیدآباد",29.6,55.537],["سیرجان",29.451,55.681],["نجف شهر",29.386,55.718],["هماشهر",29.546,55.747,1]]],["شهربابک",[["جوزم",30.513,55.031],["خاتون اباد",30.008,55.421],["خورسند",30.332,55.112,1],["دهج",30.693,54.878],["شهربابک",30.116,55.119]]],["عنبرآباد",[["دوساری",28.425,57.943],["عنبرآباد",28.476,57.848],["مردهک",28.352,58.159]]],["فاریاب",[["فاریاب",28.099,57.232]]],["فهرج",[["فهرج",28.95,58.885]]],["قلعه گنج",[["قلعه گنج",27.524,57.881]]],["کرمان",[["اختیارآباد",30.327,56.92],["اندوهجرد",30.232,57.754],["باغین",30.182,56.803],["جوپار",30.061,57.113],["چترود",30.604,56.91],["راین",29.598,57.439],["زنگی آباد",30.41,56.917],["شهداد",30.417,57.707],["کاظم آباد",30.567,56.845],["کرمان",30.28,57.067],["گلباف",29.885,57.73],["ماهان",30.059,57.292],["محی آباد",30.084,57.169]]],["کوهبنان",[["کوهبنان",31.41,56.283],["کیانشهر",31.156,56.382]]],["کهنوج",[["کهنوج",27.94,57.7]]],["منوجان",[["منوجان",27.399,57.497],["نودژ",27.546,57.445]]],["نرماشیر",[["نرماشیر",28.952,58.698],["نظام شهر",28.916,58.55]]]]],["کرمانشاه",[["اسلام آبادغرب",[["اسلام آبادغرب",34.109,46.53],["حمیل",34.109,46.53,1]]],["پاوه",[["بانوره",34.969,46.35],["باینگان",34.981,46.271],["پاوه",35.043,46.356],["نودشه",35.039,46.295,1],["نوسود",35.162,46.204]]],["ثلاث باباجانی",[["ازگله",34.832,45.843],["تازه آباد",34.739,46.15]]],["جوانرود",[["جوانرود",34.807,46.491]]],["دالاهو",[["ریجاب",34.344,46.417,1],["کرند",34.344,46.417,1],["گهواره",34.344,46.417]]],["روانسر",[["روانسر",34.715,46.653],["شاهو",34.715,46.653,1]]],["سرپل ذهاب",[["سرپل ذهاب",34.461,45.863]]],["سنقر",[["سطر",34.812,47.46],["سنقر",34.782,47.599]]],["صحنه",[["صحنه",34.481,47.691],["میان راهان",34.584,47.443]]],["قصرشیرین",[["سومار",33.877,45.642],["قصرشیرین",34.516,45.579]]],["کرمانشاه",[["رباط",34.269,46.803],["کرمانشاه",34.314,47.065],["کوزران",34.292,46.934,1],["هلشی",34.292,46.934,1]]],["کنگاور",[["کنگاور",34.504,47.965],["گودین",34.507,48.079]]],["گیلانغرب",[["سرمست",34.505,47.841],["گیلانغرب",34.142,45.92]]],["هرسین",[["بیستون",34.399,47.445],["هرسین",34.272,47.586]]]]],["کهگیلویه وبویراحمد",[["باشت",[["باشت",30.361,51.157]]],["بویراحمد",[["چیتاب",30.794,51.327],["گراب سفلی",30.941,50.896],["مادوان",30.715,51.541],["مارگون",30.992,51.083],["یاسوج",30.657,51.6]]],["بهمیی",[["لیکک",30.895,50.093]]],["چرام",[["چرام",30.756,50.745],["سرفاریاب",30.8,50.867]]],["دنا",[["پاتاوه",30.955,51.269],["سی سخت",30.864,51.456]]],["کهگیلویه",[["دهدشت",30.793,50.565],["دیشموک",31.298,50.401],["سوق",30.858,50.458],["قلعه رییسی",30.983,50.475,1]]],["گچساران",[["دوگنبدان",30.359,50.798]]],["لنده",[["لنده",30.982,50.421]]]]],["گلستان",[["آزادشهر",[["آزادشهر",37.086,55.172],["نگین شهر",37.139,55.164],["نوده خاندوز",37.113,55.168,1]]],["آق قلا",[["آق قلا",37.014,54.455],["انبارآلوم",37.133,54.612]]],["بندرگز",[["بندرگز",36.774,53.948],["نوکنده",36.737,53.909]]],["ترکمن",[["بندرترکمن",36.863,54.449,1]]],["رامیان",[["تاتارعلیا",37.111,55.048],["خان ببین",37.012,54.988],["دلند",37.046,55.059,1],["رامیان",37.016,55.141]]],["علی آباد",[["سنگدوین",36.997,54.857],["علی اباد",36.95,54.821,1],["فاضل آباد",36.898,54.75],["مزرعه",36.954,54.856]]],["کردکوی",[["کردکوی",36.793,54.112]]],["کلاله",[["فراغی",37.379,55.493,1],["کلاله",37.379,55.493]]],["گالیکش",[["گالیکش",37.273,55.434]]],["گرگان",[["جلین",36.863,54.449,1],["سرخنکلاته",36.863,54.449,1],["گرگان",36.863,54.449]]],["گمیشان",[["سیمین شهر",37.014,54.23],["گمیش تپه",37.014,54.23,1]]],["گنبدکاووس",[["اینچه برون",37.454,54.719],["گنبدکاووس",37.25,55.167]]],["مراوه تپه",[["مراوه",36.863,54.449,1]]],["مینودشت",[["مینودشت",37.23,55.372]]]]],["گیلان",[["آستارا",[["آستارا",38.431,48.87],["لوندویل",38.31,48.872]]],["آستانه اشرفیه",[["آستانه اشرفیه",37.263,49.943],["کیاشهر",37.42,49.947]]],["املش",[["املش",37.097,50.187],["رانکوه",37.049,50.237]]],["بندرانزلی",[["بندرانزلی",37.473,49.458]]],["رشت",[["خشکبیجار",37.374,49.758],["خمام",37.39,49.658],["رشت",37.223,49.636],["سنگر",37.179,49.694],["کوچصفهان",37.278,49.772],["لشت نشاء",37.283,49.722,1],["لولمان",37.256,49.816]]],["رضوانشهر",[["پره سر",37.6,49.071],["رضوانشهر",37.549,49.137]]],["رودبار",[["بره سر",36.773,49.756],["توتکابن",36.893,49.527],["جیرنده",36.7,49.792],["رستم آباد",36.902,49.497],["رودبار",36.821,49.426],["لوشان",36.63,49.513],["منجیل",36.744,49.401]]],["رودسر",[["چابکسر",36.974,50.57],["رحیم آباد",37.032,50.326],["رودسر",37.137,50.292],["کلاچای",37.08,50.396],["واجارگاه",37.039,50.406]]],["سیاهکل",[["دیلمان",36.889,49.906],["سیاهکل",37.153,49.871]]],["شفت",[["احمدسرگوراب",37.131,49.365],["شفت",37.17,49.4]]],["صومعه سرا",[["صومعه سرا",37.301,49.315],["گوراب زرمیخ",37.293,49.238],["مرجقل",37.297,49.276,1]]],["طوالش",[["اسالم",37.733,48.953],["چوبر",38.18,48.893],["حویق",38.148,48.891],["لیسار",37.956,48.908],["هشتپر (تالش)",38.005,48.911,1]]],["فومن",[["فومن",37.224,49.313],["ماسوله",37.155,48.99],["ماکلوان",37.189,49.189]]],["لاهیجان",[["رودبنه",37.204,50.009,1],["لاهیجان",37.204,50.009]]],["لنگرود",[["اطاقور",37.193,50.189,1],["چاف و چمخاله",37.268,50.214],["شلمان",37.155,50.215],["کومله",37.155,50.174],["لنگرود",37.195,50.153]]],["ماسال",[["بازار جمعه",37.405,49.119],["ماسال",37.363,49.133]]]]],["لرستان",[["ازنا",[["ازنا",33.456,49.456],["مومن آباد",33.594,49.523]]],["الیگودرز",[["الیگودرز",33.404,49.692],["شول آباد",33.185,49.186]]],["بروجرد",[["اشترینان",34.015,48.634],["بروجرد",33.897,48.752]]],["پلدختر",[["پلدختر",33.152,47.71],["معمولان",33.379,47.952]]],["خرم آباد",[["بیران شهر",33.395,48.647,1],["خرم آباد",33.467,48.35],["زاغه",33.5,48.708],["سپیددشت",33.218,48.883]]],["دلفان",[["نورآباد",34.073,47.972],["هفت چشمه",34.208,47.763]]],["دورود",[["چالانچولان",33.664,48.907],["دورود",33.492,49.062]]],["دوره",[["سراب دوره",33.564,48.022],["ویسیان",33.491,48.049]]],["رومشکان",[["چقابل",33.282,47.51]]],["سلسله",[["الشتر",33.864,48.263],["فیروزآباد",33.898,48.104]]],["کوهدشت",[["درب گنبد",33.689,47.151],["کوهدشت",33.533,47.61],["کوهنانی",33.566,47.333,1],["گراب",33.474,47.236]]]]],["مازندران",[["آمل",[["آمل",36.47,52.351],["امامزاده عبدالله",36.406,52.309],["دابودشت",36.48,52.451],["رینه",35.882,52.17],["گزنک",35.904,52.225]]],["بابل",[["امیرکلا",36.597,52.666],["بابل",36.551,52.679],["خوش رودپی",36.531,52.853,1],["زرگرمحله",36.52,52.575],["گتاب",36.433,52.659],["گلوگاه",36.727,53.809],["مرزیکلا",36.36,52.73]]],["بابلسر",[["بابلسر",36.699,52.65],["بهنمیر",36.668,52.762],["هادی شهر",38.828,45.622]]],["بهشهر",[["بهشهر",36.692,53.553],["خلیل شهر",36.702,53.642],["رستمکلا",36.678,53.429]]],["تنکابن",[["تنکابن",36.816,50.874],["خرم آباد",36.783,50.872],["شیرود",36.85,50.803],["نشتارود",36.751,51.024]]],["جویبار",[["جویبار",36.641,52.912],["کوهی خیل",36.689,52.913]]],["چالوس",[["چالوس",36.655,51.42],["مرزن آباد",36.452,51.3],["هچیرود",36.682,51.341]]],["رامسر",[["رامسر",36.918,50.648],["کتالم وسادات شهر",36.877,50.707]]],["ساری",[["پایین هولار",36.43,53.135],["ساری",36.566,53.06],["فریم",36.411,53.245,1],["کیاسر",36.238,53.541]]],["سوادکوه",[["آلاشت",36.067,52.837],["پل سفید",36.118,53.055],["زیرآب",36.18,52.973]]],["سوادکوه شمالی",[["شیرگاه",36.299,52.89]]],["سیمرغ",[["کیاکلا",36.566,53.06,1]]],["عباس آباد",[["سلمان شهر",36.703,51.196],["عباس اباد",36.728,51.106],["کلارآباد",36.7,51.256]]],["فریدونکنار",[["فریدونکنار",36.685,52.519]]],["قایم شهر",[["ارطه",36.566,53.06,1],["قایم شهر",36.566,53.06,1]]],["کلاردشت",[["کلاردشت",36.511,51.173]]],["گلوگاه",[["گلوگاه",36.727,53.809]]],["محمودآباد",[["سرخرود",36.679,52.452],["محمودآباد",36.632,52.263]]],["میاندورود",[["سورک",36.595,53.208]]],["نکا",[["نکا",36.651,53.299]]],["نور",[["ایزدشهر",36.599,52.127],["بلده",36.201,51.808],["چمستان",36.478,52.118],["رویان",36.569,51.963],["نور",36.572,52.015]]],["نوشهر",[["پول",36.395,51.594],["کجور",36.384,51.729],["نوشهر",36.649,51.496]]]]],["مرکزی",[["آشتیان",[["آشتیان",34.523,50.006]]],["اراک",[["اراک",34.08,49.677],["داودآباد",34.197,49.705,1],["ساروق",34.412,49.504],["کارچان",34.1,49.933]]],["تفرش",[["تفرش",34.693,50.016]]],["خمین",[["خمین",33.639,50.08],["قورچی باشی",33.639,50.08,1]]],["خنداب",[["جاورسیان",34.257,49.323],["خنداب",34.393,49.184]]],["دلیجان",[["دلیجان",33.99,50.684],["نراق",34.011,50.838]]],["زرندیه",[["پرندک",35.362,50.682],["خشکرود",35.399,50.334],["رازقان",35.331,49.951],["زاویه",35.381,50.568],["مامونیه",35.305,50.499]]],["ساوه",[["آوه",34.792,50.423],["ساوه",35.021,50.357],["غرق آباد",35.109,49.832],["نوبران",35.129,49.709]]],["شازند",[["آستانه",33.883,49.352],["توره",34.045,49.288],["شازند",33.931,49.406],["شهباز",33.935,49.336],["مهاجران",34.05,49.435],["هندودر",33.969,49.364,1]]],["فراهان",[["خنجین",34.756,49.532],["فرمهین",34.504,49.684]]],["کمیجان",[["کمیجان",34.721,49.327],["میلاجرد",34.622,49.208]]],["محلات",[["محلات",33.911,50.453],["نیمور",33.887,50.573]]]]],["هرمزگان",[["ابوموسی",[["ابوموسی",25.875,55.03]]],["بستک",[["بستک",27.199,54.367],["جناح",27.02,54.284]]],["بشاگرد",[["سردشت",26.456,57.903],["گوهران",26.595,57.897]]],["بندرعباس",[["بندرعباس",27.183,56.267],["تازیان پایین",27.317,56.175],["تخت",27.499,56.64],["فین",27.632,55.892],["قلعه قاضی",27.408,56.243,1]]],["بندرلنگه",[["بندرلنگه",26.562,54.884],["چارک",26.573,54.613,1],["کنگ",26.598,54.937],["کیش",26.558,54.019],["لمزان",26.573,54.613,1]]],["پارسیان",[["پارسیان",27.292,56.153],["دشتی",27.178,53.005],["کوشکنار",27.235,54.579,1]]],["جاسک",[["بندرجاسک",27.183,56.267,1]]],["حاجی اباد",[["حاجی اباد",28.309,55.902],["سرگز",28.159,56.077,1],["فارغان",28.009,56.253]]],["خمیر",[["خمیر",27.46,55.408,1],["رویدر",27.46,55.408]]],["رودان",[["بیکاء",27.743,57.226,1],["دهبارز",27.743,57.226,1],["زیارتعلی",27.743,57.226]]],["سیریک",[["سیریک",26.5,57.183],["کوهستک",26.802,57.027],["گروک",26.651,57.105,1]]],["قشم",[["درگهان",26.963,56.063],["سوزا",26.781,56.063],["قشم",26.949,56.269],["هرمز",27.095,56.453]]],["میناب",[["تیرور",27.34,56.956],["سندرک",26.836,57.425],["میناب",27.131,57.087],["هشتبندی",27.154,57.447]]]]],["همدان",[["اسدآباد",[["آجین",34.736,47.925],["اسدآباد",34.782,48.12]]],["بهار",[["بهار",34.907,48.441],["صالح آباد",34.924,48.343],["لالجین",34.975,48.476],["مهاجران",35.076,48.616]]],["تویسرکان",[["تویسرکان",34.551,48.444],["سرکان",34.603,48.449],["فرسفج",34.486,48.286]]],["رزن",[["دمق",35.443,48.823],["رزن",35.386,49.033],["قروه درجزین",35.31,49.1]]],["فامنین",[["فامنین",35.116,48.973]]],["کبودرآهنگ",[["شیرین سو",35.492,48.45],["کبودرآهنگ",35.209,48.723],["گل تپه",35.219,48.206]]],["ملایر",[["ازندریان",34.508,48.689],["جوکار",34.433,48.685],["زنگنه",34.144,48.985],["سامن",34.209,48.706],["ملایر",34.302,48.822]]],["نهاوند",[["برزول",34.212,48.258],["فیروزان",34.361,48.115],["گیان",34.177,48.244],["نهاوند",34.191,48.374]]],["همدان",[["جورقان",34.885,48.554],["قهاوند",34.86,49.004],["مریانج",34.831,48.459],["همدان",34.806,48.516]]]]],["یزد",[["ابرکوه",[["ابرکوه",31.129,53.282],["مهردشت",31.023,53.356]]],["اردکان",[["احمدآباد",32.359,53.992],["اردکان",32.31,54.017],["عقدا",32.441,53.63]]],["اشکذر",[["اشکذر",31.997,54.209],["خضرآباد",31.866,53.953]]],["بافق",[["بافق",31.604,55.402]]],["بهاباد",[["بهاباد",31.871,56.024]]],["تفت",[["تفت",31.744,54.203],["نیر",31.486,54.131]]],["خاتم",[["مروست",30.478,54.212],["هرات",30.054,54.373]]],["مهریز",[["مهریز",31.584,54.443]]],["میبد",[["بفروییه",32.277,53.994],["میبد",32.25,54.017],["ندوشن",32.031,53.549]]],["یزد",[["حمیدیا",31.943,54.287,1],["زارچ",31.991,54.232],["شاهدیه",31.942,54.268],["یزد",31.897,54.361]]]]]];
/* MIZAN — prayer times, offline.
   Astronomical calculation (same method family as PrayTimes.org) with the Institute of Geophysics, University of Tehran
   parameters: Fajr 17.7°, Maghrib 4.5°, Isha 14°, standard Asr shadow. Times are shown in the device's own time zone. */
(() => {
  const E = M.esc, rad = Math.PI / 180, sin = d => Math.sin(d * rad), cos = d => Math.cos(d * rad), tan = d => Math.tan(d * rad);
  const fix = (a, b) => { a -= b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const P = { fajr: 17.7, maghrib: 4.5, isha: 14, rise: 0.833 };
  const julian = (y, m, d) => { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };
  const sun = jd => { const D = jd - 2451545, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D; const RA = fix(Math.atan2(cos(e) * sin(L), cos(L)) / rad, 360) / 15; return { decl: Math.asin(sin(e) * sin(L)) / rad, eqt: q / 15 - fix(RA, 24) }; };

  /** Times for one calendar day (y, m 1-12, d) at a place; returns Dates (device time zone aware). */
  const computeTimes = (dateKey, lat, lng, strict) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const jd = julian(y, m, d) - lng / 360;
    const mid = t => fix(12 - sun(jd + t).eqt, 24);
    const T = (angle, t) => { const s = sun(jd + t), v = (-sin(angle) - sin(s.decl) * sin(lat)) / (cos(s.decl) * cos(lat)); if(Math.abs(v)>1) return NaN; return Math.acos(Math.max(-1, Math.min(1, v))) / rad / 15; };
    const asrT = t => {
      const decl = sun(jd + (strict ? mid(.5)/24 : t)).decl;
      const shadow = (strict ? 2 : 1) + tan(Math.abs(lat - decl));
      return T(-Math.atan(1 / shadow) / rad, t);
    };
    let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      const n = {};
      for (const k in t) n[k] = t[k] / 24;
      t = {
        fajr: mid(n.fajr) - T(P.fajr, n.fajr), sunrise: mid(n.sunrise) - T(P.rise, n.sunrise), dhuhr: mid(n.dhuhr),
        asr: mid(n.asr) + asrT(n.asr), sunset: mid(n.sunset) + T(P.rise, n.sunset), maghrib: mid(n.maghrib) + T(P.maghrib, n.maghrib), isha: mid(n.isha) + T(P.isha, n.isha)
      };
    }
    const out = {}, base = Date.UTC(y, m - 1, d);
    for (const k in t) out[k] = new Date(base + (t[k] - lng / 15) * 3600e3);
    // the UTC day of the result can differ from the local day at far longitudes: shift to the device's local calendar day
    const shift = Math.round((new Date(y, m - 1, d, 12).getTime() - out.dhuhr.getTime()) / 864e5);
    if (shift) for (const k in out) out[k] = new Date(out[k].getTime() + shift * 864e5);
    return out;
  };
  /* The same day+place is recomputed on every render, countdown roll and theme tick (nextPrayer scans up to a year of days).
   * Copies go out because callers replace asr/isha on the result; the offset guard drops entries after a device time-zone change. */
  const ptCache = new Map();
  M.prayerTimes = (dateKey, lat, lng, strict = false) => {
    const key = dateKey + '|' + lat + '|' + lng + '|' + (strict ? 1 : 0) + '|' + new Date().getTimezoneOffset();
    const hit = ptCache.get(key);
    if (hit) return { ...hit };
    const out = computeTimes(dateKey, lat, lng, strict);
    if (ptCache.size >= 512) ptCache.clear();
    ptCache.set(key, out);
    return { ...out };
  };

  const cfg = () => M.state.config.settings.pt || {};
  M.ptLoc = () => { const c = cfg(); return typeof c.lat === 'number' && typeof c.lng === 'number' ? c : null; };
  const NAMES = { fajr: 'صبح', dhuhr: 'ظهر', asr: 'عصر', maghrib: 'مغرب', isha: 'عشا' };
  const ITEM_KEY = { p_fajr: 'fajr', p_dhuhr: 'dhuhr', p_asr: 'asr', p_maghrib: 'maghrib', p_isha: 'isha' };
  const hm = d => d == null || !Number.isFinite(+d) ? '—' : M.look?.clock(d) || M.fa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
  const modes = {standard:'جداگانه (روش قبلی)',vahid:'آغاز تقریبی فضیلت · آیت‌الله وحید خراسانی',paired:'همراه ظهر و مغرب',custom:'فاصلهٔ دلخواه'};
  const mode = c => Object.prototype.hasOwnProperty.call(modes,c.prayerMode) ? c.prayerMode : 'standard';
  const fields = {
    noonDuration:['مدت خواندن نماز ظهر',5,1,60],
    asrMinutes:['عصر، چند دقیقه بعد از ظهر؟',30,0,180],
    ishaMinutes:['عشا، چند دقیقه بعد از مغرب؟',45,0,180]
  };
  function minutes(c,key) {
    const [,fallback,min,max]=fields[key], v=c[key];
    return Number.isInteger(v)&&v>=min&&v<=max?v:fallback;
  }
  M.prayerPlan = (c={}) => {
    switch(mode(c||{})){
      case 'paired':return {asrDelay:0,ishaDelay:0};
      case 'custom':return {asrDelay:minutes(c,'asrMinutes'),ishaDelay:minutes(c,'ishaMinutes')};
      case 'vahid':return {asrDelay:minutes(c,'noonDuration'),ishaDelay:-1};
      default:return {asrDelay:-1,ishaDelay:-1};
    }
  };
  M.ptTimes = date => {
    const l=M.ptLoc();
    if(!l) return null;
    const t=M.prayerTimes(date,l.lat,l.lng), plan=M.prayerPlan(l);
    if(plan.asrDelay>=0) t.asr=new Date(+t.dhuhr+60000*plan.asrDelay);
    if(plan.ishaDelay>=0) t.isha=new Date(+t.maghrib+60000*plan.ishaDelay);
    return t;
  };
  // Strict solar crossings for display only. Never infer twilight from a clamped angle.
  M.virtueTimes = (date,l=M.ptLoc()) => {
    if(!l) return null;
    const t=M.prayerTimes(date,l.lat,l.lng,true);
    const dawn=M.prayerTimes(M.addDays(date,1),l.lat,l.lng,true).fajr;
    const start=new Date(+t.dhuhr+60000*minutes(l,'noonDuration'));
    const end=new Date(+t.sunset+(dawn-t.sunset)/3);
    // Sharia midnight: the middle of the night, from sunset to the dawn (fajr) of the next morning.
    const midnight=Number.isFinite(+t.sunset)&&Number.isFinite(+dawn)&&dawn>t.sunset?new Date((+t.sunset+ +dawn)/2):null;
    return {sunrise:t.sunrise,sunset:t.sunset,midnight,
      asr:t.sunrise<t.dhuhr && start<t.asr && t.asr<t.sunset?[start,t.asr]:null,
      isha:t.sunset<t.isha && t.isha<end && end<dawn?[t.isha,end]:null};
  };
  function windows(date,l){
    const t=M.virtueTimes(date,l);
    const range=(name,pair)=>`<div class="pt-range"><span>فضیلت ${name}</span><b>${pair?hm(pair[0])+' تا '+hm(pair[1]):'قابل محاسبه نیست'}</b></div>`;
    return `<div class="pt-sun"><span>طلوع ${hm(t.sunrise)}</span><span>غروب ${hm(t.sunset)}</span><span>نیمه‌شب شرعی ${hm(t.midnight)}</span></div>
      ${range('عصر',t.asr)}${range('عشا',t.isha)}
      <p class="hint">نیمه‌شب شرعی: میانهٔ غروب تا اذان صبح فردا · تقریبی، طبق نظر آیت‌الله وحید خراسانی · با فرض ${M.fa(minutes(l,'noonDuration'))} دقیقه برای ظهر و تخمین سرخی افق برای عشا</p>`;
  }
  function planSettings(c){
    const input=key=>{
      const [label,,min,max]=fields[key];
      return `<label class="field"><span>${label} (${M.fa(min)} تا ${M.fa(max)} دقیقه)</span><input class="input" type="number" inputmode="numeric" required min="${min}" max="${max}" data-plan="${key}" value="${minutes(c,key)}"></label>`;
    };
    return `<label class="field"><span>زمان یادآوری عصر و عشا</span><select class="input" data-pt="prayerMode">${Object.entries(modes).map(([v,n])=>`<option value="${v}" ${mode(c)===v?'selected':''}>${n}</option>`).join('')}</select></label>
      <p class="hint">انتخاب شما زمان شمارش معکوس و اعلان‌ها را تعیین می‌کند. در حالت همراه، یک یادآور برای هر دو نماز می‌آید. نماز دوم را پس از نماز اول بخوانید.</p>
      ${M.localAlarms && !navigator.userAgent.includes('MizanPrayerPlan/1') && mode(c)!=='standard'?'<p class="hint">برای هماهنگی اعلان‌های گوشی در حالت بسته، نسخهٔ نصبی اندروید را به ۱.۲.۰ یا بالاتر ارتقا دهید.</p>':''}
      ${mode(c)==='custom'?input('asrMinutes')+input('ishaMinutes'):''}
      ${input('noonDuration')}
      <button type="button" class="btn wide" data-pt="applyPlan">ذخیرهٔ دقیقه‌ها</button>
      <details><summary>مبنای محاسبهٔ وقت فضیلت</summary><p class="hint">عصر پس از گذشت زمان خواندن ظهر آغاز می‌شود و تا زمانی ادامه دارد که سایه نسبت به ظهر به اندازهٔ دو برابر ارتفاع شاخص بلندتر شود. مدت ظهر را خودتان تعیین کنید. عشا از محو سرخی افق غربی تا پایان یک‌سوم شب است. شب را از غروب تا فجر صادق فردا حساب می‌کنیم. زاویهٔ ۱۴ درجه زیر افق فقط تخمین برنامه برای محو سرخی است و زمان واقعی به شرایط افق بستگی دارد. منبع حکم، منهاج الصالحین، جلد ۲، مسئلهٔ ۵۰۴ و استفتای وقت فضیلت عصر و عشا است.</p></details>`;
  }
  M.ptNames = NAMES;
  M.ptKeyOf = id => ITEM_KEY[id] || null;

  /** Small label for a prayer card: its adhan time. */
  M.ptBadge = (item, date) => {
    if (!M.mod('pt')) return '';
    const k = ITEM_KEY[item.id], t = k && M.ptTimes?.(date);
    return t ? `<small class="pt-time" title="یادآوری نماز ${NAMES[k]}">${hm(t[k])}</small>` : '';
  };
  /** Next scheduled prayer: use the real schedule, exclude prayers already performed. */
  M.prayerPerformed = (day, key) => {
    const id = 'p_' + key, item = M.state.config && M.item(id), v = M.value(day, id);
    if (!item || v === undefined) return false;
    return item.type === 'bool' ? v === true : item.type === 'status' &&
      ['ontime', 'delay_ok', 'delay_lazy'].includes(M.status(item, v)?.kind);
  };
  /** True when the prayer's time has not started yet (needs a known location; without one nothing is held back). */
  M.notYetDue = (item, date, now = Date.now()) => {
    // a time habit with a target hour (e.g. wake up by 06:00) is not pending before that hour
    if (item?.type === 'time' && item.deadline) {
      const d = new Date(now), ds = M.state.config.settings.dayStart;
      return M.minutes(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), ds) < M.minutes(item.deadline, ds);
    }
    // the nightly "staying in wudu" tick is for the end of the night: from the isha time (21:00 without a location)
    if (item?.id === 'h_wudu') {
      const at = M.ptLoc?.() ? Number(M.ptTimes?.(date)?.isha) : NaN;
      return now < (Number.isFinite(at) ? at : new Date(date + 'T21:00:00').getTime());
    }
    const key = String(item?.id || '').replace(/^p_/, '');
    if (!item?.prayer || !NAMES[key] || !M.ptLoc?.()) return false;
    const at = Number(M.ptTimes?.(date)?.[key]);
    return Number.isFinite(at) && at > now;
  };
  M.nextPrayer = (now = new Date()) => {
    if (!M.ptLoc()) return null;
    const date = M.today(0, now), keys = Object.keys(NAMES);
    let pending = null;
    for (let offset=-1; offset<366; offset++) {
      const day=M.addDays(date,offset), times=M.ptTimes?.(day) || {};
      const next=keys.map(key=>({key, day, at: Number(times[key])})).filter(x=>Number.isFinite(x.at) && x.at>now.getTime() && !M.prayerPerformed(x.day, x.key)).sort((a,b)=>a.at-b.at)[0];
      if(next && (!pending || next.at<pending.at)) pending=next;
      if(pending && offset>=0 && M.today(0,new Date(pending.at))<=day) return pending;
    }
    return pending;
  };
  M.prayerCountdown = (at, now = Date.now()) => {
    const seconds=Math.max(0,Math.ceil((at-now)/1000));
    return [Math.floor(seconds/3600), Math.floor(seconds/60)%60,seconds%60].map(n=>M.fa(String(n).padStart(2,'0'))).join(':');
  };
  M.ptCard = date => {
    if (!M.mod('pt')) return '';
    const l=M.ptLoc();
    if (!l) return M.ui?.fullDay?`<section class="card pt" id="pt"><h3>اوقات نماز</h3><p class="hint">برای نمایش اذان بعدی و ساعت نمازها، مکان را مشخص کنید.</p><button class="btn wide" data-stab="alerts" data-location>تنظیم مکان</button></section>`:`<section class="card pt pt-compact" id="pt"><button class="day-disclose pt-setup" data-stab="alerts" data-location>تنظیم مکان اوقات نماز ${M.icon('left')}</button></section>`;
    const now=new Date(), isToday=date===M.todayKey(), t=M.ptTimes?.(date);
    if(!t) return '';
    const list=[['fajr','صبح'],['dhuhr','ظهر'],['asr','عصر'],['maghrib','مغرب'],['isha','عشا']];
    const next=isToday?M.nextPrayer(now):null;
    const passed=isToday?list.filter(([k])=>k!=='sunrise' && t[k]<=now):[];
    const cur=passed.length?passed[passed.length-1][0]:null;
    const feature=next?`<div class="pt-feature"><span class="pt-label">${['asr','isha'].includes(next.key)?(mode(l)==='vahid'?'آغاز تقریبی فضیلت':'یادآوری نماز'):'اذان بعدی'}${next.day===M.today(0,now)?'':' · '+M.fmtDate(next.day)}</span><div class="pt-next"><strong>${NAMES[next.key]} · ${hm(new Date(next.at))}</strong><b class="pt-count" dir="ltr" data-prayer-at="${next.at}">${M.prayerCountdown(next.at,now.getTime())}</b></div><p class="hint">${E(l.name || 'مکان من')} · زمان محاسبه‌شده</p></div>`:'';
    const times=`<div class="pt-head"><b>اوقات نماز · ${isToday && date!==M.today(0,now)?M.fmtDate(date):E(l.name || 'مکان من')}</b></div><div class="pt-grid">${list.map(([k,n])=>`<span class="${next?.day===date&&next?.key===k?'next':k===cur?'on':''}"><small>${n}</small><b>${hm(t[k])}</b></span>`).join('')}</div>`;
    if (M.ui?.fullDay || !isToday || !next) return `<section class="card pt" id="pt">${feature}${times}${windows(date,l)}</section>`;
    return `<section class="card pt pt-compact" id="pt"><div class="pt-compact-next"><div><span class="pt-label">${['asr','isha'].includes(next.key)?(mode(l)==='vahid'?'آغاز تقریبی فضیلت':'یادآوری نماز'):'اذان بعدی'}${next.day===M.today(0,now)?'':' · '+M.fmtDate(next.day)}</span><strong>${NAMES[next.key]} · ${hm(new Date(next.at))}</strong></div><b class="pt-count" dir="ltr" data-prayer-at="${next.at}">${M.prayerCountdown(next.at,now.getTime())}</b></div>
      <button type="button" class="day-disclose" data-act="prayer-details" aria-controls="day-prayer-details" aria-expanded="${!!M.ui?.prayerOpen}">همهٔ اوقات نماز ${M.icon('down')}</button>
      <div class="day-disclose-body" id="day-prayer-details" ${M.ui?.prayerOpen?'':'hidden'}>${times}${windows(date,l)}</div></section>`;
  };
  setInterval(() => {
    if(document.hidden || M.view!=='today') return;
    const el=document.querySelector('[data-prayer-at]');
    if(!el) return;
    const at=Number(el.dataset.prayerAt), now=Date.now();
    if(at<=now) {const pt=document.getElementById('pt');if(pt) pt.outerHTML=M.ptCard(M.ui?.date || M.todayKey());}
    else el.textContent=M.prayerCountdown(at,now);
  },1000);

  /* ---------- Data tab card ---------- */
  const fa = (a, b) => a.localeCompare(b, 'fa');
  let ui = { q: '', found: null, busy: false, err: '', pushErr: '', pushInfo: '', edit: false };
  const opt = (list, cur, ph) => `<option value="">${ph}</option>` + list.map(([v, n]) => `<option value="${E(v)}" ${v === cur ? 'selected' : ''}>${E(n)}</option>`).join('');
  M.ptSettings = () => {
    const prayer = M.mod('pt');
    if (!prayer && !M.mod('qibla')) return '';
    const c = cfg(), l = M.ptLoc(), t = prayer && l && M.ptTimes?.(M.todayKey());
    const provs = (M.IR || []).map(p => p[0]).sort(fa), P = (M.IR || []).find(p => p[0] === c.prov);
    const counties = P ? P[1].map(x => x[0]).sort(fa) : [], C = P && P[1].find(x => x[0] === c.county);
    const cities = C ? C[1].map(x => x[0]).sort(fa) : [];
    const editing = !l || ui.edit;
    const where = l ? [l.prov && `استان ${l.prov}`, l.county && `شهرستان ${l.county}`].filter(Boolean).join(' · ') : '';
    const head = `<section class="card pt-set" tabindex="-1"><h3>${prayer ? 'اوقات نماز' : 'مکان قبله‌نما'}</h3>`;
    const place = l && !editing ? `<div class="pt-place">
        <div class="pt-pin" aria-hidden="true">📍</div>
        <div class="pt-where"><b>${E(l.name || 'مکان من')}</b>
          <small>${E(where || (l.name === 'موقعیت من' ? 'از موقعیت‌یاب دستگاه' : 'مختصات دلخواه'))}${l.approx ? ' · <i class="pt-approx">تقریبی</i>' : ''}</small>
          <small class="pt-coord" dir="ltr">${l.lat.toFixed(3)}°N · ${l.lng.toFixed(3)}°E</small></div>
        <button class="btn" data-pt="edit">تغییر مکان</button></div>
      ${l.approx ? '<p class="hint">موقعیت این شهر تقریبی است؛ با «تغییر مکان» و جست‌وجوی نام روستا دقیق‌ترش کنید.</p>' : ''}` : '';
    const picker = editing ? `<p class="hint">${prayer ? 'محاسبهٔ آفلاین به روش مؤسسهٔ ژئوفیزیک دانشگاه تهران. ممکن است با تقویم‌های رسمی تا ۱–۲ دقیقه فرق کند.' : 'برای محاسبهٔ جهت قبله، شهر یا مختصات خود را انتخاب کنید.'}</p>
      <label class="field"><span>استان</span><select class="input" data-pt="prov">${opt(provs.map(x => [x, x]), c.prov, '— انتخاب استان —')}</select></label>
      ${P ? `<label class="field"><span>شهرستان</span><select class="input" data-pt="county">${opt(counties.map(x => [x, x]), c.county, '— انتخاب شهرستان —')}</select></label>` : ''}
      ${C ? `<label class="field"><span>شهر / بخش</span><select class="input" data-pt="city">${opt(cities.map(x => [x, x]), c.cityName, '— انتخاب —')}</select></label>
      <div class="field"><span>روستا یا محل دقیق (نیاز به اینترنت، فقط یک بار)</span>
        <div class="row"><input class="input" data-pt="q" value="${E(ui.q)}" placeholder="نام روستا، مثلاً پیشبیجار" maxlength="60"><button class="btn" data-pt="search" ${ui.busy ? 'disabled' : ''}>${ui.busy ? '…' : 'جست‌وجو'}</button></div>
        ${ui.err ? `<p class="g-error">${E(ui.err)}</p>` : ''}
        ${ui.found ? (ui.found.length ? ui.found.map((x, i) => `<button class="btn wide" data-pt="pick" data-i="${i}">${E(x.label)}</button>`).join('') : '<p class="hint">چیزی پیدا نشد؛ املای دیگری امتحان کنید یا نزدیک‌ترین شهر را انتخاب کنید.</p>') : ''}</div>` : ''}
      <div class="row"><button class="btn" data-pt="geo">📡 موقعیت فعلی من</button><button class="btn" data-pt="manual">مختصات دلخواه</button></div>
      ${l ? '<button class="btn primary wide" data-pt="done">✓ ثبت این مکان</button>' : ''}` : '';
    return head + place + picker + `
      ${t ? `<p class="hint">امروز: صبح ${hm(t.fajr)} · ظهر ${hm(t.dhuhr)} · عصر ${hm(t.asr)} · مغرب ${hm(t.maghrib)} · عشا ${hm(t.isha)}</p>
      ${windows(M.todayKey(),l)}${planSettings(c)}
      <label class="check"><input type="checkbox" data-pt="adhan" ${c.adhan ? 'checked' : ''}> اعلان در زمان تعیین‌شدهٔ هر نماز</label>
      <label class="field"><span>یادآوری تأخیر اگر نماز ثبت نشده بود</span><select class="input" data-pt="late">${[[0, 'خاموش'], [30, '۳۰ دقیقه بعد از زمان نماز'], [60, 'یک ساعت بعد از زمان نماز'], [90, 'یک ساعت و نیم بعد']].map(([v, n]) => `<option value="${v}" ${(c.late || 0) === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      ${M.localAlarms ? '<p class="hint">اذان و تأخیر نماز با مکان انتخابی روی گوشی محاسبه می‌شوند. مجوز و صدای اعلان را در بخش «یادآور» تنظیم کنید.</p>'
        : M.desktop ? '<p class="hint">وقتی میزان کنار ساعت ویندوز است، اعلان‌های نماز روی همین دستگاه نمایش داده می‌شوند. با خروج کامل، اعلان‌ها متوقف می‌شوند.</p>'
        : M.androidShell && !M.pushSupported?.() ? '<p class="hint">در نسخهٔ فعلی اندروید، یادآوری داخل برنامه نمایش داده می‌شود. برای دریافت اعلان اذان در حالت بسته، میزان را در Chrome باز کنید و در بخش اوقات نماز، مکان و اعلان واقعی را جداگانه تنظیم کنید.</p>'
        : `      <p class="hint">بدون «اعلان واقعی»، اعلان‌ها فقط وقتی کار می‌کنند که برنامه باز یا در پس‌زمینه باشد؛ وگرنه هنگام باز کردن بعدی نوار یادآور نشان داده می‌شود.</p>
      <h4>اعلان واقعی <small class="na">(حتی وقتی برنامه بسته است)</small></h4>
      ${!M.pushSupported?.() ? '<p class="hint">این مرورگر اعلان واقعی را پشتیبانی نمی‌کند. در آیفون ابتدا «افزودن به صفحهٔ اصلی» را بزنید و برنامه را از همان باز کنید.</p>'
        : M.pushActive?.() ? '<p class="hint">فعال است ✓ — اعلان از سرور میزان می‌آید.</p><div class="row"><button class="btn" data-pt="pushtest">اعلان آزمایشی</button><button class="btn danger" data-pt="pushoff">غیرفعال‌سازی</button></div>'
        : '<button class="btn primary wide" data-pt="pushon">فعال‌سازی اعلان واقعی</button>'}
      ${ui.pushErr ? `<p class="g-error" role="alert">${E(ui.pushErr)}</p>` : ''}${ui.pushInfo ? `<p class="hint pt-info">${E(ui.pushInfo)}</p>` : ''}
      <label class="check"><input type="checkbox" data-pt="skipRecorded" ${c.skipRecorded?'checked':''}> اعلان وب نمازهای ثبت‌شده را حتی با یادآوری تأخیر خاموش رد کن</label>
      <p class="hint">روی سرور فقط مختصات، منطقهٔ زمانی و تنظیمات اذان شما می‌ماند، بدون نام و حساب. اگر گزینهٔ بالا یا «یادآوری تأخیر» روشن باشد، اینکه کدام نمازهای امروز ثبت شده‌اند هم فرستاده می‌شود (فقط همین پنج مورد، نه وضعیت آن‌ها).</p>`}` : ''}</section>`;
  };
  const keep = c => ({ skipRecorded:c.skipRecorded, adhan:c.adhan, late:c.late, prayerMode:mode(c), noonDuration:c.noonDuration, asrMinutes:c.asrMinutes, ishaMinutes:c.ishaMinutes });
  M.ptEvent = async e => {
    const el = e.target.closest('[data-pt]');
    if (!el) return false;
    const k = el.dataset.pt, s = M.state.config.settings, c = { ...(s.pt || {}) };
    const set = (o, close) => { s.pt = { ...keep(c), ...o }; ui = { q: '', found: null, busy: false, err: '', pushErr: '', pushInfo: '', edit: !close }; };
    if(e.type==='change' && k==='prayerMode') s.pt={...c,prayerMode:el.value};
    else if(e.type==='click' && k==='applyPlan'){
      for(const field of el.closest('section').querySelectorAll('[data-plan]')){
        if(!field.reportValidity()) return true;
        c[field.dataset.plan]=field.valueAsNumber;
      }
      s.pt=c;
    }
    else if (e.type === 'change' && k === 'prov') set(el.value ? { prov: el.value } : {});
    else if (e.type === 'change' && k === 'county') set({ prov: c.prov, county: el.value || undefined });
    else if (e.type === 'change' && k === 'city') {
      const C = M.IR.find(p => p[0] === c.prov)?.[1].find(x => x[0] === c.county), x = C?.[1].find(y => y[0] === el.value);
      if (x) set({ prov: c.prov, county: c.county, cityName: x[0], name: `${x[0]}، ${c.county}`, lat: x[1], lng: x[2], approx: x[3] === 1 }); else set({ prov: c.prov, county: c.county });
    }
    else if (e.type === 'input' && k === 'q') { ui.q = el.value; return true; }
    else if (e.type === 'click' && k === 'edit') ui.edit = true;
    else if (e.type === 'click' && k === 'done') ui.edit = false;
    else if (e.type === 'click' && k === 'search') {
      const q = ui.q.trim();
      if (q.length < 2) { ui.err = 'نام روستا را بنویسید.'; return M.render(), true; }
      ui.busy = true; ui.err = ''; ui.found = null; M.render();
      try { ui.found = await M.findPlace(q, c); if (!ui.found.length) ui.err = 'چیزی شبیه این پیدا نشد. املای دیگری امتحان کنید یا نزدیک‌ترین شهر را انتخاب کنید.'; }
      catch (ex) { ui.err = ex.offline ? 'اینترنت شما قطع است؛ نزدیک‌ترین شهر را از فهرست بالا انتخاب کنید.' : 'جست‌وجو انجام نشد؛ اینترنت را بررسی کنید یا نزدیک‌ترین شهر را انتخاب کنید.'; }
      ui.busy = false; return M.render(), true;
    }
    else if (e.type === 'click' && k === 'pick') {
      const x = ui.found?.[Number(el.dataset.i)];
      if (!x) return true;
      set({ prov: c.prov, county: c.county, name: x.full || (x.name + (c.county ? `، ${c.county}` : '')), lat: x.lat, lng: x.lng, cityName: undefined }, true);
      M.toast('مکان ذخیره شد.');
    }
    else if (e.type === 'click' && k === 'manual') {
      const v = prompt('مختصات را به صورت «عرض,طول» بنویسید، مثلاً 37.1,50.2');
      const m = v && v.replace(/[٫،]/g, ',').split(/[,\s]+/).map(Number);
      if (!m) return true;
      if (m.length !== 2 || m.some(n => !Number.isFinite(n)) || Math.abs(m[0]) > 66 || Math.abs(m[1]) > 180) return M.toast('مختصات معتبر نیست (عرض ‎−۶۶ تا ۶۶، طول ‎−۱۸۰ تا ۱۸۰).'), true;
      set({ name: 'مکان دلخواه', lat: m[0], lng: m[1] }, true);
    }
    else if (e.type === 'change' && k === 'skipRecorded') s.pt={...c,skipRecorded:el.checked};
    else if (e.type === 'change' && k === 'adhan') s.pt = { ...c, adhan: el.checked };
    else if (e.type === 'change' && k === 'late') s.pt = { ...c, late: Number(el.value) };
    else if (e.type === 'click' && (k === 'pushon' || k === 'pushoff' || k === 'pushtest')) {
      ui.pushErr = '';
      el.disabled = true;
      try {
        if (k === 'pushon') { await M.pushEnable(); M.toast('اعلان واقعی فعال شد.'); }
        else if (k === 'pushoff') { await M.pushDisable(); M.toast('اعلان واقعی غیرفعال شد.'); }
        else { ui.pushInfo = 'در حال ارسال اعلان آزمایشی…'; M.render(); const r = await M.pushTest(); ui.pushInfo = r.received ? '✓ اعلان به این دستگاه رسید. اگر آن را روی صفحه ندیدید، تنظیمات اعلان گوشی/سایت و حالت «مزاحم نشوید» را بررسی کنید.' : `سرور اعلان را فرستاد ولی ظرف ۱۲ ثانیه به این دستگاه نرسید (مسیر: ${r.provider}، اجازهٔ اعلان: ${r.perm}). دلیل‌های رایج: فیلتر بودن سرویس اعلان گوگل بدون VPN، صرفه‌جویی شدید باتری، یا بستن کامل مرورگر توسط سیستم. این‌ها روی سرور میزان قابل حل نیست؛ تا آن موقع اعلان‌های داخل برنامه کار می‌کنند.`; }
      } catch (ex) { ui.pushErr = ex.message; }
      return M.render(), true;
    }
    else if (e.type === 'click' && k === 'geo') {
      if (!navigator.geolocation) return M.toast('این مرورگر موقعیت‌یابی ندارد.'), true;
      el.disabled = true; el.textContent = 'در حال یافتن موقعیت…';
      return await new Promise(res => navigator.geolocation.getCurrentPosition(async p => {
        set({ name: 'موقعیت من', lat: Math.round(p.coords.latitude * 1e4) / 1e4, lng: Math.round(p.coords.longitude * 1e4) / 1e4 }, true);
        await M.saveConfig(); M.pushSync?.(); M.render(); res(true);
      }, () => { M.toast('موقعیت در دسترس نیست؛ اجازه را بررسی کنید یا استان و شهر را انتخاب کنید.'); M.render(); res(true); }, { timeout: 15000, maximumAge: 600000 }));
    } else return true;
    await M.saveConfig(); M.pushSync?.(); M.render(); return true;
  };
})();

/* ---------- place search that forgives spelling: spaces, ي/ی, one wrong letter ---------- */
(() => {
  const norm = s => String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[أإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ی')
    .replace(/[\u064B-\u065F\u0640\u200c\u200d\s\-_.،,()'"]/g, '').toLowerCase();
  const dist = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < best) best = cur[j]; }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  };
  /** Candidates {n,...} whose name is the same as, contains, or is a few letters away from q — best first. */
  const rank = (q, list) => {
    const nq = norm(q), out = [];
    if (nq.length < 2) return out;
    for (const x of list) {
      const nn = norm(x.n); if (!nn) continue;
      const lim = Math.max(1, Math.floor(Math.max(nq.length, nn.length) * 0.3));
      let d = Math.min(nq.length, nn.length) >= 3 && nn.includes(nq) ? 0.5 : dist(nq, nn, lim);
      if (d <= lim) out.push({ ...x, d });
    }
    return out.sort((a, b) => a.d - b.d || a.n.length - b.n.length);
  };
  M.fuzz = { norm, dist, rank };
  let pool;
  const local = () => pool ||= M.IR.flatMap(([prov, counties]) => counties.flatMap(([county, cities]) => [
    { n: county, lat: cities[0]?.[1], lng: cities[0]?.[2], full: `${county}، ${prov}`, label: `${county}، ${prov}` },
    ...cities.map(([n, lat, lng]) => ({ n, lat, lng, full: `${n}، ${county}`, label: `${n}، ${county}، ${prov}` }))]).filter(x => Number.isFinite(x.lat)));
  const getJson = async (url, ms = 12000) => {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try { const r = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json' } }); if (!r.ok) throw new Error(); return await r.json(); } finally { clearTimeout(t); }
  };
  const nomi = q => getJson('https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=fa&countrycodes=ir&limit=8&q=' + encodeURIComponent(q));
  const center = c => {
    const C = M.IR.find(p => p[0] === c.prov)?.[1].find(x => x[0] === c.county);
    return C ? { lat: C[1][0][1], lng: C[1][0][2] } : Number.isFinite(c.lat) ? { lat: c.lat, lng: c.lng } : null;
  };
  /** Villages and hamlets around the chosen county from OpenStreetMap, matched on our side so typos still find them. */
  const nearby = async (q, c) => {
    const o = center(c); if (!o) return [];
    const data = `[out:json][timeout:15];node(around:30000,${o.lat},${o.lng})[place~"^(village|hamlet|town|city|suburb|isolated_dwelling|locality)$"][name];out 500;`;
    const j = await getJson('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(data), 15000);
    return rank(q, (j.elements || []).map(e => ({ n: e.tags['name:fa'] || e.tags.name, lat: e.lat, lng: e.lon })));
  };
  M.findPlace = async (q, c = {}) => {
    if (navigator.onLine === false) { const e = new Error('offline'); e.offline = true; throw e; }
    const seen = new Set(), res = [];
    const add = (x, label, full) => {
      const lat = Math.round(+x.lat * 1e4) / 1e4, lng = Math.round(+x.lng * 1e4) / 1e4;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      const k = norm(x.n) + lat.toFixed(2) + lng.toFixed(2); if (seen.has(k)) return; seen.add(k);
      res.push({ name: x.n, label, full, lat, lng });
    };
    const loc = rank(q, local()).slice(0, 4);
    loc.filter(x => x.d <= 0.5).forEach(x => add(x, x.label, x.full)); // exact / contained names first
    const jobs = [nearby(q, c).then(l => l.slice(0, 6).forEach(x => add(x, `${x.n}${c.county ? '، ' + c.county : ''}${c.prov ? '، ' + c.prov : ''}`, x.n + (c.county ? `، ${c.county}` : ''))))];
    const nq = norm(q), variants = [`${q}، ${c.county || ''}، ${c.prov || ''}`];
    jobs.push((async () => {
      let list = await nomi(variants[0]).catch(() => []);
      if (!list.length) list = await nomi(`${q}، ${c.prov || ''}`).catch(() => []);
      if (!list.length && !/\s/.test(String(q).trim()) && nq.length >= 6) // "پیشبیجار" → "پیش بیجار"
        for (const k of [Math.floor(nq.length / 2), Math.floor(nq.length / 2) - 1, Math.floor(nq.length / 2) + 1]) {
          list = await nomi(`${nq.slice(0, k)} ${nq.slice(k)}، ${c.county || ''}، ${c.prov || ''}`).catch(() => []);
          if (list.length) break;
        }
      list.forEach(x => add({ n: String(x.name || q), lat: x.lat, lng: x.lon }, String(x.display_name || x.name).split('،').slice(0, 4).join('،'), String(x.name || q) + (c.county ? `، ${c.county}` : '')));
    })());
    const settled = await Promise.allSettled(jobs);
    loc.filter(x => x.d > 0.5).forEach(x => add(x, x.label, x.full)); // near-miss spellings of known cities come after the map results
    if (!res.length && settled.every(s => s.status === 'rejected')) throw new Error('net');
    return res.slice(0, 8);
  };
})();
/* MIZAN — real push notifications (adhan / late-prayer reminders that arrive even when the app is closed).
   The device registers a Web Push subscription with the MIZAN server (see server/push.js). Needs the server to be reachable,
   notification permission, and (on iPhone) the app added to the home screen. */
(() => {
  const KEY = 'mizan-push';
  const st = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const keep = o => { try { o ? localStorage.setItem(KEY, JSON.stringify(o)) : localStorage.removeItem(KEY); } catch {} };
  const key64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
  const api = (server, path, method, body) => M.groupKit.api(server, path, { method, body: body || {} });
  const server = () => M.sync?.state?.()?.server || M.groupKit?.defaultServer?.() || null;
  const cfg = () => { const c = M.state.config.settings.pt || {}; return { lat: c.lat, lng: c.lng, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ...M.prayerPlan(c), skipRecorded:!!c.skipRecorded, adhan: !!c.adhan, late: c.late || 0, place: c.name || '' }; };
  const PRAYERS = { p_fajr: 'fajr', p_dhuhr: 'dhuhr', p_asr: 'asr', p_maghrib: 'maghrib', p_isha: 'isha' };

  M.pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && typeof Notification !== 'undefined';
  M.pushActive = () => !!st();

  M.pushEnable = async () => {
    if (!M.pushSupported()) throw new Error('این مرورگر اعلان واقعی را پشتیبانی نمی‌کند. در آیفون ابتدا برنامه را به صفحهٔ اصلی اضافه کنید.');
    const srv = server(), c = cfg();
    if (!srv) throw new Error('آدرس سرور میزان مشخص نیست؛ برنامه را از آدرس خود سرور باز کنید یا وارد یک حساب/گروه شوید.');
    if (typeof c.lat !== 'number') throw new Error('ابتدا مکان را برای اوقات نماز انتخاب کنید.');
    if (!c.adhan && !c.late) throw new Error('ابتدا «اعلان سر وقت اذان» یا «یادآوری تأخیر» را روشن کنید.');
    if (await Notification.requestPermission() !== 'granted') throw new Error('اجازهٔ اعلان داده نشد؛ از تنظیمات مرورگر یا سایت آن را مجاز کنید.');
    const k = await api(srv, '/api/push/key', 'GET');
    if (!k.enabled || !k.key) throw new Error(k.error || 'اعلان واقعی روی این سرور فعال نیست.');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub) { const cur = sub.options?.applicationServerKey; if (cur && !same(new Uint8Array(cur), key64(k.key))) { await sub.unsubscribe(); sub = null; } }
    sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key64(k.key) });
    const secret = st()?.secret || [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
    const r = await api(srv, '/api/push/sub', 'PUT', { sub: sub.toJSON(), secret, cfg: c });
    keep({ server: srv, secret, id: r.id });
    M.pushDone(true);
  };
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  M.pushDisable = async () => {
    const s = st();
    keep(null);
    try { const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); await sub?.unsubscribe(); } catch {}
    if (s) try { await api(s.server, '/api/push/sub', 'DELETE', { id: s.id, secret: s.secret }); } catch {}
  };
  /** Sends a test push and waits for the service worker to confirm it arrived on this device. */
  M.pushTest = async () => {
    const s = st(); if (!s) throw new Error('اعلان فعال نیست.');
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    const host = (() => { try { return new URL(sub.endpoint).hostname; } catch { return ''; } })();
    const provider = /google|fcm/.test(host) ? 'سرویس اعلان گوگل' : /apple/.test(host) ? 'اپل' : /mozilla/.test(host) ? 'موزیلا' : host || 'نامشخص';
    let got = false, off;
    const arrived = new Promise(res => { const f = e => { if (e.data?.mizan === 'push') { got = true; res(); } }; navigator.serviceWorker.addEventListener('message', f); off = () => navigator.serviceWorker.removeEventListener('message', f); setTimeout(res, 12000); });
    try { await api(s.server, '/api/push/test', 'POST', { id: s.id, secret: s.secret }); await arrived; } finally { off(); }
    return { received: got, provider, perm: { granted: 'مجاز', denied: 'ممنوع', default: 'نامشخص' }[Notification.permission] || Notification.permission };
  };

  /** Settings (place / adhan / late) changed: tell the server. */
  let syncT;
  M.pushSync = () => {
    clearTimeout(syncT);
    syncT = setTimeout(async () => {
      const s = st(), c = cfg();
      if (!s || typeof c.lat !== 'number') return;
      try {
        const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if (!sub) return keep(null);
        await api(s.server, '/api/push/sub', 'PUT', { sub: sub.toJSON(), secret: s.secret, cfg: c });
        M.pushDone(true);
      } catch {}
    }, 1500);
  };
  /** Late reminders need to know which prayers are already recorded today (only the five booleans are sent). */
  let doneT;
  M.pushDone = now => {
    clearTimeout(doneT);
    doneT = setTimeout(async () => {
      const s = st();
      const pt=M.state.config.settings.pt;
      if (!s || !(pt?.late > 0 || pt?.skipRecorded===true)) return;
      const date = M.today(0), list = Object.entries(PRAYERS).filter(([id]) => M.value(date, id) !== undefined).map(([, k]) => k);
      try { await api(s.server, '/api/push/done', 'PUT', { id: s.id, secret: s.secret, date, done: list }); } catch {}
    }, now ? 0 : 2000);
  };
  const orig = M.setValue;
  M.setValue = (d, id, v, by) => { const r = orig(d, id, v, by); if (id in PRAYERS && st()) M.pushDone(); return r; };
})();
/* MIZAN — backup with optional account details.
   Plain backup: data only. "With user name": adds the account name and server (never the password).
   Encrypted backup: the whole file (data + user name + password) is AES-GCM encrypted with a passphrase chosen at backup time (PBKDF2, 250k rounds). */
(() => {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const kdf = async (pass, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 250000 },
    await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  M.encryptBackup = async (text, pass) => {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await kdf(pass, salt), enc.encode(text)));
    return JSON.stringify({ app: 'mizan-enc', v: 1, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
  };
  M.decryptBackup = async (file, pass) => {
    try { return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(file.iv) }, await kdf(pass, unb64(file.salt)), unb64(file.ct))); }
    catch { throw new Error('عبارت عبور درست نیست یا فایل آسیب دیده است.'); }
  };
  const done = async () => { M.state.config.settings.lastBackup = M.todayKey(); await M.saveConfig(); };

  async function saveBackup(name,text) {
    const saved = await M.download(name,text,'application/json');
    if(saved===false) return false;
    if(M.androidShell && saved!==true) {
      M.toast('این نسخهٔ اندروید نتیجهٔ ذخیره را گزارش نمی‌کند. فایل را بررسی کنید.');
      return false;
    }
    await done();
    return true;
  }
  /** Returns true when a file was produced. */
  M.backupFlow = async () => {
    const S = M.sync?.state?.(), base = M.exportData();
    const groups = M.groupSync?.export(), hasGroups=!!groups?.list?.length;
    let mode = 'plain';
    if (S || hasGroups) {
      mode = await M.choose('پشتیبان‌گیری', 'چه چیزهایی در فایل باشد؟ عضویت گروه‌ها فقط در فایل رمزگذاری‌شده ذخیره می‌شود.', [
        { label: 'فقط داده‌ها (بدون اطلاعات حساب و عضویت)', value: 'plain', cls: 'primary' },
        ...(S?[{label:'همراه نام کاربری (بدون رمز و عضویت)',value:'user'},
          {label:'رمزگذاری‌شده با اطلاعات حساب و عضویت‌ها',value:'enc'}]:[]),
        ...(hasGroups?[{label:'رمزگذاری‌شده با عضویت گروه‌ها (بدون رمز حساب)',value:'groups'}]:[])]);
      if (!mode) return false;
    }
    if (mode === 'plain' || mode === 'user') {
      if (mode === 'user') base.acct = { user: S.user, server: S.server };
      return saveBackup(`mizan-backup-${M.todayKey()}.json`, JSON.stringify(base));
    }
    const K = M.groupKit, f = K.field;
    return new Promise(resolve => {
      let settled=false;
      K.formSheet('پشتیبان رمزگذاری‌شده', (mode === 'enc' ? f('pw', 'رمز حساب', '', 'type="password" dir="ltr" autocomplete="current-password"') : '') +
        f('pass', 'عبارت عبور برای فایل (حداقل ۸ نویسه)', '', 'type="password" dir="ltr" autocomplete="new-password"') +
        f('pass2', 'تکرار عبارت عبور', '', 'type="password" dir="ltr" autocomplete="new-password"') +
        '<p class="hint"><b>مهم:</b> بدون این عبارت عبور فایل باز نمی‌شود و قابل بازیابی نیست. آن را جدا از فایل نگه دارید.</p>',
        'ساخت فایل پشتیبان', async (fm, close, say) => {
          if (fm.pass.value.length < 8) throw new Error('عبارت عبور باید دست‌کم ۸ نویسه باشد.');
          if (fm.pass.value !== fm.pass2.value) throw new Error('عبارت عبور و تکرار آن یکی نیست.');
          if (mode === 'enc') {
            say('بررسی رمز حساب…');
            if ((await M.sync.derive(S.user, fm.pw.value)).key !== S.key) throw new Error('رمز حساب درست نیست.');
            base.acct = { user: S.user, server: S.server, password: fm.pw.value };
          }
          if (hasGroups) base.groups=groups;
          say('رمزگذاری فایل…');
          const out = await M.encryptBackup(JSON.stringify(base), fm.pass.value);
          if(!await saveBackup(`mizan-backup-enc-${M.todayKey()}.json`,out)) {
            settled=true; close(); resolve(false); return;
          }
          settled=true; close(); resolve(true);
        });
      setTimeout(function watch(){if(settled)return;if(!document.querySelector('.overlay'))resolve(false);else setTimeout(watch,500);},800);
    });
  };

  /** Reads a backup file's text (plain or encrypted) → { config, days, acct? }. Asks for the passphrase when needed. */
  M.readBackupFile = async text => {
    let j; try { j = JSON.parse(text); } catch { return M.parseBackup(text); }
    if (j?.app !== 'mizan-enc') return M.parseBackup(text);
    const K = M.groupKit;
    return new Promise((resolve, reject) => {
      let settled = false;
      K.formSheet('پشتیبان رمزگذاری‌شده', K.field('pass', 'عبارت عبور فایل', '', 'type="password" dir="ltr" autocomplete="off"'), 'باز کردن', async (fm, close) => {
        const d = M.parseBackup(await M.decryptBackup(j, fm.pass.value), true);
        settled = true; close(); resolve(d);
      });
      setTimeout(function w() { if (!settled && !document.querySelector('.overlay')) reject(Object.assign(new Error('لغو شد.'), { cancelled: true })); else if (!settled) setTimeout(w, 500); }, 800);
    });
  };

  /** After a restore: offer to sign in with the account stored in the file. */
  M.restoreAccount = async acct => {
    if (!acct || M.sync?.state?.()) return;
    if (acct.password) {
      if (!await M.choose('ورود به حساب', `این پشتیبان شامل حساب «${acct.user}» است. وارد شوید؟`, [{ label: 'ورود به حساب', value: true, cls: 'primary' }])) return;
      try { await M.sync.connect('login', acct.server, acct.user, acct.password, () => {}); M.render(); M.toast('وارد حساب شدید.'); } catch (e) { M.toast(e.message); }
    } else if (await M.choose('حساب', `این پشتیبان به حساب «${acct.user}» تعلق دارد. وارد شوید؟ (رمز در فایل نیست)`, [{ label: 'ورود', value: true, cls: 'primary' }])) M.sync.openLogin({ user: acct.user, server: acct.server });
  };
})();
/* MIZAN — reminders and notices.
   Reminders (config.settings.remind, synced with the account): at the chosen times, if today still has unrecorded items, show a system
   notification (when allowed and the app is open or in the background) and, whenever the app is opened later, an in-app bar.
   Also: a warning bar when the account has not synced for 3 days. */
(() => {
  const E = M.esc, FIRED = 'mizan-rem-fired', WARN = 'mizan-warn-ts';
  const get = () => { const r = M.state.config.settings.remind || {}; return { on: !!r.on, times: Array.isArray(r.times) && r.times.length ? r.times.slice(0, 3) : ['21:00'] }; };

  let android = null, syncedDate;
  function androidCard() {
    if (!android) return '<p class="hint">ارتباط با یادآور اندروید برقرار نشد. برنامه را دوباره باز کنید.</p>';
    const button = (action, label) => `<button type="button" class="btn small" data-rem="android-${action}">${label}</button>`;
    if (!android.enabled) return '<p class="hint">برای دریافت یادآورها وقتی میزان بسته است، اجازهٔ اعلان را بدهید. تا آن زمان یادآورها فقط داخل برنامه نمایش داده می‌شوند.</p>' + button('allow','اجازهٔ اعلان اندروید');
    return `<p class="hint">اعلان اندروید مجاز است. ${android.exact ? 'زمان‌بندی دقیق فعال است.' : 'بدون مجوز زمان‌بندی دقیق ممکن است اعلان دیر برسد.'}</p>
      <div class="row">${android.exact ? '' : button('exact','اجازهٔ زمان‌بندی دقیق')}${button('settings','تنظیمات اعلان')}${android.daily ? button('test','اعلان آزمایشی') : ''}</div>
      <p class="hint">برای تنظیم صدا و لرزش، نوع اعلان را انتخاب کنید. ساعت و فعال بودن هر یادآور را در میزان مشخص کنید.</p>
      <div class="row">${[['daily','ثبت روزانه'],['adhan','اذان'],['late','تأخیر نماز']].map(([id,name])=>button(id,name+(android[id]?'':' (مسدود)'))).join('')}</div>`;
  }
  function androidCall(action) {
    if (!M.localAlarms) return;
    try {
      const request = {action};
      if (action === 'sync') {
        const {config,days} = M.state, r = get(), pt = M.ptLoc?.(), date = M.today();
        const active = config.items.filter(i=>!i.archivedAt && !i.deleted);
        request.config = {
          dayStart:config.settings.dayStart || 0, times:r.on ? r.times : [], hasItems:!!active.length,
          lat:pt?.lat, lng:pt?.lng, ...M.prayerPlan?.(pt), adhan:!!pt?.adhan, late:Number(pt?.late)||0,
          days:[-1,0,1,2].map(n=>{
            const d = M.addDays(date,n), e = days[d]?.e || {};
            const mask = ['fajr','dhuhr','asr','maghrib','isha'].reduce((m,k,i)=>e['p_'+k]?.v === undefined ? m : m | (1<<i),0);
            return {date:d,mask,complete:d<=M.todayKey() ? M.unrecordedItems(d).length===0 : false};
          })
        };
        syncedDate = date;
      }
      android = JSON.parse(window.prompt('mizan-reminders',JSON.stringify(request)));
    } catch { android = null; }
    const box = document.getElementById('android-reminders');
    if (box) box.innerHTML = androidCard();
  }
  M.androidRefresh = () => androidCall('sync');
  M.androidReminderStatus = () => android ? { enabled: !!android.enabled, exact: !!android.exact, daily: !!android.daily, adhan: !!android.adhan, late: !!android.late } : null;
  /** One small floating bar; id decides the slot, so a second call replaces the first. */
  M.bar = (id, html, buttons) => {
    document.getElementById(id)?.remove();
    const bar = document.createElement('div');
    bar.id = id; bar.className = 'topbar'; bar.setAttribute('role', 'alert');
    bar.innerHTML = `<div>${html}</div><div class="row">${buttons.map(([k, t, cls]) => `<button type="button" class="btn ${cls || ''}" data-k="${k}">${t}</button>`).join('')}</div>`;
    document.body.appendChild(bar);
    return new Promise(res => bar.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { bar.remove(); res(k); } }));
  };

  const today = () => M.todayKey();
  const left = () => {
    return M.unrecordedItems(today()).length;
  };
  const fired = () => { try { const f = JSON.parse(localStorage.getItem(FIRED) || '{}'); return f.d === today() ? f : { d: today(), t: [] }; } catch { return { d: today(), t: [] }; } };
  const markFired = t => { const f = fired(); if (!f.t.includes(t)) f.t.push(t); try { localStorage.setItem(FIRED, JSON.stringify(f)); } catch {} };
  const nowHM = () => { const n = new Date(); return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); };

  async function notify(title, body) {
    try {
      if (M.desktop) {
        window.chrome.webview.postMessage('mizan:notice:' + body);
        return true;
      }
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) await reg.showNotification(title, { body, tag: 'mizan-remind', lang: 'fa', dir: 'rtl', icon: 'icon-192.png', badge: 'icon-192.png' });
      else new Notification(title, { body, tag: 'mizan-remind', lang: 'fa', dir: 'rtl' });
      return true;
    } catch { return false; }
  }

  /** Called every 30 s while the app is alive and whenever it becomes visible. */
  /** Adhan / late-prayer notices (settings.pt: adhan on/off, late minutes). Fired once per day per event. */
  async function prayerTick(opened, background) {
    const day = M.today(0,new Date(Date.now()));
    await prayerDay(day,opened,background);
    await prayerDay(M.addDays(day,-1),opened,background);
  }
  async function prayerDay(day,opened,background) {
    const c = M.state.config.settings.pt, t = c && M.ptTimes?.(day);
    if (!t || !(c.adhan || c.late)) return;
    const now = Date.now(), e = M.state.days[day]?.e || {};
    const storageKey = FIRED+'-prayers-'+day;
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(storageKey)||'[]'); localStorage.removeItem(FIRED+'-prayers-'+M.addDays(day,-3)); } catch {}
    const remember = key => {
      seen.push(key);
      try { localStorage.setItem(storageKey,JSON.stringify(seen)); } catch {}
    };
    for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      const name = M.ptNames[k], id = 'p_' + k, at = t[k].getTime();
      if(!Number.isFinite(at)) continue;
      const ev = [];
      const other=({dhuhr:'asr',maghrib:'isha',asr:'dhuhr',isha:'maghrib'})[k];
      const together=other && +t[other]===at && e['p_'+other]?.v === undefined;
      const second=k==='asr'||k==='isha';
      if (c.adhan && !(together && second)) ev.push(['a' + k, at, together?`یادآوری نماز ${name} و ${M.ptNames[other]}.`:second?`یادآوری نماز ${name}.`:`وقت اذان ${name} است.`, true]); // already recorded (even early / as qaza) → no reminder
      if (c.late) ev.push(['l' + k, at + c.late * 60000, `نماز ${name} هنوز ثبت نشده است.`, true]);
      for (const [key, when, text, needUnrecorded] of ev) {
        if (now < when || seen.includes(key)) continue;
        if (now - when > 20 * 60000 && !opened) continue;        // stale (device slept): skip silently
        if (now - when > 3 * 3600e3) continue;
        if (needUnrecorded && e[id]?.v !== undefined) continue;
        const sent = background && (M.desktop || !M.pushActive?.()) && await notify('میزان — ' + name, text);
        if (background && !sent) continue;
        remember(key);
        if(together && key==='a'+k) remember('a'+other);
        if (!sent && !background) M.bar('remindbar', `🕌 <b>${text}</b>`, [['go', 'ثبت', 'primary'], ['later', 'بعداً']]).then(x => { if (x === 'go') { M.ui.date = null; M.go?.('today'); M.focusItem?.(id); } });
      }
    }
  }

  async function tick(opened, background = document.hidden) {
    if (M.localAlarms && syncedDate !== M.today()) M.androidRefresh();
    if (android?.enabled) return;
    await prayerTick(opened, background).catch(() => {});
    const r = get();
    if (!r.on) return;
    const f = fired(), due = r.times.filter(t => t <= nowHM() && !f.t.includes(t));
    if (!due.length) return;
    const n = left();
    if (!n) return;
    const text = `امروز هنوز ${M.fa(n)} مورد ثبت نشده است.`;
    if (background) {
      if (await notify('میزان — یادآور', text)) due.forEach(markFired);
      return;
    }
    due.forEach(markFired);
    {
      const k = await M.bar('remindbar', `⏰ <b>یادآور میزان</b><br><small class="na">${text}</small>`, [['go', 'ثبت می‌کنم', 'primary'], ['later', 'بعداً']]);
      if (k === 'go') { M.ui.date = null; M.go?.('today'); }
    }
  }

  /** Account not synced for 3 days (or session expired): a calm warning, at most once a day. */
  async function warnCheck() {
    const S = M.sync?.state?.();
    if (!S) return;
    const days = S.last ? (Date.now() - S.last) / 864e5 : (Date.now() - (S.created || Date.now())) / 864e5;
    if (!S.needLogin && days < 3) return;
    try { if (Date.now() - Number(localStorage.getItem(WARN) || 0) < 864e5) return; } catch {}
    const k = await M.bar('warnbar', `⚠ <b>همگام‌سازی حساب</b><br><small class="na">${S.needLogin ? 'نشست حساب پایان یافته؛ دوباره وارد شوید.' : `${M.fa(Math.floor(days))} روز است داده‌ها به حساب نرسیده‌اند (اینترنت یا سرور را بررسی کنید).`}</small>`, [['go', S.needLogin ? 'ورود دوباره' : 'همگام‌سازی حالا', 'primary'], ['later', 'بعداً']]);
    try { localStorage.setItem(WARN, String(Date.now())); } catch {}
    if (k === 'go') { S.needLogin ? M.go?.('data') : M.sync.syncNow(); }
  }

  M.remindInit = () => {
    M.androidRefresh();
    if (M.desktop) M.desktopTick = () => tick(false, true);
    setInterval(() => tick(false), 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { M.androidRefresh(); tick(true); warnCheck(); } });
    setTimeout(() => { tick(true); warnCheck(); }, 2500);
  };

  /* ---------- settings card (Data tab) ---------- */
  M.remindCard = () => {
    const r = get(), perm = typeof Notification === 'undefined' ? 'none' : Notification.permission;
    return `<section class="card" id="reminder-settings"><h3>یادآور</h3>
      ${M.localAlarms ? `<div id="android-reminders">${androidCard()}</div>` : ''}
      <label class="check"><input type="checkbox" data-rem="on" ${r.on ? 'checked' : ''}> یادآور ثبت روزانه</label>
      ${r.on ? `<div class="rem-times">${r.times.map((t, i) => `<span><input class="input" type="time" data-rem="time" data-i="${i}" value="${E(t)}" aria-label="ساعت یادآور">${r.times.length > 1 ? `<button class="icon-btn" data-rem="del" data-i="${i}" aria-label="حذف">✕</button>` : ''}</span>`).join('')}</div>
        ${r.times.length < 3 ? '<button class="btn small" data-rem="add">＋ ساعت دیگر</button>' : ''}
        <p class="hint">فقط وقتی یادآوری می‌شود که امروز مواردی ثبت‌نشده مانده باشد.</p>
        ${M.localAlarms ? '' : M.desktop ? '<p class="hint">برای اعلان ویندوز، میزان را کنار ساعت نگه دارید.</p>' : perm === 'granted' ? '<p class="hint">اعلان سیستم: <b>مجاز</b></p>' : perm === 'denied' ? '<p class="hint">اعلان در مرورگر مسدود شده؛ از تنظیمات سایت آن را مجاز کنید. تا آن موقع یادآور به‌صورت نوار داخل برنامه نشان داده می‌شود.</p>'
          : perm === 'none' ? '<p class="hint">این مرورگر اعلان را پشتیبانی نمی‌کند؛ یادآور به‌صورت نوار داخل برنامه نشان داده می‌شود.</p>'
          : '<button class="btn wide" data-rem="perm">اجازهٔ اعلان سیستم</button>'}
        ${M.localAlarms || M.desktop || (M.androidShell && perm === 'none') ? '' : '<p class="hint">اعلان سیستم وقتی کار می‌کند که برنامه باز یا در پس‌زمینه باشد. اگر کاملاً بسته باشد، هنگام باز کردن بعدی نوار یادآور می‌آید.</p>'}` : ''}</section>`;
  };
  M.remindEvent = async e => {
    const el = e.target.closest('[data-rem]');
    if (!el) return false;
    const k = el.dataset.rem, s = M.state.config.settings, r = get();
    if (k.startsWith('android-')) { if (e.type === 'click') androidCall(k.slice(8)); return true; }
    if (k === 'perm') { try { await Notification.requestPermission(); } catch {} return M.render(), true; }
    if (e.type === 'change' && k === 'on') s.remind = { ...r, on: el.checked };
    else if (e.type === 'change' && k === 'time') { r.times[Number(el.dataset.i)] = el.value || '21:00'; s.remind = { on: r.on, times: [...new Set(r.times)].sort() }; }
    else if (e.type === 'click' && k === 'add') s.remind = { on: true, times: [...r.times, '20:00'].slice(0, 3) };
    else if (e.type === 'click' && k === 'del') s.remind = { on: r.on, times: r.times.filter((_, i) => i !== Number(el.dataset.i)) };
    else return true;
    await M.saveConfig(); M.render(); return true;
  };
})();
/* MIZAN — optional account: end-to-end encrypted sync between devices.
 * The password never leaves the device. Two keys are derived from it: one proves identity to the server,
 * the other (never sent) encrypts every blob, so the server only stores ciphertext.
 * Merge rules (so two devices can both be edited offline): each journal entry carries a change time `t`;
 * the newer one wins per item per day; deletions are remembered as tombstones; config is newest-wins plus
 * union of items that exist on only one side. */
(() => {
  const SKEY = 'mizan-sync', TKEY = 'mizan-tomb', OVERLAP = 120 * 1000 * 1000; // server time is in microseconds
  let S = null, tombs = {}, busy = false, timer = null, counter = 0;
  try {
    S = JSON.parse(localStorage.getItem(SKEY) || 'null');
    const marks = S?.dirty && typeof S.dirty === 'object' && !Array.isArray(S.dirty) ? Object.values(S.dirty) : [];
    counter = marks.reduce((max, n) => Number.isSafeInteger(n) ? Math.max(max, n) : max, 0);
  } catch {}
  try { tombs = JSON.parse(localStorage.getItem(TKEY) || '{}') || {}; } catch {}
  const saveS = () => { try { S ? localStorage.setItem(SKEY, JSON.stringify(S)) : localStorage.removeItem(SKEY); } catch {} };
  const saveT = () => { try { Object.keys(tombs).length ? localStorage.setItem(TKEY, JSON.stringify(tombs)) : localStorage.removeItem(TKEY); } catch {} };
  const clone = o => JSON.parse(JSON.stringify(o));
  const stable = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v);

  /* ---------- crypto ---------- */
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const aesKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function derive(user, password) {
    const base = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('mizan-v1|' + user), iterations: 250000 }, base, 512));
    return { auth: hex(bits.slice(0, 32)), key: b64(bits.slice(32)) };
  }
  async function seal(obj, name, keyB64 = S.key) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), key = await aesKey(unb64(keyB64));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(name) }, key, enc.encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    return b64(out);
  }
  async function open(text, name) {
    const raw = unb64(text), key = await aesKey(unb64(S.key));
    try { return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12), additionalData: enc.encode(name) }, key, raw.slice(12)))); }
    catch { throw new Error('رمزگشایی داده‌های حساب ممکن نشد. رمز یا حساب درست نیست.'); }
  }

  /* ---------- merging ---------- */
  const tombsOf = date => { const o = {}; for (const k in tombs) { const [d, id] = k.split('|'); if (d === date) o[id] = tombs[k]; } return o; };
  /** Merge one day. Returns the merged { e, x } (entries and deletion times). */
  function mergeDay(L, Lx, R) {
    const le = L?.e || {}, re = R?.e || {}, rx = R?.x || {};
    const e = {}, x = {};
    new Set([...Object.keys(le), ...Object.keys(re), ...Object.keys(Lx), ...Object.keys(rx)]).forEach(id => {
      let best = null;
      [le[id], re[id]].forEach(ent => {
        if (!ent) return;
        const t = ent.t || 0;
        if (!best || t > best.t || (t === best.t && stable(ent) > stable(best.ent))) best = { t, ent };
      });
      const del = Math.max(Lx[id] || 0, rx[id] || 0);
      if (best && (best.t > del || del === 0)) e[id] = clone(best.ent); else if (del) x[id] = del;
    });
    return { e, x };
  }
  function mergeConfig(L, R, preferRemote) {
    const lu = L.u || 0, ru = R.u || 0;
    const remoteWins = preferRemote || ru > lu || (ru === lu && stable(R) >= stable(L));
    const win = remoteWins ? R : L, lose = remoteWins ? L : R;
    const out = clone(win);
    M.mergeExtras(out,lose);
    const purged = [...new Set([...(L.purged || []), ...(R.purged || [])])];
    if (purged.length) out.purged = purged;
    for (const list of ['items', 'categories']) {
      const have = new Set(out[list].map(i => i.id));
      lose[list].forEach(i => { if (!have.has(i.id) && !purged.includes(i.id)) out[list].push(clone(i)); });
    }
    out.items = out.items.filter(i => !purged.includes(i.id));
    if (L.createdAt && R.createdAt) out.createdAt = L.createdAt < R.createdAt ? L.createdAt : R.createdAt;
    out.u = Math.max(lu, ru);
    return out;
  }

  /* ---------- change tracking ---------- */
  M.tomb = (date, id) => { if (!S || M.syncApplying) return; tombs[date + '|' + id] = Date.now(); saveT(); };
  const dirty = k => { S.dirty[k] = ++counter; };
  M.syncChanged = info => {
    if (!S || M.syncApplying) return;
    if (info.config) dirty('cfg');
    if (info.grp) dirty('grp');
    (info.days || []).forEach(d => dirty('d:' + d));
    if (info.all) {
      dirty('cfg'); dirty('grp');
      new Set([...Object.keys(M.state.days), ...Object.keys(tombs).map(k => k.split('|')[0])]).forEach(d => dirty('d:' + d));
    }
    saveS(); schedule(4000);
  };
  M.syncKick = () => { if (S) schedule(300); };
  const schedule = ms => { if (M.holdSync) return; clearTimeout(timer); timer = setTimeout(() => syncNow(), ms); };
  const prune = () => { const cut = Date.now() - 120 * 864e5; let n = 0; for (const k in tombs) if (tombs[k] < cut) { delete tombs[k]; n++; } if (n) saveT(); };

  /* ---------- the sync round ---------- */
  const net = () => M.groupKit;
  const call = (path, body) => net().api(S.server, path, { method: 'POST', body: { ...body, acct: { user: S.user, token: S.token } } });

  function convertBrush(config,entries) {
    const brush=config.items.find(i=>i.type==='bool' && (i.id==='h_brush'||i.name==='مسواک'));
    const entry=brush && entries?.[brush.id];
    if(typeof entry?.v!=='number') return false;
    entry.count=entry.v; entry.v=entry.count>0;
    return true;
  }
  async function pull(say) {
    let since = Math.max(0, (S.cursor || 0) - OVERLAP), after=null, more = true, changed = false;
    while (more) {
      say?.('دریافت از حساب…');
      const r = await call('/api/sync/pull', { since, after });
      more = r.more;
      for (const it of r.items) {
        since = Math.max(since, it.s); after=it.k;
        if ((S.ver[it.k] || 0) >= it.ver) continue;
        const data = await open(it.v, it.k);
        M.syncApplying = true;
        try {
          if (it.k === 'cfg') {
            // Upgrade the remote schema before reconciliation; day blobs may arrive on either side of cfg.
            const remote=M.parseBackup(JSON.stringify({app:'mizan',config:data,days:{}})).config;
            const merged = mergeConfig(M.state.config, remote, S.first);
            for (const [date,day] of Object.entries(M.state.days)) {
              if (convertBrush(merged,day.e)) {
                if(!await M.saveDays([date])) throw new Error('ذخیرهٔ تغییرات مسواک انجام نشد.');
                dirty('d:'+date);
              }
            }
            const same = stable(merged) === stable(data);
            if (stable(merged) !== stable(M.state.config)) { M.state.config = merged; changed = true; }
            // Also retry a prior failed write when memory already contains the merged value.
            if (!await M.saveConfig()) throw new Error('ذخیرهٔ محلی تنظیمات انجام نشد.');
            same ? delete S.dirty.cfg : dirty('cfg');
          } else if (it.k === 'grp') {
            if (M.groupSync?.merge(data)) changed = true;
            if (M.groupSync && stable(M.groupSync.export()) !== stable(data)) dirty('grp'); else delete S.dirty.grp;
          } else {
            const date = it.k.slice(2), local = M.state.days[date];
            const m = mergeDay(local, tombsOf(date), data);
            convertBrush(M.state.config,m.e);
            const entries = Object.keys(m.e).length;
            const was = stable(local?.e || {});
            if (stable(m.e) !== was) { entries ? M.state.days[date] = { e: m.e } : delete M.state.days[date]; changed = true; }
            if (!await M.saveDays([date])) throw new Error('ذخیرهٔ محلی روز انجام نشد.');
            for (const k of Object.keys(tombs)) if (k.startsWith(date + '|') && !(k.slice(11) in m.x)) delete tombs[k];
            for (const id in m.x) tombs[date + '|' + id] = m.x[id];
            saveT();
            const remoteNorm = stable({ e: data.e || {}, x: data.x || {} });
            stable({ e: m.e, x: m.x }) === remoteNorm ? delete S.dirty[it.k] : dirty(it.k);
          }
        } finally {
          M.syncApplying = false;
        }
        S.ver[it.k] = it.ver;
      }
      S.cursor = Math.max(S.cursor || 0, since);
    }
    return changed;
  }

  async function push(say) {
    const keys = Object.keys(S.dirty);
    if (!keys.length) return false;
    let conflicts = false, batch = [], size = 0;
    const flush = async () => {
      if (!batch.length) return;
      const r = await call('/api/sync/push', { items: batch.map(b => ({ k: b.k, v: b.v, ver: b.ver })) });
      r.applied.forEach(a => { S.ver[a.k] = a.ver; const b = batch.find(x => x.k === a.k); if (S.dirty[a.k] === b.mark) delete S.dirty[a.k]; });
      if (r.conflicts.length) conflicts = true;
      batch = []; size = 0; saveS();
    };
    for (const k of keys) {
      const mark = S.dirty[k];
      let payload;
      if (k === 'cfg') payload = M.state.config;
      else if (k === 'grp') payload = M.groupSync ? M.groupSync.export() : { list: [], gone: [] };
      else { const date = k.slice(2), x = tombsOf(date); payload = { e: M.state.days[date]?.e || {}, ...(Object.keys(x).length ? { x } : {}) }; if (!Object.keys(payload.e).length && !payload.x) { delete S.dirty[k]; continue; } }
      const v = await seal(payload, k);
      batch.push({ k, v, ver: S.ver[k] || 0, mark }); size += v.length;
      say?.(`ارسال به حساب… (${M.fa(keys.indexOf(k) + 1)} از ${M.fa(keys.length)})`);
      if (batch.length >= 60 || size > 350000) await flush();
    }
    await flush();
    return conflicts;
  }

  let moving = false;
  async function syncNow(say, transfer = false) {
    if (!S || (moving && transfer!==true) || busy || S.needLogin) return;
    if (navigator.onLine===false) { S.error='آفلاین هستید. همگام‌سازی در انتظار اتصال است.'; M.saveStatus?.sync('offline'); status(); return; }
    busy = true; S.error = ''; status(); M.saveStatus?.sync('sending');
    try {
      let changed = false;
      const first = S.first;
      for (let round = 0; round < 4; round++) {
        if (await pull(say)) changed = true;
        S.first = false;
        if (!await push(say)) break;
      }
      S.last = Date.now(); prune(); M.saveStatus?.sync('done');
      await makeSnapshot().catch(() => {});
      if (first || M.view === 'data') await call('/api/sync/stat', {}).then(r => { S.stat = r; }).catch(() => {});
      if (changed) { M.onExternalChange?.(); M.onDataChange?.(); }
    } catch (e) {
      S.error = e.message; M.saveStatus?.sync(e.status ? 'none' : 'offline');
      if (e.status === 401) { S.needLogin = true; S.error = 'نشست حساب پایان یافته است؛ دوباره وارد حساب شوید.'; }
    }
    busy = false; saveS(); status();
    if (!S.error && Object.keys(S.dirty).length) schedule(4000);
  }
  /* ---------- dated encrypted snapshots (last 7), restorable from the account card ---------- */
  const gz = async text => { if (typeof CompressionStream === 'undefined') return null; return new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); };
  const gunzip = async bytes => new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  async function makeSnapshot() {
    const date = M.todayKey();
    if (S.snapDay === date) return;
    const text = JSON.stringify({ at: Date.now(), config: M.state.config, days: M.state.days }), z = await gz(text);
    const v = await seal(z ? { z: b64(z) } : { raw: text }, 'b:' + date);
    if (v.length > 150000) return;
    {
      const key='b:'+date;
      const result=await call('/api/sync/push',{items:[{k:key,v,ver:0}]});
      if(!result.applied?.some(row=>row.k===key) && !result.conflicts?.includes(key)) return;
      const list = (await call('/api/sync/list', {})).items;
      for (const it of list.slice(0, Math.max(0, list.length - 7))) await call('/api/sync/drop', { k: it.k });
    }
    S.snapDay = date; saveS();
  }
  async function snapshotsSheet() {
    let list;
    try { list = (await call('/api/sync/list', {})).items; } catch (e) { return M.toast(e.message); }
    M.sheet('نسخه‌های پشتیبان حساب', `<p class="hint">هر روز یک نسخهٔ رمزگذاری‌شده از کل داده‌هایتان در حساب ذخیره می‌شود (۷ روز اخیر). با بازگردانی، داده‌های فعلی جایگزین می‌شوند.</p>
      <ul class="history">${list.slice().reverse().map(it => `<li><span>${M.fmtDate(it.k.slice(2), { year: true })}</span><button class="btn small" data-snap="${it.k}">بازگردانی</button></li>`).join('') || '<li><span class="na">هنوز نسخه‌ای ساخته نشده است (اولین نسخه بعد از همگام‌سازی امروز ساخته می‌شود).</span></li>'}</ul>`, (root, close) => {
      root.addEventListener('click', async e => {
        const k = e.target.closest('[data-snap]')?.dataset.snap;
        if (!k || !await M.confirm('بازگردانی نسخه', `داده‌های فعلی با نسخهٔ ${M.fmtDate(k.slice(2), { year: true })} جایگزین می‌شود. مطمئنید؟`, 'بازگردانی')) return;
        try {
          const p = await open((await call('/api/sync/get', { k })).v, k);
          const snapshot = JSON.parse(p.z ? await gunzip(unb64(p.z)) : p.raw);
          const data = M.parseBackup(JSON.stringify({app:'mizan',config:snapshot.config,days:snapshot.days}));
          if (!await M.replaceAll(data.config, data.days)) return M.toast('بازگردانی انجام نشد.');
          close(); await syncNow(); M.render(); M.toast('نسخه بازگردانی شد.');
        } catch (ex) { M.toast(ex.message || 'بازگردانی ممکن نشد.'); }
      });
    });
  }

  /** Re-download everything from the account (cursor and versions reset); local data is merged, never replaced. */
  async function fullPull() {
    if (!S || busy || moving) return;
    S.cursor = 0; S.ver = {}; S.first = false; saveS();
    await syncNow();
    M.toast(S.error ? S.error : `انجام شد — ${M.fa(Object.keys(M.state.days).length)} روز روی این دستگاه است.`);
  }
  const status = () => { if (M.view === 'data' && !M.overlayOpen?.()) M.render(); };

  /* ---------- account actions ---------- */
  const USERRE = /^[A-Za-z0-9._-]{3,32}$/;
  async function connect(kind, server, user, password, say, job) {
    if (!crypto?.subtle) throw new Error('این مرورگر از رمزنگاری پشتیبانی نمی‌کند (یا صفحه امن نیست).');
    user = user.trim();
    if (!USERRE.test(user)) throw new Error('نام کاربری باید ۳ تا ۳۲ نویسهٔ انگلیسی (بزرگ یا کوچک)، عدد یا . _ - باشد.');
    if (password.length < 8) throw new Error('رمز باید دست‌کم ۸ نویسه باشد.');
    await net().wake(server, say, job);
    const attempt = async name => {
      say('ساخت کلید امنیتی از رمز…');
      const k = await derive(name, password);
      say(kind === 'register' ? 'ساخت حساب…' : 'ورود…');
      return { k, name, r: await net().api(server, '/api/acct/' + kind, { method: 'POST', body: { user: name, proof: k.auth }, job, say }) };
    };
    let got;
    try { got = await attempt(user); }
    catch (e) {
      // accounts made before v2.4 were stored in lower case: let people keep typing their name any way they like
      if (kind === 'login' && e.status === 401 && user !== user.toLowerCase()) got = await attempt(user.toLowerCase()); else throw e;
    }
    S = { server, user: got.name, token: got.r.token, key: got.k.key, cursor: 0, ver: {}, dirty: {}, first: true, last: 0, error: '' };
    tombs = {}; saveT();
    M.syncChanged({ all: true });
    saveS();
    syncNow();
  }

  /** Change the user name. The encryption key depends on it, so everything is re-encrypted on this device,
   *  uploaded to a new account, and only then is the old account deleted. Any failure leaves the old account untouched. */
  async function renameUser(newUser, password, say, job) {
    if (moving || busy) throw new Error('تا پایان همگام‌سازی صبر کنید.');
    moving = true;
    try { await transferUser(newUser,password,say,job); }
    finally { moving = false; schedule(1000); }
  }
  async function transferUser(newUser, password, say, job) {
    newUser = newUser.trim();
    if (!USERRE.test(newUser)) throw new Error('نام کاربری باید ۳ تا ۳۲ نویسهٔ انگلیسی (بزرگ یا کوچک)، عدد یا . _ - باشد.');
    if (newUser === S.user) throw new Error('این همان نام فعلی است.');
    const old = S;
    say('بررسی رمز…');
    if ((await derive(old.user, password)).key !== old.key) throw new Error('رمز درست نیست.');
    say('همگام‌سازی پیش از تغییر…');
    await syncNow(say,true);
    if (Object.keys(S.dirty).length) throw new Error('ابتدا همگام‌سازی را کامل کنید.');
    if (S.error || S.needLogin) throw new Error(S.error || 'ابتدا دوباره وارد حساب شوید.');
    const K = net(), srv = old.server, nk = await derive(newUser, password), acct = o => ({ user: o.user, token: o.token });
    say('خواندن داده‌ها از حساب فعلی…');
    const revision=await call('/api/sync/revision',{});
    if(!revision.id) throw new Error('نسخهٔ سرور از انتقال امن حساب پشتیبانی نمی‌کند.');
    const blobs = []; let since = 0, after=null, more = true;
    while (more) {
      const r = await K.api(srv, '/api/sync/pull', { method: 'POST', body: { acct: acct(old), since, after }, job, say });
      for (const it of r.items) { since = Math.max(since, it.s); after=it.k; blobs.push([it.k, await open(it.v, it.k)]); }
      more = r.more;
    }
    const list = (await K.api(srv, '/api/sync/list', { method: 'POST', body: { acct: acct(old) }, job, say })).items || [];
    for (const it of list) { blobs.push([it.k, await open((await K.api(srv, '/api/sync/get', { method: 'POST', body: { acct: acct(old), k: it.k }, job, say })).v, it.k)]); }
    if (new Set(blobs.map(([k])=>k)).size!==revision.count || (await call('/api/sync/revision',{})).id!==revision.id)
      throw new Error('داده‌های مبدأ تغییر کرده یا ناقص است. دوباره تلاش کنید.');
    say('ساخت حساب جدید…');
    const reg = await K.api(srv, '/api/acct/register', { method: 'POST', body: { user: newUser, proof: nk.auth }, job, say });
    const fresh = { user: newUser, token: reg.token };
    try {
      for (let i = 0; i < blobs.length; i += 4) {
        say(`رمزگذاری و ارسال… (${M.fa(Math.min(i + 4, blobs.length))} از ${M.fa(blobs.length)})`);
        const items = []; for (const [k, v] of blobs.slice(i, i + 4)) items.push({ k, v: await seal(v, k, nk.key), ver: 0 });
        const r = await K.api(srv, '/api/sync/push', { method: 'POST', body: { acct: acct(fresh), items }, job, say });
        if (r.conflicts.length || r.applied.length !== items.length) throw new Error('ارسال کامل نشد.');
      }
    } catch (e) {
      try { await K.api(srv, '/api/acct', { method: 'DELETE', body: { acct: acct(fresh) } }); } catch {}
      throw new Error('تغییر نام انجام نشد و حساب قبلی دست‌نخورده ماند: ' + e.message);
    }
    if (Object.keys(S.dirty).length) throw new Error('در زمان انتقال، اطلاعات تغییر کرد. حساب قبلی حفظ شد و نسخهٔ جدید ممکن است ناقص باشد.');
    S = { ...old, user: newUser, token: reg.token, key: nk.key, cursor: 0, ver: {}, dirty: {}, first: false, last: 0, error: '', stat: null };
    saveS();
    let persisted=false;
    try { persisted=JSON.parse(localStorage.getItem(SKEY)||'null')?.token===S.token; } catch {}
    if (!persisted) {
      S=old;
      throw new Error('ذخیرهٔ حساب جدید تأیید نشد. حساب قبلی حفظ شد.');
    }
    const removed = await K.api(srv, '/api/acct', { method: 'DELETE', body: { acct: acct(old), revision:revision.id } }).catch(() => null);
    if (!removed?.ok) throw new Error('اطلاعات منتقل شد ولی حذف حساب قبلی تأیید نشد. حساب جدید فعال است.');
  }
  async function leave(deleteAccount) {
    if (busy || moving) throw new Error('تا پایان همگام‌سازی صبر کنید.');
    moving=true;
    const cur = S;
    try { const result = await net().api(cur.server, deleteAccount ? '/api/acct' : '/api/acct/logout', { method: deleteAccount ? 'DELETE' : 'POST', body: { acct: { user: cur.user, token: cur.token } } });
      if (deleteAccount && !result?.ok) throw new Error('حذف حساب تأیید نشد.');
    } catch (e) { if (deleteAccount || e.status !== 401) throw e; }
    finally { moving=false; }
    S = null; tombs = {}; saveS(); saveT();
  }

  /* ---------- UI (inside the "data" tab) ---------- */
  const E = M.esc;
  M.accountCard = () => {
    if (!S) return `<section class="card"><h3>حساب کاربری <small class="na">(اختیاری)</small></h3>
      <p class="hint">اگر می‌خواهید داده‌هایتان بین چند دستگاه (ویندوز، اندروید، …) یکی باشد، یک حساب بسازید. داده‌ها <b>رمزگذاری‌شده</b> روی سرور می‌مانند و سرور نمی‌تواند آن‌ها را بخواند. بدون حساب هم همه‌چیز مثل قبل کار می‌کند.</p>
      <button class="btn primary wide" data-acct="register">ساخت حساب</button><button class="btn wide" data-acct="login">ورود به حساب</button><button class="btn wide" data-acct="offline">ادامه آفلاین</button></section>`;
    const pending = Object.keys(S.dirty).length;
    return `<section class="card"><h3>حساب کاربری</h3>
      <p class="hint">نام کاربری: <b dir="ltr">${E(S.user)}</b><br>سرور: <span dir="ltr">${E(new URL(S.server).host)}</span><br>
      ${busy ? 'در حال همگام‌سازی…' : navigator.onLine===false ? `آفلاین · ${M.fa(pending)} مورد در انتظار ارسال` : S.last ? `آخرین همگام‌سازی: ${M.fa(new Date(S.last).toTimeString().slice(0, 5))}${pending ? ` · ${M.fa(pending)} مورد در انتظار ارسال` : ' · همه‌چیز به‌روز است ✓'}` : 'هنوز همگام نشده'}</p>
      ${S.stat ? `<p class="hint">روی سرور: <b>${M.fa(S.stat.days)}</b> روز ثبت‌شده · روی این دستگاه: <b>${M.fa(Object.keys(M.state.days).length)}</b> روز${S.stat.days > Object.keys(M.state.days).length ? '<br>⚠ روی سرور بیشتر از این دستگاه است؛ «دریافت کامل از حساب» را بزنید.' : ''}</p>` : ''}
      ${S.error ? `<p class="g-error" role="alert">${E(S.error)}</p>` : ''}
      ${S.needLogin ? '<button class="btn primary wide" data-acct="relogin">ورود دوباره</button>' : `<button class="btn primary wide" data-acct="sync" ${busy ? 'disabled' : ''}>همگام‌سازی حالا</button>`}
      <button class="btn wide" data-acct="offline">ادامه آفلاین با داده‌های دستگاه</button><button class="btn wide" data-acct="snaps" ${S.needLogin ? 'disabled' : ''}>نسخه‌های پشتیبان حساب</button>
      <button class="btn wide" data-acct="rename" ${busy || S.needLogin ? 'disabled' : ''}>تغییر نام کاربری</button>
      <button class="btn wide" data-acct="fullpull" ${busy || S.needLogin ? 'disabled' : ''}>دریافت کامل از حساب</button>
      <div class="actions row"><button class="btn" data-acct="logout">خروج از حساب</button><button class="btn danger" data-acct="delete">حذف حساب</button></div>
      <p class="hint">«خروج» داده‌های همین دستگاه را نگه می‌دارد. «حذف حساب» همهٔ داده‌های ابری را پاک می‌کند (داده‌های دستگاه‌ها می‌مانند). رمز قابل بازیابی نیست.</p></section>`;
  };
  function accountForm(kind, relogin, pre) {
    const K = net(), f = K.field, again = kind === 'register' ? f('pw2', 'تکرار رمز', '', 'type="password" dir="ltr" autocomplete="new-password"') : '';
    const note = kind === 'register' ? '<p class="hint"><b>مهم:</b> رمز قابل بازیابی نیست (ایمیل ندارد). اگر فراموشش کنید، داده‌های ابری برای همیشه از دست می‌روند؛ داده‌های روی دستگاه‌هایتان سالم می‌ماند.</p>' : '';
    K.formSheet(kind === 'register' ? 'ساخت حساب' : 'ورود به حساب',
      f('server', 'آدرس سرور', pre?.server || S?.server || K.defaultServer(), 'dir="ltr" placeholder="https://mizan-xxxx.enzonic.dev"') +
      f('user', 'نام کاربری (انگلیسی؛ حروف بزرگ و کوچک فرق دارند)', pre?.user || S?.user || '', 'dir="ltr" autocapitalize="off" autocomplete="username"') +
      f('pw', 'رمز (حداقل ۸ نویسه)', '', 'type="password" dir="ltr" autocomplete="' + (kind === 'register' ? 'new-password' : 'current-password') + '"') + again + note + '<button type="button" class="btn wide" data-local-entry>ادامه آفلاین بدون ورود</button><p class="hint">بدون اینترنت، از داده‌های همین دستگاه استفاده کنید. ورود به حساب جدید نیاز به اینترنت دارد.</p>',
      kind === 'register' ? 'ساخت حساب و همگام‌سازی' : 'ورود و همگام‌سازی', async (fm, close, say, job) => {
        const server = K.normServer(fm.server.value);
        if (!server) throw new Error('آدرس سرور معتبر نیست.');
        if (kind === 'register' && fm.pw.value !== fm.pw2.value) throw new Error('رمز و تکرار آن یکی نیست.');
        await connect(kind, server, fm.user.value, fm.pw.value, say, job);
        close(); M.render(); M.toast('وارد حساب شدید؛ همگام‌سازی شروع شد.');
      });
  }
  M.accountClick = async e => {
    const a = e.target.closest('[data-acct]')?.dataset.acct;
    if (a === 'register' || a === 'login') accountForm(a);
    else if (a === 'relogin') { accountForm('login'); }
    else if (a === 'offline') { M.go('today'); M.toast(S?'داده‌های دستگاه در دسترس است؛ با اتصال دوباره همگام می‌شود.':'داده‌های دستگاه در دسترس است؛ برای همگام‌سازی می‌توانید بعداً وارد حساب شوید.'); }
    else if (a === 'sync') { await syncNow(); }
    else if (a === 'rename') {
      const K = net(), f = K.field;
      K.formSheet('تغییر نام کاربری', f('user', 'نام کاربری جدید (انگلیسی؛ حروف بزرگ و کوچک فرق دارند)', '', 'dir="ltr" autocapitalize="off" autocomplete="off"') +
        f('pw', 'رمز فعلی حساب', '', 'type="password" dir="ltr" autocomplete="current-password"') +
        '<p class="hint">داده‌ها روی همین دستگاه دوباره رمزگذاری و به حساب جدید منتقل می‌شوند و بعد حساب قدیمی حذف می‌شود. در دستگاه‌های دیگر باید با نام جدید وارد شوید. اگر چیزی خراب شود، حساب قبلی دست‌نخورده می‌ماند.</p>',
        'تغییر نام', async (fm, close, say, job) => { await renameUser(fm.user.value, fm.pw.value, say, job); close(); M.render(); M.toast('نام کاربری عوض شد.'); });
    }
    else if (a === 'fullpull') { await fullPull(); }
    else if (a === 'snaps') { await snapshotsSheet(); }
    else if (a === 'logout') {
      if (!await M.confirm('خروج از حساب', 'داده‌های همین دستگاه می‌ماند، ولی دیگر با حساب همگام نمی‌شود.', 'خروج')) return;
      try { await leave(false); M.render(); M.toast('از حساب خارج شدید.'); } catch (ex) { M.toast(ex.message); }
    } else if (a === 'delete') {
      if (!await M.confirm('حذف حساب', 'همهٔ داده‌های ابری حساب برای همیشه پاک می‌شود. داده‌های روی دستگاه‌ها می‌ماند. مطمئنید؟', 'حذف حساب')) return;
      try { await leave(true); M.render(); M.toast('حساب حذف شد.'); } catch (ex) { M.toast(ex.message); }
    }
  };

  M.syncInit = () => {
    if (S && !M.hasGroups?.()) setTimeout(syncNow, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && S && Date.now() - (S.last || 0) > 60000) syncNow(); });
    addEventListener('online', () => { if (S) syncNow(); });
    setInterval(() => { if (S && !document.hidden && Date.now() - (S.last || 0) > 300000) syncNow(); }, 60000);
  };
  M.syncEnabled = () => !!S;
  M.sync = { connect, openRegister: () => accountForm('register'), openLogin: pre => accountForm('login', false, pre), syncNow, mergeDay, mergeConfig, busy: () => busy, leave, state: () => S, tombs: () => tombs, derive };
})();
/* MIZAN — native installer updates; no repository credentials sent. */
(() => {
  const repo='sHosein87/mizan-server', page='https://github.com/'+repo+'/releases';
  const parse=v=>/^\d+\.\d+(?:\.\d+)?$/.test(v||'')?v.split('.').map(Number):null;
  M.compareInstaller=(a,b)=>{const x=parse(a),y=parse(b);if(!x||!y)return null;for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return Math.sign(d);}return 0;};
  const native=()=>{
    const ua=navigator.userAgent||'';
    const w=ua.match(/MizanDesktop\/([\d.]+)/), a=ua.match(/MizanShell\/([\d.]+)/);
    return w?{kind:'windows',name:'ویندوز',v:w[1]}:M.androidShell&&a?{kind:'android',name:'اندروید',v:a[1]==='1.1'?'1.1.0':a[1]}:null;
  };
  M.latestInstaller=(rows,kind)=>{
    if(!Array.isArray(rows))return null;
    const file=kind==='android'?'Mizan.apk':'Mizan-Setup.exe';
    const releases=rows.filter(r=>r&&!r.draft&&!r.prerelease&&typeof r.tag_name==='string'&&r.tag_name.startsWith(kind+'-')&&parse(r.tag_name.slice(kind.length+1))&&Array.isArray(r.assets)&&r.assets.some(a=>a?.name===file && a.state!=='open' && a.size!==0));
    const r=releases.sort((a,b)=>M.compareInstaller(b.tag_name.slice(kind.length+1),a.tag_name.slice(kind.length+1)))[0];
    return r?{v:r.tag_name.slice(kind.length+1),url:page+'/download/'+r.tag_name+'/'+file}:null;
  };
  let busy=false,result='',download='',found='';
  const stepsHtml=(n,url,v)=>`<p>نسخهٔ <bdi>${M.esc(v)}</bdi> از فایل نصبی ${M.esc(n.name)} آماده است؛ نسخهٔ نصب‌شدهٔ تو <bdi>${M.esc(n.v)}</bdi> است. به‌روزرسانی خودکار نیست و باید خودت فایل جدید را نصب کنی. نسخهٔ وب برنامه جداست و همیشه خودش به‌روز می‌شود.</p>
    <ol class="bullets"><li>دکمهٔ «کپی لینک» را بزن.</li><li>مرورگر ${n.kind==='android'?'گوشی':'کامپیوتر'} را باز کن، لینک را در نوار آدرس بچسبان و ورود بزن؛ دانلود شروع می‌شود.</li><li>فایل دانلودشده را باز کن و نصب کن؛ روی نسخهٔ قبلی نصب می‌شود.${n.kind==='android'?' اگر اندروید اجازهٔ نصب از «منبع ناشناس» خواست، برای همان مرورگر فقط یک بار اجازه بده.':' اگر ویندوز هشدار «SmartScreen» داد، «More info» و بعد «Run anyway» را بزن.'}</li></ol>
    <p class="hint">برای احتیاط، پیش از نصب از «تنظیمات ← حساب و داده» پشتیبان بگیر.</p>
    <button class="btn primary wide" data-copy-inst>کپی لینک</button><input class="input" dir="ltr" readonly aria-label="لینک دریافت" value="${M.esc(url)}">`;
  M.showInstaller=(n,url,v)=>M.sheet('نسخهٔ جدید فایل نصبی',stepsHtml(n,url,v),root=>{
    root.querySelector('[data-copy-inst]').addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(url);M.toast('لینک کپی شد ✓ حالا در مرورگر بچسبان.');}
      catch{root.querySelector('input').select();M.toast('لینک انتخاب شد؛ آن را کپی کن.');}
    });
  });
  M.copyInstaller=()=>{const n=native();if(download&&n)M.showInstaller(n,download,found);};
  M.installerCard=()=>{const n=native();return `<section class="card"><h3>نسخهٔ فایل نصبی</h3><p class="hint">${n?`${n.name} · نصب‌شده: <bdi>${M.esc(n.v)}</bdi>`:'در حال استفاده از نسخهٔ وب هستید.'} · به‌روزرسانی فایل نصبی جدا از نسخهٔ وب است.</p>${n?`<button class="btn wide" data-d="installer" ${busy?'disabled':''}>${busy?'در حال بررسی…':'بررسی نسخهٔ فایل نصبی'}</button><p class="hint" role="status">${M.esc(result)}</p>${download?`<button class="btn primary wide" data-d="installer-copy">راهنما و لینک دریافت</button>`:''}`:`<a class="btn wide" href="${page}" target="_blank" rel="noopener noreferrer">فایل‌های نصبی در GitHub</a>`}</section>`;};
  const lookup=async n=>{
    const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),10000);
    try{
      const response=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=100',{credentials:'omit',cache:'no-store',signal:ctl.signal});
      if(!response.ok)throw Error('GitHub');
      const latest=M.latestInstaller(await response.json(),n.kind);if(!latest)throw Error('release');
      const compare=M.compareInstaller(latest.v,n.v);if(compare===null)throw Error('version');
      return {...latest,compare};
    }finally{clearTimeout(timeout);}
  };
  M.checkInstaller=async()=>{
    const n=native();if(!n||busy)return;
    busy=true;result='';download='';M.render();
    try{
      const latest=await lookup(n);
      result=latest.compare>0?'نسخهٔ جدید '+latest.v+' آماده است.': 'فایل نصبی شما به‌روز است.';
      if(latest.compare>0){download=latest.url;found=latest.v;}
    }catch{result='بررسی ممکن نشد؛ اینترنت یا دسترسی به GitHub را بررسی کنید.';}
    finally{busy=false;if(M.view==='data')M.render();}
  };
  /** Installed apps never update themselves, so check quietly at most once a day and tell the person once per new version. */
  M.autoCheckInstaller=async()=>{
    const n=native();if(!n||busy||navigator.onLine===false)return;
    let last=0,told='';try{last=Number(localStorage.getItem('mizan-inst-check'))||0;told=localStorage.getItem('mizan-inst-told')||'';}catch{}
    if(Date.now()-last<20*3600*1000)return;
    try{
      const latest=await lookup(n);
      try{localStorage.setItem('mizan-inst-check',String(Date.now()));}catch{}
      if(latest.compare>0){
        download=latest.url;found=latest.v;result='نسخهٔ جدید '+latest.v+' آماده است.';
        if(told!==latest.v&&!M.overlayOpen?.()){try{localStorage.setItem('mizan-inst-told',latest.v);}catch{}M.showInstaller(n,latest.url,latest.v);}
      }
    }catch{}
  };
})();
/* MIZAN — health dashboard. No writes or personal data in the diagnostic request. */
(() => {
  let checked=null, running=false;
  const E=M.esc;
  const server=()=>{
    try {
      const raw=M.sync?.state?.()?.server || M.groupKit?.defaultServer?.() || location.origin;
      const u=new URL(raw);
      return /^https?:$/.test(u.protocol)?u.origin:null;
    } catch {return null;}
  };
  const time=ms=>ms?M.fmtDate(M.today(0,new Date(ms)),{year:true})+'، '+M.fa(new Date(ms).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})):'';
  const tile=(name,state,label,detail='')=>`<div class="health-tile ${state}"><h4><i aria-hidden="true"></i>${E(name)}</h4><strong>${E(label)}</strong>${detail?`<small>${E(detail)}</small>`:''}</div>`;
  M.healthRows=()=>{
    const online=navigator.onLine!==false, b=M.backend(), a=M.sync?.state?.(), cfg=M.state.config.settings;
    const current=checked?.server===server()?checked:null;
    const pending=a?Object.keys(a.dirty || {}).length:0, syncBusy=M.sync?.busy?.();
    const api=current?.health, fresh=online && current?.at && Date.now()-current.at<300000, checkedAt=current?.at?' · '+time(current.at):'';
    const rows=[
      tile('شبکه',online?'neutral':'bad',online?'دستگاه آفلاین نیست':'آفلاین',online?'وضعیت واقعی اتصال با آزمون سرور مشخص می‌شود.':'ثبت محلی همچنان در دسترس است.'),
      tile('سرور',running?'neutral':api?(fresh?'good':'neutral'):current?'bad':'neutral',running?'در حال بررسی…':api?(fresh?'پاسخ می‌دهد':'آخرین آزمون موفق'):current?'پاسخ تأیید نشد':'هنوز بررسی نشده',api?'آخرین آزمون'+checkedAt:current?'اینترنت، آدرس سرور یا بیدار شدن سرور را بررسی کنید'+checkedAt:'با دکمهٔ بررسی وضعیت، اتصال را بسنجید.'),
      tile('پایگاه‌داده',api?.ready && api?.db && api?.store==='postgres'?(fresh?'good':'neutral'):api?'warn':'neutral',!api?'نامشخص':!api.ready || !api.db?'آماده نیست':api.store==='memory'?'حافظهٔ موقت':api.store==='postgres'?'در دسترس':'نوع ذخیره نامشخص',api?.store==='memory'?'اطلاعات سرور ممکن است پس از راه‌اندازی مجدد از بین بروند.':'نتیجهٔ آخرین آزمون سرور؛ تضمین نگهداری همیشگی نیست.'),
      tile('ذخیرهٔ دستگاه',b==='none'||M.saveStatus.hasError()?'bad':b==='idb'?'good':'warn',b==='none'?'غیرفعال':M.saveStatus.hasError()?'خطای آخرین ذخیره':b==='idb'?'IndexedDB':'localStorage',M.saveStatus.lastSaved()?'آخرین ذخیرهٔ این نشست: '+time(M.saveStatus.lastSaved()):'داده‌ها روی همین دستگاه نگهداری می‌شوند؛ حذف داده‌های برنامه خطر از دست رفتن دارد.'),
      tile('حساب و همگام‌سازی',!a?'neutral':a.needLogin||a.error?'warn':syncBusy||pending||!a.last?'neutral':'good',!a?'فقط روی دستگاه':a.needLogin?'نیاز به ورود دوباره':a.error?'همگام‌سازی ناموفق':syncBusy?'در حال همگام‌سازی':pending?'در انتظار ارسال':a.last?'آخرین همگام‌سازی موفق':'هنوز همگام نشده',a?(a.last?'آخرین موفقیت: '+time(a.last)+' · ':'')+M.fa(pending)+' مورد در انتظار ارسال':'با ساخت حساب می‌توانید داده‌ها را رمزگذاری‌شده همگام کنید.'),
      tile('پشتیبان فایل',cfg.lastBackup?'neutral':'warn',cfg.lastBackup?M.fmtDate(cfg.lastBackup,{year:true}):'تاکنون ثبت نشده','تعداد روزهای موجود روی دستگاه: '+M.fa(Object.keys(M.state.days).length))
    ];
    let notification;
    if(M.localAlarms){
      const n=M.androidReminderStatus?.();
      const p=cfg.pt || {}, requested=[[cfg.remind?.on,'daily'],[p.adhan,'adhan'],[p.late,'late']].filter(([on])=>on);
      const muted=n && requested.some(([,k])=>!n[k]);
      notification=tile('اعلان اندروید',!n?'neutral':!n.enabled||!n.exact||muted?'warn':'good',!n?'وضعیت نامشخص':!n.enabled?'مجوز اعلان ندارد':muted?'یک نوع اعلان مسدود است':!n.exact?'زمان‌بندی دقیق غیرفعال':'مجوزهای لازم فعال','تحویل واقعی اعلان را از بخش یادآور آزمایش کنید؛ وضعیت بهینه‌سازی باتری قابل خواندن نیست.');
    } else if(M.desktop) notification=tile('اعلان ویندوز','neutral','از طریق نسخهٔ نصبی','برای یادآور پس‌زمینه، برنامه باید کنار ساعت باز باشد. اعلان آزمایشی در منوی آیکون میزان.');
    else {
      const perm=typeof Notification==='undefined'?'none':Notification.permission;
      const push=M.pushActive?.();
      notification=tile('اعلان مرورگر',perm==='denied'?'warn':perm==='granted'?'good':'neutral',perm==='granted'?'مجوز اعلان فعال':perm==='denied'?'اعلان مسدود':perm==='none'?'اعلان سیستم پشتیبانی نمی‌شود':'مجوز هنوز صادر نشده',push?'اشتراک اعلان واقعی ثبت شده؛ تحویل را آزمایش کنید.':M.pushSupported?.()?'اعلان واقعی ثبت نشده؛ یادآوری داخل برنامه ممکن است.':'یادآور داخل برنامه در دسترس است.');
    }
    rows.push(notification,tile('نسخهٔ برنامه',M.updatePending?'warn':'neutral',M.fa(M.VERSION),M.updatePending?'به‌روزرسانی آماده است.':'نسخهٔ نصب‌شده؛ برای مقایسه با نسخهٔ جدید از دکمهٔ به‌روزرسانی استفاده کنید.'));
    return rows.join('');
  };
  M.healthCard=()=>`<section class="card health-card"><div class="health-head"><div><h3>سلامت میزان</h3><p class="hint">وضعیت داده‌ها و امکانات روی این دستگاه</p></div><button type="button" class="btn primary" data-d="health-check" ${running?'disabled':''}>${running?'در حال بررسی…':'بررسی وضعیت'}</button></div><div class="health-grid" id="health-grid">${M.healthRows()}</div><div class="health-actions"><button class="btn" data-d="health-remind">تنظیمات یادآور</button><button class="btn" data-d="update">بررسی نسخه</button></div><p class="hint">آزمون سرور فقط با درخواست شما انجام می‌شود و هیچ اطلاعات شخصی ارسال نمی‌کند.</p></section>`;
  function draw(){
    const el=document.getElementById('health-grid');
    if(!el)return;
    const html=M.healthRows();
    if(el._healthHTML!==html){el.innerHTML=html;el._healthHTML=html;}
    const btn=document.querySelector('[data-d="health-check"]');
    if(btn){btn.disabled=running;btn.textContent=running?'در حال بررسی…':'بررسی وضعیت';}
  }
  M.healthCheck=async()=>{
    if(running)return;
    const srv=server();
    running=true;draw();
    let ctl,timer;
    try{
      if(!srv||navigator.onLine===false)throw Error('offline');
      ctl=new AbortController();timer=setTimeout(()=>ctl.abort(),12000);
      const response=await fetch(srv+'/api/health',{cache:'no-store',credentials:'omit',signal:ctl.signal,redirect:'error'});
      if(!response.ok)throw Error('http');
      const h=await response.json();
      if(h?.ok!==true||typeof h.ready!=='boolean'||typeof h.db!=='boolean')throw Error('invalid');
      checked={server:srv,at:Date.now(),health:{ready:h.ready,db:h.db,store:h.store}};
    }catch{checked={server:srv,at:Date.now(),health:null};}
    finally{clearTimeout(timer);running=false;draw();}
  };
  setInterval(()=>{if(M.view==='data'&&!document.hidden)draw();},2000);
  addEventListener('online',draw);addEventListener('offline',draw);
})();
/* MIZAN — fasting journal. Civil-date records, independent of daily habit scores. */
(() => {
  const ID='_fast', kinds={qada:'روزهٔ قضا',optional:'روزهٔ مستحبی',obligatory:'روزهٔ واجب'};
  let date='';
  const get=()=>M.state.config.settings.fasting||{};
  M.fastingSummary=()=>{
    const f=get(), days=Object.entries(M.state.days).map(([d])=>[d,M.value(d,ID)]).filter(([d,v])=>Object.hasOwn(kinds,v)).sort((a,b)=>b[0].localeCompare(a[0]));
    const count=k=>days.filter(([d,v])=>v===k).length;
    const completed=days.filter(([d,v])=>v==='qada' && d<=M.today(0) && (!f.since || d>=f.since)).length;
    return {days,qada:count('qada'),optional:count('optional'),obligatory:count('obligatory'),remaining:Number.isSafeInteger(f.owed)&&f.owed>=0?Math.max(0,f.owed+(f.credit===1?1:0)-completed):null};
  };
  M.fastingItems=()=>M.mod('prayer')?Object.entries(kinds).map(([k,name])=>({id:'_fast_'+k,name,type:'counter',unit:'روز',fasting:k})): [];
  M.groupValue=(d,i)=>i.fasting ? (M.value(d,ID)===i.fasting?1:undefined):M.value(d,i.id);
  let cal='hijri';
  try{cal=localStorage.getItem('mizan-fast-cal')==='jalali'?'jalali':'hijri';}catch{}
  M.renderFasting=root=>{
    const today=M.today(0), summary=M.fastingSummary(); if(!date || date>today)date=today;
    const v=M.value(date,ID), other=cal==='hijri'?'jalali':'hijri';
    root.innerHTML=`<div class="tools-page fasting-page"><header class="page-head"><div><h1>روزه‌ها</h1><p>ثبت شخصی روزه‌های گرفته‌شده</p></div></header>
      <section class="card"><h3>روزهٔ قضا باقی‌مانده</h3><div class="prayer-count">${summary.remaining===null?'—':M.num(summary.remaining)}</div><button class="btn wide" data-fast="owed">تنظیم تعداد روزهٔ قضا باقی‌مانده</button><p class="hint">تعداد بدهی از امروز محاسبه می‌شود؛ ثبت‌های پیشین محفوظ می‌مانند.</p></section>
      <section class="card"><h3>ثبت روزه</h3>
      <div class="tabs" role="group" aria-label="تقویم"><button class="${cal==='hijri'?'on':''}" aria-pressed="${cal==='hijri'}" data-fast-cal="hijri">قمری</button><button class="${cal==='jalali'?'on':''}" aria-pressed="${cal==='jalali'}" data-fast-cal="jalali">شمسی</button></div>
      ${M.datePicker({cal,value:date,max:today,label:'تاریخ روزه',id:'dp-fast'})}
      <div class="row fasting-choices">${Object.entries(kinds).map(([k,n])=>`<button class="btn ${v===k?'primary':''}" aria-pressed="${v===k}" data-fast="${k}">${n}</button>`).join('')}</div>
      ${v?`<button class="btn wide" data-fast="clear">پاک کردن ثبت این روز</button>`:''}</section>
      <section class="card"><h3>سابقهٔ روزه‌ها</h3><div class="pt-grid">${Object.entries(kinds).map(([k,n])=>`<span><small>${n}</small><b>${M.num(summary[k])}</b></span>`).join('')}</div>
      ${summary.days.length?`<div class="fasting-history">${summary.days.map(([d,k])=>`<button class="row btn wide" data-fast="date" data-date="${d}"><span>${M.fmtCal(d,cal,{year:true})}</span><b>${kinds[k]}</b></button>`).join('')}</div>`:'<p class="hint">هنوز روزه‌ای ثبت نشده است.</p>'}
      <p class="hint">آمار خصوصی است. در تنظیمات هر گروه معنوی می‌توانید فقط تعداد روزه‌های دلخواه را به اشتراک بگذارید.</p></section></div>`;
  };
  M.fastingEvents={
    change(e){
      const r=M.dpChange(e); if(!r||!r.value)return;
      date=r.value;M.render();
      document.querySelector('#view [data-dp-part="'+(e.target.dataset?.dpPart||'d')+'"]')?.focus?.(); // keep the keyboard where it was
    },
    async click(e){
      const c=e.target.closest('[data-fast-cal]');
      if(c){cal=c.dataset.fastCal==='jalali'?'jalali':'hijri';try{localStorage.setItem('mizan-fast-cal',cal);}catch{}M.render();document.querySelector('[data-fast-cal="'+cal+'"]')?.focus?.();return;}
      const b=e.target.closest('[data-fast]');if(!b)return;const k=b.dataset.fast;
      if((k==='clear'||Object.hasOwn(kinds,k)) && date>M.today(0))return M.toast('تاریخ معتبر تا امروز را انتخاب کنید.');
      if(k==='owed'){M.prompt('از امروز چند روز روزهٔ قضا باقی مانده؟',String(M.fastingSummary().remaining??0),async text=>{const n=M.parseNum(text);if(!Number.isSafeInteger(n)||n<0)return M.toast('عدد صحیح و نامنفی بنویسید.');M.state.config.settings.fasting={updated:Date.now(),owed:n,since:M.today(0),credit:M.value(M.today(0),ID)==='qada'?1:0};await M.saveConfig();M.render();});}
      else if(k==='date'){date=b.dataset.date;M.render();}
      else if(k==='clear'||Object.hasOwn(kinds,k)){await M.setValue(date,ID,k==='clear'?undefined:k);M.render();}
    }
  };
})();
/* MIZAN — feedback: critiques and suggestions go to the server owner. Messages are queued on this device until they are sent;
 * only the text, the kind, an optional contact, the app version and the device type travel. The owner reads them in «مدیر سرور». */
(() => {
  const E = M.esc, KEY = 'mizan-fb', KINDS = { suggestion: 'پیشنهاد', critique: 'انتقاد', bug: 'گزارش باگ', other: 'سایر' };
  const LABEL = { failed: 'ارسال نشد', queued: 'در انتظار ارسال', new: 'ارسال شد', seen: 'دیده شد', done: 'انجام شد' };
  const load = () => { try { const l = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
  function save(list) {
    let delivered = 0;
    const kept = list.filter(m => !m.sent || ++delivered <= 50);
    try { localStorage.setItem(KEY, JSON.stringify(kept)); return true; }
    catch { M.toast?.('پیام ذخیره نشد. فضای خالی دستگاه را بررسی کن.'); return false; }
  }
  const dev = () => M.desktop ? 'windows' : M.androidShell ? 'android' : 'web';
  const newId = () => { const a = new Uint8Array(8); globalThis.crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, '0')).join(''); };
  let busy = false, retry = 0;
  function retryLater() {
    if (!retry && navigator.onLine !== false) retry = globalThis.setTimeout?.(() => { retry = 0; flush(); }, 65000);
  }
  async function flush() {
    if (busy || navigator.onLine === false) return;
    busy = true;
    try {
      while (navigator.onLine !== false) {
        const m = load().reverse().find(row => !row.sent && row.status !== 'failed');
        if (!m) break;
        const r = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ id: m.id, kind: m.kind, text: m.text, contact: m.contact, ver: M.VERSION, dev: dev() }) });
        if (!r.ok && r.status !== 400) { retryLater(); break; }
        if (r.ok) {
          const receipt = await r.json();
          if (!receipt.ok || receipt.id !== m.id) { retryLater(); break; }
        }
        const list = load(), current = list.find(row => row.id === m.id);
        if (!current || current.sent) continue;
        current.sent = r.ok;
        current.status = r.ok ? 'new' : 'failed';
        if (!save(list)) break;
        const ul = globalThis.document?.querySelector?.('.fb-list');
        if (ul) ul.innerHTML = rows();
      }
    } catch { retryLater(); } finally { busy = false; }
  }
  async function refreshStatus() {
    const ids = load().filter(x => x.sent && x.status !== 'done').map(x => x.id).slice(0, 30);
    if (!ids.length || navigator.onLine === false) return;
    try {
      const r = await fetch('/api/feedback/status?ids=' + ids.join(',')); if (!r.ok) return;
      const st = (await r.json()).status || {}, list = load();
      list.forEach(x => { if (st[x.id]) x.status = st[x.id]; });
      save(list);
    } catch {}
  }
  const rows = () => load().map(m => `<li class="adm-m"><span>${E(KINDS[m.kind] || 'سایر')} · <small class="na">${E(m.when || '')}</small><br>${E(m.text.slice(0, 120))}${m.text.length > 120 ? '…' : ''}</span>
    <small class="na">${LABEL[m.sent ? (m.status || 'new') : m.status === 'failed' ? 'failed' : 'queued']}</small>
    ${!m.sent && m.status === 'failed' ? `<button type="button" class="btn small" data-fb-edit="${E(m.id)}">اصلاح و ارسال دوباره</button>` : ''}</li>`).join('');
  function open() {
    M.sheet('انتقادات و پیشنهادات', `<form class="form fb-form">
      <label class="field"><span>نوع پیام</span><select class="input" name="kind">${Object.entries(KINDS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
      <label class="field"><span>متن پیام</span><textarea class="input" name="text" rows="5" maxlength="2000" required></textarea></label>
      <label class="field"><span>راه تماس برای پاسخ (اختیاری)</span><input class="input" name="contact" maxlength="100" autocomplete="off" placeholder="مثلاً نام کاربری یا شماره"></label>
      <p class="hint">فقط متن، نوع پیام، راه تماس (اگر بنویسی)، نسخهٔ اپ و نوع دستگاه فرستاده می‌شود. بدون اینترنت هم می‌توانی بنویسی؛ بعداً خودش ارسال می‌شود.</p>
      <button class="btn primary">ارسال</button></form>
      <h3 class="sub">پیام‌های من</h3><ul class="history fb-list">${rows() || '<li class="na">هنوز پیامی نفرستاده‌ای.</li>'}</ul>`, (root, close) => {
      refreshStatus().then(() => { const ul = root.querySelector('.fb-list'); if (ul && load().length) ul.innerHTML = rows(); });
      const form = root.querySelector('form');
      let editing = null;
      root.querySelector('.fb-list')?.addEventListener('click', e => {
        const id = e.target.closest('[data-fb-edit]')?.dataset.fbEdit;
        const m = id && load().find(x => x.id === id && x.status === 'failed');
        if (!m) return;
        editing = m.id;
        form.kind.value = m.kind; form.text.value = m.text; form.contact.value = m.contact || '';
        form.text.focus();
      });
      form.onsubmit = e => {
        e.preventDefault();
        const f = e.target, text = f.text.value.trim(); if (!text) return;
        const list = load().filter(m => !editing || m.id !== editing || m.status !== 'failed');
        list.unshift({ id: newId(), kind: f.kind.value, text, contact: f.contact.value.trim(), when: M.fmtDate(M.todayKey(), { year: true }), sent: false });
        if (!save(list)) return;
        document.activeElement?.blur?.(); close();
        M.toast?.('پیام در صف ارسال قرار گرفت. ممنون از نظرت 🙏'); flush();
      };
    }, { dialog: true });
  }
  const G = typeof globalThis !== 'undefined' ? globalThis : {};
  G.document?.addEventListener?.('click', e => { if (e.target.closest?.('[data-fb-open]')) open(); });
  G.addEventListener?.('online', flush);
  G.setTimeout?.(() => { flush().then(refreshStatus); }, 4000);
  M.fbOpen = open;

  /** Owner side: inside «مدیر سرور». */
  const WHEN = iso => iso ? M.fmtDate(M.today(0, new Date(iso)), { year: true }) : '';
  M.fbAdmin = async (srv, key, box) => {
    const call = (method, body) => M.groupKit.api(srv, '/api/admin/feedback', { method, body: { key, ...(body || {}) } });
    let items = (await call('GET')).items;
    const paint = () => {
      box.innerHTML = `<h3 class="sub">انتقادات و پیشنهادات <small class="na">(${M.fa(items.length)} پیام · ${M.fa(items.filter(x => x.status === 'new').length)} جدید)</small></h3>` +
        (items.map(x => `<div class="adm"><p><b>${E(KINDS[x.kind] || 'سایر')}</b> <small class="na">${WHEN(x.at)} · ${E(x.dev || '')} ${E(x.ver || '')} · ${LABEL[x.status] || ''}</small></p>
          <p>${E(x.text)}</p>${x.contact ? `<p class="hint">تماس: <bdi>${E(x.contact)}</bdi></p>` : ''}
          <span class="row"><button class="btn small" data-fb-st="seen" data-id="${E(x.id)}">دیدم</button><button class="btn small" data-fb-st="done" data-id="${E(x.id)}">انجام شد</button><button class="btn small danger" data-fb-del="${E(x.id)}">حذف</button></span></div>`).join('') || '<p class="hint">پیامی نیست.</p>');
    };
    paint();
    box.addEventListener('click', async e => {
      const st = e.target.closest('[data-fb-st]'), del = e.target.closest('[data-fb-del]');
      try {
        if (st) { await call('PUT', { id: st.dataset.id, status: st.dataset.fbSt }); items.find(x => x.id === st.dataset.id).status = st.dataset.fbSt; paint(); }
        if (del && await M.confirm('حذف پیام', 'این پیام برای همیشه حذف شود؟')) { await call('DELETE', { id: del.dataset.fbDel }); items = items.filter(x => x.id !== del.dataset.fbDel); paint(); }
      } catch (err) { M.toast?.(err.message || 'انجام نشد.'); }
    });
  };
})();
/* MIZAN — admin devices: who may open «مدیر سرور» without the key. The primary device approves or removes the others. */
(() => {
  const E = M.esc, ago = t => t ? M.fmtDate(M.today(0, new Date(t)), { year: true }) : '';
  M.adminDevices = async (srv, key, box, forget) => {
    const call = (method, path, body) => M.groupKit.api(srv, path, { method, body: { key, ...(body || {}) } });
    let info;
    const paint = () => {
      const { devices, me } = info;
      box.innerHTML = `<h3 class="sub">دستگاه‌های مدیر <small class="na">${me.primary ? '(این دستگاه مدیر اصلی است)' : ''}</small></h3>` +
        devices.map(d => `<div class="adm"><div class="row"><span><b>${E(d.label)}</b>${d.primary ? ' <small class="na">(مدیر اصلی)</small>' : ''}${d.self ? ' <small class="na">(همین دستگاه)</small>' : ''}<br><small class="na">${d.approved ? 'آخرین ورود: ' + ago(d.seen) : 'منتظر تأیید · ' + ago(d.at)}</small></span>
          ${me.primary && !d.primary ? `<span class="row">${d.approved ? '' : `<button class="btn small primary" data-dv-ok="${E(d.id)}">تأیید</button>`}<button class="btn small danger" data-dv-del="${E(d.id)}">${d.approved ? 'حذف' : 'رد'}</button></span>` : ''}</div></div>`).join('') +
        `<button class="btn small" data-dv-out>خروج این دستگاه از مدیریت</button>`;
    };
    try { info = await call('GET', '/api/admin/devices'); } catch { return; }
    paint();
    box.addEventListener('click', async e => {
      const ok = e.target.closest('[data-dv-ok]'), del = e.target.closest('[data-dv-del]');
      try {
        if (e.target.closest('[data-dv-out]')) { forget(); M.toast('از مدیریت خارج شدی؛ دفعهٔ بعد باید دوباره وارد شوی.'); return; }
        if (ok) { await call('PUT', '/api/admin/device', { id: ok.dataset.dvOk }); M.toast('دستگاه تأیید شد.'); }
        else if (del && await M.confirm('حذف دستگاه', 'این دستگاه دیگر به مدیریت دسترسی نخواهد داشت.', 'حذف')) { await call('DELETE', '/api/admin/device', { id: del.dataset.dvDel }); }
        else return;
        info = await call('GET', '/api/admin/devices'); paint();
      } catch (err) { M.toast(err.message || 'انجام نشد.'); }
    });
  };
})();
/* MIZAN — reader auto-scroll: hands-free scrolling for the Quran and dua readers. The reader sets the speed once; any touch, wheel or key
 * press pauses it (so a reciter can stop at a line, recite a eulogy, then press «ادامه»). It never moves the saved reading position by itself:
 * the readers already remember the band that is on screen when scrolling stops. */
(() => {
  const KEY = 'mizan-autoscroll', G = typeof globalThis !== 'undefined' ? globalThis : {};
  const MAXS = 20, DEF = 16;
  const speedOf = s => 3 * Math.pow(50, (s - 1) / (MAXS - 1)); // px per second for speed 1..20: 3 (very slow) up to 150, smooth steps
  const fromOld = s => Math.min(MAXS, Math.max(1, Math.round(1 + (MAXS - 1) * Math.log((10 + s * 14) / 3) / Math.log(50)))); // the old 1..10 scale, same real speed
  const load = () => {
    try {
      const o = JSON.parse(localStorage.getItem(KEY) || '{}'), s = Number(o.speed);
      if (o.v === 2) return s >= 1 && s <= MAXS ? Math.round(s) : DEF;
      return s >= 1 && s <= 10 ? fromOld(Math.round(s)) : DEF;
    } catch { return DEF; }
  };
  let bar = null, run = false, raf = 0, last = 0, pos = 0, speed = DEF, lock = null;
  const inReader = () => !!document.querySelector('.q-reader');
  const sync = () => {
    if (!bar) return;
    const b = bar.querySelector('[data-as-go]');
    b.textContent = run ? '⏸ مکث' : '▶ ادامه'; b.setAttribute('aria-pressed', run ? 'true' : 'false');
    bar.querySelector('[data-as-val]').textContent = M.fa(speed);
    bar.querySelector('input').value = speed;
    bar.classList.toggle('on', run);
  };
  async function wake(on) {
    try { if (on) lock = await navigator.wakeLock?.request?.('screen'); else { await lock?.release?.(); lock = null; } } catch { lock = null; }
  }
  function tick(t) {
    if (!run) return;
    if (!inReader()) return stop();
    // keep the exact (fractional) position ourselves: browsers round small scroll steps, so asking «did the page move?» is not a safe end test
    pos += (t - (last || t)) / 1000 * speedOf(speed); last = t;
    window.scrollTo(0, pos);
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) { pause(); M.toast?.('به آخر متن رسیدی.'); return; }
    raf = requestAnimationFrame(tick);
  }
  function play() { if (run) return; run = true; last = 0; pos = window.scrollY; wake(true); raf = requestAnimationFrame(tick); sync(); }
  function pause() { if (!run) return; run = false; cancelAnimationFrame(raf); wake(false); sync(); }
  function stop() { pause(); bar?.remove(); bar = null; }
  function show() {
    if (bar) return;
    speed = load();
    bar = document.createElement('div'); bar.className = 'as-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'پیمایش خودکار');
    bar.innerHTML = `<button type="button" class="btn primary" data-as-go aria-pressed="false">▶ ادامه</button>
      <label class="as-sp"><span>سرعت <b data-as-val></b></span><input type="range" min="1" max="20" step="1" aria-label="سرعت پیمایش خودکار"></label>
      <button type="button" class="btn ghost" data-as-x aria-label="بستن پیمایش خودکار">✕</button>`;
    document.body.appendChild(bar);
    bar.querySelector('[data-as-go]').onclick = () => run ? pause() : play();
    bar.querySelector('[data-as-x]').onclick = stop;
    bar.querySelector('input').oninput = e => { speed = +e.target.value; try { localStorage.setItem(KEY, JSON.stringify({ speed, v: 2 })); } catch {} sync(); };
    sync(); play();
  }
  // the person's own scrolling or keys always win: pause, never fight them
  const user = e => { if (run && !(e.target.closest?.('.as-bar'))) pause(); };
  G.addEventListener?.('pointerdown', user, { passive: true, capture: true });
  G.addEventListener?.('touchstart', user, { passive: true, capture: true });
  G.addEventListener?.('wheel', user, { passive: true });
  G.addEventListener?.('touchmove', user, { passive: true });
  G.addEventListener?.('keydown', e => { if (run && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key) && !e.target.closest?.('.as-bar')) pause(); });
  G.document?.addEventListener?.('visibilitychange', () => { if (G.document.hidden) pause(); });
  G.document?.addEventListener?.('click', e => { if (e.target.closest?.('[data-autoscroll]')) bar ? stop() : show(); });
  M.autoScroll = { show, stop, pause, play, speedOf, state: () => ({ run, speed }) };
})();
/* MIZAN — daily money (income / expenses) and to-do list: simple tools for the general mode. Data lives in settings, so it saves, backs up and syncs like the rest. */
(() => {
  const E = M.esc, S = () => M.state.config.settings;
  const money = () => (S().money ||= { tx: [] });
  const todo = () => (S().todo ||= { items: [] });
  const save = () => { M.saveConfig?.(); M.render?.(); };
  const fmt = n => M.fa(Math.round(n).toLocaleString('en-US')).replace(/,/g, '٬');
  function amount(value) {
    const raw = String(value).trim().replace(/٬/g, ',');
    if (!/^(?:[0-9۰-۹٠-٩]+|[0-9۰-۹٠-٩]{1,3}(?:,[0-9۰-۹٠-٩]{3})+)$/.test(raw)) return null;
    const n = Number(M.en(raw));
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  function removeRows(list, field, match) {
    const now = Date.now();
    list[field] = list[field].filter(row => {
      if (!match(row)) return true;
      (list.removed ||= {})[row.id] = Math.max(now, row.updated || 0);
      return false;
    });
    save();
  }
  const CATS = { out: ['خوراک', 'رفت‌وآمد', 'قبض و اجاره', 'خرید', 'سلامت', 'تفریح', 'سایر'], in: ['حقوق', 'هدیه', 'سایر'] };
  M.MONEY_CATS = CATS;
  M.moneySum = (list) => list.reduce((r, t) => (t.k === 'in' ? r.in += t.a : r.out += t.a, r), { in: 0, out: 0 });
  let day = null, kind = 'out';

  M.renderMoney = root => {
    const d = day || M.todayKey();
    const { jy, jm } = M.toJalali(d);
    const start = M.fromJalali(jy, jm, 1), end = M.addDays(start, M.jMonthLength(jy, jm));
    const all = money().tx, today = all.filter(t => t.d === d), mo = all.filter(t => t.d >= start && t.d < end);
    const a = M.moneySum(today), b = M.moneySum(mo);
    root.innerHTML = `<div class="money">
      <header class="page-head"><div><h1>دخل و خرج روزانه</h1><p>${M.fmtDate(d, { weekday: true })}</p></div></header>
      <div class="row day-nav"><button class="btn" data-mn="prev" aria-label="روز قبل">${M.icon('right')}</button><button class="btn" data-mn="today">امروز</button><button class="btn" data-mn="next" aria-label="روز بعد">${M.icon('left')}</button></div>
      <section class="card"><h3>ثبت تازه</h3>
        <div class="chips" role="group" aria-label="نوع"><button data-mn="kind" data-k="out" class="${kind === 'out' ? 'on' : ''}" aria-pressed="${kind === 'out'}">خرج</button><button data-mn="kind" data-k="in" class="${kind === 'in' ? 'on' : ''}" aria-pressed="${kind === 'in'}">دخل</button></div>
        <form data-mn-form>
          <label class="field"><span>مبلغ (تومان)</span><input class="input" name="a" inputmode="numeric" autocomplete="off" required></label>
          <label class="field"><span>دسته</span><select class="input" name="c">${CATS[kind].map(c => `<option>${c}</option>`).join('')}</select></label>
          <label class="field"><span>توضیح (اختیاری)</span><input class="input" name="n" maxlength="80"></label>
          <button class="btn primary wide" type="submit">افزودن</button></form></section>
      <section class="card"><h3>جمع این روز</h3>
        <p>دخل ${fmt(a.in)} · خرج ${fmt(a.out)} · مانده <b>${fmt(a.in - a.out)}</b> تومان</p>
        ${today.length ? `<ul class="history">${today.map(t => `<li><span>${t.k === 'in' ? '＋' : '−'} ${fmt(t.a)} · ${E(t.c)}${t.n ? ' · ' + E(t.n) : ''}</span><button class="btn danger" data-mn="del" data-id="${t.id}" aria-label="حذف">حذف</button></li>`).join('')}</ul>` : '<p class="hint">برای این روز چیزی ثبت نشده است.</p>'}</section>
      <section class="card"><h3>جمع این ماه · ${M.MONTHS[jm-1]} ${M.fa(jy)}</h3><p>دخل ${fmt(b.in)} · خرج ${fmt(b.out)} · مانده <b>${fmt(b.in - b.out)}</b> تومان</p></section></div>`;
  };
  M.moneyEvents = {
    click(e) {
      const b = e.target.closest('[data-mn]'); if (!b) return;
      const a = b.dataset.mn;
      if (a === 'kind') { kind = b.dataset.k; M.render(); }
      else if (a === 'prev' || a === 'next' || a === 'today') {
        const now = M.todayKey();
        const selected = a === 'today' ? now : M.addDays(day || now, a === 'prev' ? -1 : 1);
        day = selected === now ? null : selected;
        M.render();
      } else if (a === 'del') removeRows(money(), 'tx', t => t.id === b.dataset.id);
    },
    submit(e) {
      const f = e.target.closest?.('[data-mn-form]') || e.target; if (!f?.a) return;
      e.preventDefault();
      const a = amount(f.a.value);
      if (!a) { M.toast?.('مبلغ را به تومان با عدد صحیح و مثبت وارد کن.'); return; }
      money().tx.push({ id: M.uid('m'), updated: Date.now(), d: day || M.todayKey(), k: kind, a, c: f.c.value, n: f.n.value.trim().slice(0, 80) });
      M.toast?.('ثبت شد ✓'); save();
    }
  };

  M.renderTodo = root => {
    const L = todo().items, open = L.filter(t => !t.done), done = L.filter(t => t.done);
    const row = t => `<li class="todo-row ${t.done ? 'done' : ''}"><label class="check"><input type="checkbox" data-td="tick" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="todo-text">${E(t.t)}</span></label><button class="btn danger" data-td="del" data-id="${t.id}" aria-label="حذف">حذف</button></li>`;
    root.innerHTML = `<div class="todo">
      <header class="page-head"><div><h1>کارهای روزانه</h1><p>${M.fa(open.length)} کار باقی مانده</p></div></header>
      <form class="row" data-td-form><input class="input" name="t" maxlength="120" placeholder="کار تازه…" aria-label="کار تازه" autocomplete="off"><button class="btn primary" type="submit">افزودن</button></form>
      <section class="card">${L.length ? `<ul class="history">${open.map(row).join('')}${done.map(row).join('')}</ul>` : '<p class="hint">هنوز کاری ننوشته‌ای.</p>'}
        ${done.length ? '<button class="btn wide" data-td="clear">پاک کردن انجام‌شده‌ها</button>' : ''}</section></div>`;
  };
  M.todoEvents = {
    click(e) {
      const b = e.target.closest('[data-td]'); if (!b || b.type === 'checkbox') return;
      if (b.dataset.td === 'del') removeRows(todo(), 'items', t => t.id === b.dataset.id);
      else if (b.dataset.td === 'clear') removeRows(todo(), 'items', t => t.done);
    },
    change(e) {
      const c = e.target.closest?.('[data-td="tick"]'); if (!c) return;
      const t = todo().items.find(x => x.id === c.dataset.id); if (t) { t.done = c.checked; t.updated = Math.max(Date.now(), (t.updated || 0) + 1); save(); }
    },
    submit(e) {
      const f = e.target.closest?.('[data-td-form]') || e.target; if (!f?.t) return;
      e.preventDefault();
      const t = f.t.value.trim(); if (!t) return;
      todo().items.unshift({ id: M.uid('t'), updated: Date.now(), t: t.slice(0, 120), done: false }); save();
      setTimeout(() => M.$?.('[data-td-form] input')?.focus(), 0);
    }
  };
})();
/* MIZAN — deeds of the month: the usual recommended acts of each Hijri month as a tick list. Ticks live in settings.monthDeeds (per month), so they back up and sync like the rest. */
(() => {
  const E = M.esc, S = () => M.state.config.settings;
  const ticks = () => (S().monthDeeds ||= {});
  const DEEDS = {
    1: [['dua1', 'دعای اول ماه'], ['ashura', 'زیارت عاشورا', 10], ['aza', 'شرکت در عزاداری سیدالشهدا (ع)'], ['sadaqa', 'صدقه']],
    2: [['dua1', 'دعای اول ماه'], ['arbaeen', 'زیارت اربعین', 20], ['sadaqa', 'صدقه به نیت دفع بلا'], ['aza', 'یاد و عزاداری اهل بیت (ع)']],
    3: [['salawat', 'صلوات بر پیامبر (ص) و آل ایشان'], ['milad', 'جشن و دید و بازدید در میلاد پیامبر (ص)', 17], ['sadaqa', 'صدقه و نیکی به نزدیکان'], ['ziyarat', 'زیارت پیامبر اکرم (ص)']],
    4: [['askari', 'زیارت امام حسن عسکری (ع)', 8], ['salawat', 'صلوات بر پیامبر (ص) و آل ایشان'], ['sadaqa', 'صدقه']],
    5: [['zaynab', 'زیارت حضرت زینب (س)', 5], ['salawat', 'صلوات بر پیامبر (ص) و آل ایشان'], ['sadaqa', 'صدقه']],
    6: [['zahra', 'زیارت حضرت زهرا (س)', 20], ['tasbih', 'تسبیح حضرت زهرا (س) پس از هر نماز'], ['sadaqa', 'صدقه']],
    7: [['fast', 'روزهٔ مستحبی (هر مقدار که می‌توانی)'], ['istighfar', 'استغفار (۷۰ بار «استغفر الله و أتوب إلیه»)'], ['bayz', 'روزهٔ ایام‌البیض', 13], ['ali', 'زیارت امیرالمؤمنین (ع) و دعای ولادت', 13], ['umdawud', 'دعای ام‌داود', 15], ['ghusl', 'غسل و شب‌زنده‌داری شب مبعث', 26], ['mab', 'روزهٔ روز مبعث', 27], ['dua', 'دعای «یا مَن أرجوه لکل خیر»']],
    8: [['fast', 'روزهٔ مستحبی (هر مقدار که می‌توانی)'], ['istighfar', 'استغفار (۷۰ بار هر روز)'], ['shaban', 'مناجات شعبانیه'], ['salawat', 'صلوات شعبانیه'], ['nim', 'احیای شب نیمهٔ شعبان و زیارت امام حسین (ع)', 15]],
    9: [['fast', 'روزه'], ['quran', 'ختم قرآن (چند صفحه در روز)'], ['iftitah', 'دعای افتتاح (شب‌ها)'], ['abuhamza', 'دعای ابوحمزه ثمالی (سحرها)'], ['qadr19', 'احیای شب نوزدهم', 19], ['qadr21', 'احیای شب بیست‌ویکم', 21], ['qadr23', 'احیای شب بیست‌وسوم', 23], ['fitra', 'پرداخت فطریه (پایان ماه)', 29]],
    10: [['fitra', 'پرداخت زکات فطره'], ['eid', 'نماز عید فطر و دعای عید', 1], ['graves', 'زیارت اهل قبور و طلب آمرزش برای درگذشتگان'], ['sadaqa', 'صدقه']],
    11: [['fast', 'روزه (پنجشنبهٔ اول، چهارشنبهٔ میانه، پنجشنبهٔ آخر)'], ['reza', 'زیارت امام رضا (ع)', 11], ['sadaqa', 'صدقه'], ['salawat', 'صلوات بر پیامبر (ص) و آل ایشان']],
    12: [['fast', 'روزه (۱ تا ۸ ذی‌الحجه)'], ['arafa', 'روزه و دعای عرفه', 9], ['qurban', 'نماز عید قربان و قربانی', 10], ['ghadir', 'غسل و زیارت امیرالمؤمنین (ع) در عید غدیر', 18], ['sadaqa', 'صدقه']]
  };
  let shift = 0;                                              // months away from the current one
  const key = h => h.hy + '-' + h.hm;
  const viewed = () => { const h = M.toHijri(M.todayKey()); let m = h.hm - 1 + shift; return { hy: h.hy + Math.floor(m / 12), hm: ((m % 12) + 12) % 12 + 1, hd: h.hd }; };
  M.deedsOf = hm => (DEEDS[hm] || []).map(([id, t, d]) => ({ id, t, d: d || 0 }));
  M.deedsProgress = (h = M.toHijri(M.todayKey())) => { const L = M.deedsOf(h.hm), got = ticks()[key(h)] || {}; return { done: L.filter(x => got[x.id]).length, total: L.length }; };

  M.renderDeeds = root => {
    const now = M.toHijri(M.todayKey()), h = viewed(), cur = shift === 0, got = ticks()[key(h)] || {};
    const L = M.deedsOf(h.hm), done = L.filter(x => got[x.id]).length;
    const pct = L.length ? Math.round(done * 100 / L.length) : 0;
    const row = x => {
      const hint = x.d ? (cur && x.d === now.hd ? '<span class="chip">امروز</span>' : cur && x.d > now.hd ? `<span class="chip">${M.fa(x.d)}ام</span>` : `<span class="hint">${M.fa(x.d)}ام</span>`) : '';
      return `<li class="todo-row ${got[x.id] ? 'done' : ''}"><label class="check"><input type="checkbox" data-dd="tick" data-id="${x.id}" ${got[x.id] ? 'checked' : ''}><span class="todo-text">${E(x.t)}</span></label>${hint}</li>`;
    };
    const order = [...L].sort((a, b) => (a.d || 99) - (b.d || 99));
    root.innerHTML = `<div class="todo deeds">
      <header class="page-head"><div><h1>اعمال ماه ${E(M.HIJRI_MONTHS[h.hm - 1])}</h1><p>${M.fa(done)} از ${M.fa(L.length)} انجام شد · سال ${M.fa(h.hy)}</p></div></header>
      <div class="row"><button class="btn small" data-dd="prev" aria-label="ماه قبل">${M.icon('right')} ماه قبل</button>${cur ? '' : '<button class="btn small" data-dd="now">این ماه</button>'}<button class="btn small" data-dd="next" aria-label="ماه بعد">ماه بعد ${M.icon('left')}</button></div>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="پیشرفت اعمال ماه"><i style="width:${pct}%"></i></div>
      <section class="card"><ul class="history">${order.map(row).join('')}</ul></section>
      <p class="hint">برگرفته از اعمال رایج مفاتیح‌الجنان و منابع معروف؛ همه مستحب‌اند. برای جزئیات و فتوا به مرجع خودت مراجعه کن. تیک‌ها فقط برای خودت است.</p></div>`;
  };
  M.deedsEvents = {
    click(e) {
      const b = e.target.closest('[data-dd]'); if (!b || b.type === 'checkbox') return;
      shift = b.dataset.dd === 'prev' ? shift - 1 : b.dataset.dd === 'next' ? shift + 1 : 0;
      M.render();
    },
    change(e) {
      const c = e.target.closest?.('[data-dd="tick"]'); if (!c) return;
      const k = key(viewed()), m = (ticks()[k] ||= {});
      if (c.checked) m[c.dataset.id] = true; else delete m[c.dataset.id];
      if (!Object.keys(m).length) delete ticks()[k];
      M.saveConfig?.(); M.render?.();
    }
  };
  M.deedsLeave = () => { shift = 0; };
})();
/* MIZAN — milestones: gentle, private markers worked out on this device from the records (nothing is sent to the server; they live in settings and sync like the rest). */
(() => {
  const E = M.esc, cfgAll = () => M.state.config.settings;
  const cfg = () => (cfgAll().milestones ||= { on: true, got: {} });
  const prayers = () => M.state.config.items.filter(i => i.prayer && !i.archivedAt && i.type === 'status');
  const habits = () => M.state.config.items.filter(i => !i.prayer && !i.archivedAt && !i.penalty && i.type !== 'text' && !(i.weekly > 0) && i.id !== 'h_salawat');
  const goodKind = (item, d, kinds) => { const v = M.value(d, item.id); return v !== undefined && kinds.includes(M.status(item, v)?.kind); };
  const itemDone = (item, d) => {
    const v = M.value(d, item.id);
    if (item.type === 'status') return goodKind(item, d, ['ontime', 'delay_ok']);
    return v !== undefined && M.evaluate(item, v, cfgAll().dayStart, d).state === 'full';
  };
  const days = () => { const k = Object.keys(M.state.days).sort(); return k.length ? M.range(k[0], M.todayKey()) : []; };
  /** Longest/current run of good days. reach[t] = the date the run first got to t days. Today only counts once it is good. */
  M.milestoneRuns = (good, targets, list = days(), rest = () => false) => {
    const reach = {}, today = M.todayKey();
    let run = 0, best = 0;
    for (const d of list) {
      if (rest(d)) continue;
      if (good(d)) { run++; best = Math.max(best, run); targets.forEach(t => { if (run >= t && !reach[t]) reach[t] = d; }); }
      else if (d === today) break;   // today is still open, it is not a break
      else run = 0;
    }
    return { reach, cur: run, best };
  };
  const earliest = (a, b) => (!a ? b : !b ? a : a < b ? a : b);
  const FIRST = [7, 40, 100];
  M.milestoneDefs = () => {
    const L = days(), pr = prayers(), out = [];
    // prayed at the first opportunity (or on time), the same prayer, day after day
    let reach = {}, cur = 0;
    pr.forEach(p => { const r = M.milestoneRuns(d => itemDone(p, d), FIRST, L, d => M.isRest(d) && !M.keepsOnRest(p)); FIRST.forEach(t => { reach[t] = earliest(reach[t], r.reach[t]); }); cur = Math.max(cur, r.cur); });
    FIRST.forEach(t => out.push({ id: 'first' + t, icon: '🔥', title: `${M.fa(t)} روز نماز اول وقت یا در اولین فرصت (یک نماز)`, date: reach[t], cur, target: t, unit: 'روز' }));
    const chele = M.milestoneRuns(d => pr.length && pr.every(p => goodKind(p, d, ['ontime', 'delay_ok', 'excused'])), [40], L);
    out.push({ id: 'chele', icon: '🕌', title: 'چله: ۴۰ روز همهٔ نمازها بدون تنبلی و قضا', date: chele.reach[40], cur: chele.cur, target: 40, unit: 'روز' });
    let sum = 0, sDate = null;
    L.forEach(d => { const v = Number(M.value(d, 'h_salawat')); if (v > 0) { sum += v; if (sum >= 1000 && !sDate) sDate = d; } });
    out.push({ id: 'salawat1000', icon: '📿', title: '۱۰۰۰ صلوات', date: sDate, cur: sum, target: 1000, unit: 'صلوات' });
    const plan = cfgAll().quran?.plan, qp = plan?.at ? M.quranPlan?.(plan, M.todayKey(), plan.at) : null;
    out.push({ id: 'khatm', icon: '📖', title: 'اولین ختم قرآن', date: qp?.done ? M.todayKey() : null, cur: qp ? qp.pct : null, target: 100, unit: '٪' });
    const firstDay = M.globalStart(), today = M.todayKey();
    // today only counts once it is over: prayers whose time has not come are not expected yet, so an early "all recorded" would be premature
    const full = M.milestoneRuns(d => { if (d === today) return false; const t = M.dayStats(d, firstDay, today); return t.expected > 0 && t.recorded === t.expected; }, [30], L);
    out.push({ id: 'full30', icon: '✅', title: '۳۰ روز پیاپی ثبت کامل', date: full.reach[30], cur: full.cur, target: 30, unit: 'روز' });
    let hd = null, hc = 0, hn = '';
    habits().forEach(h => { const r = M.milestoneRuns(d => itemDone(h, d), [30], L, d => M.isRest(d) && !M.keepsOnRest(h)); if (r.reach[30] && (!hd || r.reach[30] < hd)) { hd = r.reach[30]; hn = h.name; } if (r.cur > hc) hc = r.cur; });
    out.push({ id: 'habit30', icon: '🌱', title: `۳۰ روز تداوم یک عادت${hn ? ' («' + hn + '»)' : ''}`, date: hd, cur: hc, target: 30, unit: 'روز' });
    return out;
  };
  const enabled = () => !!M.mod?.('prayer');
  /** Records newly reached milestones; the first ever run only fills in the past, silently. */
  M.milestoneCheck = () => {
    if (!enabled() || !M.state?.config) return;
    const c = cfg(), fresh = [];
    if (c.on === false) return;
    for (const m of M.milestoneDefs()) if (m.date && !c.got[m.id]) { c.got[m.id] = m.date; fresh.push(m); }
    const first = !c.seeded; c.seeded = true;
    if (fresh.length || first) M.saveConfig?.();
    if (!first && fresh.length && c.on !== false) M.toast?.(`🏆 نقطهٔ عطف تازه: ${fresh[0].title.split(':')[0]}${fresh.length > 1 ? ' و ' + M.fa(fresh.length - 1) + ' مورد دیگر' : ''}. قبول باشد.`);
  };
  let timer = 0;
  M.milestoneSoon = () => { globalThis.clearTimeout?.(timer); timer = globalThis.setTimeout?.(() => { try { M.milestoneCheck(); } catch {} }, 700); };
  M.milestoneCard = () => {
    if (!enabled()) return '';
    const c = cfg();
    if (c.on === false) return `<p class="rp-cmp hint">نقاط عطف پنهان است. <button type="button" class="link" data-ms="on">نمایش</button></p>`;
    const defs = M.milestoneDefs(), got = defs.filter(m => c.got[m.id] || m.date), next = defs.filter(m => !(c.got[m.id] || m.date) && m.cur != null).sort((a, b) => b.cur / b.target - a.cur / a.target).slice(0, 3);
    const when = m => M.fmtDate(c.got[m.id] || m.date);
    return `<section class="card miles"><h3>نقاط عطف</h3>
      ${got.length ? `<ul class="miles-got">${got.map(m => `<li><span aria-hidden="true">${m.icon}</span> ${E(m.title)} <small>· ${when(m)}</small></li>`).join('')}</ul>` : '<p class="hint">هر قدم، هرچند کوچک، ارزش دارد. نقطهٔ عطف‌ها با ادامه دادن خودشان پیدا می‌شوند.</p>'}
      ${next.length ? `<ul class="miles-next">${next.map(m => { const p = Math.max(0, Math.min(100, Math.floor(m.cur / m.target * 100))); return `<li><span>${m.icon} ${E(m.title)}</span><div class="miles-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-label="${E(m.title)}"><i style="width:${p}%"></i></div><small>${M.fa(Math.min(m.cur, m.target))} از ${M.fa(m.target)} ${m.unit}</small></li>`; }).join('')}</ul>` : ''}
      <p class="hint"><button type="button" class="link" data-ms="off">پنهان کردن این بخش</button></p></section>`;
  };
  globalThis.document?.addEventListener?.('click', e => {
    const b = e.target.closest?.('[data-ms]'); if (!b) return;
    cfg().on = b.dataset.ms === 'on'; M.saveConfig?.(); M.render?.();
    if (cfg().on) M.milestoneSoon();
  });
})();

/* MIZAN — bootstrap and routing */
(() => {
  const VIEWS = {
    today: { label: 'امروز', icon: 'today', render: 'renderDay', events: 'dayEvents' },
    calm: { label: 'آرامش', icon: 'leaf', render: 'renderCalm', events: 'calmEvents', mod: 'calm' },
    tools: { label: 'ابزار', icon: 'tools', render: 'renderTools' },
    tasbih: { label: 'ذکرشمار', icon: 'beads', render: 'renderTasbih', events: 'tasbihEvents', mod: 'tasbih', parent: 'tools', hint:'شمارش ذکر و پیگیری هدف روزانه' },
    fasting: { label: 'روزه‌ها', icon: 'today', render: 'renderFasting', events: 'fastingEvents', mod: 'prayer', parent: 'tools', hint:'ثبت روزه قضا، مستحبی و واجب' },
    qibla: { label: 'قبله‌نما', icon: 'compass', render: 'renderQibla', events: 'qiblaEvents', mod: 'qibla', parent: 'tools', hint:'جهت قبله، زیارت و قطب‌نما' },
    duas: { label: 'ادعیه و زیارات', icon: 'book', render: 'renderDuas', events: 'duasEvents', mod: 'qibla', parent: 'tools', hint: '۶۶ عنوان از مفاتیح با ترجمه، جست‌وجو و نشانک' },
    quran: { label: 'قرآن', icon: 'book', render: 'renderQuran', events: 'quranEvents', mod: 'prayer', parent: 'tools', hint:'متن کامل قرآن، جست‌وجو و نشانه‌ها (بدون اینترنت)' },
    money: { label: 'دخل و خرج', icon: 'chart', render: 'renderMoney', events: 'moneyEvents', mod: 'money', parent: 'tools', hint: 'ثبت درآمد و هزینهٔ هر روز و جمع ماه' },
    deeds: { label: 'اعمال ماه', icon: 'star', render: 'renderDeeds', events: 'deedsEvents', mod: 'prayer', parent: 'tools', hint: 'اعمال مستحب ماه قمری جاری با تیک انجام' },
    todo: { label: 'کارهای روزانه', icon: 'today', render: 'renderTodo', events: 'todoEvents', mod: 'todo', parent: 'tools', hint: 'کارهایت را بنویس و با تیک انجام‌شده‌ها خط بخورند' },
    group: { label: 'گروه', icon: 'group', render: 'renderGroup', events: 'groupEvents' },
    reports: { label: 'گزارش‌ها', icon: 'chart', render: 'renderReports', events: 'reportEvents' },
    manage: { label: 'فعالیت‌ها', icon: 'manage', render: 'renderManage', events: 'manageEvents', parent: 'data' },
    data: { label: 'تنظیمات', icon: 'manage', render: 'renderData', events: 'dataEvents' }
  };
  const hasTools=()=>M.mod('tasbih')||M.mod('qibla')||M.mod('prayer')||M.mod('money')||M.mod('todo');
  const available=view=>Object.prototype.hasOwnProperty.call(VIEWS,view)&&(view!=='tools'||hasTools())&&(!VIEWS[view].mod||M.mod(VIEWS[view].mod));
  const navView=()=>{
    if(M.look?.visibleNav?.includes(M.view))return M.view;
    if(M.look?.extra?.some(([id])=>id===M.view||id===VIEWS[M.view]?.parent))return undefined;
    return VIEWS[M.view]?.parent||M.view;
  };
  M.navChoices = () => Object.entries(VIEWS).filter(([id]) => id !== 'manage' && available(id));
  function leaveOtherViews(view) {
    if(view!=='tasbih')M.tasbihLeave?.();
    if(view!=='qibla')M.qiblaLeave?.();
    M.autoScroll?.stop();
    if(view!=='quran')M.quranLeave?.();
    if(view!=='duas')M.duasLeave?.();
    if(view!=='deeds')M.deedsLeave?.();
    if(view!=='calm')M.calmLeave?.();
  }
  function ensureView() {
    if(!available(M.view)){M.view='today';leaveOtherViews(M.view);}
  }
  M.renderTools=root=>{
    const tiles=Object.entries(VIEWS).filter(([k,v])=>v.parent==='tools'&&available(k)).map(([k,v])=>
      `<button type="button" class="card tool-tile" data-go="${k}"><span class="tool-symbol">${M.icon(v.icon)}</span><span class="tool-text"><strong>${v.label}</strong><small>${v.hint}</small></span>${M.icon('left')}</button>`).join('');
    root.innerHTML=`<div class="tools-page"><header class="page-head"><div><h1>ابزار</h1></div></header><div class="tools-grid">${tiles}</div></div>`;
  };
  M.view = 'today';

  let shown = null;
  M.render = () => {
    const root = M.$('#view');
    ensureView();
    // entrance animation only when the page changes, never when a change re-draws the same page
    root.classList.toggle('entering', shown !== M.view);
    if (shown !== M.view) setTimeout(() => root.classList.remove('entering'), 900);
    shown = M.view;
    M[VIEWS[M.view].render](root);
    if(VIEWS[M.view].parent==='tools') root.firstElementChild?.insertAdjacentHTML('afterbegin',
      `<div class="tool-return-row"><button type="button" class="tool-return" data-go="tools">${M.icon('right')} بازگشت به ابزار</button></div>`);
    M.$$('#nav button').forEach(b => {
      const on = b.dataset.go === navView();
      b.classList.toggle('on', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
  };
  M.renderNav = () => {
    ensureView();
    const entries = M.look ? M.look.nav(M.navChoices()) : M.navChoices().filter(([,v])=>!v.parent);
    M.$('#nav').innerHTML = `<div class="brand"><span></span>میزان</div>` + entries.map(([k, v]) =>
      `<button data-go="${k}" aria-label="${v.label}" title="${v.label}">${M.icon(v.icon)}<span>${v.label}</span></button>`).join('') +
      (M.look?.extra?.length ? `<button type="button" aria-label="بیشتر" data-nav-extra>${M.icon('more')}<span>بیشتر</span></button>` : '');
    M.$$('#nav button').forEach(b => {
      const on=b.dataset.go===navView(); b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false');
    });
  };
  M.go = (view, options = {}) => {
    if (M.ui) M.ui.layoutEdit = view === 'today' && options.edit === true;
    if (M.look) M.look.section = view === 'data' ? options.section || '' : '';
    if (!available(view)) view = 'today';
    if (!options.fromHistory && view !== M.view) { if (view === 'today') M.navHome?.(); else M.navPush?.(view); }
    M.view = view; leaveOtherViews(view); M.render(); scrollTo(0, 0);
  };

  async function start() {
    await M.load();
    M.navInit();
    M.initReports?.();
    setTimeout(() => M.milestoneSoon?.(), 3000);
    M.look.init();
    for (const q of ['(max-width:899px)','(max-width:359px)']) matchMedia(q).addEventListener?.('change',()=>M.renderNav());
    M.renderNav();
    document.addEventListener('click', e => {
      const go = e.target.closest('[data-go]');
      if (go) M.go(go.dataset.go);
      const st = e.target.closest('[data-stab]');
      if (st) {
        M.setSettingsTab(st.dataset.stab);
        M.go('data');
        if (st.hasAttribute('data-location')) {
          const card = document.querySelector('#view .pt-set');
          card?.focus({preventScroll:true});
          card?.scrollIntoView({block:'start'});
        }
      }
    });
    const view = M.$('#view');
    /* Cards are written as <h3> under each page's <h1>; announce them as level 2 (and <h4> as 3) so screen readers see no skipped level.
     * Visual styling is by tag, so nothing changes on screen. */
    const levels = { H3: 2, H4: 3 };
    const fixHeadings = () => view.querySelectorAll('h3:not([aria-level]),h4:not([aria-level])').forEach(h => h.setAttribute('aria-level', levels[h.tagName]));
    new MutationObserver(fixHeadings).observe(view, { childList: true, subtree: true });
    fixHeadings();
    ['click', 'input', 'change', 'submit'].forEach(type => view.addEventListener(type, e => M[VIEWS[M.view].events]?.[type]?.(e)));

    M.onSaveError = () => {}; // the red status pill at the top reports it
    M.saveStatus.enabled = true;
    M.onExternalChange = () => { M.androidRefresh?.(); M.pushSync?.(); if (!M.overlayOpen()) { M.renderNav(); M.render(); } };
    M.render();
    M.groupInit?.();
    M.syncInit?.();
    M.remindInit?.();
    // automated browsers (tests) skip the guide unless ?guide=1 is given
    let again = false; try { again = localStorage.getItem('mizan-fresh') === '1'; localStorage.removeItem('mizan-fresh'); } catch {}
    if ((M.firstRun || again) && !M.state.config.settings.profile && (!navigator.webdriver || /[?&]guide=1/.test(location.search))) M.onboard?.({ fresh: true });
    // app shortcuts (long-press on the icon): ?go=<view>[&focus=prayer]
    try {
      const q = new URLSearchParams(location.search), go = q.get('go');
      if (go && available(go)) {
        M.ui.date = null; M.go(go);
        if (q.get('focus') === 'prayer') {
          const next = M.state.config.items.find(i => i.prayer && !i.archivedAt && M.value(M.todayKey(), i.id) === undefined);
          if (next) M.focusItem?.(next.id);
        }
      }
    } catch {}
    if (M.backend() === 'none') M.toast('مرورگر اجازهٔ ذخیره‌سازی نمی‌دهد؛ تغییرات ماندگار نیستند.');

    // Roll over to the new day if the app stays open past the boundary.
    let known = M.todayKey();
    const roll = () => {
      const now = M.todayKey();
      if (now === known) return;
      if (M.ui.date === known) M.ui.date = now;
      known = now;
      if (!M.overlayOpen()) M.render();
    };
    setInterval(roll, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) roll(); });

    if (!M.SINGLE_FILE && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
      const sw = navigator.serviceWorker;
      let controlled = !!sw.controller;
      sw.addEventListener('controllerchange', () => {
        if (controlled && sw.controller) {
          M.updatePending = true;
          if (!M.updating) M.updateReady();
        }
        controlled = !!sw.controller;
      });
      sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
        const check = () => { if (!M.updating && !document.hidden) reg.update().catch(() => {}); };
        document.addEventListener('visibilitychange', check);
        addEventListener('online', check);
        setInterval(check, 3 * 3600 * 1000);
      }).catch(err => console.warn('SW', err));
    }
    M.whatsNew();
    setTimeout(()=>M.autoCheckInstaller?.(),6000);
  }

  // A controller change means the complete new shell is already available offline.
  function updateUI(message) {
    M.updateStatus = message;
    const status = document.getElementById('update-status');
    if (status) status.textContent = message;
    document.querySelectorAll('[data-d="update"],[data-upd="go"]').forEach(button => {
      button.disabled = !!M.updating;
      button.textContent = M.updating ? 'لطفاً صبر کنید…' : M.updatePending ? 'به‌روزرسانی اکنون' : 'بررسی و به‌روزرسانی';
    });
  }
  M.updateReady = () => {
    if (document.getElementById('updbar') || M.updating || !M.updatePending) return;
    const bar = document.createElement('div');
    bar.id = 'updbar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<div><b>نسخهٔ جدید میزان آماده است</b><br><small class="na">برنامه با نسخهٔ جدید باز می‌شود.</small></div>' +
      '<div class="row"><button type="button" class="btn primary" data-upd="go">به‌روزرسانی اکنون</button><button type="button" class="btn" data-upd="later">بعداً</button></div>';
    document.body.appendChild(bar);
    updateUI('نسخهٔ جدید آماده است.');
    bar.addEventListener('click', e => {
      if (M.updating) return;
      const action = e.target.closest('[data-upd]')?.dataset.upd;
      if (action === 'later') { bar.remove(); setTimeout(M.updateReady, 30 * 60 * 1000); }
      if (action === 'go') M.checkUpdate();
    });
  };

  async function checkRelease() {
    if (M.updatePending) return true;
    const response = await fetch('sw.js?' + Date.now(), { cache: 'no-store' });
    if (!response.ok) throw Error();
    const latest = (await response.text()).match(/mizan-(\d+\.\d+\.\d+)-/)?.[1];
    if (!latest) throw Error();
    if (M.updatePending) return true;
    if (latest === M.VERSION) {
      // The service worker script contains a content hash even for same-version releases.
      const current = await navigator.serviceWorker.getRegistration();
      if (current) {
        await current.update();
        if (!M.updatePending && !current.installing && !current.waiting) return false;
      }
    }
    updateUI('در حال دریافت نسخهٔ ' + M.fa(latest) + '…');
    const sw = navigator.serviceWorker;
    const reg = await sw.register('sw.js', { updateViaCache: 'none' });
    if (!reg.installing && !M.updatePending) await reg.update();
    if (!M.updatePending) await new Promise((resolve, reject) => {
      const done = () => { if (M.updatePending) finish(true); };
      const finish = ok => {
        clearTimeout(timer);
        sw.removeEventListener('controllerchange', done);
        ok ? resolve() : reject(Error());
      };
      const timer = setTimeout(() => finish(false), 20000);
      sw.addEventListener('controllerchange', done);
      done();
    });
    return true;
  }
  M.checkUpdate = async () => {
    if (M.updating) return;
    if (M.SINGLE_FILE || !('serviceWorker' in navigator) || !location.protocol.startsWith('http'))
      return M.toast('برای دریافت نسخهٔ جدید، میزان را در مرورگر سازگار و با اتصال امن باز کنید.');
    M.updating = true;
    updateUI('در حال بررسی نسخه…');
    let message, timer;
    try {
      const ready = await Promise.race([checkRelease(), new Promise((_, reject) => { timer = setTimeout(() => reject(Error()), 35000); })]);
      if (!ready) message = 'آخرین نسخه را دارید ✓';
      else {
        updateUI('در حال ذخیرهٔ تغییرات…');
        document.activeElement?.blur?.();
        if (M.holdSync) M.tasbihLeave();
        await Promise.race([Promise.allSettled([M.groupFlush?.(), M.sync?.syncNow?.()]), new Promise(r => setTimeout(r, 4000))]);
        if (M.holdSync || M.saveStatus.hasError() || M.backend() === 'none') {
          message = 'ابتدا ثبت‌های در حال انجام یا مشکل ذخیره‌سازی را بررسی کنید.';
        } else {
          await M.waitForWrites();
          if (!M.saveStatus.hasError()) return location.reload();
          message = 'ذخیره انجام نشد. برنامه دوباره باز نشد.';
        }
      }
    } catch {
      message = 'دریافت نسخه ممکن نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.';
    } finally { clearTimeout(timer); }
    M.updating = false;
    if (M.updatePending) M.updateReady();
    updateUI(message);
    M.toast(message);
  };

  /** After an update, show what changed once (versions newer than the last one this device showed). */
  M.whatsNew = () => {
    let seen = null;
    const markSeen=()=>{try{localStorage.setItem('mizan-seen',M.VERSION);}catch{}};
    try { seen = localStorage.getItem('mizan-seen'); } catch {}
    if(!seen) markSeen();
    if (!seen || seen === M.VERSION) return;
    const num = v => v.split('.').reduce((a, n) => a * 1000 + Number(n), 0);
    const list = Object.entries(M.CHANGELOG).filter(([v]) => num(v) > num(seen) && num(v) <= num(M.VERSION)).sort((a, b) => num(b[0]) - num(a[0])).slice(0, 4);
    if (!list.length) return markSeen();
    M.sheet(`تازه‌های میزان`, list.map(([v, items]) => `<h3 class="sub">نسخهٔ ${M.fa(v)}</h3><ul class="bullets">${items.map(t => `<li>${M.esc(t)}</li>`).join('')}</ul>`).join(''));
    markSeen();
  };
  start();
})();

/* MIZAN — device appearance. Only display preferences cross this export boundary.
 * Named designs stay local. The existing per-mode order and day records keep their own stores. */
(() => {
  const L = M.look = {section:''}, E = M.esc;
  const KEY = 'mizan-look-v1', LIB = 'mizan-designs-v1';
  const MAX_SKINS = 3;          // how many named colour skins of their own a person can keep
  const baseNav = ['today','calm','tools','group','reports','data','tasbih','fasting','qibla','quran','duas'];
  const shortcuts = baseNav.slice(6);
  const fields = {
    font:['vazir','system','tahoma'], weight:['400','500','600','700'], density:['normal','compact','airy'],
    side:['right','left'], bar:['fixed','float'], labels:['both','icons','text'], columns:['auto','1','2','3'],
    progress:['percent','count','both'], shadow:['default','none','soft','deep'], clock:['24','12'],
    categories:['remember','open','closed']
  };
  const sliders = {scale:[100,85,135,5], radius:[24,0,32,2], opacity:[82,60,100,2], blur:[22,0,36,2], spacing:[170,145,205,5]};
  const toggles = {amoled:false, combined:false, jalali:true, hijri:true, gregorian:false};
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  const pick = (a,v) => a.includes(v) ? v : a[0];
  const list = (a,valid) => Array.isArray(a) ? [...new Set(a.filter(x=>typeof x==='string' && valid(x)))].slice(0,300) : [];
  const blockId = x => /^(summary|pt|daily|rest|weekly|challenges|quick|backup|note|cat:[a-zA-Z0-9_-]{1,76})$/.test(x);
  const cards = x => Object.fromEntries(['hidden','pins','small','large'].map(k=>[k,list(x?.[k],blockId)]));
  const order = x => ({aside:list(x?.aside,blockId),main:list(x?.main,blockId)});
  const palette = x => ['bg','surface','accent'].every(k=>typeof x?.[k]==='string' && /^#[\da-f]{6}$/i.test(x[k]))
    ? {bg:x.bg,surface:x.surface,accent:x.accent} : null;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  let storeWarned = false;
  const store = (k,v) => {
    try { localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v)); storeWarned = false; return true; }
    catch { if (!storeWarned) { storeWarned = true; M.toast('فضای ذخیره‌سازی در دسترس نیست. تغییرات موقت‌اند.'); } return false; }
  };
  const clean = L.clean = raw => {
    const x = obj(raw) ? raw : {}, out = {};
    for (const [k,v] of Object.entries(fields)) out[k] = pick(v,x[k]);
    for (const [k,[d,min,max,step]] of Object.entries(sliders))
      out[k] = Number.isInteger(x[k]) && x[k]>=min && x[k]<=max && (x[k]-min)%step===0 ? x[k] : d;
    for (const [k,v] of Object.entries(toggles)) out[k] = typeof x[k]==='boolean'?x[k]:v;
    if (!out.jalali && !out.hijri && !out.gregorian) out.jalali = true;
    const time = (v,d) => typeof v==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : d;
    out.lightAt = time(x.lightAt,'06:00'); out.darkAt = time(x.darkAt,'19:00');
    if (out.lightAt===out.darkAt) {out.lightAt='06:00';out.darkAt='19:00';}
    out.nav = [...new Set([...list(x.nav,k=>baseNav.includes(k)), ...baseNav])];
    out.hidden = list(Array.isArray(x.hidden)?x.hidden:shortcuts,k=>baseNav.includes(k) && !['today','data'].includes(k));
    // Keep an existing navigation layout untouched when introducing a new optional shortcut.
    if (!x.nav?.includes?.('duas') && !out.hidden.includes('duas')) out.hidden.push('duas');
    for (const mode of ['simple','full']) out[mode]=cards(x[mode]);
    for (const mode of ['dark','light']) out[mode]=palette(x[mode]);
    return out;
  };
  let p = L.prefs = clean(read(KEY));
  const update = patch => {p = L.prefs = clean({...p,...patch}); store(KEY,p);};
  const modeKey = () => M.ui.fullDay?'full':'simple';
  const setDay = full => {M.ui.fullDay = full; store('mizan-day-layout',modeKey());};
  const applyCategoryDefaults = () => {
    if (p.categories==='remember') {
      const ids=read('mizan-collapsed');
      M.ui.collapsed=new Set(Array.isArray(ids)?ids:[]);
    } else M.ui.collapsed=new Set(p.categories==='closed'?M.state.config.categories.map(c=>c.id):[]);
  };
  L.init = () => {
    L.ready=true;
    applyCategoryDefaults(); M.applyTheme();
    const host = M.$('#view');
    host.addEventListener('pointerdown', startDrag);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden) M.applyTheme();});
    M.$('#nav').addEventListener('click',e=>{
      if(!e.target.closest('[data-nav-extra]'))return;
      M.sheet('میان‌برها',L.extra.map(([id,v])=>`<button class="btn wide" data-go="${id}" data-close>${M.icon(v.icon)} ${v.label}</button>`).join(''));
    });
  };
  const hhmm = d => String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  L.clock = d => p.clock==='12' ? M.fa((d.getHours()%12||12)+hhmm(d).slice(2))+(d.getHours()<12?' ق.ظ':' ب.ظ') : M.fa(hhmm(d));
  function daylight(now) {
    if (!L.ready) return null;
    const loc=M.ptLoc?.();
    if (!loc) return null;
    const {sunrise,sunset}=M.prayerTimes(M.today(0,now),loc.lat,loc.lng);
    return Number.isFinite(+sunrise) && Number.isFinite(+sunset) && sunrise<sunset ? [sunrise,sunset] : null;
  }
  L.modeAt = (mode,now) => {
    const sun = mode==='sun' && daylight(now);
    if (sun) return now>=sun[0] && now<sun[1]?'light':'dark';
    const at = hhmm(now), a = p.lightAt, b = p.darkAt;
    return (a<b ? a<=at && at<b : a<=at || at<b) ? 'light':'dark';
  };
  // Project custom surfaces into the selected lightness range. Keep readable button ink.
  const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mix = (a,b,f) => '#'+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*f).toString(16).padStart(2,'0')).join('');
  const lum = h => rgb(h).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
  const contrast = (a,b) => (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  function legible(c, target, backgrounds, min) {
    for(let n=0;n<20;n++) {
      const next=mix(c,target,n/20);
      if(backgrounds.every(b=>contrast(next,b)>=min))return next;
    }
    return target;
  }
  /* The colour the person picked is kept as it is; only the text ink is chosen to stay readable on it.
     If a surface is too close to its own text, that surface alone is nudged until the contrast is safe.
     Rounding in hex steps can shave a hundredth off a ratio, so the target is 4.6 rather than 4.5. */
  const MIN_INK = 4.6;
  const inkOn = fill => contrast('#ffffff',fill) >= contrast('#000000',fill) ? '#ffffff' : '#000000';
  L.paletteVars = (c,dark) => {
    const base=dark?'#000000':'#ffffff';
    const bg=c.bg, text=inkOn(bg);
    // Only a surface that the ink cannot read on is adjusted, and only as far as needed.
    const away = text === '#ffffff' ? '#000000' : '#ffffff';
    const surface = contrast(text,c.surface) >= MIN_INK ? c.surface : legible(c.surface,away,[text],MIN_INK);
    const surface2=legible(mix(surface,text,.06),away,[text],MIN_INK), targets=[surface,surface2,bg];
    // An accent only has to become readable; whichever direction (towards the ink or away from it) moves it less wins,
    // so a purple accent on a red background turns light instead of nearly black.
    const near=(a,b)=>rgb(a).reduce((sum,v,i)=>sum+Math.abs(v-rgb(b)[i]),0);
    const score=fill=>Math.min(...targets.map(f=>contrast(fill,f)));
    const readable=(from,start)=>{
      const a=legible(from,start,targets,MIN_INK),b=legible(from,start===text?away:text,targets,MIN_INK);
      if(score(a)>=4.5&&score(b)>=4.5)return near(from,a)<=near(from,b)?a:b;   // both safe: keep the colour closest to the pick
      return score(a)>=score(b)?a:b;                                          // otherwise the most readable one
    };
    const cyan=readable(c.accent,text);
    const alt=readable(mix(c.accent,text,.4),text);
    const ink=inkOn(c.accent);
    return {bg,surface,surface2,text,muted:legible(mix(text,surface,.32),text,targets,MIN_INK),
      cyan,blue:c.accent,'primary-bg':c.accent,'on-primary':ink,'on-accent':base,'s-full':cyan,'s-partial':alt,
      line:mix(surface,text,.12),line2:mix(surface,text,.22),track:mix(surface,text,.15),'input-bg':bg};
  };
  const customVars = Object.keys(L.paletteVars({bg:'#000000',surface:'#000000',accent:'#ffffff'},true));
  L.paint = (el,mode) => {
    const style=el.style;
    for (const k of customVars) style.removeProperty('--'+k);
    if(p[mode])for(const [k,v] of Object.entries(L.paletteVars(p[mode],mode==='dark')))style.setProperty('--'+k,v);
    if(p.amoled && mode==='dark')style.setProperty('--bg','#000000');
    for(const k of ['font','density','side','bar','labels','columns','shadow','amoled','progress'])el.dataset[k]=String(p[k]);
    style.fontSize=p.scale+'%';
    for (const [k,v] of Object.entries({'look-weight':p.weight,'look-spacing':p.spacing/100,'look-size':p.scale*0.155+'px',
      'look-opacity':p.opacity+'%','look-blur':p.blur+'px',radius:p.radius+'px'}))style.setProperty('--'+k,v);
    el.dataset.shape=p.radius===24?'default':'custom';
  };
  L.clearPalette = () => update({light:null,dark:null});
  const quickStyles = [
    ['minimal','مینیمال','کارت‌های جمع‌وجور، آرام و کم‌جزئیات','graphite',{density:'compact',radius:14,shadow:'none',simple:{hidden:['daily']}}],
    ['spirit','معنوی','زمرد، اذان و ذکرشمار در دسترس','emerald',{radius:26,combined:true,hidden:['fasting'],simple:{pins:['summary','daily']}}],
    ['pro','حرفه‌ای','نمای کامل، آمار و ثبت سریع','violet',{density:'compact',progress:'both',gregorian:true,full:{pins:['quick']}}],
    ['large','سالمندان','نوشته‌های درشت و فاصلهٔ بیشتر','mizan',{scale:120,weight:'600',columns:'1',density:'airy',progress:'count'}],
    ['eco','اقتصادی','سیاه خالص، بدون حرکت و شیشه','graphite',{amoled:true,shadow:'none',radius:12}],
    ['own','شخصی','ظاهر دلخواه خودت را ذخیره کن','aurora',{}]
  ];
  const byId = (pairs,id) => pick(pairs.map(x=>x[0]),id);
  const sanitize = raw => {
    if (!obj(raw)||raw.format!=='mizan-look'||raw.v!==1||!obj(raw.prefs)||!obj(raw.theme)||!obj(raw.fx)
      ||!obj(raw.home)||!['simple','full'].every(k=>obj(raw.home[k])&&['aside','main'].every(c=>Array.isArray(raw.home[k][c])))) throw Error('format');
    return {format:'mizan-look',v:1,prefs:clean(raw.prefs),theme:{theme:byId(M.THEMES,raw.theme.theme),mode:byId(M.MODES,raw.theme.mode)},
      fx:{anim:byId(M.FX_ANIM,raw.fx.anim),glass:byId(M.FX_GLASS,raw.fx.glass),smooth:byId(M.FX_SMOOTH,raw.fx.smooth)},
      full:raw.full===true,home:{simple:order(raw.home.simple),full:order(raw.home.full)}};
  };
  L.snapshot = () => sanitize({format:'mizan-look',v:1,prefs:p,theme:M.theme(),fx:M.fx(),full:M.ui.fullDay,
    home:{simple:order(M.readHome(false)),full:order(M.readHome(true))}});
  L.parse = text => {
    if(typeof text!=='string'||text.length>262144)throw Error('size');
    return sanitize(JSON.parse(text));
  };
  const library = read(LIB), saved = obj(library)?library:{};
  for (const k of ['layout','style','color']) saved[k]=Array.isArray(saved[k])?saved[k].filter(x=>obj(x)&&typeof x.name==='string'&&obj(x.value)).slice(0,k==='color'?MAX_SKINS:12):[];
  let undo=null;
  function restore(raw, remember=true) {
    const v=sanitize(raw);
    if(remember)undo=L.snapshot();
    update(v.prefs); setDay(v.full);
    for(const full of [false,true])M.writeHome(v.home[full?'full':'simple'],full,true);
    applyCategoryDefaults(); M.setTheme(v.theme); M.setFx(v.fx); redraw();
  }
  const defaults = () => ({format:'mizan-look',v:1,prefs:clean({}),theme:{theme:'mizan',mode:'dark'},fx:{},full:false,home:{simple:order(),full:order()}});
  const layoutFields=['simple','full','columns','density','categories','progress','combined','jalali','hijri','gregorian'];
  /* «پوسته‌های من» — up to three named skins of the person's own. The first colour edit creates one (with a chosen
     name), later edits flow into it, and no preset or theme pick throws it away. */
  const skinValue = () => ({ theme: M.theme(), dark: p.dark, light: p.light, amoled: p.amoled, lightAt: p.lightAt, darkAt: p.darkAt });
  const skins = () => saved.color || (saved.color = []);
  const skinIndex = name => skins().findIndex(x => x.name === name);
  let skinAsked = false;
  function syncSkin() {
    const i = skinIndex(M.theme().my);
    if (i >= 0) { skins()[i].value = skinValue(); store(LIB, saved); return; }   // the active skin always holds the latest colours
    if (skinAsked) return;
    if (skins().length >= MAX_SKINS) { skinAsked = true; return M.toast('حداکثر ۳ پوستهٔ دلخواه ساخته می‌شود؛ اول یکی را حذف کن.'); }
    skinAsked = true;
    M.prompt('نام پوستهٔ تازه', 'پوستهٔ من ' + M.fa(skins().length + 1), name => {
      const clean = String(name || '').trim().slice(0, 40);
      if (!clean) return;
      if (skinIndex(clean) >= 0) return M.toast('این نام قبلاً استفاده شده است.');
      if (skins().length >= MAX_SKINS) return M.toast('حداکثر ۳ پوستهٔ دلخواه ساخته می‌شود.');
      skins().push({ name: clean, value: skinValue() });
      store(LIB, saved); M.setTheme({ my: clean }); M.render();
      M.toast('پوستهٔ «' + clean + '» ساخته شد؛ هر تغییر رنگی در آن ذخیره می‌شود.');
    });
  }
  function useSkin(i) {
    const row = skins()[i], snap = L.snapshot();
    if (!row || !obj(row.value)) return;
    try {
      const { theme, ...prefs } = row.value;
      restore({ ...snap, theme, prefs: { ...p, ...prefs } });
      M.setTheme({ my: row.name });
    } catch { M.toast('این پوسته خوانده نشد.'); }
    redraw();
  }
  function renameSkin(i) {
    const row = skins()[i];
    if (!row) return;
    M.prompt('نام تازهٔ پوسته', row.name, name => {
      const clean = String(name || '').trim().slice(0, 40);
      if (!clean) return;
      if (clean !== row.name && skinIndex(clean) >= 0) return M.toast('این نام قبلاً استفاده شده است.');
      if (M.theme().my === row.name) M.setTheme({ my: clean });
      row.name = clean; store(LIB, saved); M.render();
    });
  }
  function saveNamed(kind) {
    const title={layout:'چیدمان',style:'سبک شخصی',color:'تم رنگی'}[kind];
    M.prompt('نام '+title,'',name=>{
      const rows=saved[kind], index=rows.findIndex(x=>x.name===name);
      const max=kind==='color'?MAX_SKINS:12;
      if(index<0 && rows.length>=max)return M.toast('ابتدا یکی از '+M.fa(max)+' مورد ذخیره‌شده را حذف کنید.');
      if(index>=0)return M.toast('این نام قبلاً استفاده شده است.');
      const snap=L.snapshot();
      const value=kind==='layout'?{home:snap.home,full:snap.full,prefs:Object.fromEntries(layoutFields.map(k=>[k,p[k]]))}
        :kind==='color'?{theme:snap.theme,dark:p.dark,light:p.light,amoled:p.amoled,lightAt:p.lightAt,darkAt:p.darkAt}:snap;
      rows.push({name,value});store(LIB,saved);M.render();
    });
  }
  function useNamed(kind,index) {
    const value=saved[kind][index]?.value, snap=L.snapshot();
    try {
      if(kind==='style')restore(value);
      else if(kind==='layout')restore({...snap,home:value.home,full:value.full,prefs:{...p,...value.prefs}});
      else {const {theme,...prefs}=value;restore({...snap,theme,prefs:{...p,...prefs}});}
    } catch {M.toast('این طرح قابل خواندن نیست.');}
  }
  function preset(id) {
    if(id==='own')return L.open('files');
    const [,label,,theme,options]=quickStyles.find(x=>x[0]===id);
    const v=defaults();
    // Applying a quick style never discards an order previously set by dragging cards.
    v.home=L.snapshot().home;
    // A quick style never touches the colour theme the person chose (forest, aurora…, custom palette): only layout, size and effects change.
    // …and never resets the colours the person picked: palettes, AMOLED and the automatic light/dark times survive.
    const keepColors=Object.fromEntries(['dark','light','amoled','lightAt','darkAt'].map(k=>[k,p[k]]));
    v.prefs=clean({...keepColors,...options});v.theme={...L.snapshot().theme};v.full=id==='pro';
    // Only the black-and-white «eco» style needs dark; the others keep the person's own light/dark choice.
    if(id==='eco')v.theme.mode='dark';
    if(['minimal','large','eco'].includes(id))v.fx={anim:'off',glass:'off',smooth:'off'};
    restore(v);M.toast('سبک «'+label+'» اعمال شد.');
  }
  function select(key,label,options,value=p[key]) {
    const rows = Array.isArray(options)?options:Object.entries(options);
    return `<label class="field"><span>${label}</span><select data-pref="${key}" class="input">${rows.map(([id,n])=>`<option value="${id}" ${value===id?'selected':''}>${n}</option>`).join('')}</select></label>`;
  }
  const check=(key,label)=>`<label class="look-check"><input type="checkbox" data-pref="${key}" ${p[key]?'checked':''}><span>${label}</span></label>`;
  function range(key,label,unit='٪') {
    const [,min,max,step]=sliders[key];
    return `<label class="look-range"><span>${label}</span><output>${M.fa(p[key])}${unit}</output><input type="range" dir="ltr" data-pref="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${p[key]}"></label>`;
  }
  const action=(act,text,css='',attr='')=>`<button type="button" class="btn ${css}" data-look="${act}" ${attr}>${text}</button>`;
  const section=(name,body)=>`<section class="card"><h3>${name}</h3>${body}</section>`;
  function savedRows(kind,title) {
    return action('save',M.icon('plus')+' '+title,'wide',`data-kind="${kind}"`)+saved[kind].map((x,i)=>{
      const attr=`data-kind="${kind}" data-index="${i}"`;
      return `<div class="look-saved">${action('use',E(x.name),'',attr)}${action('forget',M.icon('trash'),'ghost',attr+` aria-label="حذف ${E(x.name)}"`)}</div>`;
    }).join('');
  }
  const labelOf=(a,id)=>a.find(x=>x[0]===id)?.[1]||'';
  const themeName=()=>p.dark||p.light?'رنگ دلخواه':labelOf(M.THEMES,M.theme().theme);
  const screens=()=>[
    ['home','tools','چیدمان صفحه','ترتیب، اندازه و نمایش کارت‌های امروز',M.ui.fullDay?'کامل':'ساده'],
    ['colors','palette','رنگ و پوسته','تم، رنگ دلخواه و تغییر خودکار',themeName()],
    ['type','font','نوشته‌ها و فاصله‌ها','قلم، درشتی و تراکم',M.fa(p.scale)+'٪'],
    ['nav','layers','نوار اصلی','ترتیب دکمه‌ها و میان‌بر ابزارها',M.fa(ordered().filter(([k])=>!p.hidden.includes(k)).length)+' دکمه'],
    ['fx','star','جلوه‌های بصری','حرکت، شیشه، سایه و گردی کارت‌ها',labelOf(M.FX_ANIM,M.fx().anim)],
    ['date','today','روز و تقویم','شروع روز، تقویم‌ها و ساعت نماز',M.fa(p.clock)+' ساعته'],
    ['daily','leaf','محتوای روز','حدیث، دعا و جمله‌های شخصی',''],
    ['profile','manage','حالت برنامه و ابزارها','راهنمای راه‌اندازی و امکانات فعال',M.modLabel()],
    ['files','data','سبک‌های من و انتقال','ذخیره، دریافت فایل و بازنشانی ظاهر','']
  ];
  const sample=()=>`<div class="look-sample" aria-label="پیش‌نمایش زنده"><div><small>پیش‌نمایش زنده</small><strong>امروز، یک قدم جلوتر</strong><span>۳ مورد از ۵ مورد ثبت شده</span></div><b>۶۰٪</b></div>`;
  const goBack=()=>action('open',M.icon('right')+' ظاهر و عمومی','ghost','data-page=""');
  const currentUndo=()=>undo?action('undo','برگرداندن ظاهر قبلی','small'):'';
  L.panel=()=>{
    const options=screens(), page=options.find(x=>x[0]===L.section);
    if(page) return `<div class="look-head"><div class="row">${goBack()}${currentUndo()}</div><h2 tabindex="-1">${page[2]}</h2></div>${['colors','fx','type'].includes(L.section)?sample():''}${panels[L.section]?.()||''}`;
    return `<div class="look-hub">
      <section class="look-overview"><div class="look-line"><div><h2>سبک‌های آماده</h2><p>چیدمان، اندازه و جلوه‌های این دستگاه را با یک انتخاب تغییر بده.</p></div>${currentUndo()}</div>
        <p class="look-note" role="note"><b>رنگ پوسته‌ات عوض نمی‌شود.</b> سبک‌ها فقط چیدمان و اندازه را تغییر می‌دهند. برای عوض‌کردن رنگ پوسته از «رنگ‌ها» استفاده کن. <button type="button" class="look-note-btn" data-look="open-colors">رفتن به رنگ‌ها</button></p>
        <div class="look-presets">${quickStyles.map(([id,name,hint,theme])=>`<button data-look="preset" data-id="${id}" title="${hint}" aria-label="${name}، ${hint}">
          <span class="look-swatch look-mini m-${id}" data-theme="${M.theme().theme}" data-mode="dark" aria-hidden="true">${{minimal:'<u></u><u></u><u></u>',spirit:'<s>🕌</s><u></u><u></u>',pro:'<u></u><u></u><em><i></i><i></i><i></i><i></i></em>',large:'<u></u><u></u>',eco:'<u></u><u></u><u></u>',own:'<s>✎</s>'}[id]||'<u></u><u></u>'}</span><b>${name}</b><small>${hint}</small></button>`).join('')}</div>
      </section>
      <div class="look-groups">${[[0,5,'نمایش و چیدمان'],[5,9,'تنظیمات عمومی']].map(([a,b,title])=>`<div class="card"><h3>${title}</h3>${options.slice(a,b).map(([id,icon,label,desc,badge])=>
        `<button type="button" class="look-link" data-look="open" data-page="${id}"><span class="look-ic">${M.icon(icon)}</span><span><b>${label}</b><small>${desc}</small></span><span class="look-badge">${badge}</span>${M.icon('left')}</button>`).join('')}</div>`).join('')}</div>
    </div>`;
  };
  const timeControl=(key,label)=>`<label class="field"><span>${label}</span><input class="input" type="time" dir="ltr" data-pref="${key}" value="${p[key]}"></label>`;
  const currentMode=()=>document.documentElement.dataset.mode;
  function baseColors() {
    const style=getComputedStyle(document.documentElement);
    const get=(k,f)=>{const v=style.getPropertyValue('--'+k).trim();return /^#[0-9a-f]{6}$/i.test(v)?v:f;};
    return {bg:get('bg','#05070d'),surface:get('surface','#0b1120'),accent:get('cyan','#22d3ee')};
  }
  /** The system accent colour: given by the Android app (Material You) or read from the browser's AccentColor; null when neither exists. */
  L.systemAccent=()=>{
    const hex=x=>/^#[0-9a-f]{6}$/i.test(x||'')?x.toLowerCase():null;
    if(hex(globalThis.mizanSystemAccent))return hex(globalThis.mizanSystemAccent);
    try{
      if(!globalThis.CSS?.supports?.('color','AccentColor'))return null;
      const e=document.createElement('i');e.style.color='AccentColor';document.body.append(e);
      const m=getComputedStyle(e).color.match(/\d+/g);e.remove();
      return m&&m.length>=3?'#'+m.slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join(''):null;
    }catch{return null;}
  };
  const skinDot = v => { const c = obj(v) ? (v.dark || v.light || {}) : {}; return `--sk-bg:${palette(c) ? c.bg : '#111827'};--sk-ac:${palette(c) ? c.accent : '#22d3ee'}`; };
  function skinsPanel() {
    const rows = skins();
    return `<h4 class="sub">پوسته‌های من</h4>
      <p class="hint">با اولین تغییر رنگ، پوسته‌ای به نام خودت ساخته می‌شود و تا ۳ پوسته نگه داشته می‌شود. سبک‌های آماده و تم‌های برنامه رنگ‌هایت را پاک نمی‌کنند.</p>
      ${rows.map((r,i)=>`<div class="skin-row ${M.theme().my===r.name?'on':''}">
        ${action('skin-use',`<span class="skin-dot" style="${skinDot(r.value)}" aria-hidden="true"></span>${E(r.name)}`,'',`data-index="${i}"`)}
        ${action('skin-rename',M.icon('edit'),'ghost',`data-index="${i}" aria-label="تغییر نام ${E(r.name)}"`)}
        ${action('skin-forget',M.icon('trash'),'ghost',`data-index="${i}" aria-label="حذف ${E(r.name)}"`)}
      </div>`).join('')||'<p class="hint">هنوز پوستهٔ شخصی نساخته‌ای.</p>'}`;
  }
  L.colors=()=>{
    const mode=M.theme().mode, now=currentMode(), colors=p[now]||baseColors(), sun=mode==='sun'&&daylight(new Date());
    return `${mode==='sun'?`<p class="hint">${sun?'طبق مکان اوقات نماز، امروز از '+L.clock(sun[0])+' تا '+L.clock(sun[1])+' روشن است.':'طلوع یا غروب در دسترس نیست. ساعت‌های زیر جایگزین می‌شوند.'}</p>`:''}
      ${mode==='time'||mode==='sun'&&!sun?`<div class="look-times">${timeControl('lightAt','شروع روشن')}${timeControl('darkAt','شروع تیره')}</div>`:''}
      ${check('amoled','پس‌زمینهٔ سیاه خالص در حالت تیره (AMOLED)')}
      <h4 class="sub">رنگ‌های دلخواه · حالت ${now==='dark'?'تیره':'روشن'}</h4>
      <div class="look-colors">${[['accent','تأکید'],['bg','زمینه'],['surface','کارت']].map(([k,label])=>`<label><input type="color" data-color="${k}" value="${colors[k]}">${label}</label>`).join('')}</div>
      <p class="hint">رنگی که انتخاب می‌کنی همان می‌ماند؛ فقط رنگ نوشته‌ها برای خوانایی با آن هماهنگ می‌شود. انتخاب تم آماده رنگ‌های دلخواه هر دو حالت را جایگزین می‌کند.</p>
      ${action('system','هم‌رنگ سیستم (Material You)','wide')}
      <p class="hint">رنگ تأکید را از رنگ اصلی گوشی یا سیستم‌عامل می‌گیرد؛ اگر دستگاه رنگی ندهد پیام می‌دهد.</p>
      ${p[now]?action('clear','پاک کردن رنگ‌های این حالت','wide'):''}${skinsPanel()}`;
  };
  L.dateFields=()=>`<h4 class="sub">تاریخ‌های بالای امروز</h4><div class="look-line">${check('jalali','شمسی')}${check('hijri','قمری')}${check('gregorian','میلادی')}</div>
    ${select('clock','ساعت اوقات نماز',{'24':'۲۴ ساعته','12':'۱۲ ساعته'})}`;
  L.effects=()=>`${range('opacity','کدری شیشه')}${range('blur','میزان محو شدن پشت نوار',' پیکسل')}
    <small class="na">شفافیت و محوشدگی در حالت شیشه‌ای دیده می‌شوند.</small>
    ${range('radius','گردی کارت‌ها',' پیکسل')}${select('shadow','سایهٔ کارت‌ها',{default:'پیش‌فرض',none:'بدون سایه',soft:'ملایم',deep:'برجسته'})}`;
  const panels={
    home:()=>section('صفحهٔ امروز',`${select('view','نمای فعال',{simple:'ساده',full:'کامل'},modeKey())}
      ${action('edit',M.icon('edit')+' ویرایش چیدمان '+(M.ui.fullDay?'کامل':'ساده'),'primary wide')}
      <p class="hint">ترتیب، اندازه، سنجاق و پنهان‌کردن برای هر نما جدا ذخیره می‌شوند. در نمای کامل کارت‌های بیشتری در دسترس‌اند.</p>
      ${check('combined','خلاصه و اوقات نماز در یک کارت')}
      ${select('progress','متن حلقهٔ پیشرفت',{percent:'درصد',count:'تعداد',both:'درصد و تعداد'})}
      ${select('categories','وضعیت بخش‌ها هنگام شروع',{remember:'آخرین وضعیت',open:'همه باز',closed:'همه بسته'})}
      ${select('columns','ستون‌ها در صفحهٔ عریض',{auto:'خودکار',1:'یک ستون',2:'دو ستون',3:'سه ستون در صورت وجود فضا'})}`)
      +section('چیدمان‌های من',`<p class="hint">هر چیدمان شامل هر دو نما و تنظیمات نمایش امروز است.</p>${savedRows('layout','ذخیرهٔ چیدمان فعلی')}`),
    type:()=>section('خوانایی',select('font','قلم',{vazir:'وزیرمتن',system:'قلم دستگاه',tahoma:'تاهوما'})+
      range('scale','اندازهٔ نوشته')+select('weight','ضخامت متن عادی',{400:'معمولی',500:'متوسط',600:'نیمه‌ضخیم',700:'ضخیم'})+
      range('spacing','فاصلهٔ سطرها')+select('density','فاصلهٔ کارت‌ها',{compact:'فشرده',normal:'معمولی',airy:'باز'})),
    nav:()=>section('نمای نوار',select('labels','دکمه‌ها',{both:'آیکون و نوشته',icons:'فقط آیکون',text:'فقط نوشته'})+
      select('bar','شکل نوار',{fixed:'چسبیده به لبه',float:'شناور'})+select('side','جای نوار در دسکتاپ',{right:'راست',left:'چپ'}))+
      section('ترتیب و میان‌برها',`<p class="hint">امروز و تنظیمات همیشه در دسترس‌اند. میان‌برهای اضافی در گوشی زیر «بیشتر» قرار می‌گیرند.</p>
        ${ordered().map(([id,v],i,a)=>`<div class="look-nav-row"><label><input type="checkbox" data-pref="visible" data-id="${id}" ${['today','data'].includes(id)?'disabled':''} ${p.hidden.includes(id)?'':'checked'}>${v.label}</label>
          ${arrows(id,v.label,i,a.length,'data-look')}</div>`).join('')}`),
    files:()=>section('سبک‌های شخصی',savedRows('style','ذخیرهٔ ظاهر فعلی'))+section('انتقال بین دستگاه‌ها',`
      <p class="hint">فایل شامل ظاهر و چیدمان فعلی است. سوابق، حساب، مکان، یادآورها و نام طرح‌های ذخیره‌شده در آن نیستند.</p>
      ${action('export','دریافت فایل ظاهر','primary wide')}
      <label class="btn wide filebtn">ورود از فایل ظاهر<input type="file" accept=".json,application/json" data-look-import></label>
      ${action('reset','بازنشانی ظاهر و چیدمان','wide danger')}`)
  };
  function ordered(){
    const available=new Map(M.navChoices());
    return p.nav.filter(k=>available.has(k)).map(k=>[k,available.get(k)]);
  }
  L.nav=()=>{
    const rows=ordered().filter(([id])=>!p.hidden.includes(id));
    const narrow=matchMedia('(max-width:899px)').matches;
    const max=p.scale>110 || matchMedia('(max-width:359px)').matches?5:6;
    const fixed=['today','data'];
    for(const [id] of rows) if(!fixed.includes(id) && fixed.length<max-1)fixed.push(id);
    L.extra=narrow && rows.length>max ? rows.filter(([id])=>!fixed.includes(id)):[];
    const main=rows.filter(r=>!L.extra.includes(r));
    L.visibleNav=main.map(([id])=>id);
    return main;
  };
  L.dates=(date,j)=>{
    const rows=[];
    if(p.jalali) rows.push(M.fmtDate(date,{weekday:true}));
    if(p.hijri) rows.push(M.fmtHijri(date,{year:true,weekday:!rows.length}));
    if(p.gregorian) rows.push(new Date(date+'T12:00:00').toLocaleDateString('fa-IR-u-ca-gregory',{year:'numeric',month:'long',day:'numeric',...(!rows.length?{weekday:'long'}:{})}));
    const title=rows.shift();
    if(p.jalali)rows.unshift(M.fa(j.jy));
    return `<h1>${title}</h1>${rows.length?`<p>${rows.join(' · ')}</p>`:''}`;
  };
  const meta=()=>p[modeKey()];
  const toggle=(a,id)=>a.includes(id)?a.filter(x=>x!==id):[...a,id];
  L.resetCards=()=>update({[modeKey()]:cards()});
  L.toggleCard=(id,op)=>{
    const m=cards(meta());
    if(op==='size'){
      const small=m.small.includes(id), large=m.large.includes(id);
      m.small=m.small.filter(k=>k!==id);m.large=m.large.filter(k=>k!==id);
      if(!small&&!large)m.small.push(id);
      if(small)m.large.push(id);
    }else{
      const k=op==='pin'?'pins':'hidden';
      m[k]=toggle(m[k],id);
    }
    update({[modeKey()]:m});
  };
  L.allHidden=ids=>ids.length>0&&ids.every(id=>meta().hidden.includes(id));
  const combine=B=>p.combined && B.pt?.[0] && B.summary?.[0] && !meta().hidden.some(k=>k==='pt'||k==='summary');
  L.display=(layout,editing,B)=>{
    if(editing)return layout;
    const {pins}=meta();
    const column=a=>a.filter(k=>k!=='pt'||!combine(B)).sort((a,b)=>Number(pins.includes(b))-Number(pins.includes(a)));
    return {aside:column(layout.aside),main:column(layout.main)};
  };
  const arrows=(id,title,i,length,attr)=>['up','down'].map((dir,j)=>`<button type="button" class="icon-btn" ${attr}="${dir}" data-id="${E(id)}" aria-label="${j?'پایین‌تر':'بالاتر'} · ${E(title)}" ${i===(j?length-1:0)?'disabled':''}>${M.icon(dir)}</button>`).join('');
  L.block=(id,B,editing,ids)=>{
    const [html,title]=B[id],m=meta(),hidden=m.hidden.includes(id),pinned=m.pins.includes(id);
    const size=m.small.includes(id)?'small':m.large.includes(id)?'large':'regular';
    const merged=combine(B);
    if(!editing){
      const body=merged&&id==='summary'?`<div class="home-pair">${html}${B.pt[0]}</div>`:html;
      return hidden||size!=='regular'||pinned ? `<div class="home-slot home-${size} ${pinned?'pinned':''}" ${hidden?'hidden':''}>${body}</div>`:body;
    }
    const btn=(op,text,pressed)=>`<button type="button" data-lay="${op}" data-id="${E(id)}" ${pressed==null?'':`aria-pressed="${pressed}"`}>${text}</button>`;
    return `<section class="blk" data-blk="${E(id)}" aria-label="${E(title)}">
      <div class="blk-bar"><span class="look-grip" data-grip aria-hidden="true">${M.icon('grip')}</span><b>${E(title)}</b>
        <span class="blk-btns">${arrows(id,title,ids.indexOf(id),ids.length,'data-lay')}<button type="button" class="icon-btn blk-side" data-lay="side" data-id="${E(id)}" aria-label="انتقال به ستون دیگر · ${E(title)}">⇄</button></span></div>
      <div class="blk-opts">${btn('hide',hidden?'پنهان':'نمایان',!hidden)}${btn('pin',pinned?'سنجاق‌شده':'سنجاق',pinned)}
        ${btn('size',{small:'فشرده',large:'بزرگ',regular:'معمولی'}[size])}</div>
      ${id==='pt'&&merged?'<small class="na">تا زمان جداسازی، جایگاه و اندازهٔ خلاصه را دارد.</small>':''}</section>`;
  };
  L.drop=(layout,from,to,after)=>{
    if(from===to||![...layout.aside,...layout.main].includes(from))return layout;
    const next={aside:layout.aside.filter(k=>k!==from),main:layout.main.filter(k=>k!==from)};
    const col=next.aside.includes(to)?next.aside:next.main;
    const i=col.indexOf(to);
    if(i<0)return layout;
    col.splice(i+Number(after),0,from);
    return next;
  };
  function startDrag(e){
    const grip=e.target.closest('[data-grip]');
    if(!grip||!e.isPrimary||e.button!==0)return;
    const src=grip.closest('[data-blk]'), pointer=e.pointerId;
    grip.setPointerCapture(pointer);
    let dst,after,scroll=0,y=e.clientY,x=e.clientX;
    const mark=()=>{
      dst?.classList.remove('drop-before','drop-after');
      dst=document.elementFromPoint(x,y)?.closest('[data-blk]');
      if(!dst||dst===src)return;
      const r=dst.getBoundingClientRect();after=y>r.top+r.height/2;
      dst.classList.add(after?'drop-after':'drop-before');
    };
    const tick=()=>{
      scroll=0;
      if(!src.isConnected)return end();
      const step=y<86?-10:y>innerHeight-110?10:0;
      if(step){window.scrollBy(0,step);mark();scroll=requestAnimationFrame(tick);}
    };
    const end=ev=>{
      if(ev&&ev.pointerId!==pointer)return;
      cancelAnimationFrame(scroll);
      src.classList.remove('dragging');dst?.classList.remove('drop-before','drop-after');
      grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null;
      if(ev?.type==='pointerup'&&src.isConnected&&dst&&src!==dst){
        M.writeHome(L.drop(M.ui.lastLayout,src.dataset.blk,dst.dataset.blk,after));M.render();
      }
    };
    src.classList.add('dragging');
    grip.onpointermove=ev=>{
      if(ev.pointerId!==pointer)return;
      x=ev.clientX;y=ev.clientY;mark();if(!scroll)scroll=requestAnimationFrame(tick);
    };
    grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=end;
  }
  function redraw(){M.applyTheme();M.renderNav();M.render();}
  L.open=page=>{
    M.setSettingsTab('look');
    if(page==='colors')skinAsked=false;
    M.go('data',{section:page});
    M.$('.look-head h2')?.focus({preventScroll:true});
  };
  L.action=async ({look,page,id,kind,index})=>{
    if(look==='open')return L.open(page);
    if(look==='open-colors')return L.open('colors');
    if(look==='edit'){
      M.ui.date=M.todayKey();return M.go('today',{edit:true});
    }
    if(look==='save')return saveNamed(kind);
    if(look==='skin-use')return useSkin(Number(index));
    if(look==='skin-rename')return renameSkin(Number(index));
    if(look==='skin-forget'){
      const row=skins()[Number(index)];
      if(row&&await M.confirm('حذف پوسته','«'+row.name+'» از این دستگاه حذف شود؟ رنگ‌های فعلی هم پاک می‌شوند؟','حذف پوسته')){
        skins().splice(Number(index),1);
        if(M.theme().my===row.name)M.setTheme({my:''});
        store(LIB,saved);M.render();
      }
      return;
    }
    if(look==='use')return useNamed(kind,index);
    if(look==='forget'){
      const entry=saved[kind][index];
      if(await M.confirm('حذف طرح','«'+entry.name+'» از این دستگاه حذف شود؟')){
        saved[kind].splice(index,1);store(LIB,saved);M.render();
      }
      return;
    }
    if(look==='preset')return preset(id);
    if(look==='undo'&&undo){const v=undo;undo=null;return restore(v,false);}
    if(look==='export')return M.download('mizan-look.json',JSON.stringify(L.snapshot(),null,2),'application/json');
    if(look==='reset'){
      if(await M.confirm('بازنشانی ظاهر','ظاهر و چیدمان فعلی به پیش‌فرض برگردد؟ طرح‌های ذخیره‌شده، سوابق، حساب و یادآورها حفظ می‌شوند.','بازنشانی'))restore(defaults());
      return;
    }
    if(look==='clear')update({[currentMode()]:null});
    if(look==='system'){
      const a=L.systemAccent();
      if(!a)return M.toast('رنگ سیستم در این دستگاه در دسترس نیست. رنگ تأکید را دستی انتخاب کن.');
      const mode=currentMode();update({[mode]:{...(p[mode]||baseColors()),accent:a}});M.applyTheme();syncSkin();M.render();return;
    }
    if(look==='up'||look==='down'){
      const a=ordered().map(([k])=>k),i=a.indexOf(id),other=a[i+(look==='up'?-1:1)];
      if(!other)return;
      update({nav:p.nav.map(k=>k===id?other:k===other?id:k)});
    }
    redraw();
    if(id)M.$$('[data-look]').find(b=>b.dataset.id===id&&b.dataset.look===look&&!b.disabled)?.focus({preventScroll:true});
  };
  L.input=t=>{
    const {pref,color}=t.dataset;
    if(color){
      const mode=currentMode(),c={...(p[mode]||baseColors()),[color]:t.value};
      update({[mode]:c});M.applyTheme();syncSkin();return true;
    }
    if(pref&&t.type==='range'){
      update({[pref]:Number(t.value)});M.applyTheme();
      t.closest('label').querySelector('output').textContent=M.fa(p[pref])+t.dataset.unit;
      return true;
    }
    return false;
  };
  L.change=async t=>{
    if(t.hasAttribute('data-look-import')){
      const file=t.files?.[0];t.value='';
      if(!file)return;
      let v;
      try{if(file.size>262144)throw Error('size');v=L.parse(await file.text());}
      catch{return M.toast('فایل ظاهر میزان معتبر نیست.');}
      if(await M.choose('ورود ظاهر','رنگ‌ها و چیدمان هر دو نما جایگزین شوند؟ سوابق و اطلاعات حساب دست‌نخورده می‌مانند.',[{label:'اعمال ظاهر',value:true,cls:'primary'}]))restore(v);
      return;
    }
    const {pref,id}=t.dataset;
    if(!L.input(t)){
      const value=t.type==='checkbox'?t.checked:t.value;
      if(pref==='view')setDay(value==='full');
      else if(pref==='visible')update({hidden:toggle(p.hidden,id)});
      else if(['lightAt','darkAt'].includes(pref)&&(!value||value===p[pref==='lightAt'?'darkAt':'lightAt']))M.toast('دو زمان متفاوت انتخاب کنید.');
      else if(['jalali','hijri','gregorian'].includes(pref)&&!value&&!['jalali','hijri','gregorian'].some(k=>k!==pref&&p[k]))M.toast('یک تقویم باید فعال بماند.');
      else {update({[pref]:value}); if(pref==='categories')applyCategoryDefaults();}
    }
    if(t.type==='range'){M.renderNav();return;}
    redraw();
    M.$$('[data-pref],[data-color]').find(n=>n.dataset.pref===pref&&n.dataset.id===id&&n.dataset.color===t.dataset.color)?.focus({preventScroll:true});
  };
})();

/* MIZAN — salawat intentions: the salawat counter keeps one total per day (`v`); the part said for each personal intention is `by` on the same entry
   (intention id → count), so milestones, reports and group totals still see one number. `v − sum(by)` is the general (no intention) part.
   The intentions themselves are `settings.salawatIntents` ([{id, name}], at most 12) and back up/sync with the other settings. */
(() => {
  const E = M.esc, ID = 'h_salawat', MAX = 12, S = () => M.state.config.settings;
  const personalList = () => S().salawatIntents || [];
  const list = () => {
    const own = personalList(), ids = new Set(own.map(i => i.id));
    return [...own, ...(M.groupSalawatIntents?.() || []).filter(i => !ids.has(i.id))];
  };
  M.intents = list;
  const sel = () => { let v = ''; try { v = globalThis.localStorage?.getItem('mizan-intent') || ''; } catch {} return list().some(i => i.id === v) ? v : ''; };
  M.intentSel = sel;
  const sum = by => Object.values(by || {}).reduce((a, n) => a + n, 0);
  /** What is recorded today for one intention ('' = general). */
  M.salawatBucket = (date, intent = sel()) => {
    const e = M.entry(date, ID) || {}, v = Number(e.v) || 0;
    return intent ? (e.by?.[intent] || 0) : Math.max(0, v - sum(e.by));
  };
  /** Add (or take away) `delta` for an intention. A decrease never goes below what that intention has. */
  M.salawatAdd = (date, delta, intent = sel()) => {
    delta = Math.round(Number(delta) || 0);
    const e = M.entry(date, ID) || {}, by = { ...e.by }, bucket = M.salawatBucket(date, intent);
    if (delta < 0) delta = -Math.min(-delta, bucket);
    if (!delta) return;
    if (intent) { const n = (by[intent] || 0) + delta; if (n > 0) by[intent] = n; else delete by[intent]; }
    M.setValue(date, ID, Math.max(0, (Number(e.v) || 0) + delta), by);
  };
  M.salawatSetBucket = (date, n, intent = sel()) => M.salawatAdd(date, Math.max(0, Math.round(Number(n) || 0)) - M.salawatBucket(date, intent), intent);
  /** The day's split: [{id, name, n}] for each intention with something said, plus the general part. */
  M.salawatSplit = date => {
    const e = M.entry(date, ID) || {}, rows = list().filter(i => e.by?.[i.id]).map(i => ({ id: i.id, name: i.name, n: e.by[i.id] }));
    return { rows, general: Math.max(0, (Number(e.v) || 0) - sum(e.by)), total: Number(e.v) || 0 };
  };
  M.salawatByIntent = () => {
    const all = {}, today = {}, t = M.todayKey();
    for (const [d, day] of Object.entries(M.state.days)) for (const [k, n] of Object.entries(day.e?.[ID]?.by || {})) { all[k] = (all[k] || 0) + n; if (d === t) today[k] = n; }
    return { all, today };
  };
  M.intentChips = date => {
    const cur = sel(), sp = M.salawatSplit(date);
    const short = n => n.length > 22 ? n.slice(0, 21) + '…' : n;
    const chip = (id, name) => `<button type="button" class="${id === cur ? 'on' : ''}" data-intent="${E(id)}" aria-pressed="${id === cur}" title="${E(name)}"><span>${E(short(name))}</span></button>`;
    const active = list().find(i => i.id === cur);
    /* a long intention is cut on its chip; its full text shows once, under the chips, only while it is the chosen one */
    const full = active && active.name.length > 22 ? `<p class="intent-active"><span>نیت انتخاب‌شده:</span> ${E(active.name)}</p>` : '';
    const line = sp.rows.length + (sp.general ? 1 : 0) > 1 ? `<p class="intent-line">${sp.rows.map(r => `${E(short(r.name))}: <bdi>${M.num(r.n)}</bdi>`).join(' · ')}${sp.general ? ` · عمومی: <bdi>${M.num(sp.general)}</bdi>` : ''}</p>` : '';
    return `<div class="intent-box" data-date="${E(date)}"><div class="intent-chips" role="group" aria-label="انتخاب نیت صلوات">${chip('', 'عمومی')}${list().map(i => chip(i.id, i.name)).join('')}<button type="button" class="intent-add" data-intent-manage aria-label="مدیریت نیت‌ها">${M.icon('plus')} نیت</button></div>${full}${line}</div>`;
  };
  M.intentRefresh = () => globalThis.document?.querySelectorAll('.intent-box').forEach(b => { b.outerHTML = M.intentChips(b.dataset.date); });
  function manage() {
    const draw = () => {
      const { all, today } = M.salawatByIntent();
      return `<form class="form intent-form">${personalList().length ? personalList().map(i => `<div class="intent-row" data-id="${E(i.id)}">
        <input class="input" maxlength="30" value="${E(i.name)}" aria-label="نام نیت"><small>امروز ${M.num(today[i.id] || 0)} · کل ${M.num(all[i.id] || 0)}</small>
        <button type="button" class="icon-btn" data-del aria-label="حذف نیت ${E(i.name)}">${M.icon('trash')}</button></div>`).join('') : '<p class="hint">هنوز نیتی نساخته‌اید. مثلاً «سلامتی امام زمان (عج)»، «شفای بیماران»، «شادی روح پدر».</p>'}
        ${personalList().length < MAX ? '<div class="intent-new"><input class="input" name="new" maxlength="30" placeholder="نیت تازه"><button class="btn primary">افزودن</button></div>' : '<p class="hint">حداکثر ۱۲ نیت.</p>'}
        <p class="hint">جمع صلوات هر روز همان یک عدد است؛ نیت‌ها فقط تقسیم آن را نشان می‌دهند. با حذف یک نیت، شمارش‌هایش به «عمومی» برمی‌گردد.</p></form>`;
    };
    M.sheet('نیت‌های صلوات', draw(), (root, close) => {
      const form = () => root.querySelector('.intent-form');
      const redo = () => { (root.matches?.('.sheet-body') ? root : root.querySelector('.sheet-body')).innerHTML = draw(); M.intentRefresh(); };
      root.addEventListener('submit', e => {
        e.preventDefault();
        const inp = form().elements.new, name = inp?.value.trim();
        if (!name || personalList().length >= MAX) return;
        if (personalList().some(i => i.name === name)) { M.toast('این نیت از قبل هست.'); return; }
        (S().salawatIntents ||= []).push({ id: M.uid('i'), name });
        M.saveConfig(); redo();
      });
      root.addEventListener('change', e => {
        const row = e.target.closest('.intent-row'), it = row && list().find(i => i.id === row.dataset.id), name = e.target.value.trim();
        if (!it) return;
        if (!name) { e.target.value = it.name; return; }
        it.name = name; M.saveConfig(); M.intentRefresh();
      });
      root.addEventListener('click', async e => {
        const b = e.target.closest('[data-del]'), row = b?.closest('.intent-row');
        if (!row) return;
        const it = personalList().find(i => i.id === row.dataset.id);
        if (!it || !await M.confirm('حذف نیت', `«${it.name}» حذف شود؟ شمارش‌هایش به «عمومی» برمی‌گردد و جمع صلوات تغییری نمی‌کند.`)) return;
        const dates = [];
        for (const [d, day] of Object.entries(M.state.days)) { const en = day.e?.[ID]; if (en?.by?.[it.id]) { en.by = { ...en.by }; delete en.by[it.id]; if (!Object.keys(en.by).length) delete en.by; en.t = Date.now(); dates.push(d); } }
        S().salawatIntents = list().filter(i => i.id !== it.id);
        try { if (globalThis.localStorage?.getItem('mizan-intent') === it.id) globalThis.localStorage.setItem('mizan-intent', ''); } catch {}
        if (dates.length) M.saveDays(dates);
        M.saveConfig(); redo();
      });
    }, { onClose: () => { if (M.view === 'today' || M.view === 'tasbih') M.render?.(); } });
  }
  globalThis.document?.addEventListener('click', e => {
    const b = e.target.closest?.('[data-intent],[data-intent-manage]');
    if (!b) return;
    if (b.matches('[data-intent-manage]')) { manage(); return; }
    try { globalThis.localStorage?.setItem('mizan-intent', b.dataset.intent); } catch {}
    M.intentRefresh();
    M.redrawItem?.(ID);
  });
})();
