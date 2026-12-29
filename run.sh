#!/bin/bash
# مراجعة ثابتة قبل كل نشر. شغّلها من مجلد الـrepo:  bash ../checks/run.sh   (أو المسار الذي فيه هذا المجلد)
# تحتاج playwright و chromium (موجودين في جلسات Claude Code السحابية).
K="$(cd "$(dirname "$0")" && pwd)"; R="${1:-$(pwd)}"; mkdir -p "$K/out"
(cd "$R" && python3 -m http.server 8765 >/dev/null 2>&1 &) ; sleep 1
fail=0
echo "== 1) البيانات القديمة + كل الأشكال فاتح وغامق، Chrome وسامسونج"
node "$K/rev.js" >/dev/null 2>&1; python3 - "$K/out/r.json" <<'P' || fail=1
import json,sys
bad=[r for r in json.load(open(sys.argv[1])) if r['errs'] and r['name']!='google-blocked']
for r in json.load(open(sys.argv[1])): print(' ',r['name'],'OK' if not r['errs'] or r['name']=='google-blocked' else r['errs'][:2])
sys.exit(1 if bad else 0)
P
for U in chr sams; do
  echo "== 2) العهدة من أولها لآخرها ($U): رابط ← تسجيل ← يوصل للمدير ← مفيش حساب مرتين"
  out=$(UA=$U PORT=8765 node "$K/e2e/flow.js" 2>&1); echo "$out" | grep "^[0-9]\|errors" | cut -c1-170
  echo "$out" | grep -q "errors owner \[\] person \[\]" || fail=1
  echo "$out" | grep -q "owner daily total 3100" || fail=1
done
echo "== 3) «اعرض مثالًا» للعرض بس ومابيتحفظش"; o=$(node "$K/t87.js" 2>&1); echo "$o" | cut -c1-170
echo "$o" | grep -q "saved has سارة true\|still example? true" && fail=1
echo "== 4) التحديث بيسيبك في نفس الصفحة"; node "$K/t87r.js" 2>&1 | cut -c1-170
echo "== 5) نسخة 89: رابط ?k= على موبايل جديد، العهدة | مصروفاتي من أول يوم، «+» بيسأل، عهدة اتصرفت بزيادة، التحديث والمدير داخل بجوجل"
node "$K/t89.js" 2>&1 | tail -30 | grep -q "T89 OK" || { node "$K/t89.js" 2>&1 | grep "✗"; fail=1; }
echo "== 6) موبايل العهدة: التلات اختيارات في «مسح البيانات» و«أزل العهدة» بضغطتين وبيشتغلوا فعلًا"
node "$K/t89d.js" 2>&1 | tail -3 | grep -q "T89D OK" || { node "$K/t89d.js" 2>&1 | grep "✗"; fail=1; }
echo "== 7) «احذف كل بياناتي»: رسالة جوه البرنامج، يمسح ملف Drive كمان، وإلغاء جوجل مايمسحش حاجة بعدين"
mkdir -p "$K/out"; node "$K/t91.js" 2>&1 | tail -2 | grep -q "ALL OK" || { node "$K/t91.js" 2>&1 | grep "✗"; fail=1; }
echo "== 8) الدولارات اللي ماتحوّلتش بتنتقل للشهر الجديد وتتضاف على الراتب"
node "$K/t91u.js" 2>&1 | tail -2 | grep -q "T91U OK" || { node "$K/t91u.js" 2>&1 | grep "✗"; fail=1; }
pkill -f "http.server 8765" 2>/dev/null
[ $fail = 0 ] && echo "✅ كله نجح" || { echo "❌ فيه حاجة فشلت. ماتنشرش."; exit 1; }
