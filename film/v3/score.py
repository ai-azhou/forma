"""Refraction • 28 bars at 120 bpm. Original harmonic, percussion and Foley stems."""
import numpy as np
from pathlib import Path
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write

rng=np.random.default_rng(336)
R=48000
N=R*56
S=np.zeros((N,2)); V=S.copy(); F=S.copy()
tau=2*np.pi
hz=lambda n:440*2**((n-69)/12)
grid=lambda d:np.arange(round(R*d))/R
def env(t,attack,dec):
    return np.minimum(t/attack,1)*np.exp(-t/dec)*np.clip((t[-1]-t)/.023,0,1)
def filt(x,fr,mode='lowpass',n=2):
    return sosfilt(butter(n,fr,mode,fs=R,output='sos'),x,axis=0)
def noise(t,l,h):
    return filt(rng.normal(size=t.shape),[l,h],'bandpass')
def put(at,x,amp,pan=0,send=.2,fx=False):
    p=round(at*R)
    a=max(0,-p);b=min(len(x),N-p)
    if b<=a:return
    sig=(amp*x[:,None]*np.sqrt(np.stack([.5-.49*pan,.5+.49*pan],axis=-1)))[a:b]
    (F if fx else S)[p+a:p+b]+=sig
    V[p+a:p+b]+=sig*send
def note(at,n,amp,d=.23,side=0,fx=False):
    t=grid(d*5+.09)
    p=tau*hz(n)*t
    x=np.sin(p+.88*np.sin(2.006*p)*np.exp(-t/.061))+.32*np.sin(2.002*p)*np.exp(-t/.24)+.083*np.sin(4.01*p)
    put(at,(x+.23*noise(t,1100,12400)*np.exp(-t/.015))*env(t,.002,d),amp,side,.55,fx)
def wind(at,d=.64,amp=.22,side=1,hi=10100):
    t=grid(d*1.66)
    k=t/d-1
    a=np.exp(np.minimum(0,np.where(k<0,k*4,-k*9)))
    put(at-d,(noise(t,190,hi)*.72+noise(t,110,441)*1.9)*a,amp,side*np.sin(k*2.7),.45,True)
def key(at,amp=.35,ratio=1,pan=0):
    t=grid(.27)
    x=(noise(t,430,9300)+.41*np.sin(t*5911*ratio))*env(t,.0003,.009)+.58*np.sin(1251*t*ratio)*env(t,.0004,.021)
    put(at,x,amp,pan,.23,True)
def strike(at,n,amp=1,long=True):
    t=grid(3.1 if long else .82)
    p=tau*(hz(n)*t+4.01*(1-np.exp(-t/.041))+.8*(1-np.exp(-t/.004)))
    x=np.tanh(1.78*np.sin(p)+.53*np.sin(2.005*p)+.17*np.sin(p*3.19))
    put(at,x*env(t,.0019,.71 if long else .173),amp,0,.105)
    put(at,(noise(t,68,446)*2.2+.12*noise(t,2700,12600))*env(t,.0006,.48 if long else .075),.69*amp,.05,.55)
    if long:
        put(at+.011,noise(t,195,2100)*env(t,.03,.57),amp*.24,-.33,.71,True)
def instrument(at,n,d,amp,side,brass=False):
    t=grid(d+.81)
    env1=(1-np.exp(-t/(.092 if brass else .28)))*np.clip((d+.77-t)/.87,0,1)**2
    env1*=.72+.21*np.cos(t*1.82+side*2)+.07*np.sin(t*5)
    f=hz(n)
    x=0
    for cents in [-.0036,.0011,.0043]:
        p=tau*f*((1+cents)*t+.00006*np.sin(28*t+side)+(.0013 if brass else .0007)*np.exp(-t/.23))
        p+=rng.uniform(0,5)
        y=0
        for j in range(1,10 if brass else 7):
            y+=np.sin(j*p+.009*j*np.sin(t*j))*(1 if j==1 else (.99 if brass else .82)/(j**.87))
        x+=y
    put(at,env1*filt(np.tanh(x*.62),1750 if brass else 3900),amp,side,.48)
def pulse(at,n,amp,d):
    t=grid(d+.14)
    p=tau*hz(n)*t
    put(at,(np.sin(p)+.43*np.sin(p*2)+.23*np.sin(p*3))*np.minimum(1,t/.018)*np.clip((d+.076-t)/.14,0,1),amp,0,.025)
def bow(at,n,amp,side):
    t=grid(.42)
    p=tau*hz(n)*t
    x=np.sin(p+.54*np.sin(p*2.01))+.45*np.sin(p*3)+.15*np.sin(5*p)
    put(at,(x+.124*noise(t,1900,6900))*env(t,.039,.113),amp,side,.26)
ch=[(26,[50,57,62,65,69,76]),(22,[46,53,58,62,69,74]),(29,[48,53,60,65,69,72]),(24,[48,55,60,64,67,74]),(31,[50,55,58,62,69,74])]
form=[0,0,1,3,0,1,2,3,0,1,3,0,4,1,0,3,1,2,3,4,1,0,3,3,1,3,0,0]
beats=[]
for bar,idx in enumerate(form):
    z=bar*2;root,chord=ch[idx]
    full=16<=z<46 or 8<=z<12
    loud=32<=z<46 or 8<=z<10 or z==48
    if z not in (6,46,54):
        for i,n in enumerate(chord):
            instrument(z-.08,n,1.9,(.33 if loud else .211 if full else .136)*(.72 if i>3 else 1),np.sin(i*1.76)*.68,loud and i<3)
    if z in [8,16,22,28,32,38,42,48,52]:
        strike(z,root,.89)
        wind(z,.61,.33,-1 if bar%2 else 1)
        beats.append(z)
    if full and z!=10:
        seq=[0,3,5,1,2,3,2,4]
        for j in range(8):
            if z<28 and j in [3,5,7]:continue
            bow(z+j*.25,chord[seq[j]]-12,.217 if j%4==0 else .136,.41*(-1)**j)
            if j in [0,3,5,6]:
                note(z+j*.25,chord[[3,5,4,2][[0,3,5,6].index(j)]]+12,.09 if j==0 else .057,.163,(-1)**j*.57)
        for i,u in enumerate([0,.738,1.02,1.56]):
            pulse(z+u,root+[0,12,0,7][i],.38 if i%2==0 else .241,[.622,.243,.481,.256][i])
        for a in ([0,.75,1,1.625] if z>=32 else [0,1.25]):
            if z+a not in beats:
                strike(z+a,32 if a==0 else 35,.51 if a==0 else .36,False)
                beats.append(z+a)
        for a in [.5,1.5]:
            t=grid(.51)
            put(z+a,(noise(t,780,8400)+.76*np.sin(1122*t))*env(t,.0015,.077),.21,.09,.42)
        if z>=28:
            for j in range(16):
                t=grid(.089)
                put(z+j*.125,noise(t,6900,17500)*env(t,.001,.022),.105 if j%4==2 else .04,rng.uniform(-.62,.62),.151)
    if z in [0,2,12,14,46,48,50,52]:
        pulse(z+.05,root,.16,1.78)
for i,(a,n) in enumerate([(0.11,81),(.82,86),(1.46,88),(2.32,81),(3.01,77),(8.09,74),(8.81,81),(9.42,86),(10.37,84),(11,81),(12.29,72),(13.04,76),(14.53,79),(15.31,86),(22.32,81),(23.25,86),(24.04,89),(25.17,88),(26.42,86),(46.13,79),(46.79,84),(48.15,81),(49.0,86),(49.62,89),(50.41,88),(51.33,84),(52.13,81),(52.6,86),(53.19,93)]):
    note(a,n,.211 if a>46 else .154,.51,(-1)**i*.36)
for a in [3.5,4.5,5.5,6.5,7,7.25,7.375]:
    strike(a,34,.45,False)
    key(a,.48)
    wind(a,.19,.19,-1)
for a in [1.5,3.5,6.5,8,11.97,15,18,20,24.54,26.02,30.5,32,34,36,38,39,40,41,42,44.2,46,48,50,52.05]:
    wind(a,.4 if a<32 else .26,.213,(-1)**int(a))
    key(a,.34,.86+(.18*a)%1,.26)
for i in range(17):key(12.1+i*.105,.199,1+.18*np.cos(i),-.36+.042*i)
for i in range(13):key(18.61+.07*i-.002*i*i,.186,1+i*.05,-.5+i*.07)
for a in [8,16,28,38,48,52]:
    t=grid(2.)
    pitch=tau*(88*t+73*t*t)
    put(a-2,(noise(t,240,4500)*.17+np.sin(pitch)*.12+np.sin(1.5*pitch)*.074)*(t/2)**3*np.clip((2-t)/.01,0,1),.72,0,.52,True)
for i in range(38):note(20.02+rng.uniform(0,2.44),rng.choice([81,84,86,89,93,98]),rng.uniform(.012,.039),.138,rng.uniform(-.74,.74),True)
for a in [27.51,27.75,38.28,38.63,40.25,40.66,41.53,42.35,44.88,45.24,45.5,45.68,45.82]:
    key(a,.34,1.51)
t=grid(3.58)
for i in [0,1]:
    ir=noise(t,172,9200)*np.exp(-t/.787)*np.minimum(1,t/.057)
    ir/=np.sqrt((ir**2).sum())
    S[:,i]+=fftconvolve(V[:,i],ir)[:N]*.73
T=grid(56)
duck=np.ones_like(T)
for at in beats:
    a=round(at*R);t=grid(.31)
    duck[a:a+len(t)]*=1-.45*np.exp(-t/.091)
duck*=1-.97*np.clip((T-7.38)/.13,0,1)*np.clip((8-T)/.025,0,1)
fade=(np.clip(T/.183,0,1)*np.clip((56-T)/1.72,0,1))[:,None]
for name,dst,gain in [('Score',S*duck[:,None],.68),('Foley',F,.49)]:
    out=gain*np.tanh(filt(dst,25,'highpass')*1.19)*fade
    write(Path(__file__).parent/(name+'.wav'),R,np.int16(32767*out))
