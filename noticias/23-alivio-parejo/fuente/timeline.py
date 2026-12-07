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
MERGE=[('doce mil millones','12 mil millones'),('dos mil','2,000'),('seis mil millones','6,000 millones')]
for sc in scenes:
    sc['sub']=[]; ws=sc['words']; i=0
    while i<len(ws):
        for seq,rep in MERGE:
            if [w[2].lower().strip('.,;:?¿') for w in ws[i:i+len(seq)]]==seq:
                sc['sub'].append([ws[i][0],ws[i+len(seq)-1][1],rep]); i+=len(seq); break
        else: sc['sub'].append(ws[i]); i+=1
def W(si,w,k=0): return [x for x in scenes[si]['words'] if x[2].lower().strip('.,;:?¿')==w][k][0]
S=[s['start'] for s in scenes]
ev={'S':S,'factura':W(0,'factura'),'congelada':W(0,'congelada'),'centro':W(0,'centro'),'tambien':W(0,'también'),
 'casa':W(1,'casa'),'industria':W(1,'industria'),'hoteles':W(1,'hoteles'),'zonas':W(1,'zonas'),
 'finanzas':W(2,'finanzas'),'doce':W(2,'doce'),'lempiras':W(2,'lempiras'),
 'generadoras':W(3,'generadoras'),'deuda':W(3,'deuda'),'dos':W(3,'dos'),'seis':W(3,'seis'),
 'dinero':W(4,'dinero'),'aire':W(4,'aire'),'impuestos':W(4,'impuestos'),'todos':W(4,'todos'),
 'congreso':W(5,'congreso'),'focalizarlo':W(5,'focalizarlo'),'hogares':W(5,'hogares'),'quitarselo':W(5,'quitárselo'),'grandes':W(5,'grandes'),
 'diputados':W(6,'diputados'),'subsidiando':W(6,'subsidiando'),'pagar':W(6,'pagar'),
 'protegido':W(7,'protegido'),'negocios':W(7,'negocios'),'decide':W(7,'decide'),
 'alivio':W(8,'alivio'),'pobreza':W(8,'pobreza'),'pareja':W(8,'pareja')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
