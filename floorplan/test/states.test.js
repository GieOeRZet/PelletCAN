import test from 'node:test';
import assert from 'node:assert/strict';
import { OPENINGS, SHUTTERS, openingValue, shutterClosed } from '../src/states.js';

const get = id => OPENINGS.find(o => o.id === id && (id !== 'salon' || o.kind === 'window'));

test('bez encji: drzwi uchylone 15°, okna i taras zamknięte', () => {
  assert.equal(openingValue(get('wc')), 15);
  assert.equal(openingValue(get('salon')), 0);
  assert.equal(openingValue(get('sypialnia_l')), 0);
});

test('encja steruje uchyleniem', () => {
  assert.equal(openingValue(get('wc'), {}, { state: 'off' }), 0);
  assert.equal(openingValue(get('salon'), {}, { state: 'on' }), 8);
  assert.equal(openingValue(get('lazienka') && OPENINGS.find(o => o.id === 'lazienka' && o.kind === 'window'), {}, { state: 'on' }), 13);
  assert.equal(openingValue(get('salon'), { tilt_angle: 5 }, { state: 'on' }), 5);
  assert.equal(openingValue(get('wc'), {}, { state: 'unavailable' }), 15);
});

test('sypialnia ma dwa skrzydła, każde okno ma roletę', () => {
  assert.ok(get('sypialnia_l') && get('sypialnia_p'));
  assert.equal(SHUTTERS.length, 8);
});

test('pozycja rolety', () => {
  assert.equal(shutterClosed(), 0);
  assert.equal(shutterClosed({ state: 'closed' }), 1);
  assert.equal(shutterClosed({ state: 'open', attributes: { current_position: 25 } }), 0.75);
});

test('przeszklenia drzwi wg ustaleń', async () => {
  const { DOORS, SLIDING_PANTRY } = await import('../src/plan.js');
  const glass = Object.fromEntries([...DOORS, SLIDING_PANTRY].map(d => [d.id, d.glass]));
  for (const id of ['sypialnia', 'pokoj_pn', 'pokoj_pd', 'spizarnia', 'garderoba']) assert.equal(glass[id], 5, id);
  for (const id of ['lazienka', 'wc']) assert.equal(glass[id], 2, id);
  for (const id of ['kotlownia', 'wiatrolap']) assert.equal(glass[id], 0, id);
});

test('strefa dzienna: przedpokój, salon, jadalnia i kuchnia stykają się i nie nachodzą', async () => {
  const { ROOMS } = await import('../src/plan.js');
  const rect = id => ROOMS.find(r => r.id === id).rect;
  assert.equal(rect('przedpokoj')[2], rect('jadalnia')[0]);
  assert.equal(rect('salon')[3], rect('jadalnia')[1]);
  assert.equal(rect('jadalnia')[3], rect('kuchnia')[1]);
  for (const id of ['przedpokoj', 'salon', 'jadalnia', 'kuchnia']) assert.equal(ROOMS.find(r => r.id === id).floor, 'gres');
  for (const a of ROOMS) for (const b of ROOMS) if (a !== b) assert.ok(
    Math.min(a.rect[2], b.rect[2]) <= Math.max(a.rect[0], b.rect[0]) || Math.min(a.rect[3], b.rect[3]) <= Math.max(a.rect[1], b.rect[1]), `${a.id}/${b.id}`);
});

test('lampa RGBIC: efekt = wielobarwnie, inaczej jeden kolor', async () => {
  const { lampColor } = await import('../src/states.js');
  assert.equal(lampColor({ state: 'on', attributes: { effect: 'Rainbow', rgb_color: [1, 2, 3] } }), null);
  assert.deepEqual(lampColor({ state: 'on', attributes: { effect: 'none', rgb_color: [1, 2, 3] } }), [1, 2, 3]);
  assert.deepEqual(lampColor(undefined), [255, 214, 170]);
});

test('wyposażenie WC mieści się w pomieszczeniu i nie nachodzi na siebie', async () => {
  const { WC, CISTERN } = await import('../src/plan.js');
  const t = WC.toilet, [x0, y0, x1, y1] = WC.room;
  const rects = [CISTERN.rect, [t.wall - t.len, t.y - t.width / 2, t.wall, t.y + t.width / 2], WC.vanity.rect, WC.shelf.rect];
  for (const [a, b, c, d] of rects) assert.ok(a >= x0 && b >= y0 && c <= x1 && d <= y1);
  rects.forEach((p, i) => rects.slice(i + 1).forEach(q => assert.ok(
    Math.min(p[2], q[2]) <= Math.max(p[0], q[0]) || Math.min(p[3], q[3]) <= Math.max(p[1], q[1]), `${p} / ${q}`)));
});
