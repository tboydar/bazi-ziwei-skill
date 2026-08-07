"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ZODIAC_SIGNS = void 0;
exports.getZodiacSignFromLongitude = getZodiacSignFromLongitude;
exports.calculateWesternZodiac = calculateWesternZodiac;
const ephemeris_1 = require("./ephemeris");
exports.ZODIAC_SIGNS = [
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
function getZodiacSignFromLongitude(longitude) {
    const normalized = (0, ephemeris_1.normalizeLongitude)(longitude);
    const index = Math.min(11, Math.floor(normalized / 30));
    return exports.ZODIAC_SIGNS[index];
}
function calculateWesternZodiac(birthInfo) {
    const utcDate = (0, ephemeris_1.birthInfoToUtcDate)(birthInfo);
    const positions = (0, ephemeris_1.calculatePlanetaryLongitudes)(utcDate);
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
