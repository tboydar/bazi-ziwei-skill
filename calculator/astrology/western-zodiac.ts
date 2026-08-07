import { BirthInfo } from '../yiqi-core/types';
import {
  birthInfoToUtcDate,
  calculatePlanetaryLongitudes,
  normalizeLongitude
} from './ephemeris';

export type ZodiacSignId =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export type ZodiacElement = 'fire' | 'earth' | 'air' | 'water';
export type ZodiacModality = 'cardinal' | 'fixed' | 'mutable';

export interface ZodiacSign {
  id: ZodiacSignId;
  nameZhTW: string;
  element: ZodiacElement;
  modality: ZodiacModality;
}

export const ZODIAC_SIGNS: readonly ZodiacSign[] = [
  { id: 'aries', nameZhTW: '牡羊座', element: 'fire', modality: 'cardinal' },
  { id: 'taurus', nameZhTW: '金牛座', element: 'earth', modality: 'fixed' },
  { id: 'gemini', nameZhTW: '雙子座', element: 'air', modality: 'mutable' },
  { id: 'cancer', nameZhTW: '巨蟹座', element: 'water', modality: 'cardinal' },
  { id: 'leo', nameZhTW: '獅子座', element: 'fire', modality: 'fixed' },
  { id: 'virgo', nameZhTW: '處女座', element: 'earth', modality: 'mutable' },
  { id: 'libra', nameZhTW: '天秤座', element: 'air', modality: 'cardinal' },
  { id: 'scorpio', nameZhTW: '天蠍座', element: 'water', modality: 'fixed' },
  { id: 'sagittarius', nameZhTW: '人馬座', element: 'fire', modality: 'mutable' },
  { id: 'capricorn', nameZhTW: '摩羯座', element: 'earth', modality: 'cardinal' },
  { id: 'aquarius', nameZhTW: '水瓶座', element: 'air', modality: 'fixed' },
  { id: 'pisces', nameZhTW: '雙魚座', element: 'water', modality: 'mutable' }
];

export interface WesternZodiacChart {
  system: 'western-astrology';
  sun: {
    sign: ZodiacSign;
    longitude: number;
    degreeInSign: number;
    element: ZodiacElement;
    modality: ZodiacModality;
  };
  meta: {
    localDateTime: string;
    utcDateTime: string;
    timezone: number;
    ephemeris: 'astronomy-engine';
  };
}

export function getZodiacSignFromLongitude(longitude: number): ZodiacSign {
  const normalized = normalizeLongitude(longitude);
  const index = Math.min(11, Math.floor(normalized / 30));
  return ZODIAC_SIGNS[index];
}

export function calculateWesternZodiac(birthInfo: BirthInfo): WesternZodiacChart {
  const utcDate = birthInfoToUtcDate(birthInfo);
  const positions = calculatePlanetaryLongitudes(utcDate);
  const sign = getZodiacSignFromLongitude(positions.sun.longitude);

  return {
    system: 'western-astrology',
    sun: {
      sign,
      longitude: positions.sun.longitude,
      degreeInSign: positions.sun.longitude % 30,
      element: sign.element,
      modality: sign.modality
    },
    meta: {
      localDateTime: [
        birthInfo.year,
        String(birthInfo.month).padStart(2, '0'),
        String(birthInfo.day).padStart(2, '0')
      ].join('-') + 'T' +
        String(birthInfo.hour).padStart(2, '0') + ':' +
        String(birthInfo.minute).padStart(2, '0'),
      utcDateTime: utcDate.toISOString(),
      timezone: birthInfo.timeZone,
      ephemeris: 'astronomy-engine'
    }
  };
}
