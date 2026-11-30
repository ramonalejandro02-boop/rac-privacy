import json, subprocess
scenes=[]; t=0.0; N=10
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
ev={'S':S,'colonia':W(0,'colonia'),'bolsa':W(0,'bolsa'),'semanas':W(0,'semanas'),'camion':W(0,'camión'),
 'sps':W(1,'san'),'aceras':W(1,'aceras'),'mercados':W(1,'mercados'),'quebradas':W(1,'quebradas'),'abril':W(1,'abril'),
 'vecinos':W(2,'vecinos'),'semana':W(2,'semana'),'mes':W(2,'mes'),
 'municipalidad':W(3,'municipalidad'),'fallas':W(3,'fallas'),'multas':W(3,'multas'),
 'empresa':W(4,'empresa'),'respondio':W(4,'respondió'),
 'alcaldia':W(5,'alcaldía'),'tribunales':W(5,'tribunales'),'millones':W(5,'millones'),
 'servicio':W(6,'servicio'),'tasas':W(6,'tasas'),'pagas':W(6,'pagás'),
 'mosquitos':W(7,'mosquitos'),'ratas':W(7,'ratas'),'dengue':W(7,'dengue'),'canales':W(7,'canales'),'llueve':W(7,'llueve'),
 'cuantas':W(8,'cuántas'),'quien':W(8,'quién'),
 'llega':W(9,'llega'),'puerta':W(9,'puerta')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
