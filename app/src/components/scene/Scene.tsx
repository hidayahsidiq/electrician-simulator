import { Canvas } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import { useEffect } from 'react';
import { useGame } from '@/store/useGame';
import { Room } from './Room';
import { PlacedComp } from './PlacedComp';
import { WireMesh } from './WireMesh';
import { CurrentFlow } from './CurrentFlow';
import { PlayerController } from './PlayerController';

export function Scene() {
  const components = useGame(s => s.components);
  const wires = useGame(s => s.showWires ? s.wires : []);
  const showCurrentFlow = useGame(s => s.showCurrentFlow);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        useGame.getState().setEducation({
          title: '📖 Quick Guide',
          body: `🎮 Controls\n• WASD — Move, Space/Q — Up/Down\n• Mouse — Look (click canvas to lock)\n• E — Interact\n• R — Rotate last placed\n• Tab — Switch camera (1st / 3rd / Free)\n• Esc — Cancel / unlock\n\n🔧 Workflow\n1. Pick a component from the bottom tray (it arms in your cursor)\n2. Click on a wall/floor to place it\n3. Click two terminals (L/N/PE) on any two components to draw a wire\n4. Press ⚡ ENERGIZE to power up the circuit\n\n🇮🇩 Wire colors: L=Red • N=Blue • PE=Green-Yellow (PUIL)`,
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Canvas shadows camera={{ position: [0, 1.6, 6], fov: 70 }} className="absolute inset-0">
      <color attach="background" args={['#0b0f14']} />
      <fog attach="fog" args={['#0b0f14', 15, 60]} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[8, 14, 6]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />
      <hemisphereLight color={0x88aaff} groundColor={0x222233} intensity={0.3} />

      <Grid
        position={[0, 0.001, 0]}
        args={[60, 60]}
        cellColor="#374151"
        sectionColor="#1f2937"
        sectionThickness={1}
        cellThickness={0.5}
        fadeDistance={40}
        fadeStrength={1.5}
        infiniteGrid={false}
      />

      <Room />
      {components.map(c => (
        <PlacedComp key={c.id} comp={c} />
      ))}
      {wires.map(w => (
        <WireMesh key={w.id} wire={w} />
      ))}
      {showCurrentFlow && <CurrentFlow />}

      <PlayerController />
    </Canvas>
  );
}
