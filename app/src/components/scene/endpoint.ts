import * as THREE from 'three';
import type { PlacedComponent } from '@/types';

const OFFSETS: Record<string, [number, number, number]> = {
  L: [-0.1, -0.15, 0.1],
  N: [0, -0.15, 0.1],
  PE: [0.1, -0.15, 0.1],
  out: [0, 0, 0.1],
};

export function endpoint(id: string, type: string, components: PlacedComponent[]): THREE.Vector3 | null {
  if (id === 'source') return new THREE.Vector3(-3.6, 1.5, -3.6);
  const c = components.find(x => x.id === id);
  if (!c) return null;
  const o = OFFSETS[type] || [0, 0, 0.1];
  return new THREE.Vector3(c.x + o[0], c.y + o[1], c.z + o[2]);
}
