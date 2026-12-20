# CarClue: دليل إطلاق الموقع
إعداد: Mussab J Alaraj

## محتوى المجلد
| الملف | شو هو |
|---|---|
| index.html | اللعبة نفسها |
| about.html | صفحة "من نحن"، وAdSense بيطلبها |
| privacy.html | سياسة الخصوصية، وAdSense بيطلبها |
| contact.html | صفحة التواصل، وAdSense بيطلبها |
| og-image.png | الصورة اللي بتطلع لما حدا يشارك الرابط على واتساب أو فيسبوك أو X |
| ads.txt | ملف AdSense، بتعدّله بعد الموافقة |
| robots.txt و sitemap.xml | عشان Google يلاقي موقعك |
| MARKETING - دليل الدعاية.md | كل نصوص الدعاية وخطة النشر |

## الخطوة ١: الدومين
الدومين: playcarclue.to

## الخطوة ٢: ارفع الموقع ببلاش على Netlify (٥ دقائق)
1. افتح https://app.netlify.com/drop
2. فك ضغط هاد المجلد، واسحب المجلد كامل وافلته على الصفحة.
3. سجّل دخول عشان يضل الموقع محفوظ.
4. من Domain settings اربط الدومين اللي حجزته، واتبع التعليمات.

## الخطوة ٣: حدّث robots.txt و sitemap.xml
افتحهم بأي محرر نصوص، وبدّل playcarclue.to بالدومين تبعك، وارفع المجلد مرة ثانية.

## الخطوة ٤: قدّم على Google AdSense
1. https://adsense.google.com/start/ وحط الدومين تبعك.
2. Google بيعطيك كود `<script ...>`. افتح index.html، ودوّر على السطر اللي فيه
   `ADSENSE: after Google approves your site` والصق الكود تحته مباشرة.
3. افتح ads.txt، وبدّل XXXXXXXXXXXXXXXX برقم الناشر تبعك.
4. ارفع المجلد مرة ثانية، واستنى الموافقة (من كم يوم لأسابيع).

## الخطوة ٥: سجّل الموقع على Google
https://search.google.com/search-console ، ضيف الدومين وارفع sitemap.xml.

## ملاحظات
- الإحصائيات بتنحفظ عند كل لاعب على جهازه، ما في قاعدة بيانات وما في تكاليف.
- اللعبة بتمشي لحالها، كل يوم سيارة جديدة، وما بتحتاج تحديث.
- سياسة الخصوصية نموذج عام وليست استشارة قانونية. إذا كبر الموقع، راجعها مع مختص.

© 2026 Mussab Jawad Alaraj. All rights reserved.
