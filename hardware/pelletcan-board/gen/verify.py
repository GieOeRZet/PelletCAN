"""Porownanie: schemat (netlista KiCad) == design.py == pady na plytce; parametry kluczowych polaczen."""
import re,sys,subprocess,collections,pcbnew as p
from design import *
n='build/n.net'
subprocess.run(['kicad-cli','sch','export','netlist','-o',n,'pelletcan-board.kicad_sch'],capture_output=True,check=True)
s=open(n).read(); s=s[s.index('(nets'):]
sch=collections.defaultdict(set)
for blk in re.split(r'\(net \(code',s)[1:]:
    name=re.search(r'\(name "([^"]*)"',blk)[1]
    for r,q in re.findall(r'\(node \(ref "([^"]+)"\) \(pin "([^"]+)"',blk):
        if not name.startswith('unconnected'): sch[name].add((r,q))
des=collections.defaultdict(set)
for r,t in PARTS.items():
    for q,v in t[4].items(): des[v].add((r,q))
b=p.LoadBoard('pelletcan-board.kicad_pcb'); pcb=collections.defaultdict(set)
for a in b.GetPads():
    if a.GetNetname(): pcb[a.GetNetname()].add((a.GetParent().GetReference(),a.GetNumber()))
print('schemat==opis',dict(sch)==dict(des),'| plytka==opis',dict(pcb)==dict(des),'| sieci',len(des),'wezly',sum(map(len,des.values())))
L=collections.defaultdict(float); W={}
for t in b.GetTracks():
    if t.GetClass()=='PCB_TRACK': L[t.GetNetname()]+=p.ToMM(t.GetLength()); W[t.GetNetname()]=min(W.get(t.GetNetname(),9),p.ToMM(t.GetWidth()))
for k in('USB_DP','USB_DN','VBUS','VEXT','VEXT_F','+5V','+3V3','CANH','CANL'): print(k,round(L[k],1),'mm, min szer.',W.get(k))
b.BuildConnectivity(); print('niepolaczone',b.GetConnectivity().GetUnconnectedCount(False))
