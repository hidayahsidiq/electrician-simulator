import {
  Zap, Gauge, Square, SquareStack, Shield, Lightbulb, Lamp, Plug,
  ToggleLeft, ToggleRight, Box, ZapOff, MinusSquare, PlusSquare, Anchor,
  Search, ShoppingCart, Wrench, AlertTriangle,
} from 'lucide-react';
import type { ComponentKind } from '@/types';
import { COMPONENTS, TOOLS } from '@/data';
import { useGame } from '@/store/useGame';

const ICON: Record<ComponentKind, React.ComponentType<{ className?: string }>> = {
  source: Zap,
  meter: Gauge,
  mainMcb: Square,
  branchMcb: SquareStack,
  rccb: Shield,
  lamp: Lightbulb,
  led: Lamp,
  outlet: Plug,
  switch: ToggleLeft,
  twoWay: ToggleRight,
  junction: Box,
  fuse: ZapOff,
  nBar: MinusSquare,
  gBar: PlusSquare,
  ground: Anchor,
};

const TOOL_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  multimeter: Search,
  clamp: Zap,
  tester: AlertTriangle,
  screwdriver: Wrench,
  cutter: Wrench,
};

export function ComponentTray({ onShop }: { onShop: () => void }) {
  const { selectedComponent, selectComponent, energized } = useGame();
  const kinds: ComponentKind[] = ['source', 'meter', 'mainMcb', 'branchMcb', 'rccb', 'lamp', 'led', 'outlet', 'switch', 'twoWay', 'junction', 'fuse', 'nBar', 'gBar', 'ground'];
  return (
    <div className="panel p-2 flex-1">
      <div className="text-xs text-gray-400 mb-1 flex items-center gap-2">
        COMPONENTS — click to arm
        {energized && <span className="text-red-400">⚠ De-energize first</span>}
      </div>
      <div className="flex gap-1 overflow-x-auto scrollbar pb-1">
        {kinds.map(k => {
          const Icon = ICON[k];
          const c = COMPONENTS[k];
          return (
            <button
              key={k}
              className={`btn text-xs whitespace-nowrap flex items-center gap-1 ${selectedComponent === k ? 'btn-primary' : ''}`}
              title={c.desc}
              onClick={() => selectComponent(selectedComponent === k ? null : k)}
            >
              <Icon className="w-3 h-3" />
              {c.name.split(' ')[0]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ToolPalette({ onShop }: { onShop: () => void }) {
  const { selectedTool, selectTool, inventory } = useGame();
  return (
    <div className="panel p-2">
      <div className="text-xs text-gray-400 mb-1">TOOLS</div>
      <div className="flex gap-1">
        {TOOLS.filter(t => inventory.includes(t.id)).map(t => {
          const Icon = TOOL_ICON[t.icon] || Wrench;
          return (
            <button
              key={t.id}
              className={`btn text-xs ${selectedTool === t.id ? 'btn-primary' : ''}`}
              title={t.desc}
              onClick={() => selectTool(t.id)}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
        <button className="btn text-xs" onClick={onShop} title="Open Shop">
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
