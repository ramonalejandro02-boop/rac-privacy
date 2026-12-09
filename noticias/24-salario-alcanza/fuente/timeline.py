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
MERGE=[('seis por ciento','6%'),('siete y medio','7.5%'),('siete por ciento','7%'),('diez mil ciento setenta','10,170'),('dieciséis mil setecientos','16,700'),('seis mil','6,000')]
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
ev={'S':S,'enero':W(0,'enero'),'salario':W(0,'salario'),'alcanzar':W(0,'alcanzar'),
 'acuerdo':W(1,'acuerdo'),'firmado':W(1,'firmado'),'seis':W(1,'seis'),'pequenas':W(1,'pequeñas'),'siete2':W(1,'siete'),'grandes':W(1,'grandes'),
 'inflacion':W(2,'inflación'),'siete3':W(2,'siete'),
 'precios':W(3,'precios'),'salario4':W(3,'salario'),'corto':W(3,'corto'),
 'seguro':W(4,'seguro'),'diciembre':W(4,'diciembre'),'supera':W(4,'supera'),'ajusta':W(4,'ajusta'),'banco':W(4,'banco'),
 'debate':W(5,'debate'),'subir':W(5,'subir'),'mes':W(5,'mes'),
 'aumento7':W(6,'aumento'),'riesgo':W(6,'riesgo'),'negocios':W(6,'negocios'),'empleo':W(6,'empleo'),
 'minimo':W(7,'mínimo'),'diez':W(7,'diez'),'lempiras8':W(7,'lempiras'),
 'organizaciones':W(8,'organizaciones'),'canasta':W(8,'canasta'),'dieciseis':W(8,'dieciséis'),
 'entre':W(9,'entre'),'canasta10':W(9,'canasta'),'diferencia':W(9,'diferencia'),'hueco':W(9,'hueco'),'familias':W(9,'familias')}
json.dump({'total':round(t,3),'scenes':scenes,'ev':ev},open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); print({k:(round(v,2) if not isinstance(v,list) else [round(x,2) for x in v]) for k,v in ev.items()})
