import re,sys,pcbnew as p
b=p.LoadBoard('pelletcan-board.kicad_pcb'); s=open(sys.argv[1]).read()
tok=re.findall(r'"[^"]*"|\(|\)|[^\s()]+',s); 
def parse(i):
    o=[];i+=1
    while tok[i]!=')':
        if tok[i]=='(': x,i=parse(i); o.append(x)
        else: o.append(tok[i].strip('"')); i+=1
    return o,i+1
t,_=parse(0)
routes=[x for x in t if x[0]=='routes'][0]; res=[x for x in routes if x[0]=='resolution'][0]; k=1000/int(res[2])
for x in list(b.GetTracks()):
    if x.GetClass()=='PCB_TRACK' and not x.IsLocked(): b.Remove(x)
pre={(v.GetPosition().x,v.GetPosition().y) for v in b.GetTracks()}
no=[x for x in routes if x[0]=='network_out'][0]; nt=nv=0
for n in no[1:]:
    net=b.FindNet(n[1]); assert net,n[1]
    for w in n[2:]:
        if w[0]=='wire':
            pa=[z for z in w[1:] if z[0]=='path'][0]; c=[int(float(z)*k) for z in pa[3:]]
            pts=[p.VECTOR2I(c[i],-c[i+1]) for i in range(0,len(c),2)]
            for a,e in zip(pts,pts[1:]):
                r=p.PCB_TRACK(b); r.SetStart(a); r.SetEnd(e); r.SetWidth(int(float(pa[2])*k)); r.SetLayer(b.GetLayerID(pa[1])); r.SetNet(net); b.Add(r); nt+=1
        elif w[0]=='via':
            m=re.search(r'_(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)_um',w[1]); q=p.VECTOR2I(int(float(w[2])*k),-int(float(w[3])*k))
            if any(abs(q.x-x)<1000 and abs(q.y-y)<1000 for x,y in pre): continue
            v=p.PCB_VIA(b); v.SetPosition(q); v.SetWidth(int(float(m[1])*1000)); v.SetDrill(int(float(m[2])*1000)); v.SetNet(net); b.Add(v); nv+=1
exec(open('gen/stitch.py').read())
p.ZONE_FILLER(b).Fill(b.Zones()); p.SaveBoard('pelletcan-board.kicad_pcb',b); print('odcinki',nt,'przelotki',nv,'szycie GND',ns)
