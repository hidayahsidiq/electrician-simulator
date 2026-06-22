import { Power, Eye, Zap } from 'lucide-react';
import { useGame } from '@/store/useGame';
import { calcCircuit } from '@/engine/circuit';

export function Measurements() {
  const s = useGame();
  const c = calcCircuit(s);
  return (
    <div className="absolute right-3 top-20 w-72 space-y-2 z-20 pointer-events-auto">
      <div className="panel p-3 text-sm">
        <div className="font-bold text-accent mb-2 flex items-center gap-1">📊 LIVE MEASUREMENTS</div>
        <Measurement label="Voltage (V)" value={c.V.toFixed(1)} unit="V" color="#ffb627" max={250} />
        <Measurement label="Current (I)" value={c.I.toFixed(2)} unit="A" color="#3b82f6" max={32} />
        <Measurement label="Power (P)" value={c.P.toFixed(1)} unit="W" color="#22c55e" max={3500} />
        <Measurement
          label="Resistance (R)"
          value={Number.isFinite(c.R) ? c.R.toFixed(0) : '∞'}
          unit="Ω"
          color="#a78bfa"
          max={1000}
        />
        <div className="text-xs text-gray-400 mt-2">kWh: {c.meterReading.toFixed(4)}</div>
        <div className="text-xs text-gray-400">Cable cost: Rp {Math.round(s.totalCableCost).toLocaleString('id-ID')}</div>
      </div>
      <div className="panel p-3">
        <div className="font-bold mb-2 text-sm flex items-center gap-1"><Zap className="w-4 h-4" /> POWER</div>
        <button
          className={`w-full py-2 rounded font-bold flex items-center justify-center gap-2 ${s.energized ? 'btn-bad' : 'btn-good'}`}
          onClick={() => s.setEnergized(!s.energized)}
        >
          <Power className="w-4 h-4" />
          {s.energized ? '⏹ DE-ENERGIZE' : '▶ ENERGIZE'}
        </button>
        <div className="flex gap-1 mt-2">
          <button
            className={`btn text-xs flex-1 ${s.showWires ? 'btn-primary' : ''}`}
            onClick={() => s.setShowWires(!s.showWires)}
          >
            <Eye className="inline w-3 h-3 mr-1" />Wires
          </button>
          <button
            className={`btn text-xs flex-1 ${s.showCurrentFlow ? 'btn-primary' : ''}`}
            onClick={() => s.setShowCurrentFlow(!s.showCurrentFlow)}
          >
            <Zap className="inline w-3 h-3 mr-1" />Current
          </button>
        </div>
      </div>
    </div>
  );
}

function Measurement({ label, value, unit, color, max }: { label: string; value: string; unit: string; color: string; max: number }) {
  const pct = Math.min(100, (parseFloat(value) / max) * 100);
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span style={{ color }}>{value} {unit}</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded mt-0.5 overflow-hidden">
        <div className="h-full rounded transition-all duration-200" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
