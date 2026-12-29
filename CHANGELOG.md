# CHANGELOG — CarClue وMofi
## RC 29 كانون الأول 2026 (غير منشور)
- index.html: قراءة متينة للحفظ (readSave) + مزامنة بين النوافذ (storage event)؛ تحميل AdSense مشروط بالنطاق playcarclue.to.
- _headers (جديد): nosniff، Referrer-Policy، Permissions-Policy، X-Frame-Options SAMEORIGIN، COOP؛ sw.js بلا تخزين.
- favicon.ico (جديد).
- sitemap.xml: إضافة /mofi/ وتحديث التاريخ.
- mofi/privacy.html (جديد، v2 بعد مراجعة ChatGPT)، privacy.html: فقرة Mofi وتاريخ 29 كانون الأول.
## RC v2 29 كانون الأول 2026 (غير منشور) = RC + الجولة 3
- mofi/js/play.js: load() يتحقق من أنواع الحفظ ويستبدل التالف بالافتراضي (يصلّح انهيار المرسى والقناني مع حفظ تالف).
- mofi/js/daily.js: stats() وdayRec() يتحققان من إحصاءات الكنز اليومي وسجل اليوم (يصلّح انهيار لوحة الإحصاءات).
- _headers: Content-Security-Policy مُطبَّق على /mofi/* (script-src 'self'، connect-src 'self'، object-src 'none'، base-uri 'self'، frame-ancestors 'self'، style-src مع 'unsafe-inline').
## مقترحات مفحوصة غير مدمجة في RC (بانتظار القرار)
- Category Selection V2 (ينشط يوم 37): Category Selection V2.js + اختبار + خط أساس.
- three.js r160 مقتطع: three-build/dist/three.mofi.min.js (−27% خام، −26% gzip).
## الموقع الحي 29 كانون الأول (نُشر يدوياً بيد المالك)
- CarClue + Mofi تحت /mofi/، لوحة نتائج معطّلة، رابط تحدي #vs، كراج وأيام فائتة، عجلة احتياطية من يوم 37، خوارزمية MJADay من يوم 37، تحسينات وصول. بلا _headers وfavicon.
