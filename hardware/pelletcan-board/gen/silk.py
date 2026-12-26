B=p.B_SilkS
N=(('WY1','WY1','WY2','WY2','5V','GND','H','L','H','L'))
for i,s_ in enumerate(N): txt(s_,3.3+3.5*i,29.75,.9); txt({'H':'H','L':'L'}.get(s_,s_),3.3+3.5*i,30.1,.9,B)
txt('RST',5.9,2.9,.8); txt('BOOT',4.6,17.95,.8); txt('120R',45.2,7.5,.8); txt('SW3 ON = 120R',38.5,6.8,.9,B)
for s_,y in(('P',18.6),('S',20.6),('C',22.6)): txt(s_,45.9,y,.9)
txt('PelletCAN v1.1',24,9,1.5,B); txt('ESP32-C6 + CAN 2.0',24,11.6,.9,B); txt('USB-C lub 5V z zacisku',24,13.3,.9,B)
txt('CAN bez izolacji - wspolna masa',25,15,.9,B); txt('WY: maks. 30V 80mA',27,25.6,.9,B); txt('NIE 230V!',27,27.6,1.3,B)
txt('P=zasilanie S=stan C=CAN',30,17.6,.8,B)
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
                if z[0]>mm(100.4) and z[2]<mm(146.6) and z[1]>mm(60.4) and z[3]<mm(102.6) and not any(hit(z,o) for o in occ): done=True;break
              if done:break
            if done:break
        if done:break
    if done: occ.append(box(t))
    else: print('oznaczenie ukryte',f.GetReference()); t.SetVisible(False)
