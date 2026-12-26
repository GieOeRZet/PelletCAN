"""Schemat: elementy pogrupowane, polaczenia opisane etykietami sieci."""
from design import *
import uuid
NS=uuid.UUID('7a0f3c52-6f0e-4b7e-9a53-1d6f0a5c0a01'); uid=lambda s:str(uuid.uuid5(NS,s)); F='pelletcan-board'
fx='(effects (font (size 1.27 1.27)))'; hid='(effects (font (size 1.27 1.27)) hide)'
def eff(j,s=1.27): return f'(effects (font (size {s} {s})) (justify {j}))'
key=lambda r: ('X_'+r if PARTS[r][0] in 'UJ' else PARTS[r][0])
def order(r):
    P=PINNAMES[r]
    if PARTS[r][0] not in 'UJ': return ['1'],['2']
    if r=='U1': return [str(i) for i in range(1,15)],[str(i) for i in range(28,14,-1)]+['29']
    if r in('J1','J2','J3','J4'): return [],list(P)
    n=(len(P)+1)//2; k=list(P); return k[:n],k[n:]
def geom(r):
    a,c=order(r); n=max(len(a),len(c)); w=5.08 if PARTS[r][0] in 'UJ' else 2.54
    if r=='U1': w=12.7
    if r in('U2','U3','U4','K1','K2'): w=7.62
    h=n*2.54; top=round((n-1)/2)*2.54; pos={}
    for side,l in((-1,a),(1,c)):
        for i,x in enumerate(l): pos[x]=(side*(w+2.54),top-i*2.54,side)
    return w,h,top,pos
G2={ # rysunki dla elementow dwukoncowkowych
'R':[(-2.54,1.016,2.54,-1.016)],'F':[(-2.54,.9,2.54,-.9),((-2.54,0),(2.54,0))],
'C':[((-2.54,0),(-.5,0)),((-.5,1.7),(-.5,-1.7)),((.5,1.7),(.5,-1.7)),((.5,0),(2.54,0))],
'D':[((-2.54,0),(2.54,0)),((-1.27,1.27),(-1.27,-1.27)),((1.27,1.27),(1.27,-1.27),(-1.27,0),(1.27,1.27))],
'SW':[((-2.54,0),(-1.27,0),(1.27,1.27)),((1.27,0),(2.54,0))]}
G2['L']=[(-2.54,.7,2.54,-.7)]; G2['LED']=G2['D']+[((0,1.8),(-1,2.8)),((1,1.8),(0,2.8))]; G2['DZ']=G2['D']+[((-1.27,1.27),(-.8,1.6)),((-1.27,-1.27),(-1.74,-1.6))]
st='(stroke (width 0.2) (type default)) (fill (type none))'
def sym(r):
    k=key(r); w,h,top,pos=geom(r); ic=PARTS[r][0] in 'UJ'; o=[f'(symbol "PelletCAN:{k}" (pin_numbers{"" if ic else " hide"}) (pin_names (offset 0.5){"" if ic else " hide"}) (in_bom yes) (on_board yes)' if not ic else f'(symbol "PelletCAN:{k}" (pin_names (offset 0.5)) (in_bom yes) (on_board yes)']
    for i,(n,v) in enumerate((('Reference',k),('Value',k),('Footprint',''),('Datasheet',''))): o.append(f'(property "{n}" "{v}" (at 0 0 0) {fx if i<2 else hid})')
    o.append(f'(symbol "{k}_0_1"')
    if ic: o.append(f'(rectangle (start {-w} {top+1.27:.2f}) (end {w} {top-h+1.27:.2f}) (stroke (width 0.25) (type default)) (fill (type background)))')
    else:
        for g in G2[PARTS[r][0]]:
            if not isinstance(g[0],tuple): o.append(f'(rectangle (start {g[0]} {g[1]}) (end {g[2]} {g[3]}) {st})')
            else: o.append('(polyline (pts '+' '.join(f'(xy {x} {y})' for x,y in g)+f') {st})')
    o.append(f')(symbol "{k}_1_1"')
    for n,(x,y,s) in pos.items(): o.append(f'(pin passive line (at {x:.2f} {y:.2f} {0 if s<0 else 180}) (length 2.54) (name "{PINNAMES[r][n]}" {fx}) (number "{n}" {fx}))')
    return '\n'.join(o)+'))'
GR=[('MODUL ESP32-C6',(20,25),['U1']),('USB-C I OCHRONA ESD',(128,25),['J1','U4','R1','R2']),('ZASILANIE',(20,125),['D1','D2','F1','D3','U3','C10','C4','L1','C9','C5','C7']),
('CAN 2.0 + TERMINACJA',(230,25),['U2','D4','SW3','R8','R7','R6','C6','C8']),('RESET / BOOT / ODSPRZEGANIE',(128,125),['SW1','SW2','R3','R4','R5','C1','C2','C3']),('LED',(230,125),['D5','D6','D7','R9','R10','R11']),('2 WYJSCIA POLPRZEWODNIKOWE',(320,25),['K1','K2','R12','R13']),('ZACISKI',(320,125),['J2'])]
out=[f'(kicad_sch (version 20230121) (generator eeschema)\n(uuid {uid("sheet")})\n(paper "A3")\n(title_block (title "PelletCAN - plytka ESP32-C6 + CAN") (date "2026-12-26") (rev "1.1") (comment 1 "Masa wspolna, bez izolacji galwanicznej"))\n(lib_symbols']
done=set()
for r in PARTS:
    if key(r) not in done: done.add(key(r)); out.append(sym(r))
out.append(')')
body=[];gr=lambda v:round(v/1.27)*1.27
for title,(gx,gy),refs in GR:
    body.append(f'(text "{title}" (at {gx} {gy} 0) {eff("left bottom",2.2)} (uuid {uid("t"+title)}))')
    cy=[gy+8,gy+8]; two=[r for r in refs if PARTS[r][0] not in 'UJ']
    for r in refs:
        w,h,top,pos=geom(r); big=r in('U1',); c=0 if big or cy[0]<=cy[1] else 1
        X=gr(gx+(40 if big else 24+c*48)); Y=gr(cy[c]+3+top); cy[c]+=h+(9 if PARTS[r][0] in 'UJ' else 10)
        kv,val,mpn,lib,pins,_,d=PARTS[r]
        up=top+2.2 if PARTS[r][0] in 'UJ' else 3
        body.append(f'(symbol (lib_id "PelletCAN:{key(r)}") (at {X:.2f} {Y:.2f} 0) (unit 1) (in_bom yes) (on_board yes) (dnp no) (uuid {uid(r)})')
        body.append(f'(property "Reference" "{r}" (at {X-1:.2f} {Y-up:.2f} 0) {eff("right")}) (property "Value" "{val}" (at {X:.2f} {Y-up:.2f} 0) {eff("left")}) (property "Footprint" "{lib}" (at {X} {Y} 0) {hid}) (property "Datasheet" "" (at {X} {Y} 0) {hid}) (property "MPN" "{mpn}" (at {X} {Y} 0) {hid}) (property "Opis" "{d}" (at {X} {Y} 0) {hid})')
        for n in pos: body.append(f'(pin "{n}" (uuid {uid(r+"."+n)}))')
        body.append(f'(instances (project "{F}" (path "/{uid("sheet")}" (reference "{r}") (unit 1)))))')
        for n,(x,y,s) in pos.items():
            a,e=X+x,Y-y
            if n in pins:
                body.append(f'(wire (pts (xy {a:.2f} {e:.2f}) (xy {a+s*2.54:.2f} {e:.2f})) (stroke (width 0) (type default)) (uuid {uid("w"+r+n)}))')
                body.append(f'(global_label "{pins[n]}" (shape passive) (at {a+s*2.54:.2f} {e:.2f} {0 if s>0 else 180}) {eff("left" if s>0 else "right",1.1)} (uuid {uid("l"+r+n)}))')
            else: body.append(f'(no_connect (at {a:.2f} {e:.2f}) (uuid {uid("n"+r+n)}))')
out+=body+['(sheet_instances (path "/" (page "1")))\n)']
open(F+'.kicad_sch','w').write('\n'.join(out))
