import { useEffect, useState } from 'react';
import { ChevronLeft, Briefcase, Play, CheckCircle2, Circle } from 'lucide-react';
import { useGame } from '@/store/useGame';
import { LEVELS } from '@/data';
import { formatTime } from '@/lib/format';

export function TopBar() {
  const { level, money, xp, sessionStart, cameraMode, setScreen, setCameraMode, setEnergized, energized, showWires, showCurrentFlow, setShowWires, setShowCurrentFlow } = useGame();
  const lv = LEVELS[level - 1];
  // Force re-render every second
  const [, setNow] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setNow(n => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-start z-20 pointer-events-auto">
      <div className="panel p-3 flex gap-4 text-sm">
        <button className="btn" onClick={() => setScreen('levelSelect')}>
          <ChevronLeft className="inline w-4 h-4" /> Menu
        </button>
        <div>
          <div className="text-xs text-gray-400">LEVEL {level}</div>
          <div className="font-bold">{lv?.name}</div>
        </div>
      </div>
      <div className="panel p-3 flex gap-4 text-sm">
        <div>💰 <b>{formatRp(money)}</b></div>
        <div>⭐ <b>{xp} XP</b></div>
        <div>⏱ {formatTime(sessionStart)}</div>
      </div>
      <div className="panel p-2 flex gap-1">
        <button className={`btn text-xs ${cameraMode === 'first' ? 'btn-primary' : ''}`} onClick={() => setCameraMode('first')}>1st</button>
        <button className={`btn text-xs ${cameraMode === 'third' ? 'btn-primary' : ''}`} onClick={() => setCameraMode('third')}>3rd</button>
        <button className={`btn text-xs ${cameraMode === 'free' ? 'btn-primary' : ''}`} onClick={() => setCameraMode('free')}>Free</button>
      </div>
    </div>
  );
}

const formatRp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

export function JobPanel() {
  const { level, components, wires, energized, faults, lampsOn, won, completeLevel } = useGame();
  const lv = LEVELS[level - 1];
  if (!lv) return null;
  const allDone = lv.objectives.every(o => o.check({ components, wires, energized, faults, lampsOn } as never));
  return (
    <div className="absolute left-3 top-20 w-72 panel p-3 z-20 pointer-events-auto">
      <div className="font-bold text-accent mb-2 flex items-center gap-2">
        <Briefcase className="w-4 h-4" /> JOB OBJECTIVES
      </div>
      <ul className="space-y-1 text-sm">
        {lv.objectives.map(o => {
          const done = o.check({ components, wires, energized, faults, lampsOn } as never);
          return (
            <li key={o.id} className="flex items-start gap-2">
              {done ? <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5" /> : <Circle className="w-4 h-4 text-gray-500 mt-0.5" />}
              <span className={done ? 'line-through text-gray-500' : ''}>{o.text}</span>
            </li>
          );
        })}
      </ul>
      <button
        className={`btn w-full mt-3 text-sm ${allDone ? 'btn-good' : ''}`}
        onClick={completeLevel}
        disabled={!allDone || won}
      >
        {won ? '✓ Completed' : <><Play className="inline w-4 h-4 mr-1" /> Complete Level</>}
      </button>
    </div>
  );
}
