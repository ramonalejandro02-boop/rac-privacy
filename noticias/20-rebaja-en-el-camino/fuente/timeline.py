import json, subprocess
scenes=[]; t=0.0; N=9
LINES=[l.strip() for l in open('lines.txt') if l.strip()]
for i in range(1,N+1):
    f=f's{i}_t.wav'
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    dur=round(dur,3)+.22
    if i==N: dur+=1.2
    w=json.load(open(f+'.json'))
    tok=LINES[i-1].split()
    if len(tok)==len(w): w=[[x[0],x[1],tk] for x,tk in zip(w,tok)]
    else: print('MISMATCH',i,len(tok),len(w))
    scenes.append({'start':round(t,3),'dur':round(dur,3),'words':[[round(t+a,3),round(t+a+b,3),x] for a,b,x in w]})
    t+=dur
MERGE=[]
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
ev={'S':S,'subio':W(0,'subió'),'subieron':W(0,'subieron'),'taxi':W(0,'taxi'),'bus':W(0,'bus'),'comida':W(0,'comida'),
 'bajar':W(1,'bajar'),'lunes':W(1,'lunes'),
 'economista':W(2,'economista'),'comerciantes':W(2,'comerciantes'),'alzas':W(2,'alzas'),'prometieron':W(2,'prometieron'),'bajara':W(2,'bajara'),
 'gasolinas':W(3,'gasolinas'),'semanas':W(3,'semanas'),'rebajas':W(3,'rebajas'),
 'diesel':W(4,'diésel'),'buses':W(4,'buses'),'camiones':W(4,'camiones'),'comida5':W(4,'comida'),'fijo':W(4,'bajó'),'pide':W(4,'semana'),
 'pasaje':W(5,'pasaje'),'libra':W(5,'libra'),
 'navidena':W(6,'navideña'),'bolsillo':W(6,'bolsillo'),'cansado':W(6,'cansado'),
 'promesa':W(7,'promesa'),'sola':W(7,'sola'),'vigilar':W(7,'vigilar'),
 'gasto':W(8,'gasto'),'rebaja':W(8,'rebaja'),'camino':W(8,'camino')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
