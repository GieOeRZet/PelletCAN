import json,uuid,sys,pcbnew as p
from design import *
NS=uuid.UUID('7a0f3c52-6f0e-4b7e-9a53-1d6f0a5c0a01'); uid=lambda s:str(uuid.uuid5(NS,s))
F='pelletcan-board'; mm=p.FromMM; V=lambda x,y:p.VECTOR2I(mm(x+100),mm(y+60))
def nc(n,w,cl=.15,v=.6,d=.3): return dict(name=n,clearance=cl,track_width=w,via_diameter=v,via_drill=d,bus_width=12,wire_width=6,diff_pair_width=.2,diff_pair_gap=.2,diff_pair_via_gap=.25,line_style=0,microvia_diameter=.3,microvia_drill=.1,pcb_color='rgba(0, 0, 0, 0.000)',schematic_color='rgba(0, 0, 0, 0.000)')
json.dump({'board':{'design_settings':{'rules':{'min_clearance':.15,'min_track_width':.15,'min_via_diameter':.5,'min_through_hole_diameter':.3,'min_hole_to_hole':.25,'min_copper_edge_clearance':.3,'min_hole_clearance':.2,'min_via_annular_width':.1,'solder_mask_clearance':0.0}}},
 'net_settings':{'classes':[nc('Default',.2),nc('Power',.5,.18,.7,.35),nc('Styki',.6,.4,.8,.4)],'meta':{'version':3},'net_colors':None,'netclass_assignments':None,
 'netclass_patterns':[{'netclass':'Power','pattern':n} for n in ('+5V','VBUS','VEXT','VEXT_F','+3V3')]+[{'netclass':'Styki','pattern':n} for n in ('WY1_COM','WY1_NC','WY2_COM','WY2_NC')]},
 'meta':{'filename':F+'.kicad_pro','version':1},'schematic':{'legacy_lib_dir':'','legacy_lib_list':[]},'sheets':[[uid('sheet'),'']],'libraries':{'pinned_footprint_libs':[],'pinned_symbol_libs':[]},'text_variables':{}},open(F+'.kicad_pro','w'),indent=1)
b=p.NewBoard(F+'.kicad_pcb'); ds=b.GetDesignSettings()
nets={}
for n in sorted({n for t in PARTS.values() for n in t[4].values()}):
    ni=p.NETINFO_ITEM(b,n); b.Add(ni); nets[n]=ni
def load(lib):
    l,n=lib.split(':'); d='lib/PelletCAN.pretty' if l=='PelletCAN' else f'/usr/share/kicad/footprints/{l}.pretty'
    f=p.FootprintLoad(d,n); assert f,lib; f.SetFPID(p.LIB_ID(l,n)); return f
for r,(k,val,mpn,lib,pins,(x,y,a),d) in PARTS.items():
    f=load(lib); f.SetReference(r); f.SetValue(val); f.SetPosition(V(x,y)); f.SetOrientationDegrees(a); f.SetPath(p.KIID_PATH('/'+uid(r)))
    b.Add(f); f.SetProperty('MPN',mpn)
    if r=='J3': f.SetAttributes(f.GetAttributes()|p.FP_EXCLUDE_FROM_POS_FILES)
    seen=set()
    for q in f.Pads():
        n=q.GetNumber()
        if n in pins: q.SetNet(nets[pins[n]]); seen.add(n)
        if n in('29','S1'): q.SetZoneConnection(p.ZONE_CONNECTION_FULL)
    assert seen==set(pins),(r,set(pins)-seen)
    f.Reference().SetTextSize(p.VECTOR2I(mm(.8),mm(.8))); f.Reference().SetTextThickness(mm(.13)); f.Value().SetVisible(False)
for i,(x,y) in enumerate(HOLES):
    f=load('MountingHole:MountingHole_2.7mm_M2.5'); f.SetReference(f'H{i+1}'); f.Reference().SetVisible(False); f.SetPosition(V(x,y)); f.SetAttributes(p.FP_EXCLUDE_FROM_BOM|p.FP_EXCLUDE_FROM_POS_FILES|p.FP_BOARD_ONLY); b.Add(f)
W,H=BOARD; r=2.5
def seg(a,c):
    s=p.PCB_SHAPE(b,p.SHAPE_T_SEGMENT); s.SetStart(V(*a)); s.SetEnd(V(*c)); s.SetLayer(p.Edge_Cuts); s.SetWidth(mm(.1)); b.Add(s)
def arc(a,m,c):
    s=p.PCB_SHAPE(b,p.SHAPE_T_ARC); s.SetArcGeometry(V(*a),V(*m),V(*c)); s.SetLayer(p.Edge_Cuts); s.SetWidth(mm(.1)); b.Add(s)
q=r*(1-.70710678)
seg((r,0),(W-r,0));seg((W,r),(W,H-r));seg((W-r,H),(r,H));seg((0,H-r),(0,r))
arc((0,r),(q,q),(r,0));arc((W-r,0),(W-q,q),(W,r));arc((W,H-r),(W-q,H-q),(W-r,H));arc((r,H),(q,H-q),(0,H-r))
def txt(s,x,y,sz=1,layer=p.F_SilkS,a=0,j=0):
    t=p.PCB_TEXT(b); t.SetText(s); t.SetPosition(V(x,y)); t.SetLayer(layer); t.SetTextSize(p.VECTOR2I(mm(sz),mm(sz))); t.SetTextThickness(mm(sz*.15)); t.SetTextAngleDegrees(a)
    if layer==p.B_SilkS: t.SetMirrored(True)
    b.Add(t)
exec(open('gen/silk.py').read())
def via(x,y,n=G,d=.6,h=.3):
    v=p.PCB_VIA(b); v.SetPosition(V(x,y)); v.SetWidth(mm(d)); v.SetDrill(mm(h)); v.SetNet(nets[n]); b.Add(v)
ux,uy,_=PARTS['U1'][5]
for x in(-2.13,-.88):
    for y in(-3.165,-1.915): via(ux+x,uy+y,G,.5,.3)
for l in(p.F_Cu,p.B_Cu):
    z=p.ZONE(b); z.SetLayer(l); z.SetNet(nets[G]); o=z.Outline(); o.NewOutline()
    for c in((.4,.4),(W-.4,.4),(W-.4,H-.4),(.4,H-.4)): v=V(*c); o.Append(v.x,v.y)
    z.SetLocalClearance(mm(.2)); z.SetMinThickness(mm(.2)); z.SetThermalReliefGap(mm(.25)); z.SetThermalReliefSpokeWidth(mm(.35)); z.SetPadConnection(p.ZONE_CONNECTION_THERMAL); z.SetIslandRemovalMode(p.ISLAND_REMOVAL_MODE_ALWAYS); b.Add(z)
exec(open('gen/manual.py').read())
p.SaveBoard(F+'.kicad_pcb',b,True)
print('ok',len(b.GetFootprints()))
