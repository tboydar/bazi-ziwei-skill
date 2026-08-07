import * as Astronomy from 'astronomy-engine';
import { BirthInfo } from '../yiqi-core/types';
import { normalizeBirthInfo } from '../shared/birth-input';

export interface EclipticPosition {
  longitude: number;
  latitude?: number;
}

export interface PlanetaryLongitudes {
  date: Date;
  sun: EclipticPosition;
  earth: EclipticPosition;
  moon: EclipticPosition;
  mercury: EclipticPosition;
  venus: EclipticPosition;
  mars: EclipticPosition;
  jupiter: EclipticPosition;
  saturn: EclipticPosition;
  uranus: EclipticPosition;
  neptune: EclipticPosition;
  pluto: EclipticPosition;
  northNode: EclipticPosition;
  southNode: EclipticPosition;
}

export function normalizeLongitude(longitude: number): number {
  const normalized = longitude % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

export function signedAngularDifference(from: number, to: number): number {
  const difference = normalizeLongitude(from - to);
  return difference > 180 ? difference - 360 : difference;
}

export function birthInfoToUtcDate(birthInfo: BirthInfo): Date {
  const normalized = normalizeBirthInfo(birthInfo);
  const utcMillis = Date.UTC(
    normalized.year,
    normalized.month - 1,
    normalized.day,
    normalized.hour,
    normalized.minute,
    0,
    0
  ) - normalized.timeZone * 60 * 60 * 1000;
  return new Date(utcMillis);
}

function eclipticPosition(body: string, date: Date): EclipticPosition {
  const vector = Astronomy.GeoVector(body as any, date, true);
  const ecliptic = Astronomy.Ecliptic(vector);
  return {
    longitude: normalizeLongitude(ecliptic.elon),
    latitude: ecliptic.elat
  };
}

function meanOrTrueNorthNode(date: Date, useTrueNode: boolean): number {
  const jd = Astronomy.MakeTime(date).ut;
  const centuries = (jd - 2451545.0) / 36525;
  const t2 = centuries * centuries;
  const t3 = t2 * centuries;
  const t4 = t3 * centuries;
  const meanNode = normalizeLongitude(
    125.0445479 -
      1934.1362891 * centuries +
      0.0020754 * t2 +
      t3 / 467441 -
      t4 / 60616000
  );

  if (!useTrueNode) return meanNode;

  const radians = Math.PI / 180;
  const d = normalizeLongitude(
    297.8501921 +
      445267.1114034 * centuries -
      0.0018819 * t2 +
      t3 / 545868 -
      t4 / 113065000
  ) * radians;
  const m = normalizeLongitude(
    357.5291092 +
      35999.0502909 * centuries -
      0.0001536 * t2 +
      t3 / 24490000
  ) * radians;
  const mPrime = normalizeLongitude(
    134.9633964 +
      477198.8675055 * centuries +
      0.0087414 * t2 +
      t3 / 69699 -
      t4 / 14712000
  ) * radians;
  const f = normalizeLongitude(
    93.2720950 +
      483202.0175233 * centuries -
      0.0036539 * t2 -
      t3 / 3526000 +
      t4 / 863310000
  ) * radians;

  const correction =
    -1.4979 * Math.sin(2 * (d - f)) -
    0.15 * Math.sin(m) -
    0.1226 * Math.sin(2 * d) +
    0.1176 * Math.sin(2 * f) -
    0.0801 * Math.sin(2 * (mPrime - f));
  return normalizeLongitude(meanNode + correction / radians);
}

export function calculatePlanetaryLongitudes(
  date: Date,
  useTrueNode = true
): PlanetaryLongitudes {
  const sun = eclipticPosition('Sun', date);
  const moon = eclipticPosition('Moon', date);
  const northNode = {
    longitude: meanOrTrueNorthNode(date, useTrueNode)
  };

  return {
    date: new Date(date.getTime()),
    sun,
    earth: { longitude: normalizeLongitude(sun.longitude + 180) },
    moon,
    mercury: eclipticPosition('Mercury', date),
    venus: eclipticPosition('Venus', date),
    mars: eclipticPosition('Mars', date),
    jupiter: eclipticPosition('Jupiter', date),
    saturn: eclipticPosition('Saturn', date),
    uranus: eclipticPosition('Uranus', date),
    neptune: eclipticPosition('Neptune', date),
    pluto: eclipticPosition('Pluto', date),
    northNode,
    southNode: { longitude: normalizeLongitude(northNode.longitude + 180) }
  };
}
