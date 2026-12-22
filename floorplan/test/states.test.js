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
