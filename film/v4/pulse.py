"""One Take. 25 bars, 120 BPM. Stereo split-bus synthesis, 48 kHz."""
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, sosfilt, fftconvolve
from pathlib import Path

root=Path(__file__).parent
R=48000
N=50*R
random=np.random.default_rng(42062)
score,fx,room,air=[np.zeros((N,2)) for _ in range(4)]
phase=2*np.pi
tone=lambda n:440*2**((n-69)/12)
timeline=lambda x:np.arange(round(x*R))/R
limit=lambda x:np.clip(x,0,1)
def env(t,att,release):
    return limit(t/att)*np.exp(-t/release)*limit((t[-1]-t)/min(.042,t[-1]*.23))
def band(x,fr,mode='bandpass'):
    return sosfilt(butter(3,fr,btype=mode,fs=R,output='sos'),x,axis=0)
def noise(t,l,h):
    return band(random.normal(size=t.shape),[l,h])
def put(at,x,v,p=0,r=.23,e=False):
    s=round(at*R)
    left=max(0,-s)
    right=min(len(x),N-s)
    if left>=right:return
    a=np.stack([.5-.49*p,.5+.49*p],axis=-1)**.5
    sig=(x[:,None]*v*a)[left:right]
    bus=fx if e else score
    send=air if e else room
    bus[s+left:s+right]+=sig
    send[s+left:s+right]+=sig*r

def click(at,vel=.46,tune=1.,pos=0):
    t=timeline(.24)
    cu=phase*t*tune
    x=noise(t,1600,13600)*env(t,.00015,.0052)
    x+=.28*(np.sin(2893*cu)+np.sin(4860*cu)+np.sin(1921*cu))*env(t,.0002,.0065)
    x+=.66*np.sin(306*cu)*env(t,.0003,.016)
    x+=.58*noise(t,110,1740)*env(t,.001,.026)
    put(at,x,vel,pos,.29,True)

def ramp(at,length,vol=.27,sign=1,tune=1.):
    t=timeline(length*1.48)
    d=t/length-1
    k=np.minimum(0,np.where(d<0,d*3.24,-d*8))
    z=(1.68*noise(t,140,654*tune)+.47*noise(t,1280,6610)+.27*noise(t,7000,15000))*np.exp(k)
    z+=np.cos(phase*(64*t+65*t**2/length)*tune)*np.exp(k*1.54)*.27
    put(at-length,z,vol,np.sin(d*3.17)*sign,.41,True)

def gearbox(at,length,n,amp=.24,rev=False):
    for i in range(n):
        v=(i+.1)/n
        k=1-(1-v)**2 if rev else v**1.86
        click(at+k*length,random.uniform(.36,.84)*amp,.48+1.18*v,(-.79+1.5*k))
    t=timeline(length)
    a=np.sin(phase*(71*t+175*t*t/length))+.32*np.sin(phase*(401*t+134*t*t/length))
    put(at,a*limit(t/.033)*limit((length-t)/.03),amp*.26,-.07,.12,True)

def thump(at,vel=1.,pitch=30,deep=False):
    t=timeline(2.85 if deep else .64)
    a=phase*(tone(pitch)*t+(4.86 if deep else 3.51)*(1-np.exp(-t/.038))+.32*(1-np.exp(-t/.0022)))
    drum=np.tanh(1.61*np.sin(a)+.4*np.sin(a*2.002)+.15*np.sin(3*a))
    drum*=env(t,.0019,.66 if deep else .124)
    drum+=.27*noise(t,2300,9600)*env(t,.0001,.006)
    put(at,drum,vel,0,.1)
    if deep:
        put(at,noise(t,50,501)*env(t,.002,.73),vel*2.1,-.12,.58)
        put(at+.013,noise(t,104,2357)*env(t,.023,.51),vel*.37,.29,.64,True)

def rim(at,v):
    t=timeline(.45)
    for u in [0.,.007,.021]:
        put(at+u,noise(t,1600,8200)*env(t,.0007,.023),v*.85,random.uniform(-.48,.48),.41)
    k=np.sin(phase*193*t)*env(t,.0005,.048)+noise(t,480,9100)*env(t,.0007,.094)
    put(at,k,.85*v,-.21,.38)

def tine(at,n,vol=.21,pan=0,tail=.29):
    t=timeline(tail*5+.1)
    p=phase*t*tone(n)
    dry=np.sin(p+1.62*np.sin(p*2.005)*np.exp(-t/.047))+.21*np.sin(p*3.007)*np.exp(-t/.17)
    dry+=.154*noise(t,1400,12300)*np.exp(-t/.018)
    put(at,dry*env(t,.0015,tail),vol,pan,.68)
    put(at+.372,dry*env(t,.008,tail*.8),vol*.19,-pan,.41)
    put(at+.748,dry*env(t,.009,tail*.8),vol*.092,pan,.33)

def string(at,n,d,vol=.12,rise=.42):
    t=timeline(d+.72)
    vel=limit(t/rise)**1.24*limit((d+.72-t)/.86)
    a=tone(n)*t
    for i,p in enumerate([-.79,.79]):
        ph=phase*a*(.997+.0056*i)+random.uniform(0,6)+.142*np.sin(phase*4.93*t)
        y=sum(np.cos(ph*j+.007*j*j)/(j**1.22) for j in range(1,11))
        y+=.4*np.cos(phase*a*(1.008-.0159*i)+.9)
        put(at,y*vel,vol,p,.53)
def bass(at,n,d,v):
    t=timeline(d)
    p=phase*t*tone(n)+.39*np.sin(t*10.54)
    x=1.08*np.sin(p)+.38*np.sin(p*2.)+.19*np.cos(p*3)+.061*np.sin(p*4.012)
    y=np.tanh(.94*x)*limit(t/.009)*limit((d-t)/.12)
    put(at,y,v,0,.04)
def pulse(at,n,v,d=.1):
    t=timeline(.48)
    p=phase*t*tone(n)
    x=np.sin(p)+np.sin(2.012*p)*.427+.231*np.sin(3*p)
    put(at,x*env(t,.003,d),v,random.uniform(-.37,.37),.28)
# Mechanical cold open. One pitch carries from the shutter into the first chord.
bass(.04,30,2.21,.235)
string(.15,49,1.94,.079,1.55)
string(.23,61,1.77,.045,1.51)
for a in [.16,.49,.7,1.19,1.46,1.82]:
    click(a,.12,1.11,-.23)
gearbox(.16,1.16,29,.088,True)
ramp(2.31,1.02,.23)
for a,v,k in [(2.25,.37,.6),(2.323,.86,.58),(2.351,.66,.91),(2.42,.45,1.1),(2.481,.62,1.31)]:
    click(a,v,k)
thump(2.5,1.05,30,True)
gearbox(2.85,.97,18,.12)
gearbox(4.58,.8,47,.18,True)
for a in [4.68,4.81,4.96,5.14,5.33,5.94,6.08,6.23,6.51]:
    click(a,.57,random.uniform(.61,1.38),random.uniform(-.75,.75))
for a,n in [(3.06,66),(3.83,73),(4.32,69),(5.22,66),(6.13,61),(6.57,73)]:
    tine(a,n,.179,.29,.31)
thump(4.68,.83,26,True)
thump(6.23,.79,28,True)
for z in [2.52,4.6,6.3]:
    string(z,42 if z<4 else 38,1.47,.132,.82)
for j in range(22):
    u=j/22
    tine(7.02+1.32*u,random.choice([78,81,85,88,90]),.035+u*.022,2*u-1,.073)
# Four chord cells, a quiet space for the command, then a driven second half.
harm=[
 (8.5,3.18,30,[54,61,64,69,73]),(12,3.36,26,[50,57,61,66,69]),
 (16,2,30,[54,61,66,69]),(18,2,33,[57,61,64,71]),
 (20,2,26,[50,57,61,66,69]),(22,2,28,[52,59,64,66,71]),
 (24,1.5,30,[54,57,64,73]),(25.5,1.5,33,[57,61,64,73]),(27,1.5,26,[50,57,61,69,78]),
 (28.5,3.38,28,[52,59,66,68,71]),(32,2,30,[54,57,61,68,73]),(34,2,26,[50,57,61,69,76]),
 (36,2,33,[57,61,64,69,73]),(38,2,28,[52,59,64,66,71]),
 (40,3,26,[50,57,61,66,69,76]),(43,2.4,28,[52,59,64,68,73]),(45.5,2.92,30,[54,61,64,69,73,78])]
for at,d,n,chord in harm:
    big=at>=31.9
    soft=at==12
    for j,m in enumerate(chord):
        string(at+.017*j,m,d-.21,(.05 if soft else .122 if big else .096)*(.88**j),min(d*.34,.53))
    bass(at+.09,n,d-.13,.129 if soft else .357)
    if not soft:
        thump(at,.86,n,at in [8.5,16,20,24,32,40,43,45.5])
    if 15<at<45.5:
        for j in range(int(4*d)):
            pulse(at+j*.25,n+12+[0,12,0,19,0,7,12,7][j%8],(.234 if j%2 else .3),.088)
            if j%4==2:rim(at+j*.25,.25 if big else .172)
            if j%4==0 and j>0:thump(at+j*.25,.667,n)
            if (j%8==7 and big) or j%8==3:thump(at+j*.25,.51,n)
            if (j%2==0 or big):
                for h in range(2 if big else 1):
                    t=timeline(.118)
                    put(at+.125*(2*j+h),noise(t,6900,16900)*env(t,.0003,.018 if h else .029),.093 if h else .14,random.uniform(-.65,.65),.12)
            m=chord[[0,2,1,3,2,3,0,1][j%8]]
            if big or j%2==0:tine(at+j*.25,m+12,.098 if big else .074,(-1)**j*.49,.118)
for a,n in [(8.51,73),(9.21,76),(9.56,78),(10.7,81),(12,81),(13.53,78),(14.61,73),(16.12,69),(17.25,73),(18.07,76),(19.52,78),(20,81),(21.48,78),(22.5,76),(23.2,73),(24,85),(25.5,88),(27,90),(28.5,88),(29.5,85),(29.95,81),(30.5,78),(31.03,76),(40.,78),(41.28,81),(42.02,85),(43,88),(44,85),(45.51,78),(46.24,81),(46.76,85),(47.01,90)]:
    tine(a,n,.173 if a<40 else .224,random.uniform(-.36,.36),.57)
# Cue-specific gestures and a shutter roll across the 4,536 tiles.
for j in range(16):click(12.39+j*.11,random.uniform(.18,.29),random.uniform(.92,1.39),-.33+.035*j)
for j,at in enumerate([14.79,15.16,15.49,15.73,16,19.99,22.41,24,25.5,27,28.5,29.1,31.92,33.09,34,34.8,35.56,36.54,37.27,38.18,39.07,40,43,45.46,46.69]):
    click(at,.5 if j<5 else .365,.81+random.uniform(0,.74))
for at in [2.52,4.68,6.23,7.07,8.5,11.5,14.82,15.55,16,18.47,20.,22.42,24.,25.5,27.,28.5,29.2,31.96,34,34.8,35.56,36.53,38.18,39.07,40.,41.88,43.,45.47,46.78]:
    long=at in [8.5,16,20.,24.,31.96,40.,45.47]
    ramp(at,1.23 if long else .41,.43 if long else .226,(-1)**int(at),.96)
for a,k in [(15.06,16),(17.26,31),(21.43,17),(32.03,93),(34.97,14),(37.21,24),(40.27,36),(43.07,26)]:
    gearbox(a,1.01 if k>30 else .45,k,.178 if k>80 else .099,True)
for at in [8.5,16,20,24,32,40,45.48]:
    t=timeline(2.0)
    sig=(noise(t,1300,17000)*.08+np.sin(phase*(66*t+123*t*t))*.082+np.sin(phase*(129*t+256*t*t))*.035)
    put(at-2,sig*(t/2)**3*limit((1.9999-t)/.023),.93,.08,.39,True)
for buf,dry,tail in [(score,room,2.84),(fx,air,1.16)]:
    for i in [0,1]:
        t=timeline(tail)
        k=noise(t,143,9390)*np.exp(-t/(tail*.22))*limit(t/.037)
        k/=np.sqrt((k*k).sum())
        buf[:,i]+=fftconvolve(dry[:,i],k)[:N]*.64
t=timeline(50)
fade=(limit(t/.166)*limit((50-t)/1.73))[:,None]
duck=np.ones(N)
for at in [2.29,8.43,15.944,19.98,23.91,31.86,39.94,45.32]:
    duck-=.41*np.exp(-((t-at)/.06)**2)
for name,buf,gain in [('Score',score,.674),('Foley',fx,.59)]:
    sound=gain*np.tanh(band(buf,24,'highpass')*1.34)*fade*duck[:,None]
    write(root/(name+'.wav'),R,np.int16(sound*32766))
