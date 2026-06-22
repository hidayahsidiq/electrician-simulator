import { useGame } from '@/store/useGame';

export function Room() {
  const W = 8, D = 8, H = 3.2;
  const walls = [
    { pos: [0, H / 2, -D / 2] as [number, number, number], rot: [0, 0, 0] as [number, number, number], size: [W, H] as [number, number] },
    { pos: [0, H / 2, D / 2] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number], size: [W, H] as [number, number] },
    { pos: [-W / 2, H / 2, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], size: [D, H] as [number, number] },
    { pos: [W / 2, H / 2, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number], size: [D, H] as [number, number] },
  ];
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={0x2d3748} roughness={0.8} />
      </mesh>
      {/* Walls */}
      {walls.map((w, i) => (
        <mesh key={i} position={w.pos} rotation={w.rot} receiveShadow>
          <planeGeometry args={w.size} />
          <meshStandardMaterial color={0xe5e7eb} roughness={0.9} side={2} />
        </mesh>
      ))}
      {/* Ceiling */}
      <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={0xf3f4f6} roughness={0.9} side={2} />
      </mesh>
      {/* Decorative conduit strips (visual realism) */}
      <mesh position={[-3.85, 2.0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[D, 0.05, 0.05]} />
        <meshStandardMaterial color={0x6b7280} />
      </mesh>
    </group>
  );
}
