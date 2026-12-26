import pcbnew as p
b=p.LoadBoard('pelletcan-board.kicad_pcb')
tracks=list(b.GetTracks())
# przelotki szyjace masy: siatka, tylko tam gdzie jest wolne miejsce na obu warstwach
import math
ns=0; mm=p.FromMM; gnd=b.FindNet('GND'); D=.6;need=D/2+.22
ob=[]
for t in tracks:
    ob.append((t,))
pads=list(b.GetPads())
def ok(q):
    for t in tracks:
        if t.GetClass()=='PCB_VIA':
            if math.hypot(t.GetPosition().x-q.x,t.GetPosition().y-q.y)<mm(1.2): return False
        elif t.GetNetname()!='GND' and t.HitTest(q,mm(need+(.22 if t.GetNetname().startswith('WY') else 0))): return False
    for a in pads:
        if a.HitTest(q) or a.GetEffectiveShape(p.F_Cu if a.IsOnLayer(p.F_Cu) else p.B_Cu).Collide(q,mm(need+(.25 if a.GetNetname().startswith('WY') else .05))): return False
    return True
# wyspy masy bez przelotki: dodaj przelotke w kazdej

for z in b.Zones():
    l=z.GetLayer(); ps=z.GetFilledPolysList(l)
    for i in range(ps.OutlineCount()):
        o=p.SHAPE_POLY_SET(); o.AddOutline(ps.Outline(i))
        thr=[t.GetPosition() for t in tracks if t.GetClass()=='PCB_VIA' and t.GetNetname()=='GND']+[a.GetPosition() for a in pads if a.GetNetname()=='GND' and a.GetAttribute()==p.PAD_ATTRIB_PTH]
        if any(o.Collide(q,mm(.35)) for q in thr): continue
        q0=o.BBox(); hit_=False
        for step in range(int(q0.GetWidth()/mm(.15))+1):
            for sy in range(int(q0.GetHeight()/mm(.15))+1):
                q=p.VECTOR2I(q0.GetLeft()+step*mm(.15),q0.GetTop()+sy*mm(.15))
                if o.Contains(q) and ok(q):
                    v=p.PCB_VIA(b); v.SetPosition(q); v.SetWidth(mm(D)); v.SetDrill(mm(.3)); v.SetNet(gnd); b.Add(v); tracks.append(v); ns+=1; hit_=True; break
            if hit_: break
        print('wyspa',l,'dodano' if hit_ else 'BRAK MIEJSCA',p.ToMM(q0.GetLeft())-100,p.ToMM(q0.GetTop())-60,p.ToMM(q0.GetRight())-100,p.ToMM(q0.GetBottom())-60)

p.SaveBoard('pelletcan-board.kicad_pcb',b)
