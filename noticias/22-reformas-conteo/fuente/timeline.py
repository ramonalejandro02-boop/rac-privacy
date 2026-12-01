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
MERGE=[('tres','3')]
for sc in scenes:
    sc['sub']=[]; ws=sc['words']; i=0
    while i<len(ws):
        for seq,rep in MERGE:
            if [w[2].lower().strip('.,;:?¿') for w in ws[i:i+len(seq)]]==seq:
                sc['sub'].append([ws[i][0],ws[i+len(seq)-1][1],rep]); i+=len(seq); break
        else: sc['sub'].append(ws[i]); i+=1
def W(si,w,k=0): return [x for x in scenes[si]['words'] if x[2].lower().strip('.,;:?¿')==w][k][0]
S=[s['start'] for s in scenes]
ev={'S':S,'voto':W(0,'voto'),'cualquiera':W(0,'cualquiera'),'confia':W(0,'confía'),'conteo':W(0,'conteo'),'sirve':W(0,'sirve'),
 'eleccion':W(1,'elección'),'transmision':W(1,'transmisión'),'crisis':W(1,'crisis'),
 'congreso':W(2,'congreso'),'reformas':W(2,'reformas'),'receso':W(2,'receso'),'diciembre':W(2,'diciembre'),
 'propuestas':W(3,'propuestas'),'consejo':W(3,'consejo'),'plataforma':W(3,'plataforma'),'depender':W(3,'depender'),'empresas':W(3,'empresas'),
 'analistas':W(4,'analistas'),'auditoria':W(4,'auditoría'),'vacios':W(4,'vacíos'),
 'lento':W(5,'lento'),'partidos':W(5,'partidos'),'acuerdo':W(5,'acuerdo'),
 'falla':W(6,'falla'),'ciudadanos':W(6,'ciudadanos'),
 'auditar':W(7,'auditar'),'responde':W(7,'responde'),'fallar':W(7,'fallar'),
 'faltan':W(8,'faltan'),'votar':W(8,'votar'),'confianza':W(8,'confianza'),'noche':W(8,'noche')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
