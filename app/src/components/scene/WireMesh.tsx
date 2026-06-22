import { useMemo } from 'react';
import * as THREE from 'three';
import type { Wire } from '@/types';
import { useGame } from '@/store/useGame';

interface Props { wire: Wire }

export function WireMesh({ wire }: Props) {
  const components = useGame(s => s.components);
  const pointA = useMemo(() => endpoint(wire.fromId, wire.fromType, components), [wire, components]);
  const pointB = useMemo(() => endpoint(wire.toId, wire.toType, components), [wire, components]);
  const tubeGeo = useMemo(() => {
    if (!pointA || !pointB) return null;
    const curve = new THREE.LineCurve3(pointA, pointB);
    return new THREE.TubeGeometry(curve, 1, 0.015, 6, false);
  }, [pointA, pointB]);

  if (!tubeGeo || !pointA || !pointB) return null;

  return (
    <mesh geometry={tubeGeo}>
      <meshStandardMaterial
        color={wire.color}
        emissive={wire.color}
        emissiveIntensity={0.25}
        roughness={0.4}
        metalness={0.3}
      />
    </mesh>
  );
}

function endpoint(id: string, type: string, components: ReturnType<typeof useGame.getState>['components']) {
  if (id === 'source') return new THREE.Vector3(-3.6, 1.5, -3.6);
  const c = components.find(x => x.id === id);
  if (!c) return null;
  const offsets: Record<string, [number, number, number]> = {
    L: [-0.1, -0.15, 0.1],
    N: [0, -0.15, 0.1],
    PE: [0.1, -0.15, 0.1],
    out: [0, 0, 0.1],
  };
  const o = offsets[type] || [0, 0, 0.1];
  return new THREE.Vector3(c.x + o[0], c.y + o[1], c.z + o[2]);
}
