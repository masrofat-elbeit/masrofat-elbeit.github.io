import numpy as np, json
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; BPM=128; B=60/BPM; BAR=4*B; S16=B/4
END=52.3; N=int(SR*END)+SR
rng=np.random.default_rng(7)
def buf(): return np.zeros(N)
def at(dst,t,x,g=1.0):
    i=int(t*SR)
    if i>=N: return
    x=x[:N-i]; dst[i:i+len(x)]+=g*x
def T(d): return np.arange(int(d*SR))/SR
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def saw(f,t,ph=0): return 2*((t*f+ph)%1)-1
def env(t,a=.005,d=4.0):
    return np.minimum(1,t/a)*np.exp(-t*d)
def note(m): return 440*2**((m-69)/12)
# ---------- drum sounds ----------
def kick():
    t=T(.45); f=45+110*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*7)*1.0+ hp(rng.standard_normal(len(t)),3000)*np.exp(-t*300)*.3
def clap():
    t=T(.3); n=bp(rng.standard_normal(len(t)),900,3500); e=np.zeros(len(t))
    for k,o in enumerate([0,.011,.022]): e+=(t>=o)*np.exp(-(t-o).clip(0)*(60 if k<2 else 16))
    return n*e*.9
def hat(open_=False):
    t=T(.25 if open_ else .06); return hp(rng.standard_normal(len(t)),7500)*np.exp(-t*(14 if open_ else 70))*.35
def crash(d=2.5):
    t=T(d); return hp(rng.standard_normal(len(t)),4500)*np.exp(-t*1.8)*.45
def boom(d=2.2):
    t=T(d); f=30+70*np.exp(-t*6); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*1.6)*1.1
def tick(f=1800):
    t=T(.05); return np.sin(2*np.pi*f*t)*np.exp(-t*90)*.35
def riser(d):
    t=T(d); n=rng.standard_normal(len(t)); k=(t/d)**2
    out=np.zeros(len(t)); seg=int(.05*SR)
    for s in range(0,len(t),seg):  # sweeping band
        c=400+6000*(s/len(t))**2; out[s:s+seg]=bp(n[s:s+seg+1000],c*.6,min(c*1.6,20000))[:len(out[s:s+seg])]
    sw=np.sin(2*np.pi*np.cumsum(200+1400*(t/d)**2)/SR)*.25
    return (out*.6+sw)*k
def whoosh(d=.45):
    t=T(d); n=bp(rng.standard_normal(len(t)),500,4000); e=np.sin(np.pi*t/d)**2
    return n*e*.25
# ---------- tonal ----------
def supersaw(fr,d,cut,dec=3.0,amp=.18):
    t=T(d); x=np.zeros(len(t))
    for f in fr:
        for det in (-0.12,-0.05,0,0.05,0.12):
            x+=saw(f*2**(det/12),t,rng.random())
    x=lp(x,cut)/ (len(fr)*5)
    return x*env(t,.01,dec)*amp*8
def pluck(f,d=.25):
    t=T(d); x=saw(f,t)+.5*saw(f*2.005,t)
    return lp(x,3500)*env(t,.003,9)*.22
def bass(f,d):
    t=T(d); x=saw(f,t)+.6*np.sin(2*np.pi*f*t)
    return lp(x,600)*env(t,.004,5)*.5
PROG=[('D',[62,65,69],38),('Bb',[58,62,65],34),('C',[60,64,67],36),('A',[57,61,64],33)]
kickL,clapL,hatL,fxL,chL,bsL,ldL=[buf() for _ in range(7)]
duck=np.ones(N)
def add_kick(t):
    at(kickL,t,kick()); i=int(t*SR); dd=T(.3); g=1-.65*np.exp(-dd*12)
    j=min(N,i+len(g)); duck[i:j]=np.minimum(duck[i:j],g[:j-i])
# bars layout (scene starts): 0,3,6,8,11,15,19,21,25,28  end 31
SC_OLD=[0,3,6,8,11,14,20,22,25,28]
REV_BAR=26
def bart(b): return b*BAR
def drop_bar(b,first=False):
    name,ch,r=PROG[b%4]
    if first: at(fxL,bart(b),crash(),.9); at(fxL,bart(b),boom(1.2),.6)
    for q in range(4): add_kick(bart(b)+q*B)
    for q in (1,3): at(clapL,bart(b)+q*B,clap())
    for e in range(8): at(hatL,bart(b)+e*B/2+B/2,hat(True) if e%2==0 else hat(),.9)
    for s in range(16):
        if s%4!=0: at(hatL,bart(b)+s*S16,hat(),.35)
    for s in (2,6,10,14): at(bsL,bart(b)+s*S16,bass(note(r),S16*1.9))
    for s in (0,3,6,8,11,14): at(chL,bart(b)+s*S16,supersaw([note(m) for m in ch],S16*2.2,4200,dec=9,amp=.16))
    tones=[ch[0]+12,ch[1]+12,ch[2]+12,ch[0]+24]
    pat=[0,1,2,3,2,1,2,3,0,1,2,3,2,3,1,2]
    for s in range(16): at(ldL,bart(b)+s*S16,pluck(note(tones[pat[s]])),.8)

def bart(b): return b*BAR
def pad_bar(b,cut=900,amp=.13,dec=.5):
    name,ch,r=PROG[b%4]; at(chL,bart(b),supersaw([note(m) for m in ch],BAR,cut,dec=dec,amp=amp))
# intro 0-1: sad, suspense
for b in range(0,2):
    pad_bar(b,650,.12)
    for q in range(4): at(fxL,bart(b)+q*B,tick(1900 if q%2==0 else 1400))
at(fxL,bart(1),riser(BAR),.5)
at(fxL,bart(2),boom(1.6),1.1); at(fxL,bart(2),crash(2),.8)
pad_bar(2,1200,.14,.9)
for k in range(4): at(fxL,bart(2)+BAR/2+k*B/2,tick(1600),.9)
at(fxL,bart(3),boom(1.6),1.0); at(fxL,bart(3),crash(2.5),.9)
for b in (3,4):
    pad_bar(b,1600+(b-3)*1200,.15)
    for q in range(4): add_kick(bart(b)+q*B)
    for e in range(8): at(hatL,bart(b)+e*B/2+B/2,hat())
    name,ch,r=PROG[b%4]
    for s_ in range(0,16,2): at(bsL,bart(b)+s_*S16,bass(note(r),S16*1.8))
for k in range(16): at(clapL,bart(4)+k*S16,clap(),.25+.6*k/16)
at(fxL,bart(4),riser(BAR),.7)
CR=(5,8,9,11,14,16,17,18,19,21)
for b in range(5,23): drop_bar(b, first=b in CR)
for b in (10,13,20):
    for k in range(4): at(clapL,bart(b)+3*B+k*S16,clap(),.4+.15*k)
for k in range(8): at(fxL,bart(23)+k*B/2,tick(1700+k*60),1.2)
for k in range(8): at(clapL,bart(23)+BAR/2+k*S16,clap(),.3+.08*k)
at(fxL,bart(23),riser(BAR),.9)
at(chL,bart(23),supersaw([note(m) for m in PROG[0][1]],BAR,700,dec=.4,amp=.12))
at(fxL,bart(24),boom(2.5),1.1); at(fxL,bart(24),crash(3),1.0)
for b in range(24,27): drop_bar(b, first=(b==25))
at(fxL,bart(27),boom(2.5),1.0); at(fxL,bart(27),crash(3),.9)
at(chL,bart(27),supersaw([note(m) for m in [50,62,65,69,74]],2.2,3000,dec=1.6,amp=.2))
at(bsL,bart(27),bass(note(38),2.0)*1.2)
for b in (2,3,5,8,9,11,14,16,17,18,19,21,25): at(fxL,bart(b)-.35,whoosh(.4),.9)
# ---------- mix ----------
ir=rng.standard_normal(int(1.6*SR))*np.exp(-T(1.6)*3.2); ir/=np.sqrt((ir**2).sum())
chW=chL*duck; ldW=ldL*duck
rev=fftconvolve(chW*.5+ldW*.6+clapL*.25,ir)[:N]*.35
mix=kickL*.95+clapL*.55+hatL*.5+bsL*duck*.9+chW*.8+ldW*.55+fxL*.8+rev
mix=hp(mix,30)
mix=mix[:int(END*SR)]
fade=int(.6*SR); mix[-fade:]*=np.linspace(1,0,fade)
mix=np.tanh(mix/np.max(np.abs(mix))*2.2)/np.tanh(2.2)*.92
st=np.stack([mix,np.concatenate([[0]*int(.012*SR),mix[:-int(.012*SR)]])*.0+mix],1)
wavfile.write('music5.wav',SR,(st*32767).astype(np.int16))
