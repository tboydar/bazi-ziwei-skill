"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBirthInfo = validateBirthInfo;
exports.normalizeBirthInfo = normalizeBirthInfo;
const lunar_typescript_1 = require("lunar-typescript");
function isRealGregorianDate(year, month, day) {
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}
function validateFiniteRange(value, min, max, label, errors) {
    if (!Number.isFinite(value) || value < min || value > max) {
        errors.push(label + '应在' + min + '至' + max + '之间');
    }
}
function validateBirthInfo(birthInfo) {
    const errors = [];
    validateFiniteRange(birthInfo.year, 1900, 2100, '年份', errors);
    validateFiniteRange(birthInfo.month, 1, 12, '月份', errors);
    validateFiniteRange(birthInfo.day, 1, 31, '日期', errors);
    validateFiniteRange(birthInfo.hour, 0, 23, '小时', errors);
    validateFiniteRange(birthInfo.minute, 0, 59, '分钟', errors);
    validateFiniteRange(birthInfo.timeZone, -14, 14, '时区', errors);
    if (birthInfo.gender !== 'male' && birthInfo.gender !== 'female') {
        errors.push('性别必须为男性或女性');
    }
    const hasDateBounds = Number.isFinite(birthInfo.year) &&
        Number.isFinite(birthInfo.month) &&
        Number.isFinite(birthInfo.day) &&
        birthInfo.year >= 1900 &&
        birthInfo.year <= 2100 &&
        birthInfo.month >= 1 &&
        birthInfo.month <= 12 &&
        birthInfo.day >= 1 &&
        birthInfo.day <= 31;
    if (!birthInfo.isLunar && hasDateBounds &&
        !isRealGregorianDate(birthInfo.year, birthInfo.month, birthInfo.day)) {
        errors.push('日期不是有效的公历日期');
    }
    if (birthInfo.latitude !== undefined) {
        validateFiniteRange(birthInfo.latitude, -90, 90, '纬度', errors);
    }
    if (birthInfo.longitude !== undefined) {
        validateFiniteRange(birthInfo.longitude, -180, 180, '经度', errors);
    }
    if (errors.length === 0 && birthInfo.isLunar) {
        try {
            const lunarMonth = birthInfo.isLeapMonth
                ? -Math.abs(birthInfo.month)
                : birthInfo.month;
            lunar_typescript_1.Lunar.fromYmdHms(birthInfo.year, lunarMonth, birthInfo.day, birthInfo.hour, birthInfo.minute, 0).getSolar();
        }
        catch (error) {
            errors.push('农历日期无效: ' + (error instanceof Error ? error.message : String(error)));
        }
    }
    return { valid: errors.length === 0, errors };
}
function normalizeBirthInfo(birthInfo) {
    const validation = validateBirthInfo(birthInfo);
    if (!validation.valid) {
        throw new Error('生辰资料无效: ' + validation.errors.join('；'));
    }
    if (!birthInfo.isLunar) {
        return { ...birthInfo };
    }
    const lunarMonth = birthInfo.isLeapMonth
        ? -Math.abs(birthInfo.month)
        : birthInfo.month;
    const solar = lunar_typescript_1.Lunar.fromYmdHms(birthInfo.year, lunarMonth, birthInfo.day, birthInfo.hour, birthInfo.minute, 0).getSolar();
    const normalized = {
        ...birthInfo,
        year: solar.getYear(),
        month: solar.getMonth(),
        day: solar.getDay(),
        hour: solar.getHour(),
        minute: solar.getMinute(),
        isLunar: false,
        isLeapMonth: false
    };
    delete normalized.isLeapMonth;
    return normalized;
}
