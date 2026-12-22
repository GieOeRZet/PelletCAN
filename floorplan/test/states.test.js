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
