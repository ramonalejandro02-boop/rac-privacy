import numpy as np,wave,subprocess
SR=48000;TOT=29;N=int(TOT*SR);rng=np.random.default_rng(7)
def env(n,a=0.003,d=0.2):x=np.arange(n)/SR;return np.minimum(1,x/a)*np.exp(-x/d)
def put(b,t0,s):
    i=int(t0*SR);j=min(N,i+len(s))
    if 0<=i<N:b[i:j]+=s[:j-i]
mus=np.zeros(N);beat=0.5
ch=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];bs=[55,43.65,65.4,49]
def sec(t):
    if t<2.5:return 'intro'
    if t<12.5:return 'build'
    if t<15.75:return 'lights'
    if t<22:return 'drop'
    if t<25:return 'break'
    return 'outro'
for b in range(int(TOT/beat)):
    tb=b*beat;s=sec(tb);bar=(b//4)%4;x=np.arange(int(0.35*SR))/SR
    kick=0.55*np.sin(2*np.pi*(48+80*np.exp(-x*35))*x)*env(len(x),0.002,0.18)
    if s in('build','drop') or (s=='intro' and b%2==0) or (s=='outro' and tb<27 and b%2==0):put(mus,tb,kick*(1.0 if s=='drop' else 0.8))
    if s in('build','drop'):
        m=int(0.04*SR);put(mus,tb+0.25,(0.05 if s=='drop' else 0.035)*np.diff(np.r_[0,rng.standard_normal(m)])*env(m,0.001,0.015))
    if s=='drop' and b%2==1:m=int(0.2*SR);put(mus,tb,0.16*rng.standard_normal(m)*env(m,0.002,0.06))
    if s in('build','drop','outro') and b%4==0:
        m=int(2*SR);xx=np.arange(m)/SR;saw=sum(np.sin(2*np.pi*bs[bar]*k*xx)/k for k in range(1,6))
        put(mus,tb,(0.14 if s=='drop' else 0.1)*saw*np.minimum(1,xx/0.02)*np.exp(-xx/1.2))
    if s in('intro','build','drop','break','outro'):
        f=ch[bar][b%3]*2;m=int(0.4*SR);xx=np.arange(m)/SR;put(mus,tb+(0.25 if s!='break' else 0),(0.05 if s=='drop' else 0.035)*(np.sin(2*np.pi*f*xx)+0.3*np.sin(4*np.pi*f*xx))*np.exp(-xx*7))
    if s in('break','outro','intro') and b%4==0:
        m=int(2.1*SR);xx=np.arange(m)/SR;pad=sum(np.sin(2*np.pi*f*xx)+0.3*np.sin(2*np.pi*f*2.003*xx) for f in ch[bar])
        put(mus,tb,0.045*pad*np.minimum(1,xx/0.5)*np.minimum(1,(2.1-xx)/0.5))
# start-light beeps + lights-out tone
for j in range(5):
    m=int(0.22*SR);xx=np.arange(m)/SR;put(mus,12.9+j*0.5,0.16*np.sign(np.sin(2*np.pi*660*xx))*np.minimum(1,xx/0.005)*np.minimum(1,(0.22-xx)/0.03)*0.6)
m=int(2.9*SR);xx=np.arange(m)/SR;put(mus,12.7,0.06*np.convolve(rng.standard_normal(m),np.ones(8)/8,'same')*(xx/2.9)**2)  # riser
mus=np.convolve(mus,np.ones(4)/4,'same')
sfx=np.zeros(N)
def whoosh(t0,amp=0.2,d=0.6):n=int(d*SR);x=np.convolve(rng.standard_normal(n),np.ones(30)/30,'same');put(sfx,t0,amp*x*np.sin(np.pi*np.arange(n)/n)**2)
for t in (2.5,5,7.5,10,12.5,17.25,19.75,22):whoosh(t-0.3)
def rev(t0,amp=0.16,d=1.0,f0=70,f1=240):
    n=int(d*SR);x=np.arange(n)/SR;u=x/d
    f=f0+(f1-f0)*np.sin(np.pi*np.minimum(u*1.25,1)*0.5)**2*(1-0.35*np.clip((u-0.8)/0.2,0,1))
    ph=2*np.pi*np.cumsum(f)/SR;y=sum((0.9/k)*np.sin(k*ph+k*0.3) for k in range(1,9));y*=0.75+0.25*np.sin(ph*0.5)
    y=np.convolve(y,np.ones(6)/6,'same');put(sfx,t0,amp*y*np.minimum(1,u/0.08)*np.minimum(1,(1-u)/0.3)/3)
rev(0.25,0.14,1.3);rev(15.7,0.2,1.2,80,280)
fade=np.minimum(1,np.arange(N)/SR/0.3)*np.minimum(1,(TOT-np.arange(N)/SR)/1.5)
out=mus*0.9+sfx;out=np.clip(out/max(1e-9,np.abs(out).max())*0.9*fade,-1,1)
with wave.open('bed.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i','out.mp4','-i','bed.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-ac','2','-shortest','-movflags','+faststart','final.mp4'],check=True)
print('ok')
