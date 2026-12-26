# BOM (warianty wyjsc NO i NC) oraz CPL dla montazu JLCPCB; uruchamiac po eksporcie build/pos.csv
import csv,collections
ns={}; exec(open('gen/design.py').read(),ns); P=ns['PARTS']
LCSC={'U1':'C19272929','U2':'C12084','U3':'C780769','U4':'C7519','J1':'C165948','J2':'C2962958','SW1':'C231329','SW2':'C231329','SW3':'C7503458','F1':'C99563',
'D1':'C8598','D2':'C8598','D3':'C151296','D4':'C15771','D5':'C12624','D6':'C2288','D7':'C2287','L1':'C167874','C10':'C3342','R8':'C17909'}
VAL={'5k1':'C23186','10k':'C25804','1k':'C21190','680R':'C23228','100n':'C14663','1u':'C15849','10u':'C15850','22u':'C45783'}
for r in P: LCSC.setdefault(r,VAL.get(P[r][1],''))
def bom(name,k,c):
    g=collections.OrderedDict()
    for r,t in P.items():
        v,m,l=(k,k,c) if r in('K1','K2') else (t[1],t[2],LCSC[r])
        if v=='10u': m='10uF 25V X5R 0805'
        assert l,r
        g.setdefault((v,t[3].split(':')[1],m,l),[]).append(r)
    with open(name,'w',newline='') as f:
        w=csv.writer(f); w.writerow(['Comment','Designator','Footprint','MPN / opis','LCSC','Ilosc'])
        for (v,fp,m,l),rs in g.items(): w.writerow([v,','.join(rs),fp,m,l,len(rs)])
bom('produkcja/BOM-wyjscia-NO.csv','CPC1017NTR','C81521'); bom('produkcja/BOM-wyjscia-NC.csv','CPC1117NTR','C150424')
rows=[x for x in csv.DictReader(open('build/pos.csv')) if x['Ref'] in P]
assert {x['Ref'] for x in rows}==set(P), set(P)-{x['Ref'] for x in rows}
# elementy z punktem 0 na polu 1: przesuniecie do srodka pol (y w gore)
SRODEK={'J2':(15.75,-3.5),'SW3':(3.81,0)}
with open('produkcja/CPL.csv','w',newline='') as f:
    w=csv.writer(f); w.writerow(['Designator','Mid X','Mid Y','Layer','Rotation'])
    for x in rows:
        dx,dy=SRODEK.get(x['Ref'],(0,0)); w.writerow([x['Ref'],'%.3fmm'%(float(x['PosX'])+dx),'%.3fmm'%(float(x['PosY'])+dy),'Top',x['Rot']])
print('BOM/CPL ok',len(rows))
