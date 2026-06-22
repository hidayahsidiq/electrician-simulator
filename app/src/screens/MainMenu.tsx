import { motion } from 'framer-motion';
import { useGame } from '@/store/useGame';
import { LEVELS } from '@/data';
import { Zap, Briefcase, Info, Star, Wrench, ShieldCheck, BookOpen } from 'lucide-react';

export function MainMenu() {
  const { screen, money, xp, completedLevels, setScreen } = useGame();
  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at center, #1a2332 0%, #0b0f14 70%)' }}
    >
      <div className="absolute inset-0 hazard-bg opacity-5" />
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 text-center max-w-3xl"
      >
        <motion.div
          className="flex items-center justify-center mb-4"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Zap className="w-24 h-24 text-accent drop-shadow-[0_0_18px_rgba(255,182,39,0.7)]" strokeWidth={1.5} />
        </motion.div>
        <h1
          className="text-5xl md:text-7xl font-black tracking-tight mb-2 text-balance"
          style={{ background: 'linear-gradient(180deg, #ffb627 0%, #ff7a00 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
        >
          ELECTRICIAN SIMULATOR
        </h1>
        <p className="text-gray-400 text-lg mb-8">Learn • Wire • Energize — Real electrical engineering training in your browser</p>
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <button className="btn btn-primary text-lg px-8 py-3 glow-yellow" onClick={() => setScreen('levelSelect')}>
            ▶ START TRAINING
          </button>
          <button className="btn text-lg px-8 py-3" onClick={() => setScreen('career')}>
            <Briefcase className="inline w-5 h-5 mr-1" /> CAREER MODE
          </button>
          <button className="btn text-lg px-8 py-3" onClick={() => setScreen('credits')}>
            <Info className="inline w-5 h-5 mr-1" /> ABOUT
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <Feature icon={<Zap className="text-accent" />} title={`${LEVELS.length} Levels`} subtitle="Basic → Master" />
          <Feature icon={<Wrench className="text-accent" />} title="5 Tools" subtitle="Multimeter & more" />
          <Feature icon={<ShieldCheck className="text-accent" />} title="PLN Mode 🇮🇩" subtitle="PUIL/SPLN standards" />
          <Feature icon={<BookOpen className="text-accent" />} title="Educational" subtitle="Theory & safety" />
        </div>
        <div className="mt-8 text-gray-500 text-xs">
          💰 Rp {money.toLocaleString('id-ID')} • {xp} XP • Completed: {completedLevels.length}/{LEVELS.length}
        </div>
      </motion.div>
    </div>
  );
}

function Feature({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="panel p-3">
      <div className="font-bold text-accent flex items-center gap-1">{icon} {title}</div>
      <div className="text-gray-400 text-xs">{subtitle}</div>
    </div>
  );
}
