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
الدومين: getcarclue.com. احجزه من https://porkbun.com (حوالي ١٢$ بالسنة).

## الخطوة ٢: الموقع شغّال على GitHub Pages
الموقع منشور من ريبو MUSSABARAJ/carclue على https://mussabaraj.github.io/carclue/ ، وأي تعديل بتعمله على الريبو بينزل لحاله.
لربط الدومين بعد ما تحجزه:
1. بـ Porkbun، افتح DNS تبع getcarclue.com واحذف السجلات الافتراضية، وبعدين ضيف:
   - أربع سجلات A للاسم الفاضي (@): 185.199.108.153 و 185.199.109.153 و 185.199.110.153 و 185.199.111.153
   - سجل CNAME للاسم www قيمته mussabaraj.github.io
2. بـ GitHub، افتح Settings ثم Pages، واكتب getcarclue.com بخانة Custom domain واكبس Save.
3. بعد ما يشتغل الدومين (من دقائق لساعات)، فعّل خيار Enforce HTTPS.

## الخطوة ٣: حدّث robots.txt و sitemap.xml
جاهزين على getcarclue.com، ما بدهم إشي.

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
