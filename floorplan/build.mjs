import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

await build({ entryPoints: ['src/card.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', outfile: 'dist/floorplan-3d-card.js' });

// samodzielny podgląd (bez Home Assistant): kliknięcie pomieszczenia zapala "światło"
const js = readFileSync('dist/floorplan-3d-card.js', 'utf8').replaceAll('</script', '<\\/script');
writeFileSync(process.env.FLOORPLAN_PREVIEW || 'dist/podglad.html', `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rzut domu 2,5D</title>
<meta name="claude:search" content="Interaktywny widok domu 2,5D z góry. Można go obracać, przybliżać i klikać pomieszczenia, aby zapalić w nich światło. Podgląd karty typu floor plan do Home Assistant.">
<style>html,body{margin:0;height:100%;background:#1c2027;color:#cfd6df;font:14px system-ui,sans-serif}
#card{height:calc(100% - 36px)}
nav{position:fixed;top:0;left:0;right:0;z-index:1;pointer-events:none;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:8px}
button{pointer-events:auto;font:inherit;color:inherit;background:#2c333f;border:1px solid #465064;border-radius:8px;padding:7px 14px;cursor:pointer}
p{margin:0;height:36px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12px;line-height:1.2;opacity:.75}</style></head>
<body><nav><button data-k="door">Drzwi</button><button data-k="window">Okna</button><button data-k="shutter">Rolety</button><button data-k="light">Światła</button></nav>
<div id="card"></div><p>Przeciągnij: obrót · kółko/szczypnięcie: zoom · dotknij pokój, drzwi, okno lub roletę · dwuklik: reset widoku</p>
<script>${js}</script>
<script>
const rooms = ['garderoba','lazienka','sypialnia','pokoj_pn','salon','jadalnia','kuchnia','przedpokoj','pokoj_pd','kotlownia','wiatrolap','wc','spizarnia'];
const doors = ['wejsciowe','kotlownia','wiatrolap','wc','pokoj_pd','sypialnia','pokoj_pn','garderoba','lazienka','spizarnia'];
const windows = ['sypialnia_l','sypialnia_p','pokoj_pn_l','pokoj_pn_p','salon','jadalnia','lazienka','pokoj_pd_l','pokoj_pd_p','kotlownia','kuchnia_l','kuchnia_p'];
const shutters = ['sypialnia','pokoj_pn','salon','jadalnia','lazienka','pokoj_pd','kotlownia','kuchnia'];
const ids = { light: [...rooms, 'lustro_wc'].map(i => 'light.' + i), door: doors.map(i => 'binary_sensor.drzwi_' + i),
  window: windows.map(i => 'binary_sensor.okno_' + i), shutter: shutters.map(i => 'cover.' + i) };
const names = ${process.env.FLOORPLAN_NAMES || '{}'};   // prywatne nazwy pokoi, tylko w lokalnym buildzie
const q = new URLSearchParams(location.search);
const card = document.createElement('floorplan-3d-card');
// atrapa Home Assistanta: drzwi startują uchylone, okna zamknięte, rolety podniesione
const states = {};
ids.door.forEach(e => states[e] = { state: 'on', attributes: {} });
ids.window.forEach(e => states[e] = { state: 'off', attributes: {} });
ids.shutter.forEach(e => states[e] = { state: 'open', attributes: { current_position: 100 } });
const set = (e, on) => {
  if (e.startsWith('cover.')) states[e] = { state: on ? 'closed' : 'open', attributes: { current_position: on ? 0 : 100 } };
  else states[e] = { state: on ? 'on' : 'off', attributes: e === 'light.lustro_wc' ? { effect: 'RGBIC' } : {} };
};
const isOn = e => e.startsWith('cover.') ? states[e].attributes.current_position < 100 : states[e]?.state === 'on';
const hass = () => ({ states: { ...states }, callService: (d, s, { entity_id }) => { set(entity_id, !isOn(entity_id)); card.hass = hass(); } });
const map = (list, entities, key) => Object.fromEntries(list.map((i, n) => [i, { [key]: entities[n] }]));
card.setConfig({ aspect_ratio: 'auto', elevation: +(q.get('el') || 70), azimuth: +(q.get('az') || 0), mirror: q.has('mirror'), labels: !q.has('bez-nazw'),
  rooms: Object.fromEntries(rooms.map((i, n) => [i, { light: ids.light[n], name: names[i] }])), doors: map(doors, ids.door, 'entity'),
  windows: map(windows, ids.window, 'entity'), shutters: map(shutters, ids.shutter, 'entity'), lamps: { lustro_wc: { entity: 'light.lustro_wc' } } });
card.addEventListener('hass-more-info', e => {
  const id = e.detail.entityId, p = states[id].attributes.current_position;
  if (id.startsWith('cover.')) { const n = p === 100 ? 50 : p === 50 ? 0 : 100; states[id] = { state: n ? 'open' : 'closed', attributes: { current_position: n } }; }
  else set(id, !isOn(id));
  card.hass = hass();
});
for (const b of document.querySelectorAll('button')) b.onclick = () => {
  const list = ids[b.dataset.k], on = !list.some(isOn);
  list.forEach(e => set(e, on));
  card.hass = hass();
};
card.hass = hass();
document.getElementById('card').appendChild(card);
</script></body></html>`);
