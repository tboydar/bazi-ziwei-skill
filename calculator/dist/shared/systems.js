"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUPPORTED_SYSTEMS = exports.DEFAULT_SYSTEMS = void 0;
exports.parseSystems = parseSystems;
exports.DEFAULT_SYSTEMS = ['bazi', 'ziwei'];
exports.SUPPORTED_SYSTEMS = [
    'bazi',
    'ziwei',
    'astrology',
    'human-design'
];
function parseSystems(value) {
    if (!value || value.trim() === '')
        return Array.from(exports.DEFAULT_SYSTEMS);
    const requested = value
        .split(',')
        .map(system => system.trim())
        .filter(Boolean);
    const unknown = requested.filter(system => !exports.SUPPORTED_SYSTEMS.includes(system));
    if (unknown.length > 0) {
        throw new Error('未知系统: ' + unknown.join(', '));
    }
    return Array.from(new Set(requested));
}
