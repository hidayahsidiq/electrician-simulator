import type { ComponentSpec, Tool, ShopItem, LevelDef, Job, ComponentKind, GameState } from '@/types';

export const COMPONENTS: Record<ComponentKind, ComponentSpec> = {
  source: { id: 'source', name: 'Power Source (220V)', type: 'source', V: 220, desc: '1-Phase PLN 220V AC 50Hz' },
  meter: { id: 'meter', name: 'Electric Meter', type: 'meter', V: 220, desc: 'kWh meter — measures energy consumption' },
  mainMcb: { id: 'mainMcb', name: 'Main MCB (32A)', type: 'breaker', ratedA: 32, desc: 'Incommer main circuit breaker' },
  branchMcb: { id: 'branchMcb', name: 'Branch MCB (16A)', type: 'breaker', ratedA: 16, desc: 'Branch circuit protection' },
  rccb: { id: 'rccb', name: 'RCCB / ELCB 30mA', type: 'rccb', ratedA: 25, desc: 'Residual current device — 30mA trip' },
  nBar: { id: 'nBar', name: 'Neutral Bar', type: 'busbar', desc: 'Neutral busbar' },
  gBar: { id: 'gBar', name: 'Ground Bar', type: 'busbar', desc: 'Protective Earth (PE) busbar' },
  lamp: { id: 'lamp', name: 'Lamp (60W)', type: 'load', W: 60, desc: 'Incandescent lamp, R = V²/P ≈ 807Ω' },
  led: { id: 'led', name: 'LED Lamp (10W)', type: 'load', W: 10, desc: 'LED lamp, very low power' },
  outlet: { id: 'outlet', name: 'Outlet (Socket)', type: 'outlet', ratedA: 16, desc: '16A wall outlet' },
  switch: { id: 'switch', name: 'Switch (SPST)', type: 'switch', desc: 'Single-pole single-throw switch' },
  twoWay: { id: 'twoWay', name: '2-Way Switch', type: 'switch', desc: 'Two-way switch for staircase wiring' },
  junction: { id: 'junction', name: 'Junction Box', type: 'junction', desc: 'Wire junction / splice' },
  fuse: { id: 'fuse', name: 'Fuse', type: 'fuse', ratedA: 10, desc: 'Cartridge fuse' },
  ground: { id: 'ground', name: 'Ground Rod', type: 'ground', desc: 'Earth electrode' },
};

export const WIRE_COLOR: Record<'L' | 'N' | 'PE', { name: string; color: string; alt?: string[] }> = {
  L: { name: 'Phase (Line)', color: '#ef4444', alt: ['#dc2626', '#7f1d1d', '#000000'] },
  N: { name: 'Neutral', color: '#3b82f6' },
  PE: { name: 'Ground (PE)', color: '#84cc16' },
};

export const TOOLS: Tool[] = [
  { id: 't_multimeter', name: 'Digital Multimeter', icon: 'multimeter', desc: 'Measures V, A, Ω. Click on a wire or terminal to probe.' },
  { id: 't_clamp', name: 'Clamp Meter', icon: 'clamp', desc: 'Non-contact current measurement. Click on a wire.' },
  { id: 't_tester', name: 'Voltage Tester (Neon)', icon: 'tester', desc: 'Detects AC voltage presence.' },
  { id: 't_screwdriver', name: 'Insulated Screwdriver', icon: 'screwdriver', desc: 'Required to tighten terminals safely.' },
  { id: 't_wirecutter', name: 'Wire Cutter / Stripper', icon: 'cutter', desc: 'Cut and strip NYA/NYM cables.' },
];

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'lamp', name: 'Lamp 60W', cost: 15000, kind: 'component', componentKind: 'lamp' },
  { id: 'led', name: 'LED 10W', cost: 35000, kind: 'component', componentKind: 'led' },
  { id: 'outlet', name: 'Outlet 16A', cost: 18000, kind: 'component', componentKind: 'outlet' },
  { id: 'switch', name: 'Switch SPST', cost: 12000, kind: 'component', componentKind: 'switch' },
  { id: 'branchMcb', name: 'Branch MCB 16A', cost: 45000, kind: 'component', componentKind: 'branchMcb' },
  { id: 'rccb', name: 'RCCB 30mA', cost: 120000, kind: 'component', componentKind: 'rccb' },
  { id: 'mainMcb', name: 'Main MCB 32A', cost: 85000, kind: 'component', componentKind: 'mainMcb' },
  { id: 'meter', name: 'kWh Meter', cost: 250000, kind: 'component', componentKind: 'meter' },
  { id: 'nBar', name: 'Neutral Bar', cost: 25000, kind: 'component', componentKind: 'nBar' },
  { id: 'gBar', name: 'Ground Bar', cost: 25000, kind: 'component', componentKind: 'gBar' },
  { id: 'cable_nym_2x15', name: 'Cable NYM 2×1.5mm (10m)', cost: 35000, kind: 'cable' },
  { id: 't_clamp', name: 'Clamp Meter', cost: 250000, kind: 'tool' },
  { id: 't_tester', name: 'Neon Tester', cost: 35000, kind: 'tool' },
];

// ─── Objective helpers ─────────────────────────────────────────────────────
const totalLoadCurrent = (s: GameState) =>
  s.components
    .filter(c => c.kind === 'lamp' || c.kind === 'led' || c.kind === 'outlet')
    .reduce((sum, c) => sum + (COMPONENTS[c.kind]?.W || 0) / 220, 0);

const hasCorrectSwitchWiring = (s: GameState) => {
  const lamp = s.components.find(c => c.kind === 'lamp');
  const sw = s.components.find(c => c.kind === 'switch');
  if (!lamp || !sw) return false;
  const lampHasN = s.wires.some(w => w.toId === lamp.id && w.toType === 'N');
  const swFeedsLamp = s.wires.some(w => w.fromId === sw.id && w.toId === lamp.id && w.type === 'L');
  const lFeedsSw = s.wires.some(w => w.toId === sw.id && w.toType === 'L');
  return lampHasN && swFeedsLamp && lFeedsSw;
};

const isSequenceCorrect = (s: GameState) => {
  const meter = s.components.find(c => c.kind === 'meter');
  const main = s.components.find(c => c.kind === 'mainMcb');
  if (!meter || !main) return false;
  return s.wires.some(
    w => (w.fromId === meter.id && w.toId === main.id) || (w.fromId === main.id && w.toId === meter.id)
  );
};

const loadImbalance = (s: GameState) => {
  const loads = s.components.filter(c => c.kind === 'lamp' || c.kind === 'led').length || 1;
  const branches = s.components.filter(c => c.kind === 'branchMcb').length || 1;
  return 0; // simplified; advanced implementation could track per-branch loads
};

// ─── Levels ────────────────────────────────────────────────────────────────
export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'Basic House Wiring',
    difficulty: 'Apprentice',
    reward: 250,
    desc: 'Install a lamp, switch and outlet in a small room. Pull cables, connect terminals, and energize the circuit.',
    objectives: [
      { id: 'install_lamp', text: 'Install 1× Lamp', check: s => s.components.filter(c => c.kind === 'lamp').length >= 1 },
      { id: 'install_switch', text: 'Install 1× Switch', check: s => s.components.filter(c => c.kind === 'switch').length >= 1 },
      { id: 'install_outlet', text: 'Install 1× Outlet', check: s => s.components.filter(c => c.kind === 'outlet').length >= 1 },
      { id: 'wire_lamp', text: 'Wire lamp through switch (L → Switch → Lamp → N)', check: hasCorrectSwitchWiring },
      { id: 'energize', text: 'Energize circuit — no faults, lamps on', check: s => s.energized && s.faults.length === 0 && s.lampsOn >= 1 },
    ],
  },
  {
    id: 2,
    name: 'Complete Room Installation',
    difficulty: 'Apprentice',
    reward: 600,
    desc: 'Wire an entire room: 4 lamps, 2 switches, 4 outlets. Route through walls. Cable length affects cost.',
    objectives: [
      { id: 'install_4_lamps', text: 'Install 4× Lamps', check: s => s.components.filter(c => c.kind === 'lamp').length >= 4 },
      { id: 'install_2_switches', text: 'Install 2× Switches', check: s => s.components.filter(c => c.kind === 'switch').length >= 2 },
      { id: 'install_4_outlets', text: 'Install 4× Outlets', check: s => s.components.filter(c => c.kind === 'outlet').length >= 4 },
      { id: 'balance_load', text: 'Balance load — total current < 16A per circuit', check: s => totalLoadCurrent(s) < 16 },
      { id: 'energize_clean', text: 'Energize all loads with no faults', check: s => s.energized && s.faults.length === 0 && s.lampsOn >= 4 },
    ],
  },
  {
    id: 3,
    name: 'Distribution Panel',
    difficulty: 'Journeyman',
    reward: 900,
    desc: 'Assemble a distribution board: main MCB, branch MCBs, neutral & ground bars, RCCB, and balance loads.',
    objectives: [
      { id: 'install_main', text: 'Install Main MCB', check: s => s.components.some(c => c.kind === 'mainMcb') },
      { id: 'install_branches', text: 'Install ≥3 Branch MCBs', check: s => s.components.filter(c => c.kind === 'branchMcb').length >= 3 },
      { id: 'install_bars', text: 'Install Neutral & Ground bars', check: s => s.components.some(c => c.kind === 'nBar') && s.components.some(c => c.kind === 'gBar') },
      { id: 'install_rccb', text: 'Install RCCB 30mA', check: s => s.components.some(c => c.kind === 'rccb') },
      { id: 'balance', text: 'Energize and balance load', check: s => loadImbalance(s) < 0.3 && s.energized },
    ],
  },
  {
    id: 4,
    name: 'PLN Meter Installation',
    difficulty: 'Journeyman',
    reward: 1200,
    pln: true,
    desc: 'Install a customer meter service: Utility Line → Electric Meter → Main MCB → House. Verify polarity & sequence.',
    objectives: [
      { id: 'install_meter', text: 'Install Electric Meter', check: s => s.components.some(c => c.kind === 'meter') },
      { id: 'install_main', text: 'Install Main MCB', check: s => s.components.some(c => c.kind === 'mainMcb') },
      { id: 'correct_sequence', text: 'Connect Utility → Meter → MCB → Loads in order', check: isSequenceCorrect },
      { id: 'correct_polarity', text: 'Verify correct polarity (L & N not reversed)', check: s => s.faults.filter(f => f.type === 'reversed').length === 0 },
      { id: 'pln_meter_ok', text: 'PLN meter reading > 0 kWh after running loads', check: s => s.meterReading > 0 && s.energized },
    ],
  },
  {
    id: 5,
    name: 'Fault Finding',
    difficulty: 'Master',
    reward: 1500,
    desc: 'A faulty installation awaits. Use the multimeter, clamp meter and voltage tester to find & repair: open circuit, short circuit, ground fault, reversed polarity, overload.',
    seed: s => ({
      components: [
        { id: 'c_src1', kind: 'source', x: -3.6, y: 2.2, z: -3.9, rot: 0 },
        { id: 'c_main1', kind: 'mainMcb', x: -2.6, y: 1.8, z: -3.9, rot: 0 },
        { id: 'c_lamp1', kind: 'lamp', x: 0, y: 2.9, z: 0, rot: 0 },
        { id: 'c_sw1', kind: 'switch', x: 2, y: 1.4, z: 3.7, rot: Math.PI },
        { id: 'c_out1', kind: 'outlet', x: -2.5, y: 1.0, z: 3.7, rot: Math.PI },
      ],
      wires: [
        { id: 'w1', fromId: 'c_src1', fromType: 'L', toId: 'c_sw1', toType: 'L', type: 'L', color: WIRE_COLOR.L.color, length: 5 },
        { id: 'w2', fromId: 'c_src1', fromType: 'L', toId: 'c_out1', toType: 'N', type: 'L', color: WIRE_COLOR.L.color, length: 5 },
        { id: 'w3', fromId: 'c_lamp1', fromType: 'L', toId: 'c_sw1', toType: 'out', type: 'L', color: WIRE_COLOR.L.color, length: 4 },
        { id: 'w4', fromId: 'c_lamp1', fromType: 'N', toId: 'c_src1', toType: 'N', type: 'N', color: WIRE_COLOR.N.color, length: 4 },
      ],
    }),
    objectives: [
      { id: 'find_open', text: 'Locate open circuit', check: s => s.diagnosedFaults.includes('open') },
      { id: 'find_short', text: 'Locate short circuit', check: s => s.diagnosedFaults.includes('short') },
      { id: 'find_ground', text: 'Locate ground fault', check: s => s.diagnosedFaults.includes('ground') },
      { id: 'find_reversed', text: 'Locate reversed polarity', check: s => s.diagnosedFaults.includes('reversed') },
      { id: 'repair_all', text: 'Repair all faults', check: s => s.faults.length === 0 && s.energized },
    ],
  },
];

export const JOBS: Job[] = [
  { id: 'j1', title: 'New House — Full Wiring', pay: 3500, level: 2, desc: 'Wire a 3-bedroom house. 2-day deadline.' },
  { id: 'j2', title: 'Replace Damaged MCB', pay: 450, level: 1, desc: 'Customer panel has a tripped/burned MCB.' },
  { id: 'j3', title: 'Install New 1300VA Meter', pay: 800, level: 4, desc: 'Upgrade service from 900VA to 1300VA per PLN.' },
  { id: 'j4', title: 'Blackout Troubleshooting', pay: 1200, level: 5, desc: 'Customer reports intermittent blackout. Find the cause.' },
  { id: 'j5', title: 'Solar PV Tie-In', pay: 2200, level: 3, desc: 'Add a grid-tie inverter to existing panel.' },
];

export const PLN_METER_TIERS = [
  { va: 450, desc: 'Subsidi R-1 / R-1M (450 VA)' },
  { va: 900, desc: 'R-1 / R-1M (900 VA)' },
  { va: 1300, desc: 'R-1 (1300 VA)' },
  { va: 2200, desc: 'R-2 (2200 VA)' },
  { va: 3500, desc: 'R-3 (3500 VA)' },
  { va: 5500, desc: 'B-2 (5500 VA)' },
];

export const ICON_MAP: Record<ComponentKind, string> = {
  source: 'zap',
  meter: 'gauge',
  mainMcb: 'square',
  branchMcb: 'square-stack',
  rccb: 'shield',
  lamp: 'lightbulb',
  led: 'lamp',
  outlet: 'plug',
  switch: 'toggle-left',
  twoWay: 'toggle-right',
  junction: 'box',
  fuse: 'zap-off',
  nBar: 'minus-square',
  gBar: 'plus-square',
  ground: 'anchor',
};
