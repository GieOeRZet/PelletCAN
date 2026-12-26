# przelotki szyjace masy: siatka, tylko tam gdzie jest wolne miejsce na obu warstwach
import math
ns=0; mm=p.FromMM; gnd=b.FindNet('GND'); D=.6;need=D/2+.22
ob=[]
for t in b.GetTracks():
    ob.append((t,))
pads=list(b.GetPads())
def ok(q):
    for t in b.GetTracks():
        if t.GetClass()=='PCB_VIA':
            if math.hypot(t.GetPosition().x-q.x,t.GetPosition().y-q.y)<mm(1.2): return False
        elif t.GetNetname()!='GND' and t.HitTest(q,mm(need+(.22 if t.GetNetname().startswith('WY') else 0))): return False
    for a in pads:
        if a.HitTest(q) or a.GetEffectiveShape(p.F_Cu if a.IsOnLayer(p.F_Cu) else p.B_Cu).Collide(q,mm(need+(.25 if a.GetNetname().startswith('WY') else .05))): return False
    return True
for ix in range(1,31):
    for iy in range(1,26):
        x,y=ix*2,iy*2
        if min(x,47-x,y,43-y)<1.1 or any(math.hypot(x-a,y-c)<2.2 for a,c in((2.8,2.8),(44.2,40.2))): continue
        if (ix+iy)%2: continue
        q=p.VECTOR2I(mm(100+x),mm(60+y))
        if ok(q):
            v=p.PCB_VIA(b); v.SetPosition(q); v.SetWidth(mm(D)); v.SetDrill(mm(.3)); v.SetNet(gnd); b.Add(v); ns+=1
