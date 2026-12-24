"""Vakit bildiriminin yumuşak tınısını üretir (kendi üretimimiz, telifsiz)."""
import numpy as np, wave, subprocess, os
H=22050; S=2.9; t=np.arange(int(H*S))/H; y=np.zeros_like(t); K=os.path.join(os.path.dirname(__file__),"..")
def nota(f,bas,g,sonum):
    u=np.clip(t-bas,0,None); z=np.exp(-u/sonum)*(1-np.exp(-u/0.012))*(t>=bas); o=np.zeros_like(t)
    for k,a,d in ((1,1,1),(2.0,.32,.55),(3.01,.12,.34),(4.2,.05,.2)): o+=a*np.sin(2*np.pi*f*k*u)*np.exp(-u/(sonum*d))
    return g*z*o
for f,b,g in ((587.33,0,.8),(880.0,.34,.75),(1174.66,.68,.6),(880.0,1.18,.5)): y+=nota(f,b,g,.85)
for g,ms in ((.24,83),(.17,131),(.11,197)):  # hafif yankı
    n=int(H*ms/1000); e=np.zeros_like(y); e[n:]=y[:-n]; y=y+g*e
y*=np.clip((S-t)/.5,0,1); y=y/np.abs(y).max()*.72
w=wave.open(K+"/android-ek/res/raw/vakit_tini.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(H); w.writeframes((y*32767).astype("<i2").tobytes()); w.close()
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",K+"/android-ek/res/raw/vakit_tini.wav","-b:a","64k",K+"/www/ses/vakit_tini.mp3"],check=True); print(os.path.getsize(K+"/android-ek/res/raw/vakit_tini.wav"),os.path.getsize(K+"/www/ses/vakit_tini.mp3"))
