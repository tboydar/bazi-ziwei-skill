"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const western_zodiac_1 = require("../astrology/western-zodiac");
function birthInfo(overrides = {}) {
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
(0, node_test_1.default)('zodiac: longitude zero is Aries / 牡羊座', () => {
    const sign = (0, western_zodiac_1.getZodiacSignFromLongitude)(0);
    strict_1.default.equal(sign.id, 'aries');
    strict_1.default.equal(sign.nameZhTW, '牡羊座');
    strict_1.default.equal(sign.element, 'fire');
    strict_1.default.equal(sign.modality, 'cardinal');
});
(0, node_test_1.default)('zodiac: longitude wraps across the 360-degree boundary', () => {
    strict_1.default.equal((0, western_zodiac_1.getZodiacSignFromLongitude)(359.999).id, 'pisces');
    strict_1.default.equal((0, western_zodiac_1.getZodiacSignFromLongitude)(-0.001).id, 'pisces');
});
(0, node_test_1.default)('zodiac: calculates a deterministic Sun sign for a fixed birth input', () => {
    const input = birthInfo();
    const first = (0, western_zodiac_1.calculateWesternZodiac)(input);
    const second = (0, western_zodiac_1.calculateWesternZodiac)(input);
    strict_1.default.equal(first.sun.sign.id, 'capricorn');
    strict_1.default.equal(first.sun.sign.nameZhTW, '摩羯座');
    strict_1.default.equal(first.sun.element, 'earth');
    strict_1.default.equal(first.sun.modality, 'cardinal');
    strict_1.default.deepEqual(first, second);
});
(0, node_test_1.default)('zodiac: timezone changes the UTC instant used for astronomy', () => {
    const utcPlus8 = (0, western_zodiac_1.calculateWesternZodiac)(birthInfo({ timeZone: 8 }));
    const utcMinus5 = (0, western_zodiac_1.calculateWesternZodiac)(birthInfo({ timeZone: -5 }));
    strict_1.default.notEqual(utcPlus8.meta.utcDateTime, utcMinus5.meta.utcDateTime);
    strict_1.default.notEqual(utcPlus8.sun.longitude, utcMinus5.sun.longitude);
});
