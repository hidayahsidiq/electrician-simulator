import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '@/store/useGame';
import { endpoint } from './endpoint';

export function CurrentFlow() {
  const groupRef = useRef<THREE.Group>(null);
  const wires = useGame(s => s.wires);
  const components = useGame(s => s.components);
  const energized = useGame(s => s.energized);
  const faults = useGame(s => s.faults.length);
  const showCurrentFlow = useGame(s => s.showCurrentFlow);

  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g) return;
    let i = 0;
    g.children.forEach(child => {
      const m = child as THREE.Mesh;
      const ud = m.userData as { a: THREE.Vector3; b: THREE.Vector3; t: number };
      ud.t = (ud.t + dt * 0.8) % 1;
      m.position.lerpVectors(ud.a, ud.b, ud.t);
      i++;
    });
  });

  if (!showCurrentFlow || !energized || faults > 0) return null;

  return (
    <group ref={groupRef}>
      {wires.filter(w => w.type === 'L').map(w => {
        const a = endpoint(w.fromId, w.fromType, components);
        const b = endpoint(w.toId, w.toType, components);
        if (!a || !b) return null;
        return (
          <mesh key={w.id} userData={{ a, b, t: Math.random() }} position={a}>
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial color={0xfbbf24} emissive={0xfbbf24} emissiveIntensity={3} />
          </mesh>
        );
      })}
    </group>
  );
}
