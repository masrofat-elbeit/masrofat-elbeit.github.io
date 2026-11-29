# فيديو إعلان «مصروفات البيت»

الفيديو النهائي: `masrofat-promo-52s.mp4`. مقاسه 1080×1920 (طولي)، وطوله 52 ثانية، فينفع حالة واتساب وفيسبوك وريلز.
رابط التنزيل المباشر بعد الرفع على `main`: https://masrofat-elbeit.github.io/promo-video/masrofat-promo-52s.mp4

الفيديو ده **مش جزء من التطبيق**. `sw.js` ما بيخزّنهوش، ومفيش داعي تغيّر `CACHE` علشانه.

## الملفات
| الملف | وظيفته |
|---|---|
| `promo7.html` | المشاهد كلها. الدالة `render(t)` بترسم اللقطة عند الثانية `t`، وتقسيم المشاهد في `SEQ` (بالـ bar، والـ bar الواحد = 1.875 ث على 128 BPM). |
| `music5.py` | بيألّف المزيكا ويكتب `music5.wav` (مولّدة بالكود، فمفيش حقوق ملكية). |
| `rec.js` | بيسجّل شاشة التطبيق الحقيقي (إضافة مصروف، ودفع فواتير، والتقارير) في `rec_add/` و`rec_report/`، ومعاها `marks.json` فيه توقيت كل خطوة. |
| `shots2.js` و`shots3.js` | بياخدوا صور شاشات التطبيق ببيانات تجريبية، وبيحطوها في `shots2/` و`shots3/`. |
| `rend7.js` | بيرسم اللقطات في `frames7/` (30 لقطة في الثانية). |

## إعادة البناء (Playwright، من غير أي حساب Google حقيقي)
1. انسخ التطبيق لفولدر مؤقت `site/`. في `index.html`، بعد سطر `document.addEventListener('focusout'…` (جوه الـ IIFE الكبير)، ضيف السطر ده علشان السكريبتات توصل لبيانات التطبيق:
   `window.T={sample,fill,save,go,openSheet,closeSheet,VOICE,render,get S(){return S},set S(v){S=v},set cur(v){curId=v}};`
2. شغّل `python3 -m http.server 8765` من جوه `site/`، و`python3 -m http.server 8766` من جوه `promo-video/`.
3. شغّل `node rec.js` (و`node shots2.js` و`node shots3.js` لو محتاج صور جديدة).
4. شغّل `python3 music5.py`، وبعده `node rend7.js full`.
5. ركّب الصورة على الصوت:
   `ffmpeg -framerate 30 -i frames7/f%05d.jpg -i music5.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 52.3 masrofat-promo-52s.mp4`

لو عايز تشوف لقطات معينة من غير ما ترسم الفيديو كله: `node rend7.js preview 3 12 24` (بيعمل `p7_<t>.png`).
