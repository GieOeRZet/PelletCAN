import { createScene } from './scene.js';
import { DOORS, WINDOWS, ROOMS, SLIDING_PANTRY, DEFAULT_WALL_H } from './plan.js';

const AJAR = 15;          // stopnie - drzwi bez czujnika
const SLIDE_AJAR = 0.25;  // ułamek skoku drzwi przesuwnych
const OPENINGS = [
  ...DOORS.map(d => ({ id: d.id, closed: 0, open: 80, idle: AJAR })),
  { id: SLIDING_PANTRY.id, closed: 0, open: 1, idle: SLIDE_AJAR },
  ...WINDOWS.filter(w => w.sliding).map(w => ({ id: w.id, closed: 0, open: 0.9, idle: 0.15 })),
];

class Floorplan3dCard extends HTMLElement {
  setConfig(config) {
    for (const id of Object.keys(config.rooms || {}))
      if (!ROOMS.some(r => r.id === id)) throw new Error(`Nieznane pomieszczenie: ${id}`);
    for (const id of Object.keys(config.doors || {}))
      if (!OPENINGS.some(o => o.id === id)) throw new Error(`Nieznane drzwi: ${id}`);
    this._config = config;
    this._destroy();
    if (this.isConnected) this._build();
  }

  set hass(hass) { this._hass = hass; this._sync(); }

  connectedCallback() { if (this._config && !this._scene) this._build(); }
  disconnectedCallback() { this._destroy(); }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 'full', rows: 8 }; }
  static getStubConfig() { return {}; }

  _destroy() { this._scene?.dispose(); this._scene = null; this._last = null; }

  _build() {
    const c = this._config;
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      :host{display:block;height:100%}
      ha-card,.wrap{display:block;width:100%;height:100%;overflow:hidden}
      .view{width:100%;height:100%;min-height:280px;aspect-ratio:${c.aspect_ratio || '4 / 3'};touch-action:none}
    </style><ha-card><div class="view"></div></ha-card>`;
    this._scene = createScene(root.querySelector('.view'), {
      wallHeight: Math.max(235, c.wall_height ?? DEFAULT_WALL_H),
      elevation: c.elevation ?? 70,
      azimuth: c.azimuth ?? 0,
      labels: c.labels ?? true,
      mirror: c.mirror ?? false,
      interactive: c.interactive ?? true,
      onRoomTap: id => {
        const entity = c.rooms?.[id]?.light;
        if (entity) this._hass?.callService('homeassistant', 'toggle', { entity_id: entity });
        this.dispatchEvent(new CustomEvent('floorplan-room', { detail: { room: id }, bubbles: true, composed: true }));
      },
    });
    this._sync();
  }

  _sync() {
    if (!this._scene) return;
    const c = this._config, states = this._hass?.states || {};
    // odświeżaj tylko, gdy zmieniła się któraś z naszych encji
    const ids = [...Object.values(c.rooms || {}).map(r => r.light), ...Object.values(c.doors || {}).map(d => d.entity)];
    const last = ids.map(id => states[id]);
    if (this._last && last.every((s, i) => s === this._last[i])) return;
    this._last = last;

    for (const [id, { light }] of Object.entries(c.rooms || {})) {
      const s = states[light];
      this._scene.setRoomLight(id, s?.state === 'on', s?.attributes?.rgb_color ?? undefined, (s?.attributes?.brightness ?? 255) / 255);
    }
    for (const o of OPENINGS) {
      const cfg = c.doors?.[o.id];
      const s = cfg && states[cfg.entity];
      let value = o.idle;
      if (s?.state === 'on' || s?.state === 'open') value = o.open;
      else if (s?.state === 'off' || s?.state === 'closed') value = o.closed;
      this._scene.setDoor(o.id, value);
    }
  }
}

if (!customElements.get('floorplan-3d-card')) {
  customElements.define('floorplan-3d-card', Floorplan3dCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'floorplan-3d-card', name: 'Rzut domu 2,5D', description: 'Własny widok domu z góry' });
}
