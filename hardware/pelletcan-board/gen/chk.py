import pcbnew as p,sys,itertools,re
b=p.LoadBoard('pelletcan-board.kicad_pcb'); b.BuildConnectivity()
p.ZONE_FILLER(b).Fill(b.Zones())
p.WriteDRCReport(b,'build/drc.rpt',p.EDA_UNITS_MILLIMETRES,True)
s=open('build/drc.rpt').read()
from collections import Counter
print(Counter(re.findall(r'^\[(\w+)\]',s,re.M)))
