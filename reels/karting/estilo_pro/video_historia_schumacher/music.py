import json,numpy as np,wave,subprocess
SR=48000;T=json.load(open('timing.json'));S=T['scenes'];TOT=T['total'];N=int((TOT+0.2)*SR);rng=np.random.default_rng(5)
def put(b,t0,s):
    i=int(t0*SR);j=min(N,i+len(s))
    if 0<=i<N:b[i:j]+=s[:j-i]
def piano(f,d=2.5,a=0.1):
    n=int(d*SR);x=np.arange(n)/SR;y=sum((0.6**k)*np.sin(2*np.pi*f*(k+1)*x)*np.exp(-x*(1.5+k*1.2)) for k in range(5))
    return a*y*np.minimum(1,x/0.004)
REV=S[3]['start'];END=S[5]['start'];OUT=S[6]['start']
prog=[(57,[57,64,69,72]),(53,[53,60,65,69]),(48,[48,55,60,64]),(55,[55,62,67,71])]
hz=lambda m:440*2**((m-69)/12)
mus=np.zeros(N);bar=2.4
for b in range(int(TOT/bar)+1):
    tb=b*bar;root,ch=prog[b%4];inten=0.6 if tb<REV-0.4 else (1.0 if tb<END else 0.7)
    put(mus,tb,piano(hz(root-12),3,0.09*inten))
    for k,m in enumerate([ch[1],ch[2],ch[3],ch[2],ch[1],ch[2]]):put(mus,tb+k*0.4,piano(hz(m),1.6,0.045*inten))
    # string pad
    n=int(bar*SR);x=np.arange(n)/SR;pad=sum(np.sin(2*np.pi*hz(m)*x+0.3*np.sin(2*np.pi*5*x))for m in ch[:3])
    padamp=0.012 if tb<S[2]['start'] else (0.022 if tb<REV-0.4 else (0.04 if tb<END else 0.03))
    put(mus,tb,padamp*pad*np.minimum(1,x/0.6)*np.minimum(1,(bar-x)/0.6))
    if REV-0.4<=tb<END:  # soft heartbeat kick at the reveal
        for q in range(4):n2=int(0.3*SR);xx=np.arange(n2)/SR;put(mus,tb+q*0.6,0.25*np.sin(2*np.pi*(45+50*np.exp(-xx*30))*xx)*np.exp(-xx*9))
mus=np.convolve(mus,np.ones(3)/3,'same')
von=np.zeros(N)
for s in S:
    for w in s['words']:von[int(w['s']*SR):int(w['e']*SR)]=1
k=int(0.25*SR);mus*=1-0.45*np.clip(np.convolve(von,np.ones(k)/k,'same'),0,1)
sfx=np.zeros(N)
def whoosh(t0,amp=0.13,d=0.6):n=int(d*SR);x=np.convolve(rng.standard_normal(n),np.ones(40)/40,'same');put(sfx,t0,amp*x*np.sin(np.pi*np.arange(n)/n)**2)
for i in range(1,7):whoosh(S[i]['start']-0.6)
def rev(t0,amp=0.12,d=1.0,f0=70,f1=230):
    n=int(d*SR);x=np.arange(n)/SR;u=x/d;f=f0+(f1-f0)*np.sin(np.pi*np.minimum(u*1.25,1)*0.5)**2*(1-0.35*np.clip((u-0.8)/0.2,0,1))
    ph=2*np.pi*np.cumsum(f)/SR;y=sum((0.9/k)*np.sin(k*ph+k*0.3) for k in range(1,9));y*=0.75+0.25*np.sin(ph*0.5);y=np.convolve(y,np.ones(6)/6,'same')
    put(sfx,t0,amp*y*np.minimum(1,u/0.08)*np.minimum(1,(1-u)/0.3)/3)
rev(0.2,0.1,1.2);rev(S[3]['start']-0.9,0.12)
fade=np.minimum(1,np.arange(N)/SR/0.5)*np.minimum(1,(TOT+0.2-np.arange(N)/SR)/1.5)
out=np.clip((mus*0.8+sfx)*fade,-1,1)
with wave.open('bed.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i','out.mp4','-i','voz.wav','-i','bed.wav','-filter_complex','[2:a]aformat=channel_layouts=stereo,volume=0.85[b];[1:a][b]amix=inputs=2:normalize=0,alimiter=limit=0.95[o]','-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','final.mp4'],check=True)
print('ok')
