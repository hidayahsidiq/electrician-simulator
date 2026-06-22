import { ChevronLeft } from 'lucide-react';
import { useGame } from '@/store/useGame';

export function Credits() {
  const { setScreen } = useGame();
  return (
    <div className="min-h-screen p-6 overflow-y-auto scrollbar" style={{ background: 'radial-gradient(ellipse at top, #1a2332 0%, #0b0f14 70%)' }}>
      <div className="max-w-3xl mx-auto">
        <button className="btn mb-4" onClick={() => setScreen('menu')}>
          <ChevronLeft className="inline w-4 h-4" /> Back
        </button>
        <h2 className="text-3xl font-bold mb-4 text-accent">About / Credits</h2>
        <div className="panel p-5 space-y-3 text-gray-300">
          <p>
            <b>Electrician Simulator</b> is a browser-based 3D training & simulation game that teaches real residential
            electrical installation, distribution panel wiring, PLN (Indonesian) metering standards, and fault diagnosis
            using accurate Ohm's & Kirchhoff's Law physics.
          </p>
          <p>
            <b>Engine:</b> Vite + React 19 + TypeScript, Three.js via React Three Fiber, Zustand for state, Tailwind CSS
            for styling, Framer Motion for UI animations.
          </p>
          <p>
            <b>Standards referenced:</b> PUIL 2011 (Indonesia), SPLN, IEC 60364, NEC.
          </p>
          <p>
            <b>Educational topics:</b> Ohm's Law (V=IR), Power (P=VI), Kirchhoff's Laws, MCB/RCCB operation, short
            circuit, ground fault, RCD tripping, voltage drop, cable sizing, TN-C-S grounding, single-phase 220V /
            three-phase 380V, PLN meter installation sequence (Utility → Meter → MCB → Loads), standard wire colors
            (L=Red/Brown/Black, N=Blue, PE=Green-Yellow).
          </p>
          <p>
            <b>Controls:</b> WASD to move, Mouse to look, E to interact, R to rotate, Tab to switch camera, Esc to
            cancel/pause, F1 for theory help.
          </p>
          <div className="text-accent font-bold">
            ⚠ Safety Notice: This is a simulation for educational purposes. Always consult a licensed electrician and
            follow local regulations for real installations.
          </div>
        </div>
      </div>
    </div>
  );
}
