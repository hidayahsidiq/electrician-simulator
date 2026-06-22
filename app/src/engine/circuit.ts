import type { GameState, CircuitMetrics, Fault, Wire, PlacedComponent } from '@/types';
import { COMPONENTS } from '@/data';

// ────────────────────────────────────────────────────────────────────────────
// Total load current in amperes (sum of P/V)
// ────────────────────────────────────────────────────────────────────────────
export const totalLoadCurrent = (s: Pick<GameState, 'components'>) =>
  s.components
    .filter(c => c.kind === 'lamp' || c.kind === 'led' || c.kind === 'outlet')
    .reduce((sum, c) => sum + (COMPONENTS[c.kind]?.W || 0) / 220, 0);

export const totalLoadPower = (s: Pick<GameState, 'components'>) =>
  s.components
    .filter(c => c.kind === 'lamp' || c.kind === 'led' || c.kind === 'outlet')
    .reduce((sum, c) => sum + (COMPONENTS[c.kind]?.W || 0), 0);

// ────────────────────────────────────────────────────────────────────────────
// Fault detection (Ohm's / Kirchhoff's law analysis)
// ────────────────────────────────────────────────────────────────────────────
export const detectFaults = (state: Pick<GameState, 'components' | 'wires' | 'energized'>): Fault[] => {
  const faults: Fault[] = [];
  const wires = state.wires;

  // 1) Short circuit: an L wire connected directly to an N terminal
  const lN = wires.some(w => w.type === 'L' && (w.toType === 'N' || w.fromType === 'N'));
  if (lN && state.energized) {
    faults.push({
      id: 'fshort',
      type: 'short',
      severity: 'critical',
      msg: '⚠ SHORT CIRCUIT: Phase connected directly to Neutral — would trip MCB instantly.',
    });
  }

  // 2) Open circuit: a load has no L wire on its L terminal
  state.components
    .filter(c => c.kind === 'lamp' || c.kind === 'led' || c.kind === 'outlet')
    .forEach(c => {
      const hasL = wires.some(w => w.toId === c.id && w.toType === 'L') ||
                   wires.some(w => w.fromId === c.id && w.fromType === 'L');
      if (!hasL && state.energized) {
        faults.push({
          id: 'fopen-' + c.id,
          type: 'open',
          severity: 'major',
          msg: `Open circuit: ${COMPONENTS[c.kind]?.name} has no Phase feed.`,
        });
      }
    });

  // 3) Ground fault: L touching PE
  const lG = wires.some(w => w.type === 'L' && (w.toType === 'PE' || w.fromType === 'PE'));
  if (lG) {
    faults.push({
      id: 'fground',
      type: 'ground',
      severity: 'critical',
      msg: '⚠ GROUND FAULT: Phase conductor touching Earth — electrocution hazard.',
    });
  }

  // 4) Reversed polarity: N wire feeding an L terminal on a load
  const reversed = wires.some(w => w.type === 'N' && w.toType === 'L');
  if (reversed) {
    faults.push({
      id: 'frev',
      type: 'reversed',
      severity: 'major',
      msg: 'Reversed polarity: Neutral connected to Phase terminal on a load.',
    });
  }

  // 5) Overload
  const totalA = totalLoadCurrent(state);
  if (totalA > 16 && state.energized) {
    faults.push({
      id: 'fovl',
      type: 'overload',
      severity: 'critical',
      msg: `Overload: total current ${totalA.toFixed(1)}A exceeds 16A branch rating.`,
    });
  }

  return faults;
};

// ────────────────────────────────────────────────────────────────────────────
// Compute live circuit metrics
// ────────────────────────────────────────────────────────────────────────────
export const calcCircuit = (s: GameState): CircuitMetrics => {
  const V = 220;
  const I = totalLoadCurrent(s);
  const P = totalLoadPower(s);
  const R = I > 0 ? V / I : Infinity;
  const faults = detectFaults(s);
  const lampsOn = s.energized && faults.length === 0
    ? s.components.filter(c => c.kind === 'lamp' || c.kind === 'led').length
    : 0;
  const meterReading = s.energized && faults.length === 0
    ? (s.meterReading || 0) + P * 0.0001
    : (s.meterReading || 0);
  return { V, I, P, R, faults, lampsOn, meterReading };
};

// ────────────────────────────────────────────────────────────────────────────
// Wire helper utilities
// ────────────────────────────────────────────────────────────────────────────
export const wireLength = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

export const findComponentEndpoint = (
  wires: Wire[],
  components: PlacedComponent[],
  id: string,
  type: string
) => {
  if (id === 'source') return { x: -3.6, y: 1.5, z: -3.6 };
  const c = components.find(x => x.id === id);
  if (!c) return null;
  const offsets: Record<string, [number, number, number]> = {
    L: [-0.1, -0.15, 0.1],
    N: [0, -0.15, 0.1],
    PE: [0.1, -0.15, 0.1],
    out: [0, 0, 0.1],
  };
  const o = offsets[type] || [0, 0, 0.1];
  return { x: c.x + o[0], y: c.y + o[1], z: c.z + o[2] };
};

export const inferWireType = (a: string, b: string): 'L' | 'N' | 'PE' => {
  if (a === 'PE' || b === 'PE') return 'PE';
  if (a === 'N' || b === 'N') return 'N';
  return 'L';
};

let _idCounter = 0;
export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${(_idCounter++).toString(36)}`;
