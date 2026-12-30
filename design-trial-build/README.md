# Design trial build (NOT for main: delete this folder before any merge)
`python3 design-trial-build/build_trial.py` makes `design-trial-build/trial/index.html` from `index.html`:
sample data (relative dates, sample budgets), in-memory storage when the viewer blocks it, no service worker,
the «الحالي | الجديد | ↺» bar, and `window.__NL` instead of `masrofat_newlook`.
Copy logo.png, mic-192.png, qr.png, favicon.ico next to it, plus `picker-key.js` holding `window.MASROFATI_PICKER_KEY='';`,
then republish the owner's private artifact «مصروفاتي: تجربة الشكل الجديد» (slug 4af9450a-894b-40a8-bf82-ecbffc5ed3d6).
Tests: serve the trial folder on :8766, then `node trial.js <out>`, `node trial2.js <out>`, `node full.js <out>`.
