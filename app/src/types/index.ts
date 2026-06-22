// ────────────────────────────────────────────────────────────────────────────
// Type definitions for the Electrician Simulator
// ────────────────────────────────────────────────────────────────────────────

export type ComponentKind =
  | 'source'
  | 'meter'
  | 'mainMcb'
  | 'branchMcb'
  | 'rccb'
  | 'nBar'
  | 'gBar'
  | 'lamp'
  | 'led'
  | 'outlet'
  | 'switch'
  | 'twoWay'
  | 'junction'
  | 'fuse'
  | 'ground';

export type WireType = 'L' | 'N' | 'PE';
export type TerminalType = WireType | 'out';

export interface PlacedComponent {
  id: string;
  kind: ComponentKind;
  /** World position */
  x: number;
  y: number;
  z: number;
  /** Y-axis rotation in radians */
  rot: number;
}

export interface Wire {
  id: string;
  fromId: string;
  fromType: TerminalType;
  toId: string;
  toType: TerminalType;
  type: WireType;
  color: string;
  /** Length in metres — used for cost calculation */
  length: number;
}

export type FaultType = 'short' | 'open' | 'ground' | 'reversed' | 'overload';
export type FaultSeverity = 'critical' | 'major' | 'minor';

export interface Fault {
  id: string;
  type: FaultType;
  severity: FaultSeverity;
  msg: string;
}

export interface Objective {
  id: string;
  text: string;
  check: (s: GameState) => boolean;
}

export interface LevelDef {
  id: number;
  name: string;
  difficulty: 'Apprentice' | 'Journeyman' | 'Master';
  reward: number;
  desc: string;
  objectives: Objective[];
  /** Optional PLN Indonesia flag */
  pln?: boolean;
  /** Pre-installed components/wires used to seed the level */
  seed?: (s: GameState) => Partial<GameState>;
}

export interface Job {
  id: string;
  title: string;
  pay: number;
  level: number;
  desc: string;
}

export interface ComponentSpec {
  id: ComponentKind;
  name: string;
  type: 'source' | 'meter' | 'breaker' | 'rccb' | 'busbar' | 'load' | 'outlet' | 'switch' | 'junction' | 'fuse' | 'ground';
  desc: string;
  V?: number;
  W?: number;
  ratedA?: number;
}

export interface Tool {
  id: string;
  name: string;
  icon: string;
  desc: string;
}

export interface ShopItem {
  id: string;
  name: string;
  cost: number;
  kind: 'component' | 'cable' | 'tool';
  componentKind?: ComponentKind;
}

export interface Education {
  title: string;
  body: string;
}

export interface Notification {
  text: string;
  type: 'info' | 'good' | 'bad';
  ts: number;
}

export interface CircuitMetrics {
  V: number;
  I: number;
  P: number;
  R: number;
  faults: Fault[];
  lampsOn: number;
  meterReading: number;
}

export type Screen = 'menu' | 'levelSelect' | 'career' | 'credits' | 'game';
export type CameraMode = 'first' | 'third' | 'free';

export interface GameState {
  screen: Screen;
  level: number;
  money: number;
  xp: number;
  inventory: string[];
  selectedTool: string | null;
  selectedComponent: ComponentKind | null;
  showWires: boolean;
  showCurrentFlow: boolean;
  cameraMode: CameraMode;
  completedLevels: number[];
  job: Job | null;
  components: PlacedComponent[];
  wires: Wire[];
  energized: boolean;
  faults: Fault[];
  diagnosedFaults: FaultType[];
  lampsOn: number;
  meterReading: number;
  education: Education | null;
  totalCableCost: number;
  notification: Notification | null;
  sessionStart: number | null;
  won: boolean;
  pendingWireFrom: { compId: string; type: TerminalType } | null;
}
