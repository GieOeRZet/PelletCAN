// Stan encji -> pozycja obiektu na modelu. Czyste funkcje (testowane bez przeglądarki).
import { DOORS, WINDOWS, SLIDING_PANTRY } from './plan.js';

// idle = pozycja bez encji lub gdy encja niedostępna; open = pozycja przy stanie "otwarte"
export const OPENINGS = [
  ...DOORS.map(d => ({ id: d.id, kind: 'door', open: 15, idle: 15 })),                  // stopnie
  { id: SLIDING_PANTRY.id, kind: 'door', open: 0.25, idle: 0.25 },                      // ułamek skoku
  ...WINDOWS.flatMap(w => w.sashes.filter(Boolean).map(id =>
    ({ id, kind: 'window', open: w.z1 - w.z0 >= 200 ? 8 : 13, idle: 0 }))),             // uchył w stopniach
];
export const SHUTTERS = WINDOWS.map(w => w.id);

export function openingValue(o, cfg, state) {
  const s = state?.state;
  if (s === 'on' || s === 'open') return cfg?.open_angle ?? cfg?.tilt_angle ?? o.open;
  if (s === 'off' || s === 'closed') return 0;
  return o.idle;
}

/** 0 = roleta zwinięta, 1 = opuszczona. W HA current_position 100 = otwarta. */
export function shutterClosed(state) {
  const p = state?.attributes?.current_position;
  if (typeof p === 'number') return 1 - p / 100;
  return state?.state === 'closed' ? 1 : 0;
}

/** Kolor lampy RGBIC: null = efekt wielobarwny, inaczej [r, g, b]. */
export function lampColor(state) {
  const a = state?.attributes || {};
  if (a.effect && !/^(none|off|solid)$/i.test(a.effect)) return null;
  return a.rgb_color ?? [255, 214, 170];
}
