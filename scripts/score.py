"""Forma • 16 bars at 120 BPM. All voices and Foley synthesized at 48 kHz."""
from pathlib import Path
import sys
import numpy as np
vol2='--volume2' in sys.argv
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
R=48000
rng=np.random.default_rng(161212 if vol2 else 161208)
pi=np.pi
tau=2*pi
grid=lambda d: np.arange(round(R*d))/R
T=grid(32)
m=np.zeros((T.size,2))
send=m.copy()
fx=m.copy()
verb=m.copy()
hz=lambda n:440*2**((n-69)/12)
def env(t,a=.004,d=.5):
    return np.minimum(1,t/a)*np.exp(-t/d)*np.minimum(1,(t[-1]-t)/.006)
def filt(x,f,kind='lowpass',n=2):
    return sosfilt(butter(n,f,btype=kind,fs=R,output='sos'),x,axis=0)
def noise(t,lo=100,hi=8000):
    return filt(rng.normal(size=t.shape),[lo,hi],'bandpass')
def add(at,s,vol,pan=0,wet=.12,delay=.0,isfx=False):
    pos=int(round(at*R))
    stereo=s[:,None]*np.sqrt(np.stack([.5-.49*np.asarray(pan),.5+.49*np.asarray(pan)],axis=-1))*vol
    def put(dst,p,scale=1,swap=False):
        if not scale or p>=len(dst):return
        a=max(0,-p);b=min(len(s),len(dst)-p)
        if a<b:dst[p+a:p+b]+=stereo[a:b,::-1 if swap else 1]*scale
    put(fx if isfx else m,pos)
    put(verb,pos,wet)
    for i in range(1,4):
        put(send,pos+int(R*.375*i),delay*.48**(i-1),i%2)
def mallet(at,n,vol,pan=0,dec=.24):
    t=grid(max(.66,dec*5))
    f=hz(n)
    ph=tau*f*t
    s=np.sin(ph+.73*np.sin(ph*2.001)*np.exp(-t/.053))
    s+=.28*np.sin(2.006*ph)*np.exp(-t/.28)+.09*np.sin(3.997*ph)*np.exp(-t/.055)
    s+=.12*noise(t,1500,8800)*np.exp(-t/.012)
    add(at,s*env(t,.0018,dec),vol,pan,.39,.25)
def pad(at,chord,vol,d=2):
    t=grid(d+1.25)
    a=np.clip(t/.27,0,1)**1.5*np.clip((d+.8-t)/1.07,0,1)**2
    for j,n in enumerate(chord):
        f=hz(n)
        for side in [-1,1]:
            wave=np.zeros_like(t)
            p=tau*(f*(1+side*.00167)*t+.08*np.sin(t*3.2+j)+rng.random())
            for k in range(1,6):
                wave+=np.sin(p*k)/k**1.45
            add(at,wave*a,vol/len(chord),.63*side,.5)
def bass(at,n,d,vol):
    t=grid(d+.04)
    phase=tau*hz(n)*(t+.003*(1-np.exp(-t/.018)))
    w=np.sin(phase)+.41*np.sin(phase*2)+.16*np.sin(phase*3)+.12*np.sin(phase*5)*np.exp(-t/.16)
    add(at,np.tanh(w*1.36)*np.minimum(1,t/.012)*np.clip((d+.036-t)/.078,0,1),vol,0,.015)
def kick(at,vol=1):
    t=grid(.47)
    p=tau*(45.7*t+3.9*(1-np.exp(-t/.033))+1.23*(1-np.exp(-t/.0038)))
    s=np.tanh(1.9*np.sin(p))*env(t,.00055,.117)
    s+=.14*noise(t,1600,8600)*env(t,.0001,.009)
    add(at,s,vol*.95,0,.012,0,True)
def snap(at,vol=1):
    t=grid(.31)
    s=noise(t,1190,8900)*env(t,.0008,.063)
    s+=.44*np.sin(tau*(183*t+.6*(1-np.exp(-t/.014))))*env(t,.001,.034)
    for ms in [0,.011,.018]: s+=.53*noise(t,690,4800)*env(np.maximum(t-ms,0),.0007,.015)
    add(at,s,vol*.42,.025,.17,0,True)
def tick(at,vol=.12,pan=0,d=.024):
    t=grid(.23)
    s=noise(t,7100,16500)*env(t,.0003,d)
    add(at,s,vol,pan,.11)
def key(at,vol=.55,p=.0,shift=1):
    t=grid(.17)
    s=.86*noise(t,880,8100)*env(t,.0005,.008)
    for f,amp,d in [(636,.43,.011),(1160,.28,.009),(315,.51,.017),(3590,.08,.034)]:
        s+=amp*np.sin(tau*f*shift*t)*env(t,.0004,d)
    add(at,s,vol,p,.089,0,True)
    add(at+.034,s,.37*vol,-p,.05,0,True)
def air(at,d=.49,vol=.26,pan=1,lo=240,hi=7500):
    t=grid(d*1.56)
    a=np.where(t<d,(t/d)**3,np.exp(-(t-d)*13/d))
    s=noise(t,lo,hi)*a
    s+=.5*noise(t,lo,lo+340)*a
    add(at-d,s,vol,pan*np.sin((t/d-1)*2.6),.34,0,True)
def down(at,n=28,vol=.61):
    t=grid(2.8); f=hz(n)
    p=tau*f*(t+.046*(1-np.exp(-t/.042)))
    s=np.sin(p)+.31*np.sin(2*p)+.16*np.sin(3*p)
    add(at,s*env(t,.003,.64),vol,0,.12,0,True)
    for side in [-1,1]:
        add(at,noise(t,3200,13000)*env(t,.005,.46),vol*.064,.69*side,.52,0,True)
# E minor, C major ninth, G major, D suspended. Wide, close-voiced keys.
voicings=[(28,[52,59,62,66,71]),(24,[48,55,59,62,64]),(31,[50,55,59,62,69]),(26,[50,57,62,64,69])]
form=[0,0,1,2,3,0,1,2,3,1,0,3,1,3,0,0]
if vol2:
    # Volume 02. F# minor, Dmaj9, A add9, E suspended.
    voicings=[(30,[54,61,64,68,73]),(26,[50,57,61,64,66]),(33,[52,57,61,64,71]),(28,[52,59,64,66,71])]
    form=[0,0,3,1,0,2,3,0,1,1,2,3,1,3,0,0]
kicks=[]
for i,idx in enumerate(form):
    root,chord=voicings[idx]
    offset=i*2
    if i==0:continue
    pad(offset-.09,chord,.28 if i not in [9,10,14] else .52,2 if i!=15 else 1.2)
    if i in [1,9,10,14,15]:continue
    # Syncopated attacks duck the sustained voices
    beat=[0,.75,1,1.625] if i in [3,6,11,13] else [0,.5,1,1.5]
    if i==4:beat=[0,.75,1.25]
    for n,b in enumerate(beat):
        kick(offset+b,1 if n==0 else .75)
        kicks.append(offset+b)
    for b in [.5,1.5]:
        snap(offset+b,.89)
        tick(offset+b+.25,.135,.26,.059)
    for j in range(16):
        if j%2 and i<5:continue
        tick(offset+j*.125+(.011 if j%2 else 0),[.04,.052,.12,.052][j%4]*rng.uniform(.71,1.13),rng.uniform(-.58,.58))
    for j,b in enumerate([.013,.626,1.013,1.38,1.759]):
        bass(offset+b,root+[0,12,0,7,12][j],[.55,.31,.32,.28,.21][j],.4 if j in [0,2] else .26)
    # A restrained sixteenth arpeggio with a dotted-eighth echo
    for j in range(16):
        if j not in ([0,3,6,8,10,13,15] if i<6 or i==8 else [0,2,3,5,6,8,10,11,13,14,15]):continue
        step=([4,2,1,2,3,1,2,4,3,1,2,3,0,4,3,1] if vol2 else [1,2,3,4,2,1,2,3,0,3,4,2,0,3,1,3])[j]
        mallet(offset+j*.125,chord[step]+12,.109 if j%4==0 else .062,.51*np.sin(j*5),.10)
if vol2:
    # Pull the glass pulse into focus, then release into the first orbit.
    air(1.02,.96,.16,-1,500,14200)
    mallet(.12,85,.21,-.14,.29)
    mallet(.49,90,.093,.47,.63)
    key(.99,.45,0,.74)
    air(1.49,.42,.42)
    down(1.5,30,.92)
    pad(1.21,voicings[0][1],.38,1.81)
    for i,n in enumerate([78,80,85,83,80]):mallet(1.52+i*.375,n,.19-i*.013,(-1)**i*.43,.39)
    air(3.04,.43,.24,-1)
    air(4,.34,.29)
    for i in range(8):key(4.06+i/15,.24,-.3+i*.068,1.13+.11*(i%3))
    key(4.95,.56,0,.87)
    air(5.99,.56,.51,-1)
    for i,n in enumerate([85,90,88,83]):
        a=6+i*.5
        mallet(a,n,.18,(-1)**i*.45,.231)
        key(a,.34,-.3+i*.2,.83+.11*i)
        air(a+.5,.14,.13,(-1)**i)
    down(8,30,.46)
    air(9.02,.43,.24)
    air(10,.46,.39,-1)
    for j in range(68):
        mallet(rng.uniform(10,11.39),rng.choice([85,88,90,92,97,100,102]),rng.uniform(.012,.05),rng.uniform(-.85,.85),.061)
    air(11.5,.32,.25)
    for i in range(21):key(12+.017*i+.00146*i*i,.19,-.64+.063*i,1.24+.024*i)
    air(14,.39,.36)
    for i in range(4):
        mallet(14+i*.5,[76,80,81,85][i],.18,-.33+.22*i,.21)
        key(16+i*.5,.43,i%2-.5,1+i*.22)
        air(16.5+i*.5,.14,.23,(-1)**i)
    down(18,26,.81)
    air(18,.52,.37)
    for j,n in enumerate([78,81,85,88,83,81,78,76,78]):
        mallet(18+j*.375,n,.14-j*.009,(-1)**j*.42,.43)
    air(19.15,.42,.21)
    air(20.44,.39,.21,-1)
    key(20.64,.43,.08,.78)
    air(21.58,.71,.41,-1,340,13400)
    down(21.58,28,.72)
    air(23,.68,.33)
    air(24,.52,.24,-1)
    for i in range(10):key(24.14+i*.066,.102,-.43+.088*i,1.12+i*.19)
    for i in range(3):key(25+i*.11,.48,-.43+.42*i,.89+i*.22)
    key(26.69,.67,.25,1.21)
    for i in range(4):
        key(27+i*.25,.46,(-1)**i*.39,.81+i*.27)
        mallet(27+i*.25,[76,78,80,83][i],.17,0,.13)
    air(28,.91,.48,1,310,10900)
    down(28,30,.91)
    kick(28,.79)
    air(29.65,.59,.24,-1)
    for a,n,p in [(28.02,73,-.2),(28.39,80,.37),(28.77,85,-.3),(29.62,78,-.18),(29.82,85,.24),(30.07,92,-.07)]:
        mallet(a,n,.21,p,.47)
    key(29.64,.28)
else:
    # Light turns on, the cursor engages and the first macro shot opens up
    air(1,1,.088,-1,700,12000)
    mallet(.087,88,.088,-.27,.45)
    key(1,.64,.08)
    air(1.50,.42,.44)
    down(1.5,28,.89)
    pad(1.34,voicings[0][1],.29,1.9)
    for j,(n,at) in enumerate([(71,2),(78,2.375),(83,2.75),(81,3.125),(78,3.25)]):
        mallet(at,n,.19,(-1)**j*.34,.29)
    air(4,.51,.38)
    air(4.83,.34,.19)
    key(5,.5)
    for at in [4.05,4.17,4.28,4.68,4.77]: key(at,.24,-.4+(at-4)*.6,1.36)
    air(6,.32,.39,-1)
    for i,t in enumerate([6.62,7.03,7.83,10.39,10.89]):
        key(t,.33,.25*(-1)**i,1.6)
        mallet(t, [83,86,81,78,83][i],.106,.33*(-1)**i,.15)
    key(9.98,.62)
    air(10.21,.29,.27,-1)
    down(10,28,.41)
    air(12,.56,.42)
    for i in range(14):key(12+.025*i+.0033*i*i,.18,-.44+.06*i,1.4+.06*i)
    air(14,.37,.26,-1)
    for i in range(4):
        mallet(14+i*.5,[74,78,79,83][i],.16,-.33+.22*i,.21)
        key(16+i*.5,.38,i%2-.5,1+i*.25)
        air(16.5+i*.5,.155,.21,(-1)**i)
    down(18,24,.83)
    air(18,.53,.37)
    for j,n in enumerate([76,79,83,86,81,79,76]):
        mallet(18+j*.375,n,.15-j*.008,(-1)**j*.43,.44)
    # Glints over the particle field, then the gallery springs into place
    for j in range(42):
        mallet(rng.uniform(19.85,22.13),rng.choice([83,86,88,90,95,98,100]),rng.uniform(.012,.052),rng.uniform(-.83,.83),.073)
    air(21.58,1.52,.29,-1,1500,11600)
    down(21.53,28,.56)
    air(24,.61,.33)
    for j,t in enumerate([24.8,25.66,26.3]):
        air(t,.28,.23,-1)
        key(t+.14,.32,.28,1.2)
    for i in range(4):
        key(27+i*.25,.38,(-1)**i*.35,.7+i*.34)
        mallet(27+i*.25,[74,76,78,81][i],.16,0,.11)
    air(28,.88,.49,1,340,8600)
    down(28,28,.9)
    kick(28,.8)
    air(29.66,.52,.25,-1)
    for t,n,p in [(28.02,71,-.2),(28.39,78,.37),(28.77,83,-.3),(29.62,76,-.18),(29.82,83,.24),(30.07,90,-.07)]:
        mallet(t,n,.196,p,.48)
    key(29.64,.26)
# Stereo diffuse tail, high-pass the reverb return and retain the mono sub.
tail=grid(2.7)
for side in (0,1):
    impulse=filt(rng.normal(size=len(tail))*np.exp(-tail/.51)*np.clip((tail-.016)/.038,0,1),[310,8650],'bandpass')
    impulse/=np.sqrt(np.sum(impulse**2))
    send[:,side]+=fftconvolve(verb[:,side],impulse)[:len(T)]*.68
duck=np.ones_like(T)
for at in kicks:
    i=int(R*at)
    tt=grid(.37)
    duck[i:i+len(tt)]*=1-.69*np.exp(-tt/.105)
mix=(m+send)*duck[:,None]+fx
mix=filt(mix,26,'highpass')
mix*=np.clip((32-T[:,None])/.61,0,1)*np.clip(T[:,None]/.036,0,1)
mix=.71*np.tanh(mix*1.28)
write(Path(__file__).parents[1]/('film/volume-02.wav' if vol2 else 'film/score.wav'),R,(mix*32767).astype('int16'))
