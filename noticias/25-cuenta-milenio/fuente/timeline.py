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
