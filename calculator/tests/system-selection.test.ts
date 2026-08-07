import test from 'node:test';
import assert from 'node:assert/strict';

import { createChart } from '../yiqi-core/index';
import { BirthInfo } from '../yiqi-core/types';
import { parseSystems } from '../shared/systems';
import { escapeHtml, renderTemplate } from '../render';

function birthInfo(): BirthInfo {
  return {
    year: 2000,
    month: 1,
    day: 1,
    hour: 12,
    minute: 0,
    isLunar: false,
    gender: 'male',
    timeZone: 8
  };
}

test('system selection: legacy default keeps only BaZi and Ziwei', () => {
  const chart = createChart(birthInfo());

  assert.ok(chart.bazi);
  assert.ok(chart.ziwei);
  assert.equal(chart.astrology, undefined);
  assert.equal(chart.humanDesign, undefined);
});

test('system selection: extended systems are opt-in', () => {
  const chart = createChart(birthInfo(), {
    systems: ['bazi', 'ziwei', 'astrology', 'human-design']
  });

  assert.equal(chart.schemaVersion, '2.0');
  assert.equal((chart.astrology as any).system, 'western-astrology');
  assert.equal((chart.astrology as any).sun.sign.nameZhTW, '摩羯座');
  assert.equal((chart.humanDesign as any).system, 'human-design');
});

test('system selection: parser rejects unknown systems', () => {
  assert.deepEqual(parseSystems('bazi,ziwei,astrology,human-design'), [
    'bazi',
    'ziwei',
    'astrology',
    'human-design'
  ]);
  assert.throws(
    () => parseSystems('bazi,unknown'),
    /未知系统/
  );
});

test('Traditional presentation: HTML values are escaped by default', () => {
  const payload = '<script>window.pwned=1</script>';

  assert.equal(
    escapeHtml(payload),
    '&lt;script&gt;window.pwned=1&lt;/script&gt;'
  );
  assert.equal(
    renderTemplate('{{astrology.sun.sign}}', { 'astrology.sun.sign': payload }),
    '&lt;script&gt;window.pwned=1&lt;/script&gt;'
  );
});

