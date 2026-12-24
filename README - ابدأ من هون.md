# CarClue: دليل إطلاق الموقع
إعداد: Mussab J Alaraj

## محتوى المجلد
| الملف | شو هو |
|---|---|
| index.html | اللعبة نفسها |
| guides.html | أدلة اللعب والاستراتيجية وتاريخ السيارات |
| about.html | صفحة "من نحن"، وAdSense بيطلبها |
| privacy.html | سياسة الخصوصية، وAdSense بيطلبها |
| terms.html | شروط الاستخدام، وAdSense بيطلبها |
| contact.html | صفحة التواصل، وAdSense بيطلبها |
| og-image.png | الصورة اللي بتطلع لما حدا يشارك الرابط على واتساب أو فيسبوك أو X |
| ads.txt | ملف AdSense، بتعدّله بعد الموافقة |
| robots.txt و sitemap.xml | عشان Google يلاقي موقعك |
| MARKETING - دليل الدعاية.md | كل نصوص الدعاية وخطة النشر |

## الخطوة ١: الدومين
الدومين العام للموقع: https://playcarclue.to/

## الخطوة ٢: انشر الملفات على الاستضافة
ارفع ملفات الجذر (`index.html` والصفحات و`ads.txt` و`robots.txt` و`sitemap.xml`) إلى الاستضافة التي تخدم playcarclue.to. نسخة GitHub Pages على https://mussabaraj.github.io/carclue/ منفصلة عن الدومين العام، فلا تعتمد عليها لمراجعة AdSense.

ارفع معهم كمان `manifest.webmanifest` و`sw.js` ومجلد `icons`، حتى تتثبت اللعبة على الموبايل وتشتغل بدون نت. الأسهل تربط مشروع Netlify بهالريبو مرة وحدة، وبعدها كل تحديث بينزل لحاله.

## الخطوة ٣: حدّث robots.txt و sitemap.xml
جاهزين على https://playcarclue.to/sitemap.xml، ما بدهم إشي.

## الخطوة ٤: قدّم على Google AdSense
1. https://adsense.google.com/start/ وحط الدومين playcarclue.to.
2. كود AdSense ووسم الحساب موجودان في رأس كل صفحة عامة.
3. ملف ads.txt يحتوي سطر الناشر: `google.com, pub-2073979957196071, DIRECT, f08c47fec0942fa0`
4. بعد رفع الملفات، استنى الموافقة (من كم يوم لأسابيع).

## الخطوة ٥: سجّل الموقع على Google
https://search.google.com/search-console ، ضيف الدومين وارفع sitemap.xml.

## ملاحظات
- الإحصائيات بتنحفظ عند كل لاعب على جهازه، ما في قاعدة بيانات وما في تكاليف.
- السيارات اللي انضافت بـ 24/12/2026 بتقدر تخمّنها من هلأ، وبتبلش تطلع كسيارة اليوم من 8/1/2027.
- اللعبة بتمشي لحالها، كل يوم سيارة جديدة، وما بتحتاج تحديث.
- سياسة الخصوصية نموذج عام وليست استشارة قانونية. إذا كبر الموقع، راجعها مع مختص.

© 2026 Mussab Jawad Alaraj. All rights reserved.
