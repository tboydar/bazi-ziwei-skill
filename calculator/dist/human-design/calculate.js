"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateHumanDesign = calculateHumanDesign;
const ephemeris_1 = require("../astrology/ephemeris");
const constants_1 = require("./constants");
function gateAndLine(longitude) {
    const adjusted = (0, ephemeris_1.normalizeLongitude)(longitude - constants_1.GATE_WHEEL_OFFSET);
    const gateIndex = Math.min(constants_1.GATE_ORDER.length - 1, Math.floor(adjusted / constants_1.GATE_WIDTH));
    const withinGate = adjusted - gateIndex * constants_1.GATE_WIDTH;
    return {
        gate: constants_1.GATE_ORDER[gateIndex],
        line: Math.min(6, Math.floor(withinGate / constants_1.LINE_WIDTH) + 1)
    };
}
function positionsToActivations(positions) {
    const longitudes = {
        sun: positions.sun.longitude,
        earth: positions.earth.longitude,
        moon: positions.moon.longitude,
        northNode: positions.northNode.longitude,
        southNode: positions.southNode.longitude,
        mercury: positions.mercury.longitude,
        venus: positions.venus.longitude,
        mars: positions.mars.longitude,
        jupiter: positions.jupiter.longitude,
        saturn: positions.saturn.longitude,
        uranus: positions.uranus.longitude,
        neptune: positions.neptune.longitude,
        pluto: positions.pluto.longitude
    };
    return constants_1.HD_PLANETS.reduce((result, planet) => {
        const location = gateAndLine(longitudes[planet]);
        result[planet] = {
            planet,
            gate: location.gate,
            line: location.line,
            longitude: longitudes[planet]
        };
        return result;
    }, {});
}
function findDesignMoment(birthDate, birthSunLongitude) {
    const targetLongitude = (0, ephemeris_1.normalizeLongitude)(birthSunLongitude - 88);
    const day = 24 * 60 * 60 * 1000;
    let low = birthDate.getTime() - 120 * day;
    const high = birthDate.getTime() - 60 * 1000;
    let lowDifference = (0, ephemeris_1.signedAngularDifference)((0, ephemeris_1.calculatePlanetaryLongitudes)(new Date(low)).sun.longitude, targetLongitude);
    const highDifference = (0, ephemeris_1.signedAngularDifference)((0, ephemeris_1.calculatePlanetaryLongitudes)(new Date(high)).sun.longitude, targetLongitude);
    while (lowDifference > 0 && low > birthDate.getTime() - 365 * day) {
        low -= 30 * day;
        lowDifference = (0, ephemeris_1.signedAngularDifference)((0, ephemeris_1.calculatePlanetaryLongitudes)(new Date(low)).sun.longitude, targetLongitude);
    }
    if (lowDifference > 0 || highDifference < 0) {
        throw new Error('無法找到人類圖 Design 時刻');
    }
    let upper = high;
    for (let iteration = 0; iteration < 60; iteration += 1) {
        const middle = (low + upper) / 2;
        const difference = (0, ephemeris_1.signedAngularDifference)((0, ephemeris_1.calculatePlanetaryLongitudes)(new Date(middle)).sun.longitude, targetLongitude);
        if (difference >= 0) {
            upper = middle;
        }
        else {
            low = middle;
        }
    }
    return new Date((low + upper) / 2);
}
function activeGatesOf(personality, design) {
    const gates = new Set();
    for (const activation of Object.values(personality))
        gates.add(activation.gate);
    for (const activation of Object.values(design))
        gates.add(activation.gate);
    return Array.from(gates).sort((a, b) => a - b);
}
function calculateChannels(activeGates) {
    return constants_1.HD_CHANNELS.filter(channel => activeGates.has(channel.gates[0]) &&
        activeGates.has(channel.gates[1]));
}
function definedCenters(channels) {
    const centers = new Set();
    for (const channel of channels) {
        centers.add(channel.centers[0]);
        centers.add(channel.centers[1]);
    }
    return centers;
}
function activatedCenters(activeGates) {
    const centers = new Set();
    for (const gate of activeGates) {
        centers.add(constants_1.GATE_CENTERS[gate]);
    }
    return centers;
}
function hasMotorToThroat(channels) {
    const graph = new Map();
    for (const channel of channels) {
        const first = channel.centers[0];
        const second = channel.centers[1];
        if (!graph.has(first))
            graph.set(first, new Set());
        if (!graph.has(second))
            graph.set(second, new Set());
        graph.get(first)?.add(second);
        graph.get(second)?.add(first);
    }
    const motors = ['sacral', 'heart', 'solar', 'root'];
    for (const motor of motors) {
        if (!graph.has(motor))
            continue;
        const queue = [motor];
        const visited = new Set([motor]);
        while (queue.length > 0) {
            const current = queue.shift();
            if (current === 'throat')
                return true;
            for (const next of graph.get(current) || []) {
                if (!visited.has(next)) {
                    visited.add(next);
                    queue.push(next);
                }
            }
        }
    }
    return false;
}
function determineType(centers, channels) {
    const hasSacral = centers.has('sacral');
    const motorToThroat = hasMotorToThroat(channels);
    if (hasSacral && motorToThroat)
        return 'manifesting-generator';
    if (hasSacral)
        return 'generator';
    if (motorToThroat)
        return 'manifestor';
    if (centers.size === 0)
        return 'reflector';
    return 'projector';
}
function determineAuthority(centers) {
    if (centers.has('solar'))
        return 'emotional';
    if (centers.has('sacral'))
        return 'sacral';
    if (centers.has('spleen'))
        return 'splenic';
    if (centers.has('heart'))
        return 'ego';
    if (centers.has('g') && centers.has('throat'))
        return 'self-projected';
    if (centers.size > 0)
        return 'mental';
    return 'lunar';
}
function determineDefinition(channels, centers) {
    if (centers.size === 0)
        return 'none';
    const graph = new Map();
    for (const center of centers)
        graph.set(center, new Set());
    for (const channel of channels) {
        const first = channel.centers[0];
        const second = channel.centers[1];
        if (centers.has(first) && centers.has(second)) {
            graph.get(first)?.add(second);
            graph.get(second)?.add(first);
        }
    }
    let components = 0;
    const visited = new Set();
    for (const center of centers) {
        if (visited.has(center))
            continue;
        components += 1;
        const queue = [center];
        visited.add(center);
        while (queue.length > 0) {
            const current = queue.shift();
            for (const next of graph.get(current) || []) {
                if (!visited.has(next)) {
                    visited.add(next);
                    queue.push(next);
                }
            }
        }
    }
    if (components === 1)
        return 'single';
    if (components === 2)
        return 'split';
    if (components === 3)
        return 'triple-split';
    return 'quadruple-split';
}
function strategyForType(type) {
    if (type === 'manifestor')
        return 'inform';
    if (type === 'generator' || type === 'manifesting-generator')
        return 'respond';
    if (type === 'projector')
        return 'invitation';
    return 'lunar-cycle';
}
function calculateHumanDesign(birthInfo) {
    const birthDate = (0, ephemeris_1.birthInfoToUtcDate)(birthInfo);
    const personalityPositions = (0, ephemeris_1.calculatePlanetaryLongitudes)(birthDate, true);
    const designDate = findDesignMoment(birthDate, personalityPositions.sun.longitude);
    const designPositions = (0, ephemeris_1.calculatePlanetaryLongitudes)(designDate, true);
    const personality = positionsToActivations(personalityPositions);
    const design = positionsToActivations(designPositions);
    const activeGateList = activeGatesOf(personality, design);
    const activeGateSet = new Set(activeGateList);
    const channels = calculateChannels(activeGateSet);
    const defined = definedCenters(channels);
    const activated = activatedCenters(activeGateSet);
    const undefined = constants_1.HD_CENTERS.filter(center => !defined.has(center) && activated.has(center));
    const open = constants_1.HD_CENTERS.filter(center => !defined.has(center) && !activated.has(center));
    const type = determineType(defined, channels);
    return {
        system: 'human-design',
        meta: {
            birthDateTimeUtc: birthDate.toISOString(),
            designDateTimeUtc: designDate.toISOString(),
            timezone: birthInfo.timeZone,
            designSolarArc: 88,
            nodeType: 'true',
            ephemeris: 'astronomy-engine'
        },
        personality,
        design,
        activeGates: activeGateList,
        channels,
        centers: { defined: Array.from(defined), undefined, open },
        type,
        strategy: strategyForType(type),
        authority: determineAuthority(defined),
        profile: {
            personalityLine: personality.sun.line,
            designLine: design.sun.line,
            number: personality.sun.line + '/' + design.sun.line
        },
        definition: determineDefinition(channels, defined)
    };
}
