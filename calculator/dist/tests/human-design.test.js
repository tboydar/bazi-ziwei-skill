"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const calculate_1 = require("../human-design/calculate");
function birthInfo(overrides = {}) {
    return {
        year: 1990,
        month: 6,
        day: 15,
        hour: 14,
        minute: 30,
        isLunar: false,
        gender: 'male',
        timeZone: -5,
        ...overrides
    };
}
(0, node_test_1.default)('human design: returns 13 personality and 13 design activations', () => {
    const result = (0, calculate_1.calculateHumanDesign)(birthInfo());
    strict_1.default.equal(result.system, 'human-design');
    strict_1.default.equal(Object.keys(result.personality).length, 13);
    strict_1.default.equal(Object.keys(result.design).length, 13);
    strict_1.default.equal(result.meta.designSolarArc, 88);
});
(0, node_test_1.default)('human design: activation gates and lines stay in valid ranges', () => {
    const result = (0, calculate_1.calculateHumanDesign)(birthInfo());
    for (const side of [result.personality, result.design]) {
        for (const activation of Object.values(side)) {
            strict_1.default.ok(activation.gate >= 1 && activation.gate <= 64);
            strict_1.default.ok(activation.line >= 1 && activation.line <= 6);
            strict_1.default.ok(activation.longitude >= 0 && activation.longitude < 360);
        }
    }
});
(0, node_test_1.default)('human design: design moment is before birth and 88 degrees behind the birth Sun', () => {
    const result = (0, calculate_1.calculateHumanDesign)(birthInfo());
    const birthTime = new Date(result.meta.birthDateTimeUtc).getTime();
    const designTime = new Date(result.meta.designDateTimeUtc).getTime();
    const sunArc = (result.personality.sun.longitude - result.design.sun.longitude + 360) % 360;
    strict_1.default.ok(designTime < birthTime);
    strict_1.default.ok(Math.abs(sunArc - 88) < 0.01);
});
(0, node_test_1.default)('human design: every active channel has both endpoint gates', () => {
    const result = (0, calculate_1.calculateHumanDesign)(birthInfo());
    const activeGates = new Set(result.activeGates);
    for (const channel of result.channels) {
        strict_1.default.ok(activeGates.has(channel.gates[0]));
        strict_1.default.ok(activeGates.has(channel.gates[1]));
    }
});
(0, node_test_1.default)('human design: result is deterministic and raw', () => {
    const input = birthInfo();
    const first = (0, calculate_1.calculateHumanDesign)(input);
    const second = (0, calculate_1.calculateHumanDesign)(input);
    strict_1.default.deepEqual(first, second);
    strict_1.default.equal(first.interpretation, undefined);
    strict_1.default.equal(JSON.stringify(first).includes('health'), false);
});
