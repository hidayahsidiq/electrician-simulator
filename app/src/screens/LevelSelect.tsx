import { motion } from 'framer-motion';
import { ChevronLeft, Lock, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { useGame } from '@/store/useGame';
import { LEVELS } from '@/data';
import { formatIDR } from '@/lib/idb';

export function LevelSelect() {
  const { money, xp, completedLevels, setScreen, startLevel } = useGame();

  return (
    <div className="min-h-screen p-6 overflow-y-auto scrollbar" style={{ background: 'radial-gradient(ellipse at top, #1a2332 0%, #0b0f14 70%)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button className="btn" onClick={() => setScreen('menu')}>
            <ChevronLeft className="inline w-4 h-4" /> Back
          </button>
          <h2 className="text-3xl font-bold text-accent">TRAINING MISSIONS</h2>
          <div className="text-sm text-gray-400">💰 {formatIDR(money)} • {xp} XP</div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {LEVELS.map((lv, i) => {
            const prevDone = i === 0 || completedLevels.includes(LEVELS[i - 1].id);
            const done = completedLevels.includes(lv.id);
            return (
              <motion.div
                key={lv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`panel p-5 ${done ? 'border-green-600' : ''}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-xs text-accent font-bold">
                      LEVEL {lv.id} • {lv.difficulty.toUpperCase()}
                    </div>
                    <div className="text-xl font-bold flex items-center gap-2">
                      {lv.name}
                      {lv.pln && <span className="text-xs px-2 py-0.5 bg-red-600 text-white rounded">PLN 🇮🇩</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-accent font-bold">+{formatIDR(lv.reward)}</div>
                    {done && (
                      <div className="text-green-400 text-xs flex items-center justify-end gap-1">
                        <CheckCircle2 className="w-3 h-3" /> COMPLETED
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm text-gray-300 mb-3">{lv.desc}</p>
                <ul className="text-xs text-gray-400 space-y-1 mb-3">
                  {lv.objectives.slice(0, 3).map(o => (
                    <li key={o.id}>• {o.text}</li>
                  ))}
                </ul>
                {!prevDone ? (
                  <button className="btn w-full" disabled>
                    <Lock className="inline w-4 h-4 mr-1" /> Complete previous level
                  </button>
                ) : (
                  <button
                    className={`btn w-full ${done ? '' : 'btn-primary'}`}
                    onClick={() => startLevel(lv.id)}
                  >
                    {done ? <><RotateCcw className="inline w-4 h-4 mr-1" /> Replay</> : <><Play className="inline w-4 h-4 mr-1" /> Start Level</>} →
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
