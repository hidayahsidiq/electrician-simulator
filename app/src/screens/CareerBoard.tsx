import { ChevronLeft } from 'lucide-react';
import { useGame } from '@/store/useGame';
import { JOBS } from '@/data';
import { formatIDR } from '@/lib/idb';

export function CareerBoard() {
  const { money, xp, setScreen, acceptJob } = useGame();
  return (
    <div className="min-h-screen p-6 overflow-y-auto scrollbar" style={{ background: 'radial-gradient(ellipse at top, #1a2332 0%, #0b0f14 70%)' }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button className="btn" onClick={() => setScreen('menu')}>
            <ChevronLeft className="inline w-4 h-4" /> Back
          </button>
          <h2 className="text-3xl font-bold text-accent">💼 CAREER BOARD</h2>
          <div className="text-sm text-gray-400">💰 {formatIDR(money)} • {xp} XP</div>
        </div>
        <div className="space-y-3">
          {JOBS.map(j => (
            <div key={j.id} className="panel p-4 flex justify-between items-center">
              <div className="flex-1">
                <div className="font-bold">{j.title}</div>
                <div className="text-sm text-gray-400">{j.desc}</div>
                <div className="text-xs text-accent mt-1">Requires Level {j.level} competence</div>
              </div>
              <div className="text-right ml-4">
                <div className="text-green-400 font-bold">+{formatIDR(j.pay)}</div>
                <button className="btn btn-primary text-sm mt-1" onClick={() => acceptJob(j)}>
                  Accept
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
