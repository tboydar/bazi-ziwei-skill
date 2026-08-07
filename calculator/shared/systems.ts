export type ChartSystem = 'bazi' | 'ziwei' | 'astrology' | 'human-design';

export const DEFAULT_SYSTEMS: readonly ChartSystem[] = ['bazi', 'ziwei'];
export const SUPPORTED_SYSTEMS: readonly ChartSystem[] = [
  'bazi',
  'ziwei',
  'astrology',
  'human-design'
];

export function parseSystems(value?: string): ChartSystem[] {
  if (!value || value.trim() === '') return Array.from(DEFAULT_SYSTEMS);

  const requested = value
    .split(',')
    .map(system => system.trim())
    .filter(Boolean);
  const unknown = requested.filter(
    system => !SUPPORTED_SYSTEMS.includes(system as ChartSystem)
  );
  if (unknown.length > 0) {
    throw new Error('未知系统: ' + unknown.join(', '));
  }

  return Array.from(new Set(requested)) as ChartSystem[];
}
