S=build
rm -f $S/r.ses
/usr/bin/python3 - <<'P' 2>/dev/null
import pcbnew as p
b=p.LoadBoard('pelletcan-board.kicad_pcb'); print(p.ExportSpecctraDSN(b,'build/r.dsn'))
P
timeout 100 xvfb-run -a java -jar ${FREEROUTING:-freerouting-1.9.0.jar} -de $S/r.dsn -do $S/r.ses -da -mp 20 -mt 1 -dct 0 > $S/fr.log 2>&1; tail -3 $S/fr.log | cut -c1-300; ls -la $S/r.ses
/usr/bin/python3 gen/import_ses.py $S/r.ses 2>&1 | tail -5
/usr/bin/python3 gen/islands.py 2>&1 | tail -4
/usr/bin/python3 -c "import pcbnew as p;b=p.LoadBoard('pelletcan-board.kicad_pcb');p.ZONE_FILLER(b).Fill(b.Zones());p.SaveBoard('pelletcan-board.kicad_pcb',b)" 2>/dev/null
/usr/bin/python3 gen/chk.py 2>&1 | tail -1
