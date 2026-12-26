B=p.B_SilkS
for s,y in(('5V',24.62),('GND',19.54),('H',14.46),('L',9.38)): txt(s,55.7,y,1)
txt('PelletCAN v1.0',27,22.0,.9)
txt('RESET',10.4,8.0,.8); txt('BOOT',10.4,32.9,.8)
txt('CAN 120R',43,1.0,.8);
txt('PWR',37.55,20.2,.8);txt('ST',37.6,22.4,.8);txt('CAN',37.35,24.6,.8)
for i,s in enumerate(('3V3','GND','TX','RX','EN','IO9')): txt(s,17.5+2.54*i,29.6,.8,B)
txt('PelletCAN v1.0',30,13,1.6,B); txt('ESP32-C6 + CAN 2.0  /  USB-C lub 5V z zacisku',30,16,.9,B)
txt('Brak izolacji galwanicznej - wspolna masa GND',30,18,.9,B)
for s,y in(('5V',24.62),('GND',19.54),('CAN H',14.46),('CAN L',9.38)): txt(s,57.5,y,1,B)
txt('WY1 NC',45.5,36.3,1); txt('WY2 NC',55.7,36.3,1)
txt('WY1  WY2: styki NC, maks. 30 V DC / 1 A',30,37,.9,B); txt('NIE PODLACZAC 230 V',30,39.5,1.4,B)
# automatyczne ustawienie oznaczen elementow bez kolizji
def box(o): 
    q=o.GetBoundingBox(); return (q.GetLeft(),q.GetTop(),q.GetRight(),q.GetBottom())
hit=lambda a,c:a[0]<c[2] and c[0]<a[2] and a[1]<c[3] and c[1]<a[3]
fs=[f for f in b.GetFootprints() if not f.GetReference().startswith('H')]
occ=[box(t) for t in b.GetDrawings() if t.GetClass()=='PCB_TEXT' and t.GetLayer()==p.F_SilkS]
bod={}
for f in b.GetFootprints():
    f.BuildCourtyardCaches(); q=f.GetCourtyard(p.F_CrtYd).BBox(); bod[f.GetReference()]=(q.GetLeft(),q.GetTop(),q.GetRight(),q.GetBottom())
occ+=list(bod.values())
for f in sorted(fs,key=lambda f:(bod[f.GetReference()][2]-bod[f.GetReference()][0])):
    t=f.Reference(); t.SetTextSize(p.VECTOR2I(mm(.8),mm(.8))); t.SetTextThickness(mm(.12)); t.SetKeepUpright(True); c=bod[f.GetReference()]; done=False
    cx,cy=(c[0]+c[2])//2,(c[1]+c[3])//2
    for ang in(0,90):
        t.SetTextAngleDegrees(ang); q=t.GetBoundingBox(); w,h=q.GetWidth(),q.GetHeight()
        for k in(.0,.2,.5,.9):
            g=mm(k)
            for dx in(0,-.6,.6,-1.2,1.2):
              for x,y in((cx+mm(dx),c[1]-h//2-g),(cx+mm(dx),c[3]+h//2+g),(c[0]-w//2-g,cy+mm(dx)),(c[2]+w//2+g,cy+mm(dx))):
                t.SetPosition(p.VECTOR2I(int(x),int(y))); z=box(t)
                if z[0]>mm(100.4) and z[2]<mm(167.6) and z[1]>mm(60.4) and z[3]<mm(107.6) and not any(hit(z,o) for o in occ): done=True;break
              if done:break
            if done:break
        if done:break
    if done: occ.append(box(t))
    else: print('oznaczenie ukryte',f.GetReference()); t.SetVisible(False)
