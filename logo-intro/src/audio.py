# Original soundtrack synthesized from scratch (no samples): pad, focus beep, shutter, chime.
import numpy as np, wave
sr=48000; T=15.0; n=int(sr*T); t=np.arange(n)/sr; rng=np.random.default_rng(7)
L=np.zeros(n); R=np.zeros(n)
def add(start,sig,gain,pan=0.0):
    i=int(start*sr); s=sig[:n-i]*gain
    L[i:i+len(s)]+=s*(1-max(0,pan)); R[i:i+len(s)]+=s*(1+min(0,pan))
def tone(f,dur,att,dec):
    x=np.arange(int(dur*sr))/sr
    return np.sin(2*np.pi*f*x)*np.minimum(1,x/att)*np.exp(-x/dec)
def pad(f,start,end,gain,pan):
    d=end-start; x=np.arange(int(d*sr))/sr
    env=np.minimum(1,x/1.8)*np.minimum(1,(d-x)/2.0)
    s=sum(np.sin(2*np.pi*f*k*x*(1+det))/k**2 for k in (1,2,3) for det in (-.002,.002))
    add(start,s*env,gain,pan)
for f,p in [(130.81,-.3),(196.0,.3),(293.66,-.2)]: pad(f,0,6.6,.030,p)
for f,p in [(130.81,0),(261.63,-.4),(329.63,.4),(392.0,-.2),(493.88,.2)]: pad(f,6.4,15,.026,p)
add(2.55,tone(1760,.12,.004,.05),.10); add(2.70,tone(1760,.16,.004,.06),.10)     # focus lock
for i,f in enumerate([392,440,523.25,587.33,659.25,783.99]):                      # ring sweep
    add(2.9+i*.5,tone(f,1.4,.01,.35),.07,(-1)**i*.35)
def click(dur,dec):
    x=np.arange(int(dur*sr))/sr; w=rng.standard_normal(len(x)); w=np.diff(w,prepend=0)
    return w*np.exp(-x/dec)
add(6.08,click(.08,.012),.28); add(6.30,click(.12,.022),.34)                      # shutter
add(6.30,tone(65,1.2,.004,.35),.40)                                               # low hit
for i,f in enumerate([523.25,659.25,783.99,1046.5]): add(9.1+i*.3,tone(f,3.0,.008,.9),.07,(-1)**i*.3)
add(12.0,tone(1567.98,2.5,.008,.7),.05)
m=np.stack([L,R],1); m*=np.minimum(1,(T-t)/1.2)[:,None]; m*=0.71/np.abs(m).max()
with wave.open('soundtrack.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((m*32767).astype('<i2').tobytes())
