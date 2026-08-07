import test from 'node:test';
import assert from 'node:assert/strict';

import {
  calculateWesternZodiac,
  getZodiacSignFromLongitude
} from '../astrology/western-zodiac';
import { BirthInfo } from '../yiqi-core/types';

function birthInfo(overrides: Partial<BirthInfo> = {}): BirthInfo {
  return {
    year: 2000,
    month: 1,
    day: 1,
    hour: 12,
    minute: 0,
    isLunar: false,
    gender: 'male',
    timeZone: 8,
    ...overrides
  };
}

test('zodiac: longitude zero is Aries / 牡羊座', () => {
  const sign = getZodiacSignFromLongitude(0);

  assert.equal(sign.id, 'aries');
  assert.equal(sign.nameZhTW, '牡羊座');
  assert.equal(sign.element, 'fire');
  assert.equal(sign.modality, 'cardinal');
});

test('zodiac: longitude wraps across the 360-degree boundary', () => {
  assert.equal(getZodiacSignFromLongitude(359.999).id, 'pisces');
  assert.equal(getZodiacSignFromLongitude(-0.001).id, 'pisces');
});

test('zodiac: calculates a deterministic Sun sign for a fixed birth input', () => {
  const input = birthInfo();
  const first = calculateWesternZodiac(input);
  const second = calculateWesternZodiac(input);

  assert.equal(first.sun.sign.id, 'capricorn');
  assert.equal(first.sun.sign.nameZhTW, '摩羯座');
  assert.equal(first.sun.element, 'earth');
  assert.equal(first.sun.modality, 'cardinal');
  assert.deepEqual(first, second);
});

test('zodiac: timezone changes the UTC instant used for astronomy', () => {
  const utcPlus8 = calculateWesternZodiac(birthInfo({ timeZone: 8 }));
  const utcMinus5 = calculateWesternZodiac(birthInfo({ timeZone: -5 }));

  assert.notEqual(utcPlus8.meta.utcDateTime, utcMinus5.meta.utcDateTime);
  assert.notEqual(utcPlus8.sun.longitude, utcMinus5.sun.longitude);
});

