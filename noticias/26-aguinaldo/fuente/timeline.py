import json, subprocess
scenes=[]; N=9
LINES=[l.strip() for l in open('lines.txt') if l.strip()]
# voz continua: un solo archivo s1_t.wav con todas las lineas
f='s1_t.wav'
TOT=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
W_ALL=json.load(open(f+'.json'))
toks=[l.split() for l in LINES]
assert sum(map(len,toks))==len(W_ALL), ('MISMATCH',sum(map(len,toks)),len(W_ALL))
idx=0;starts=[];groups=[]
for tk in toks:
    grp=[[a,a+b,x] for (a,b,_),x in zip(W_ALL[idx:idx+len(tk)],tk)];idx+=len(tk);groups.append(grp);starts.append(max(0,grp[0][0]-.08))
starts[0]=0.0
for i,grp in enumerate(groups):
    end=starts[i+1] if i+1<N else TOT+1.2
    scenes.append({'start':round(starts[i],3),'dur':round(end-starts[i],3),'words':[[round(a,3),round(b,3),x] for a,b,x in grp]})
t=TOT+1.2
MERGE=[('veintisiete mil millones','27 mil millones'),('veinte','20'),('seis punto sesenta y uno por ciento','6.61%'),('siete','7%')]
MERGE=[(m.split(),r) for m,r in MERGE]
for sc in scenes:
    sc['sub']=[]; ws=sc['words']; i=0
    while i<len(ws):
        for seq,rep in MERGE:
            if [w[2].lower().strip('.,;:?¿') for w in ws[i:i+len(seq)]]==seq:
                sc['sub'].append([ws[i][0],ws[i+len(seq)-1][1],rep]); i+=len(seq); break
        else: sc['sub'].append(ws[i]); i+=1
def W(si,w,k=0): return [x for x in scenes[si]['words'] if x[2].lower().strip('.,;:?¿')==w][k][0]
S=[s['start'] for s in scenes]
ev={'S':S,'aguinaldo':W(0,'aguinaldo'),'semana':W(0,'semana'),'nada':W(0,'nada'),'pasado':W(0,'pasado'),
 'mover':W(1,'mover'),'veintisiete':W(1,'veintisiete'),'empresa':W(1,'empresa'),
 'ley':W(2,'ley'),'veinte':W(2,'veinte'),'pagarlo':W(2,'pagarlo'),
 'mueve':W(3,'mueve'),'calle':W(3,'calle'),'compras':W(3,'compras'),'precios':W(3,'precios'),
 'inflacion':W(4,'inflación'),'seis':W(4,'seis'),'economistas':W(4,'economistas'),'siete':W(4,'siete'),
 'enero':W(5,'enero'),'matricula':W(5,'matrícula'),'utiles':W(5,'útiles'),'deudas':W(5,'deudas'),'fue':W(5,'fue'),
 'debate':W(6,'debate'),'disfrutar':W(6,'disfrutar'),'trabajaste':W(6,'trabajaste'),
 'colchon':W(7,'colchón'),'cuesta':W(7,'cuesta'),
 'respuesta':W(8,'respuesta'),'planea':W(8,'planea'),'respirando':W(8,'respirando')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
