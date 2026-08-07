import { BirthInfo } from '../yiqi-core/types';
import {
  birthInfoToUtcDate,
  calculatePlanetaryLongitudes,
  normalizeLongitude,
  signedAngularDifference,
  PlanetaryLongitudes
} from '../astrology/ephemeris';
import {
  GATE_CENTERS,
  GATE_ORDER,
  GATE_WHEEL_OFFSET,
  GATE_WIDTH,
  HD_CHANNELS,
  HD_CENTERS,
  HD_PLANETS,
  HDPlanet,
  HDCenter,
  LINE_WIDTH
} from './constants';

export interface HDActivation {
  planet: HDPlanet;
  gate: number;
  line: number;
  longitude: number;
}

export type HDActivations = Record<HDPlanet, HDActivation>;

export type HDType =
  | 'manifestor'
  | 'generator'
  | 'manifesting-generator'
  | 'projector'
  | 'reflector';

export type HDAuthority =
  | 'emotional'
  | 'sacral'
  | 'splenic'
  | 'ego'
  | 'self-projected'
  | 'mental'
  | 'lunar';

export type HDDefinition =
  | 'none'
  | 'single'
  | 'split'
  | 'triple-split'
  | 'quadruple-split';

export interface HumanDesignChart {
  system: 'human-design';
  meta: {
    birthDateTimeUtc: string;
    designDateTimeUtc: string;
    timezone: number;
    designSolarArc: 88;
    nodeType: 'true';
    ephemeris: 'astronomy-engine';
  };
  personality: HDActivations;
  design: HDActivations;
  activeGates: number[];
  channels: Array<{
    gates: readonly [number, number];
    centers: readonly [HDCenter, HDCenter];
  }>;
  centers: {
    defined: HDCenter[];
    undefined: HDCenter[];
    open: HDCenter[];
  };
  type: HDType;
  strategy: 'inform' | 'respond' | 'invitation' | 'lunar-cycle';
  authority: HDAuthority;
  profile: {
    personalityLine: number;
    designLine: number;
    number: string;
  };
  definition: HDDefinition;
}

function gateAndLine(longitude: number): { gate: number; line: number } {
  const adjusted = normalizeLongitude(longitude - GATE_WHEEL_OFFSET);
  const gateIndex = Math.min(
    GATE_ORDER.length - 1,
    Math.floor(adjusted / GATE_WIDTH)
  );
  const withinGate = adjusted - gateIndex * GATE_WIDTH;
  return {
    gate: GATE_ORDER[gateIndex],
    line: Math.min(6, Math.floor(withinGate / LINE_WIDTH) + 1)
  };
}

function positionsToActivations(positions: PlanetaryLongitudes): HDActivations {
  const longitudes: Record<HDPlanet, number> = {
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

  return HD_PLANETS.reduce((result, planet) => {
    const location = gateAndLine(longitudes[planet]);
    result[planet] = {
      planet,
      gate: location.gate,
      line: location.line,
      longitude: longitudes[planet]
    };
    return result;
  }, {} as HDActivations);
}

function findDesignMoment(birthDate: Date, birthSunLongitude: number): Date {
  const targetLongitude = normalizeLongitude(birthSunLongitude - 88);
  const day = 24 * 60 * 60 * 1000;
  let low = birthDate.getTime() - 120 * day;
  const high = birthDate.getTime() - 60 * 1000;

  let lowDifference = signedAngularDifference(
    calculatePlanetaryLongitudes(new Date(low)).sun.longitude,
    targetLongitude
  );
  const highDifference = signedAngularDifference(
    calculatePlanetaryLongitudes(new Date(high)).sun.longitude,
    targetLongitude
  );

  while (lowDifference > 0 && low > birthDate.getTime() - 365 * day) {
    low -= 30 * day;
    lowDifference = signedAngularDifference(
      calculatePlanetaryLongitudes(new Date(low)).sun.longitude,
      targetLongitude
    );
  }

  if (lowDifference > 0 || highDifference < 0) {
    throw new Error('無法找到人類圖 Design 時刻');
  }

  let upper = high;
  for (let iteration = 0; iteration < 60; iteration += 1) {
    const middle = (low + upper) / 2;
    const difference = signedAngularDifference(
      calculatePlanetaryLongitudes(new Date(middle)).sun.longitude,
      targetLongitude
    );
    if (difference >= 0) {
      upper = middle;
    } else {
      low = middle;
    }
  }

  return new Date((low + upper) / 2);
}

function activeGatesOf(personality: HDActivations, design: HDActivations): number[] {
  const gates = new Set<number>();
  for (const activation of Object.values(personality)) gates.add(activation.gate);
  for (const activation of Object.values(design)) gates.add(activation.gate);
  return Array.from(gates).sort((a, b) => a - b);
}

function calculateChannels(activeGates: Set<number>) {
  return HD_CHANNELS.filter(channel =>
    activeGates.has(channel.gates[0]) &&
    activeGates.has(channel.gates[1])
  );
}

function definedCenters(
  channels: ReturnType<typeof calculateChannels>
): Set<HDCenter> {
  const centers = new Set<HDCenter>();
  for (const channel of channels) {
    centers.add(channel.centers[0]);
    centers.add(channel.centers[1]);
  }
  return centers;
}

function activatedCenters(activeGates: Set<number>): Set<HDCenter> {
  const centers = new Set<HDCenter>();
  for (const gate of activeGates) {
    centers.add(GATE_CENTERS[gate]);
  }
  return centers;
}

function hasMotorToThroat(
  channels: ReturnType<typeof calculateChannels>
): boolean {
  const graph = new Map<HDCenter, Set<HDCenter>>();
  for (const channel of channels) {
    const first = channel.centers[0];
    const second = channel.centers[1];
    if (!graph.has(first)) graph.set(first, new Set());
    if (!graph.has(second)) graph.set(second, new Set());
    graph.get(first)?.add(second);
    graph.get(second)?.add(first);
  }

  const motors: HDCenter[] = ['sacral', 'heart', 'solar', 'root'];
  for (const motor of motors) {
    if (!graph.has(motor)) continue;
    const queue: HDCenter[] = [motor];
    const visited = new Set<HDCenter>([motor]);
    while (queue.length > 0) {
      const current = queue.shift() as HDCenter;
      if (current === 'throat') return true;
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

function determineType(
  centers: Set<HDCenter>,
  channels: ReturnType<typeof calculateChannels>
): HDType {
  const hasSacral = centers.has('sacral');
  const motorToThroat = hasMotorToThroat(channels);
  if (hasSacral && motorToThroat) return 'manifesting-generator';
  if (hasSacral) return 'generator';
  if (motorToThroat) return 'manifestor';
  if (centers.size === 0) return 'reflector';
  return 'projector';
}

function determineAuthority(centers: Set<HDCenter>): HDAuthority {
  if (centers.has('solar')) return 'emotional';
  if (centers.has('sacral')) return 'sacral';
  if (centers.has('spleen')) return 'splenic';
  if (centers.has('heart')) return 'ego';
  if (centers.has('g') && centers.has('throat')) return 'self-projected';
  if (centers.size > 0) return 'mental';
  return 'lunar';
}

function determineDefinition(
  channels: ReturnType<typeof calculateChannels>,
  centers: Set<HDCenter>
): HDDefinition {
  if (centers.size === 0) return 'none';

  const graph = new Map<HDCenter, Set<HDCenter>>();
  for (const center of centers) graph.set(center, new Set());
  for (const channel of channels) {
    const first = channel.centers[0];
    const second = channel.centers[1];
    if (centers.has(first) && centers.has(second)) {
      graph.get(first)?.add(second);
      graph.get(second)?.add(first);
    }
  }

  let components = 0;
  const visited = new Set<HDCenter>();
  for (const center of centers) {
    if (visited.has(center)) continue;
    components += 1;
    const queue: HDCenter[] = [center];
    visited.add(center);
    while (queue.length > 0) {
      const current = queue.shift() as HDCenter;
      for (const next of graph.get(current) || []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
  }

  if (components === 1) return 'single';
  if (components === 2) return 'split';
  if (components === 3) return 'triple-split';
  return 'quadruple-split';
}

function strategyForType(type: HDType): HumanDesignChart['strategy'] {
  if (type === 'manifestor') return 'inform';
  if (type === 'generator' || type === 'manifesting-generator') return 'respond';
  if (type === 'projector') return 'invitation';
  return 'lunar-cycle';
}

export function calculateHumanDesign(birthInfo: BirthInfo): HumanDesignChart {
  const birthDate = birthInfoToUtcDate(birthInfo);
  const personalityPositions = calculatePlanetaryLongitudes(birthDate, true);
  const designDate = findDesignMoment(
    birthDate,
    personalityPositions.sun.longitude
  );
  const designPositions = calculatePlanetaryLongitudes(designDate, true);
  const personality = positionsToActivations(personalityPositions);
  const design = positionsToActivations(designPositions);
  const activeGateList = activeGatesOf(personality, design);
  const activeGateSet = new Set(activeGateList);
  const channels = calculateChannels(activeGateSet);
  const defined = definedCenters(channels);
  const activated = activatedCenters(activeGateSet);
  const undefined = HD_CENTERS.filter(
    center => !defined.has(center) && activated.has(center)
  );
  const open = HD_CENTERS.filter(
    center => !defined.has(center) && !activated.has(center)
  );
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
