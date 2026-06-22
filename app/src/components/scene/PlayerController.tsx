import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '@/store/useGame';
export function PlayerController() {
  const cameraMode = useGame(s => s.cameraMode);
  const selectedComponent = useGame(s => s.selectedComponent);
  const placeComponent = useGame(s => s.placeComponent);
  const { camera, gl, scene } = useThree();

  const player = useRef({
    pos: new THREE.Vector3(0, 1.6, 6),
    yaw: 0,
    pitch: 0,
  });
  const freeCam = useRef({ yaw: 0.6, dist: 8 });
  const keys = useRef<Record<string, boolean>>({});
  const mouse = useRef({ dx: 0, dy: 0 });
  const lastInteract = useRef(0);

  // initial camera position
  useEffect(() => {
    camera.position.set(0, 1.6, 6);
    camera.lookAt(0, 1.5, 0);
  }, [camera]);

  // Keyboard
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if (k === 'tab') { e.preventDefault(); cycleCamera(); }
      if (k === 'escape') {
        if (document.pointerLockElement) document.exitPointerLock();
      }
      if (k === 'r' && selectedComponent) {
        // rotation handled via UI/store
      }
    };
    const onUp = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    const cycleCamera = () => {
      const modes = ['first', 'third', 'free'] as const;
      const i = modes.indexOf(useGame.getState().cameraMode);
      useGame.getState().setCameraMode(modes[(i + 1) % 3]);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [selectedComponent]);

  // Mouse look
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement === gl.domElement) {
        player.current.yaw -= e.movementX * 0.002;
        player.current.pitch -= e.movementY * 0.002;
        player.current.pitch = Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, player.current.pitch));
      } else {
        freeCam.current.yaw -= e.movementX * 0.003;
      }
    };
    document.addEventListener('mousemove', onMove);
    return () => document.removeEventListener('mousemove', onMove);
  }, [gl]);

  // Click to lock + place
  useEffect(() => {
    const dom = gl.domElement;
    const onClick = (e: MouseEvent) => {
      // Place a component if one is armed
      const armed = useGame.getState().selectedComponent;
      if (armed) {
        const ndc = new THREE.Vector2(0, 0);
        const ray = new THREE.Raycaster();
        ray.setFromCamera(ndc, camera);
        const hits = ray.intersectObjects(scene.children, true);
        // Find first mesh with position
        const wall = hits.find(h => h.object instanceof THREE.Mesh);
        if (wall) {
          const p = wall.point;
          placeComponent({ x: p.x, y: p.y, z: p.z, kind: armed });
        }
        return;
      }
      if (document.pointerLockElement !== dom) {
        dom.requestPointerLock?.();
      }
    };
    dom.addEventListener('click', onClick);
    return () => dom.removeEventListener('click', onClick);
  }, [gl, camera, scene, placeComponent]);

  useFrame((_, dt) => {
    if (cameraMode === 'free') {
      freeCam.current.yaw += (keys.current['arrowleft'] ? -1 : 0) * dt * 0.6;
      freeCam.current.yaw -= (keys.current['arrowright'] ? -1 : 0) * dt * 0.6;
      const r = freeCam.current.dist;
      const cam = camera;
      cam.position.set(r * Math.cos(freeCam.current.yaw), 4, r * Math.sin(freeCam.current.yaw));
      cam.lookAt(0, 1.5, 0);
      return;
    }
    const speed = 3.5;
    const forward = new THREE.Vector3(-Math.sin(player.current.yaw), 0, -Math.cos(player.current.yaw));
    const right = new THREE.Vector3(Math.cos(player.current.yaw), 0, -Math.sin(player.current.yaw));
    let dx = 0, dz = 0;
    if (keys.current['w']) dz += 1;
    if (keys.current['s']) dz -= 1;
    if (keys.current['a']) dx -= 1;
    if (keys.current['d']) dx += 1;
    const move = new THREE.Vector3();
    move.addScaledVector(forward, dz).addScaledVector(right, dx);
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed * dt);
      player.current.pos.add(move);
    }
    if (keys.current[' ']) player.current.pos.y += speed * dt;
    if (keys.current['q']) player.current.pos.y -= speed * dt;
    player.current.pos.y = Math.max(0.4, Math.min(3.0, player.current.pos.y));
    player.current.pos.x = Math.max(-3.8, Math.min(3.8, player.current.pos.x));
    player.current.pos.z = Math.max(-3.8, Math.min(3.8, player.current.pos.z));

    if (cameraMode === 'first') {
      camera.position.copy(player.current.pos);
      const dir = new THREE.Vector3(
        -Math.sin(player.current.yaw) * Math.cos(player.current.pitch),
        Math.sin(player.current.pitch),
        -Math.cos(player.current.yaw) * Math.cos(player.current.pitch)
      );
      camera.lookAt(player.current.pos.clone().add(dir));
    } else {
      const back = new THREE.Vector3(Math.sin(player.current.yaw), 0.4, Math.cos(player.current.yaw)).multiplyScalar(3.5);
      camera.position.copy(player.current.pos).add(back);
      const dir = new THREE.Vector3(
        -Math.sin(player.current.yaw) * Math.cos(player.current.pitch),
        Math.sin(player.current.pitch),
        -Math.cos(player.current.yaw) * Math.cos(player.current.pitch)
      );
      camera.lookAt(player.current.pos.clone().add(dir));
    }
  });

  return null;
}
