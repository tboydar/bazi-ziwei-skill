"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const birth_input_1 = require("../shared/birth-input");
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
(0, node_test_1.default)('birth input: preserves a valid Gregorian local time', () => {
    const input = birthInfo({ timeZone: 9 });
    const normalized = (0, birth_input_1.normalizeBirthInfo)(input);
    strict_1.default.deepEqual(normalized, input);
});
(0, node_test_1.default)('birth input: converts lunar 1999-11-25 to Gregorian 2000-01-01', () => {
    const normalized = (0, birth_input_1.normalizeBirthInfo)(birthInfo({
        year: 1999,
        month: 11,
        day: 25,
        isLunar: true
    }));
    strict_1.default.equal(normalized.isLunar, false);
    strict_1.default.equal(normalized.year, 2000);
    strict_1.default.equal(normalized.month, 1);
    strict_1.default.equal(normalized.day, 1);
    strict_1.default.equal(normalized.hour, 12);
    strict_1.default.equal(normalized.timeZone, 8);
});
(0, node_test_1.default)('birth input: accepts an explicitly marked leap month', () => {
    const normalized = (0, birth_input_1.normalizeBirthInfo)(birthInfo({
        year: 2023,
        month: 2,
        day: 1,
        isLunar: true,
        isLeapMonth: true
    }));
    strict_1.default.equal(normalized.isLunar, false);
    strict_1.default.equal(normalized.year, 2023);
    strict_1.default.equal(normalized.month, 3);
    strict_1.default.equal(normalized.day, 22);
});
(0, node_test_1.default)('birth input: rejects invalid dates, gender, time, and timezone', () => {
    const result = (0, birth_input_1.validateBirthInfo)(birthInfo({
        month: 2,
        day: 31,
        hour: 24,
        minute: 60,
        gender: 'other',
        timeZone: 20
    }));
    strict_1.default.equal(result.valid, false);
    strict_1.default.match(result.errors.join(' '), /日期/);
    strict_1.default.match(result.errors.join(' '), /小时/);
    strict_1.default.match(result.errors.join(' '), /分钟/);
    strict_1.default.match(result.errors.join(' '), /性别/);
    strict_1.default.match(result.errors.join(' '), /时区/);
});
