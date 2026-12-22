import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

await build({ entryPoints: ['src/card.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', outfile: 'dist/floorplan-3d-card.js' });

// samodzielny podgląd (bez Home Assistant): kliknięcie pomieszczenia zapala "światło"
const js = readFileSync('dist/floorplan-3d-card.js', 'utf8').replaceAll('</script', '<\\/script');
writeFileSync('dist/podglad.html', `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rzut domu 2,5D</title>
<meta name="claude:search" content="Interaktywny widok domu 2,5D z góry. Można go obracać, przybliżać i klikać pomieszczenia, aby zapalić w nich światło. Podgląd karty typu floor plan do Home Assistant.">
<style>html,body{margin:0;height:100%;background:#1c2027;color:#cfd6df;font:14px system-ui,sans-serif}
#card{height:calc(100% - 36px)}p{margin:0;height:36px;line-height:36px;text-align:center}</style></head>
<body><div id="card"></div><p>Przeciągnij: obrót · kółko/szczypnięcie: zoom · klik w pokój: światło · dwuklik: reset</p>
<script>${js}</script>
<script>
const ids = ['garderoba','lazienka','sypialnia','pokoj_pn','salon','kuchnia','komunikacja','pokoj_pd','kotlownia','wiatrolap','wc','spizarnia'];
const q = new URLSearchParams(location.search);
const card = document.createElement('floorplan-3d-card');
const states = {};
const hass = () => ({ states: { ...states }, callService: (d, s, { entity_id }) => {
  states[entity_id] = { state: states[entity_id]?.state === 'on' ? 'off' : 'on', attributes: {} };
  card.hass = hass();
} });
card.setConfig({ aspect_ratio: 'auto', elevation: +(q.get('el') || 70), azimuth: +(q.get('az') || 0), mirror: q.has('mirror'), rooms: Object.fromEntries(ids.map(i => [i, { light: 'light.' + i }])) });
card.hass = hass();
document.getElementById('card').appendChild(card);
</script></body></html>`);
