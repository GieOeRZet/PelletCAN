# poprawki samych opisow na gotowej plytce (bez zmiany sciezek)
import pcbnew as p
b=p.LoadBoard('pelletcan-board.kicad_pcb'); V=lambda x,y:p.VECTOR2I(p.FromMM(100+x),p.FromMM(60+y))
T={d.GetText():d for d in b.GetDrawings() if d.GetClass()=='PCB_TEXT'}
if 'WY: maks. 30V 100mA' in T: T['WY: maks. 30V 100mA'].SetText('WY: maks. 30V 80mA')
for r in('C4','R8'): b.FindFootprintByReference(r).Reference().SetVisible(False)
def t(s,x,y,h,back=False):
    if s in T: return
    o=p.PCB_TEXT(b); o.SetText(s); o.SetLayer(p.B_SilkS if back else p.F_SilkS); o.SetPosition(V(x,y)); o.SetTextSize(p.VECTOR2I(p.FromMM(h),p.FromMM(h))); o.SetTextThickness(p.FromMM(.13)); o.SetMirrored(back); b.Add(o)
t('120R',45.2,7.5,.8); t('SW3 ON = 120R',38.5,6.8,.9,True)
b.Save('pelletcan-board.kicad_pcb')
