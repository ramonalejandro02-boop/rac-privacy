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
MERGE=[('veintiún','21'),('catorce','14'),('veintidós','22'),('dos mil cinco','2005'),('doscientos quince millones','215 millones'),('dos mil once','2011')]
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
ev={'S':S,'veintiun':W(0,'veintiún'),'honduras':W(0,'honduras'),'milenio':W(0,'milenio'),'unidos':W(0,'unidos'),
 'junta':W(1,'junta'),'selecciono':W(1,'seleccionó'),'compacto':W(1,'compacto'),'devuelven':W(1,'devuelven'),
 'catorce':W(2,'catorce'),'veintidos':W(2,'veintidós'),'minimo':W(2,'mínimo'),
 'dinero':W(3,'dinero'),'monto':W(3,'monto'),'proyectos':W(3,'proyectos'),
 'dosmil5':W(4,'dos'),'doscientos':W(4,'doscientos'),'carreteras':W(4,'carreteras'),'campo':W(4,'campo'),
 'dosmil11':W(5,'dos'),'renovo':W(5,'renovó'),'corrupcion':W(5,'corrupción'),
 'oportunidad':W(6,'oportunidad'),'pregunta':W(6,'pregunta'),'sostiene':W(6,'sostiene'),
 'proyectos8':W(7,'proyectos'),'comunidad':W(7,'comunidad'),'vigilar':W(7,'vigilar'),
 'noticia':W(8,'noticia'),'dure':W(8,'dure'),'calle':W(8,'calle')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
