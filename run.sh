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
echo "== 9) «ملخص الشهر»: مفيش مربع واقف لوحده جنبه نص فاضي"
node "$K/t94.js" 2>&1 | tail -1 | grep -q "T94 OK" || { node "$K/t94.js" 2>&1 | grep "✗"; fail=1; }
echo "== 10) «ملخص الشهر»: 80 حالة (جنيه/دولار، شهر مفتوح/مقفول، كل عدد مربعات)، وزرار «التقارير»، و«تعطي مصروفًا» مش مكررة في الرئيسية"
mkdir -p "$K/out"; node "$K/t94m.js" > "$K/out/t94m.txt" 2>&1; grep -q "^BAD\|ERR" "$K/out/t94m.txt" && { grep "^BAD\|ERR" "$K/out/t94m.txt"; fail=1; }
node "$K/t94h.js" 2>&1 | tail -1 | grep -q "T94H OK" || { node "$K/t94h.js" 2>&1 | grep "✗"; fail=1; }
echo "== 11) الرئيسية في «البيت»: اللي ليه صفحة تانية مقفول من الأول ويتفتح من «تخصيص الشكل»؛ وعملة الصرف بالدولار في مصر بتحذّر وتتصلّح"
node "$K/t94d.js" 2>&1 | tail -1 | grep -q "T94D OK" || { node "$K/t94d.js" 2>&1 | grep "✗"; fail=1; }
node "$K/t94c.js" 2>&1 | tail -1 | grep -q "T94C OK" || { node "$K/t94c.js" 2>&1 | grep "✗"; fail=1; }
node "$K/t94q.js" 2>&1 | tail -1 | grep -q "T94Q OK" || { node "$K/t94q.js" 2>&1 | grep "✗"; fail=1; }
echo "== 12) التحويل بين المحافظ: «تحويشة ولا مصروف؟»، ريال ← البنك الأهلي بالجنيه، والسعر «1 ر.س = كام جنيه»"
node "$K/t95x.js" 2>&1 | tail -1 | grep -q "T95X OK" || { node "$K/t95x.js" 2>&1 | grep "✗"; fail=1; }
node "$K/t95z.js" 2>&1 | tail -1 | grep -q "T95Z OK" || { node "$K/t95z.js" 2>&1 | grep "✗"; fail=1; }
node "$K/t95n.js" 2>&1 | tail -1 | grep -q "T95N OK" || { node "$K/t95n.js" 2>&1 | grep "✗"; fail=1; }
node "$K/t95f.js" 2>&1 | tail -1 | grep -q "T95F OK" || { node "$K/t95f.js" 2>&1 | grep "✗"; fail=1; }
node "$K/t95g.js" 2>&1 | tail -1 | grep -q "T95G OK" || { node "$K/t95g.js" 2>&1 | grep "✗"; fail=1; }
node "$K/t96b.js" 2>&1 | tail -1 | grep -q "T96B OK" || { node "$K/t96b.js" 2>&1 | grep "✗"; fail=1; }
echo "== نسخة 97: إدّاء العهدة مايطلّعش «صرفت أكثر من حدّك»، والكارت بيقول «أعطيت عهدة … اليوم»، ومصروفك إنت بيطلّعها"
node "$K/t97a.js" 2>&1 | tail -1 | grep -q "T97A OK" || { node "$K/t97a.js" 2>&1 | grep "✗"; fail=1; }
echo "== نسخة 97: شاشة دخول العهدة 3 خطوات وزرار جوجل باين"
node "$K/t97b.js" 2>&1 | tail -1 | grep -q "T97B OK" || { node "$K/t97b.js" 2>&1 | grep "✗"; fail=1; }
echo "== نسخة 97: حماية الصفحة مابتمنعش حاجة البرنامج بيستعملها، وبتمنع أي عنوان غريب"
node "$K/t97c.js" 2>&1 | tail -1 | grep -q "T97C OK" || { node "$K/t97c.js" 2>&1 | grep "✗"; fail=1; }
echo "== قرارات المالك: الدولار اللي ماتحوّلش برّه حد اليوم والرئيسية، بينتقل للشهر الجديد، الوون، «بتصرف بإيه»، حجم الخط 80–130%"
node "$K/t97d.js" 2>&1 | tail -1 | grep -q "T97D OK" || { node "$K/t97d.js" 2>&1 | grep "✗"; fail=1; }
echo "== لينك النقل من العنوان القديم (#move=) على موبايل جديد بيوصّل الأرقام"
node "$K/t97e.js" 2>&1 | tail -1 | grep -q "T97E OK" || { node "$K/t97e.js" 2>&1 | grep "✗"; fail=1; }
pkill -f "http.server 8765" 2>/dev/null
[ $fail = 0 ] && echo "✅ كله نجح" || { echo "❌ فيه حاجة فشلت. ماتنشرش."; exit 1; }
