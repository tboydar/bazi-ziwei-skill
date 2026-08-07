import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateHumanDesign } from '../human-design/calculate';
import { BirthInfo } from '../yiqi-core/types';

function birthInfo(overrides: Partial<BirthInfo> = {}): BirthInfo {
  return {
    year: 1990,
    month: 6,
    day: 15,
    hour: 14,
    minute: 30,
    isLunar: false,
    gender: 'male',
    timeZone: -5,
    ...overrides
  };
}

test('human design: returns 13 personality and 13 design activations', () => {
  const result = calculateHumanDesign(birthInfo());

  assert.equal(result.system, 'human-design');
  assert.equal(Object.keys(result.personality).length, 13);
  assert.equal(Object.keys(result.design).length, 13);
  assert.equal(result.meta.designSolarArc, 88);
});

test('human design: activation gates and lines stay in valid ranges', () => {
  const result = calculateHumanDesign(birthInfo());

  for (const side of [result.personality, result.design]) {
    for (const activation of Object.values(side)) {
      assert.ok(activation.gate >= 1 && activation.gate <= 64);
      assert.ok(activation.line >= 1 && activation.line <= 6);
      assert.ok(activation.longitude >= 0 && activation.longitude < 360);
    }
  }
});

test('human design: design moment is before birth and 88 degrees behind the birth Sun', () => {
  const result = calculateHumanDesign(birthInfo());
  const birthTime = new Date(result.meta.birthDateTimeUtc).getTime();
  const designTime = new Date(result.meta.designDateTimeUtc).getTime();
  const sunArc = (result.personality.sun.longitude - result.design.sun.longitude + 360) % 360;

  assert.ok(designTime < birthTime);
  assert.ok(Math.abs(sunArc - 88) < 0.01);
});

test('human design: every active channel has both endpoint gates', () => {
  const result = calculateHumanDesign(birthInfo());
  const activeGates = new Set(result.activeGates);

  for (const channel of result.channels) {
    assert.ok(activeGates.has(channel.gates[0]));
    assert.ok(activeGates.has(channel.gates[1]));
  }
});

test('human design: result is deterministic and raw', () => {
  const input = birthInfo();
  const first = calculateHumanDesign(input);
  const second = calculateHumanDesign(input);

  assert.deepEqual(first, second);
  assert.equal((first as any).interpretation, undefined);
  assert.equal(JSON.stringify(first).includes('health'), false);
});

