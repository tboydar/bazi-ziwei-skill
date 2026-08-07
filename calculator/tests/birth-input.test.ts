import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeBirthInfo,
  validateBirthInfo
} from '../shared/birth-input';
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

test('birth input: preserves a valid Gregorian local time', () => {
  const input = birthInfo({ timeZone: 9 });
  const normalized = normalizeBirthInfo(input);

  assert.deepEqual(normalized, input);
});

test('birth input: converts lunar 1999-11-25 to Gregorian 2000-01-01', () => {
  const normalized = normalizeBirthInfo(birthInfo({
    year: 1999,
    month: 11,
    day: 25,
    isLunar: true
  }));

  assert.equal(normalized.isLunar, false);
  assert.equal(normalized.year, 2000);
  assert.equal(normalized.month, 1);
  assert.equal(normalized.day, 1);
  assert.equal(normalized.hour, 12);
  assert.equal(normalized.timeZone, 8);
});

test('birth input: accepts an explicitly marked leap month', () => {
  const normalized = normalizeBirthInfo(birthInfo({
    year: 2023,
    month: 2,
    day: 1,
    isLunar: true,
    isLeapMonth: true
  }));

  assert.equal(normalized.isLunar, false);
  assert.equal(normalized.year, 2023);
  assert.equal(normalized.month, 3);
  assert.equal(normalized.day, 22);
});

test('birth input: rejects invalid dates, gender, time, and timezone', () => {
  const result = validateBirthInfo(birthInfo({
    month: 2,
    day: 31,
    hour: 24,
    minute: 60,
    gender: 'other' as BirthInfo['gender'],
    timeZone: 20
  }));

  assert.equal(result.valid, false);
  assert.match(result.errors.join(' '), /日期/);
  assert.match(result.errors.join(' '), /小时/);
  assert.match(result.errors.join(' '), /分钟/);
  assert.match(result.errors.join(' '), /性别/);
  assert.match(result.errors.join(' '), /时区/);
});

