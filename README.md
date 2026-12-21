# فوليو — تحويل PDF العربي إلى EPUB

المشروع يدعم **Cloudflare Pages** و **Netlify**. واجهة التحويل تعمل داخل المتصفح، وخدمة OCR تعمل كدالة خلفية عند الحاجة فقط.

## النشر على Cloudflare Pages (الموصى به)

1. ارفع محتويات هذا المجلد إلى مستودع GitHub.
2. من Cloudflare افتح **Workers & Pages → Create → Pages → Connect to Git**.
3. اختر المستودع، واجعل:
   - Framework preset: `None`
   - Build command: اتركه فارغاً
   - Build output directory: `/` أو `.` حسب واجهة الإعداد
4. انشر المشروع.
5. افتح **Settings → Variables and Secrets** في مشروع Pages، وأضف:
   - `GEMINI_API_KEY` — Secret (مطلوب لتفعيل OCR بالذكاء الاصطناعي).
   - `GEMINI_MODEL` — نص اختياري؛ الافتراضي `gemini-3.5-flash`.
   - `ALLOWED_ORIGINS` — اختياري، مثل `https://your-site.pages.dev`، أو نطاقك المخصص. اتركه غير مضبوط للسماح بطلبات نفس الموقع دون قائمة تقييد إضافية.
6. أعد النشر بعد إضافة المتغيرات.

ملف `functions/api/ocr.js` ينشئ المسار `/api/ocr` تلقائياً في Cloudflare Pages Functions. لا تحتاج إلى خادم منفصل أو `wrangler.toml` لهذا النشر.

## النشر على Netlify

المجلد ما زال يحتوي على `netlify.toml` و `netlify/functions/ocr.js`.
ارفع المجلد كاملاً إلى Netlify، وأضف متغيرات البيئة نفسها من إعدادات الموقع. ملف `netlify.toml` يوجّه `/api/ocr` إلى Netlify Function.

## ملاحظات مهمة

- الصفحات النصية تُعالج محلياً في متصفح المستخدم ولا تُرفع إلى الخادم.
- الصفحات الممسوحة تُرسل كصورة إلى Gemini عبر الدالة الخلفية. لا يتم تخزين ملف PDF على الموقع.
- إذا لم تضف `GEMINI_API_KEY`، يبقى التحويل المباشر متاحاً، ويستخدم الموقع Tesseract محلياً للصفحات الممسوحة.
- حد حجم ملف PDF في الواجهة هو 100 ميغابايت. هذا لا يعني أن طلب OCR الواحد بهذا الحجم؛ كل طلب OCR يرسل صورة صفحة واحدة.
- حد الصورة المرسل إلى دالة OCR مضبوط في الكود عند 6 ميغابايت تقريباً.
- تأكد من أن اسم نموذج Gemini الذي تضبطه متاح في حساب Google AI Studio.
