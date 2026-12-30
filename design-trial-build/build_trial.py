import sys
import os;S=os.path.dirname(os.path.abspath(__file__))+'/';os.makedirs(S+'trial',exist_ok=True)
s=open('/home/user/masrofat-elbeit.github.io/index.html',encoding='utf-8').read()
inj=open(S+'trial_inj.html').read();bar=open(S+'trial_bar.html').read()
def rep(o,n):
    global s
    assert s.count(o)==1,o[:60]
    s=s.replace(o,n)
rep('<head>','<head>\n'+inj)
rep("if('serviceWorker' in navigator && location.protocol.startsWith('http')){","if(false){")
rep('</body>',bar+'</body>')
rep("const NEWLOOK=()=>SKIN()==='beit'&&DEV('masrofat_newlook','')==='1';","const NEWLOOK=()=>SKIN()==='beit'&&window.__NL==='1';")
rep("function render(){const sw=bkSwap();","window.__trialRender=()=>{try{closeSheet()}catch(e){}if(tab!=='home')go('home');else{render();scrollTo(0,0)}};\nfunction render(){const sw=bkSwap();")
rep('<title>مصروفاتي</title>','<title>مصروفاتي</title>\n<meta name="claude:search" content="نسخة تجربة من تطبيق مصروفات بيت بالعربي على مقاس الموبايل، بأرقام وهمية. فيها زرار يبدّل بين الشكل الحالي والشكل الجديد علشان تقارن بينهم. Household expenses app trial with an old/new design switch.">')
open(S+'trial/index.html','w',encoding='utf-8').write(s);print('built')
