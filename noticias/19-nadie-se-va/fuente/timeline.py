import json, subprocess
scenes=[]; t=0.0; N=10
LINES=[l.strip() for l in open('lines.txt') if l.strip()]
for i in range(1,N+1):
    f=f's{i}_t.wav'
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    dur=round(dur,3)+.38
    if i==N: dur+=1.5
    w=json.load(open(f+'.json'))
    tok=LINES[i-1].split()
    if len(tok)==len(w): w=[[x[0],x[1],tk] for x,tk in zip(w,tok)]
    else: print('MISMATCH',i,len(tok),len(w))
    scenes.append({'start':round(t,3),'dur':round(dur,3),'words':[[round(t+a,3),round(t+a+b,3),x] for a,b,x in w]})
    t+=dur
MERGE=[('dieciséis mil setecientos','16,700'),('cuarenta y dos mil','42 mil')]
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
ev={'S':S,'titulares':W(0,'titulares'),'casas':W(0,'casas'),'batalla':W(0,'batalla'),'fin':W(0,'fin'),
 'cierra':W(1,'cierra'),'rojas':W(1,'rojas'),'canasta':W(1,'canasta'),'empleo':W(1,'empleo'),'migracion':W(1,'migración'),
 'defco':W(2,'defco'),'canasta3':W(2,'canasta'),'diec':W(2,'dieciséis'),'salario':W(2,'salario'),
 'trabajo':W(3,'trabajo'),'va':W(3,'va'),
 'cuarenta':W(4,'cuarenta'),'retornados':W(4,'retornados'),'casi':W(4,'casi'),'pasado':W(4,'pasado'),
 'vuelven':W(5,'vuelven'),'problema':W(5,'problema'),
 'defensores':W(6,'defensores'),'emergencia':W(6,'emergencia'),
 'bomba':W(7,'bomba'),'tiempo':W(7,'tiempo'),'proximo':W(7,'próximo'),
 'plan':W(8,'plan'),'quedarse':W(8,'quedarse'),'castigo':W(8,'castigo'),
 'nadie':W(9,'nadie'),'quiere':W(9,'quiere'),'alcanza':W(9,'alcanza')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
