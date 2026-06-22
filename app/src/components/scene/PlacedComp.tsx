import type { PlacedComponent } from '@/types';
import { useGame } from '@/store/useGame';

interface Props {
  comp: PlacedComponent;
}

export function PlacedComp({ comp }: Props) {
  const lampsOn = useGame(s => s.lampsOn);
  const energized = useGame(s => s.energized);
  const faultsCount = useGame(s => s.faults.length);
  const lit = energized && lampsOn > 0 && faultsCount === 0;

  return (
    <group position={[comp.x, comp.y, comp.z]} rotation={[0, comp.rot || 0, 0]}>
      <Body kind={comp.kind} lit={lit} energized={energized} faults={faultsCount} />
      <Terminals compId={comp.id} energized={energized} faults={faultsCount} />
    </group>
  );
}

function Body({ kind, lit, energized, faults }: { kind: PlacedComponent['kind']; lit: boolean; energized: boolean; faults: number }) {
  if (kind === 'source') {
    return (
      <>
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.7, 0.3]} />
          <meshStandardMaterial color={0x111827} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.2, 0.16]}>
          <sphereGeometry args={[0.05, 12, 8]} />
          <meshStandardMaterial color={0x22c55e} emissive={energized ? 0x22c55e : 0x000000} emissiveIntensity={energized ? 2 : 0} />
        </mesh>
      </>
    );
  }
  if (kind === 'meter') {
    return (
      <>
        <mesh castShadow>
          <boxGeometry args={[0.4, 0.5, 0.2]} />
          <meshStandardMaterial color={0x4b5563} metalness={0.4} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.05, 0.11]}>
          <planeGeometry args={[0.3, 0.2]} />
          <meshStandardMaterial color={0x000000} emissive={energized ? 0x22c55e : 0x000000} emissiveIntensity={energized ? 1.5 : 0} />
        </mesh>
      </>
    );
  }
  if (kind === 'mainMcb' || kind === 'branchMcb') {
    const tripped = energized && faults > 0;
    return (
      <>
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.8, 0.15]} />
          <meshStandardMaterial color={0x1f2937} metalness={0.3} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.3, 0.075]}>
          <boxGeometry args={[0.4, 0.06, 0.04]} />
          <meshStandardMaterial color={tripped ? 0xef4444 : 0x22c55e} />
        </mesh>
      </>
    );
  }
  if (kind === 'rccb') {
    return (
      <>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.8, 0.15]} />
          <meshStandardMaterial color={0x1f2937} metalness={0.3} roughness={0.6} />
        </mesh>
        <mesh position={[0.2, -0.1, 0.08]}>
          <circleGeometry args={[0.04, 16]} />
          <meshStandardMaterial color={0xfbbf24} />
        </mesh>
      </>
    );
  }
  if (kind === 'lamp' || kind === 'led') {
    return (
      <>
        <mesh castShadow>
          <sphereGeometry args={[0.18, 16, 12]} />
          <meshStandardMaterial color={0xfff7ed} emissive={lit ? 0xfbbf24 : 0x000000} emissiveIntensity={lit ? 1.8 : 0} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.05, 12]} />
          <meshStandardMaterial color={0x6b7280} metalness={0.7} roughness={0.4} />
        </mesh>
      </>
    );
  }
  if (kind === 'outlet') {
    return (
      <>
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.22, 0.05]} />
          <meshStandardMaterial color={0xffffff} roughness={0.5} />
        </mesh>
        <mesh position={[-0.04, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.06, 8]} />
          <meshStandardMaterial color={0x000000} />
        </mesh>
        <mesh position={[0.04, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.06, 8]} />
          <meshStandardMaterial color={0x000000} />
        </mesh>
      </>
    );
  }
  if (kind === 'switch' || kind === 'twoWay') {
    return (
      <>
        <mesh castShadow>
          <boxGeometry args={[0.15, 0.15, 0.05]} />
          <meshStandardMaterial color={0xffffff} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[0.08, 0.08, 0.03]} />
          <meshStandardMaterial color={0x1f2937} />
        </mesh>
      </>
    );
  }
  if (kind === 'junction') {
    return (
      <>
        <mesh castShadow>
          <boxGeometry args={[0.2, 0.2, 0.08]} />
          <meshStandardMaterial color={0x1f2937} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.21, 0.21, 0.02]} />
          <meshStandardMaterial color={0x374151} />
        </mesh>
      </>
    );
  }
  if (kind === 'fuse') {
    return (
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.2, 8]} />
        <meshStandardMaterial color={0x9ca3af} metalness={0.8} transparent opacity={0.6} />
      </mesh>
    );
  }
  if (kind === 'nBar') {
    return (
      <mesh castShadow>
        <boxGeometry args={[0.4, 0.1, 0.05]} />
        <meshStandardMaterial color={0x3b82f6} metalness={0.6} roughness={0.3} />
      </mesh>
    );
  }
  if (kind === 'gBar') {
    return (
      <mesh castShadow>
        <boxGeometry args={[0.4, 0.1, 0.05]} />
        <meshStandardMaterial color={0x84cc16} metalness={0.6} roughness={0.3} />
      </mesh>
    );
  }
  if (kind === 'ground') {
    return (
      <mesh castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
        <meshStandardMaterial color={0x9ca3af} metalness={0.9} roughness={0.3} />
      </mesh>
    );
  }
  return (
    <mesh castShadow>
      <boxGeometry args={[0.3, 0.3, 0.3]} />
      <meshStandardMaterial color={0x9ca3af} />
    </mesh>
  );
}

function Terminals({ compId, energized, faults }: { compId: string; energized: boolean; faults: number }) {
  const completeWire = useGame(s => s.completeWire);
  const pending = useGame(s => s.pendingWireFrom);
  const termTypes: ('L' | 'N' | 'PE')[] = ['L', 'N', 'PE'];
  return (
    <>
      {termTypes.map((t, i) => {
        const x = -0.1 + i * 0.1;
        const y = -0.15;
        const z = 0.1;
        const color = t === 'L' ? '#ef4444' : t === 'N' ? '#3b82f6' : '#84cc16';
        const live = t === 'L' && energized && faults === 0;
        const isPending = pending?.compId === compId && pending?.type === t;
        return (
          <mesh
            key={t}
            position={[x, y, z]}
            onClick={(e) => {
              e.stopPropagation();
              completeWire(compId, t);
            }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = 'default'; }}
          >
            <sphereGeometry args={[isPending ? 0.04 : 0.028, 12, 8]} />
            <meshStandardMaterial
              color={color}
              emissive={live ? 0xef4444 : 0x000000}
              emissiveIntensity={live ? 0.6 : 0}
            />
          </mesh>
        );
      })}
    </>
  );
}
