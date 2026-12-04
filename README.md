# الموقع

- البناء: `node scripts/build_viewer.ts` يكتب ملفات المصاحف في `site/data/m/` والخطوط في `site/fonts/` (لا تُرفع إلى المستودع).
- التشغيل محليًا: `cd site && python3 -m http.server`.
- يفتح دائمًا على حفص (`home` في السجل)، وكل مصحف آخر يُنزَّل عند اختياره ويُحفظ في المتصفح للاستخدام دون اتصال، ومن قائمة الروايات زر لتنزيل الكل.

## إضافة رواية
1. ضع ملف مصحفها `site/data/m/<اسم>.json` (الصيغة نفسها: ayahs, pages, total, sites, ws, cls … كما يكتبها build_viewer.ts).
2. في `site/data/riwayat.json` عند الراوي: `"mushaf": "<اسم>"`، و`"title"`، و`"focus"` (أسماء الهامش التي تُبرز، أو null)، واجعل `"status": "ready"`.
3. لا تغيير في app.js.
