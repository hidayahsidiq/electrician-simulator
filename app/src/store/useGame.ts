import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { ComponentKind, Education, FaultType, GameState, Job, Notification, Screen, Wire } from '@/types';
import { calcCircuit, detectFaults, findComponentEndpoint, inferWireType, newId } from '@/engine/circuit';
import { idbLoad, idbSave } from '@/lib/idb';
import { LEVELS } from '@/data';

const DEFAULT_INVENTORY = ['t_multimeter', 't_screwdriver', 't_wirecutter'];

const baseState: GameState = {
  screen: 'menu',
  level: 1,
  money: 500,
  xp: 0,
  inventory: [...DEFAULT_INVENTORY],
  selectedTool: null,
  selectedComponent: null,
  showWires: true,
  showCurrentFlow: true,
  cameraMode: 'first',
  completedLevels: [],
  job: null,
  components: [],
  wires: [],
  energized: false,
  faults: [],
  diagnosedFaults: [],
  lampsOn: 0,
  meterReading: 0,
  education: null,
  totalCableCost: 0,
  notification: null,
  sessionStart: null,
  won: false,
  pendingWireFrom: null,
};

interface Actions {
  setScreen: (s: Screen) => void;
  setCameraMode: (m: GameState['cameraMode']) => void;
  setEnergized: (e: boolean) => void;
  setShowWires: (v: boolean) => void;
  setShowCurrentFlow: (v: boolean) => void;
  selectTool: (t: string | null) => void;
  selectComponent: (k: ComponentKind | null) => void;
  notify: (text: string, type?: Notification['type']) => void;
  setEducation: (e: Education | null) => void;
  startLevel: (lvl: number) => void;
  acceptJob: (job: Job) => void;
  placeComponent: (c: { x: number; y: number; z: number; kind: ComponentKind; rot?: number }) => void;
  rotateLast: () => void;
  deleteLast: () => void;
  startWire: (compId: string, type: 'L' | 'N' | 'PE' | 'out') => void;
  completeWire: (compId: string, type: 'L' | 'N' | 'PE' | 'out') => void;
  deleteWire: (id: string) => void;
  buy: (id: string, name: string, cost: number, kind: 'component' | 'cable' | 'tool', componentKind?: ComponentKind) => void;
  completeLevel: () => void;
  reset: () => void;
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
  diagnoseFault: (t: FaultType) => void;
  tick: () => void;
}

export const useGame = create<GameState & Actions>()(
  subscribeWithSelector((set, get) => ({
    ...baseState,

    setScreen: screen => set({ screen }),
    setCameraMode: cameraMode => set({ cameraMode }),
    setEnergized: energized => {
      set({ energized });
      // recompute after a frame
      setTimeout(() => get().tick(), 0);
    },
    setShowWires: showWires => set({ showWires }),
    setShowCurrentFlow: showCurrentFlow => set({ showCurrentFlow }),
    selectTool: t => set({ selectedTool: get().selectedTool === t ? null : t, selectedComponent: null }),
    selectComponent: k => set({ selectedComponent: k, selectedTool: null }),
    notify: (text, type = 'info') => {
      const n: Notification = { text, type, ts: Date.now() };
      set({ notification: n });
      setTimeout(() => {
        const cur = get().notification;
        if (cur && cur.text === text) set({ notification: null });
      }, 3000);
    },
    setEducation: e => set({ education: e }),

    startLevel: lvl => {
      const lv = LEVELS.find(l => l.id === lvl);
      if (!lv) return;
      const seed: Partial<GameState> = lv.seed ? lv.seed(get()) : {};
      set({
        ...baseState,
        money: get().money,
        xp: get().xp,
        inventory: get().inventory,
        completedLevels: get().completedLevels,
        screen: 'game',
        level: lvl,
        sessionStart: Date.now(),
        won: false,
        ...seed,
      });
      setTimeout(() => get().tick(), 0);
    },

    acceptJob: job => {
      get().startLevel(job.level);
      set({ job });
    },

    placeComponent: ({ x, y, z, kind, rot = 0 }) => {
      if (get().energized) {
        get().notify('De-energize circuit before adding components!', 'bad');
        return;
      }
      const c = { id: newId('c'), kind, x, y, z, rot };
      set({ components: [...get().components, c], selectedComponent: null });
      get().notify(`Placed ${kind}`, 'good');
    },

    rotateLast: () => {
      const arr = get().components;
      if (!arr.length) return;
      const last = arr[arr.length - 1];
      set({ components: arr.map(c => (c.id === last.id ? { ...c, rot: (c.rot || 0) + Math.PI / 2 } : c)) });
    },

    deleteLast: () => {
      const arr = get().components;
      if (!arr.length) return;
      const last = arr[arr.length - 1];
      set({
        components: arr.slice(0, -1),
        wires: get().wires.filter(w => w.fromId !== last.id && w.toId !== last.id),
      });
    },

    startWire: (compId, type) => {
      const cur = get().pendingWireFrom;
      if (cur && cur.compId === compId && cur.type === type) {
        set({ pendingWireFrom: null });
        get().notify('Cancelled', 'info');
        return;
      }
      set({ pendingWireFrom: { compId, type } });
      get().notify(`Wire start: ${type} on ${compId.slice(0, 6)}`, 'info');
    },

    completeWire: (compId, type) => {
      const start = get().pendingWireFrom;
      if (!start) {
        set({ pendingWireFrom: { compId, type } });
        get().notify(`Wire start: ${type} on ${compId.slice(0, 6)}`, 'info');
        return;
      }
      if (start.compId === compId && start.type === type) {
        set({ pendingWireFrom: null });
        return;
      }
      const a = findComponentEndpoint(get().wires, get().components, start.compId, start.type);
      const b = findComponentEndpoint(get().wires, get().components, compId, type);
      if (!a || !b) return;
      const wireType = inferWireType(start.type, type);
      const w: Wire = {
        id: newId('w'),
        fromId: start.compId,
        fromType: start.type,
        toId: compId,
        toType: type,
        type: wireType,
        color:
          wireType === 'L' ? '#ef4444' : wireType === 'N' ? '#3b82f6' : '#84cc16',
        length: Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z),
      };
      set({ wires: [...get().wires, w], totalCableCost: get().totalCableCost + w.length * 5000, pendingWireFrom: null });
      get().notify(`Connected ${start.type} → ${type} (${w.length.toFixed(2)}m)`, 'good');
      setTimeout(() => get().tick(), 0);
    },

    deleteWire: id => set({ wires: get().wires.filter(w => w.id !== id) }),

    buy: (id, name, cost, kind, componentKind) => {
      if (get().money < cost) {
        get().notify('Not enough money!', 'bad');
        return;
      }
      const s: Partial<GameState> = { money: get().money - cost };
      if (kind === 'tool' && !get().inventory.includes(id)) s.inventory = [...get().inventory, id];
      if (kind === 'component' && componentKind) s.selectedComponent = componentKind;
      set(s);
      get().notify(`Purchased ${name}`, 'good');
    },

    diagnoseFault: t => {
      const found = get().faults.some(f => f.type === t);
      if (found && !get().diagnosedFaults.includes(t)) {
        set({ diagnosedFaults: [...get().diagnosedFaults, t] });
        get().notify(`✓ Fault diagnosed: ${t}`, 'good');
      } else if (!found) {
        get().notify(`✗ No ${t} fault present`, 'info');
      } else {
        get().notify(`Already diagnosed: ${t}`, 'info');
      }
    },

    completeLevel: () => {
      const lv = LEVELS.find(l => l.id === get().level);
      if (!lv) return;
      const allDone = lv.objectives.every(o => o.check(get()));
      if (!allDone) {
        get().notify('Not all objectives are met yet', 'bad');
        return;
      }
      const completed = get().completedLevels.includes(lv.id) ? get().completedLevels : [...get().completedLevels, lv.id];
      const job = get().job;
      const money = get().money + lv.reward + (job ? job.pay : 0);
      set({
        won: true,
        money,
        xp: get().xp + Math.floor(lv.reward / 10),
        completedLevels: completed,
        education: {
          title: '🎉 Level Complete!',
          body: `${lv.name}\n\nReward: +Rp ${lv.reward.toLocaleString('id-ID')}\n+${Math.floor(lv.reward / 10)} XP\n${job ? `\nJob bonus: +Rp ${job.pay.toLocaleString('id-ID')}` : ''}`,
        },
      });
    },

    reset: () => set(baseState),

    loadFromStorage: async () => {
      const data = await idbLoad<GameState>('autosave');
      if (data) set({ ...data, screen: 'menu' });
    },

    saveToStorage: async () => {
      await idbSave('autosave', get());
    },

    tick: () => {
      const s = get();
      const c = calcCircuit(s);
      if (
        c.faults.length !== s.faults.length ||
        c.lampsOn !== s.lampsOn ||
        Math.abs(c.meterReading - (s.meterReading || 0)) > 0.00005
      ) {
        set({ faults: c.faults, lampsOn: c.lampsOn, meterReading: c.meterReading });
      }
    },
  }))
);

// Auto-tick: 4 Hz physics + 1 Hz UI re-render
if (typeof window !== 'undefined') {
  setInterval(() => {
    const s = useGame.getState();
    if (s.screen === 'game') s.tick();
  }, 250);
}
