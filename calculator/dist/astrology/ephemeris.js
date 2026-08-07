"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeLongitude = normalizeLongitude;
exports.signedAngularDifference = signedAngularDifference;
exports.birthInfoToUtcDate = birthInfoToUtcDate;
exports.calculatePlanetaryLongitudes = calculatePlanetaryLongitudes;
const Astronomy = __importStar(require("astronomy-engine"));
const birth_input_1 = require("../shared/birth-input");
function normalizeLongitude(longitude) {
    const normalized = longitude % 360;
    return normalized < 0 ? normalized + 360 : normalized;
}
function signedAngularDifference(from, to) {
    const difference = normalizeLongitude(from - to);
    return difference > 180 ? difference - 360 : difference;
}
function birthInfoToUtcDate(birthInfo) {
    const normalized = (0, birth_input_1.normalizeBirthInfo)(birthInfo);
    const utcMillis = Date.UTC(normalized.year, normalized.month - 1, normalized.day, normalized.hour, normalized.minute, 0, 0) - normalized.timeZone * 60 * 60 * 1000;
    return new Date(utcMillis);
}
function eclipticPosition(body, date) {
    const vector = Astronomy.GeoVector(body, date, true);
    const ecliptic = Astronomy.Ecliptic(vector);
    return {
        longitude: normalizeLongitude(ecliptic.elon),
        latitude: ecliptic.elat
    };
}
function meanOrTrueNorthNode(date, useTrueNode) {
    const jd = Astronomy.MakeTime(date).ut;
    const centuries = (jd - 2451545.0) / 36525;
    const t2 = centuries * centuries;
    const t3 = t2 * centuries;
    const t4 = t3 * centuries;
    const meanNode = normalizeLongitude(125.0445479 -
        1934.1362891 * centuries +
        0.0020754 * t2 +
        t3 / 467441 -
        t4 / 60616000);
    if (!useTrueNode)
        return meanNode;
    const radians = Math.PI / 180;
    const d = normalizeLongitude(297.8501921 +
        445267.1114034 * centuries -
        0.0018819 * t2 +
        t3 / 545868 -
        t4 / 113065000) * radians;
    const m = normalizeLongitude(357.5291092 +
        35999.0502909 * centuries -
        0.0001536 * t2 +
        t3 / 24490000) * radians;
    const mPrime = normalizeLongitude(134.9633964 +
        477198.8675055 * centuries +
        0.0087414 * t2 +
        t3 / 69699 -
        t4 / 14712000) * radians;
    const f = normalizeLongitude(93.2720950 +
        483202.0175233 * centuries -
        0.0036539 * t2 -
        t3 / 3526000 +
        t4 / 863310000) * radians;
    const correction = -1.4979 * Math.sin(2 * (d - f)) -
        0.15 * Math.sin(m) -
        0.1226 * Math.sin(2 * d) +
        0.1176 * Math.sin(2 * f) -
        0.0801 * Math.sin(2 * (mPrime - f));
    return normalizeLongitude(meanNode + correction / radians);
}
function calculatePlanetaryLongitudes(date, useTrueNode = true) {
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
