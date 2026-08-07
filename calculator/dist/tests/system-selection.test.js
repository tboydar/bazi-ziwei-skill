"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const index_1 = require("../yiqi-core/index");
const systems_1 = require("../shared/systems");
const render_1 = require("../render");
function birthInfo() {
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
(0, node_test_1.default)('system selection: legacy default keeps only BaZi and Ziwei', () => {
    const chart = (0, index_1.createChart)(birthInfo());
    strict_1.default.ok(chart.bazi);
    strict_1.default.ok(chart.ziwei);
    strict_1.default.equal(chart.astrology, undefined);
    strict_1.default.equal(chart.humanDesign, undefined);
});
(0, node_test_1.default)('system selection: extended systems are opt-in', () => {
    const chart = (0, index_1.createChart)(birthInfo(), {
        systems: ['bazi', 'ziwei', 'astrology', 'human-design']
    });
    strict_1.default.equal(chart.schemaVersion, '2.0');
    strict_1.default.equal(chart.astrology.system, 'western-astrology');
    strict_1.default.equal(chart.astrology.sun.sign.nameZhTW, '摩羯座');
    strict_1.default.equal(chart.humanDesign.system, 'human-design');
});
(0, node_test_1.default)('system selection: parser rejects unknown systems', () => {
    strict_1.default.deepEqual((0, systems_1.parseSystems)('bazi,ziwei,astrology,human-design'), [
        'bazi',
        'ziwei',
        'astrology',
        'human-design'
    ]);
    strict_1.default.throws(() => (0, systems_1.parseSystems)('bazi,unknown'), /未知系统/);
});
(0, node_test_1.default)('Traditional presentation: HTML values are escaped by default', () => {
    const payload = '<script>window.pwned=1</script>';
    strict_1.default.equal((0, render_1.escapeHtml)(payload), '&lt;script&gt;window.pwned=1&lt;/script&gt;');
    strict_1.default.equal((0, render_1.renderTemplate)('{{astrology.sun.sign}}', { 'astrology.sun.sign': payload }), '&lt;script&gt;window.pwned=1&lt;/script&gt;');
});
