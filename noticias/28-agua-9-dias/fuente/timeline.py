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
MERGE=[('nueve días','9 días.'),('quince','15'),('seis','6'),('treinta y uno por ciento','31%.'),('setenta y cuatro','74%.'),('doscientos','200'),('trescientos','300'),('doce','12')]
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
ev={'S':S,'nueve':W(0,'nueve'),'familias':W(0,'familias'),'grifo':W(0,'grifo'),
 'alerta':W(1,'alerta'),'vencio':W(1,'venció'),'quince':W(1,'quince'),'ampliarla':W(1,'ampliarla'),'seis':W(1,'seis'),
 'concepcion':W(2,'concepción'),'treinta':W(2,'treinta'),'laureles':W(2,'laureles'),'setenta':W(2,'setenta'),
 'proyecciones':W(3,'proyecciones'),'critico':W(3,'crítico'),'marzo':W(3,'marzo'),
 'nino':W(4,'niño'),'mayo':W(4,'mayo'),'recarga':W(4,'recarga'),'doscientos':W(4,'doscientos'),'lluvia':W(4,'lluvia'),
 'llueve':W(5,'llueve'),'doce':W(5,'doce'),'febrero':W(5,'febrero'),
 'altas':W(6,'altas'),'tuberia':W(6,'tubería'),'cisterna':W(6,'cisterna'),
 'pregunta':W(7,'pregunta'),'verano':W(7,'verano'),'sequia':W(7,'sequía'),'emergencia':W(7,'emergencia'),
 'barriles':W(8,'barriles'),'gota':W(8,'gota'),'llueva':W(8,'llueva'),'plan':W(8,'plan')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
