import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  ContactShadows,
  Html,
  RoundedBox,
  Environment,
  Lightformer,
} from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { STATIONS, StationId, ROOM_IMAGES, COMPETITIONS } from '../data/portfolioData';
import {
  createWoodFloorTextures,
  createWalnutTextures,
  createPlasterBumpTexture,
  createRugTextures,
  createCorkTextures,
  createPcbTexture,
  createSolarCellTexture,
  createScreenTexture,
  createCertificatePlaqueTexture,
  createWindowViewTexture,
  createWoolFeltTexture,
  createHologramCommsTexture,
  createWebsiteMonitorTexture,
} from '../utils/proceduralTextures';

export type CameraMode = 'fpv' | 'orbit';

interface StudioRoom3DProps {
  activeStation: StationId;
  onSelectStation: (station: StationId) => void;
  onSelectAward?: (awardId: string) => void;
  onOpenWebsite: () => void;
  isNight: boolean;
  showHotspots: boolean;
  cameraMode: CameraMode;
}

// Frame-rate independent exponential damping for silky-smooth inertia
function expDamp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Tries loading one or more base image URLs across .png, .jpg, .jpeg, .webp.
 * Falls back cleanly to `fallback` if none exist yet.
 */
function useMultiImageTexture(
  urls: string[],
  fallback: THREE.Texture | null
): THREE.Texture | null {
  const key = urls.join('|');
  const [tex, setTex] = useState<THREE.Texture | null>(fallback);

  useEffect(() => {
    let active = true;
    const candidates: string[] = [];
    for (const url of urls) {
      if (!url) continue;
      const base = url.replace(/\.(jpg|jpeg|png|webp)$/i, '');
      candidates.push(`${base}.png`, `${base}.jpg`, `${base}.jpeg`, `${base}.webp`);
    }

    const loader = new THREE.TextureLoader();
    const tryIndex = (idx: number) => {
      if (!active) return;
      if (idx >= candidates.length) {
        setTex(fallback);
        return;
      }
      loader.load(
        candidates[idx],
        (loaded) => {
          if (!active) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.anisotropy = 8;
          loaded.needsUpdate = true;
          setTex(loaded);
        },
        undefined,
        () => tryIndex(idx + 1)
      );
    };

    tryIndex(0);
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, fallback]);

  return tex;
}

function getYawPitch(from: THREE.Vector3, to: THREE.Vector3) {
  const dir = new THREE.Vector3().subVectors(to, from).normalize();
  const yaw = Math.atan2(-dir.x, -dir.z);
  const pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.95, 0.95));
  return { yaw, pitch };
}

// Silky-smooth First-Person POV controller with walking momentum + scroll lens zoom
function FirstPersonRig({ activeStation }: { activeStation: StationId }) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });

  const initialFrom = new THREE.Vector3(...STATIONS.overview.cameraPos);
  const initialTo = new THREE.Vector3(...STATIONS.overview.targetPos);
  const initAngles = getYawPitch(initialFrom, initialTo);

  const yaw = useRef(initAngles.yaw);
  const pitch = useRef(initAngles.pitch);
  const targetYaw = useRef(initAngles.yaw);
  const targetPitch = useRef(initAngles.pitch);

  const pos = useRef(initialFrom.clone());
  const targetPos = useRef(initialFrom.clone());
  const velocity = useRef(new THREE.Vector3());
  const targetFov = useRef(58);
  const isAutoWalking = useRef(false);
  const bobPhase = useRef(0);
  const bobWeight = useRef(0);

  useEffect(() => {
    const cfg = STATIONS[activeStation];
    const dest = new THREE.Vector3(...cfg.cameraPos);
    const look = new THREE.Vector3(...cfg.targetPos);
    const angles = getYawPitch(dest, look);

    targetPos.current.copy(dest);
    let diff = angles.yaw - yaw.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    targetYaw.current = yaw.current + diff;
    targetPitch.current = angles.pitch;
    targetFov.current =
      activeStation === 'overview'
        ? 58
        : activeStation === 'computer'
          ? 43
          : activeStation === 'competitions'
            ? 50
            : 54;
    isAutoWalking.current = true;
  }, [activeStation]);

  const lockedRef = useRef(false);
  useEffect(() => {
    lockedRef.current = activeStation === 'computer';
  }, [activeStation]);

  useEffect(() => {
    const dom = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (lockedRef.current) return;
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      keys.current[e.code] = true;
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          e.code
        )
      ) {
        isAutoWalking.current = false;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (lockedRef.current || e.button !== 0) return;
      isDragging.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (lockedRef.current || !isDragging.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        isAutoWalking.current = false;
      }

      const sensitivity = 0.0032;
      targetYaw.current -= dx * sensitivity;
      targetPitch.current = THREE.MathUtils.clamp(
        targetPitch.current - dy * sensitivity,
        -Math.PI / 2.7,
        Math.PI / 2.7
      );
    };

    const onPointerUp = () => {
      isDragging.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (lockedRef.current) return;
      e.preventDefault();
      targetFov.current = THREE.MathUtils.clamp(targetFov.current + e.deltaY * 0.025, 34, 68);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Smooth look inertia
    yaw.current = expDamp(yaw.current, targetYaw.current, 11, dt);
    pitch.current = expDamp(pitch.current, targetPitch.current, 11, dt);

    // Smooth FOV lens zoom
    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - targetFov.current) > 0.05) {
      persp.fov = expDamp(persp.fov, targetFov.current, 8, dt);
      persp.updateProjectionMatrix();
    }

    if (isAutoWalking.current) {
      const f = 1 - Math.exp(-4.8 * dt);
      pos.current.lerp(targetPos.current, f);
      velocity.current.set(0, 0, 0);
      bobWeight.current = expDamp(bobWeight.current, 0, 8, dt);

      if (
        pos.current.distanceTo(targetPos.current) < 0.015 &&
        Math.abs(yaw.current - targetYaw.current) < 0.008
      ) {
        isAutoWalking.current = false;
      }
    } else {
      // Smooth velocity-based walking with acceleration & friction inertia
      const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
      const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
      const input = new THREE.Vector3();

      if (keys.current['KeyW'] || keys.current['ArrowUp']) input.add(forward);
      if (keys.current['KeyS'] || keys.current['ArrowDown']) input.sub(forward);
      if (keys.current['KeyD'] || keys.current['ArrowRight']) input.add(right);
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) input.sub(right);

      const desiredVel =
        input.lengthSq() > 0 ? input.normalize().multiplyScalar(2.4) : new THREE.Vector3();
      const accel = input.lengthSq() > 0 ? 10 : 8;
      velocity.current.x = expDamp(velocity.current.x, desiredVel.x, accel, dt);
      velocity.current.z = expDamp(velocity.current.z, desiredVel.z, accel, dt);

      const speed = Math.hypot(velocity.current.x, velocity.current.z);
      if (speed > 0.01) {
        pos.current.x = THREE.MathUtils.clamp(pos.current.x + velocity.current.x * dt, -2.55, 1.25);
        pos.current.z = THREE.MathUtils.clamp(pos.current.z + velocity.current.z * dt, -0.78, 2.55);
        pos.current.y = expDamp(pos.current.y, 1.65, 6, dt);
        bobPhase.current += dt * (4.5 + speed * 2.2);
        bobWeight.current = expDamp(bobWeight.current, Math.min(1, speed / 2.2), 10, dt);
      } else {
        bobWeight.current = expDamp(bobWeight.current, 0, 8, dt);
      }
    }

    const headBob = Math.sin(bobPhase.current) * 0.022 * bobWeight.current;
    camera.position.set(pos.current.x, pos.current.y + headBob, pos.current.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;
  });

  return null;
}

// Smooth Orbit Rig (when user toggles Free Orbit mode)
function SmoothOrbitRig({ activeStation }: { activeStation: StationId }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(2.2, 2.45, 2.35));
  const desiredTarget = useRef(new THREE.Vector3(0, 1.35, -0.4));

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = 52;
    persp.updateProjectionMatrix();

    if (activeStation === 'overview') {
      desiredPos.current.set(1.65, 2.35, 2.55);
      desiredTarget.current.set(-0.2, 1.35, -0.7);
    } else {
      const cfg = STATIONS[activeStation];
      desiredPos.current.set(...cfg.cameraPos);
      desiredTarget.current.set(...cfg.targetPos);
    }
    isTransitioning.current = true;
  }, [activeStation, camera]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (isTransitioning.current) {
      const f = 1 - Math.exp(-4.5 * Math.min(delta, 0.05));
      camera.position.lerp(desiredPos.current, f);
      controlsRef.current.target.lerp(desiredTarget.current, f);
      controlsRef.current.update();
      if (
        camera.position.distanceTo(desiredPos.current) < 0.02 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.02
      ) {
        isTransitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      minDistance={1.4}
      maxDistance={4.8}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.06}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

// Helper for realistic curved braided cables using TubeGeometry
function CurvedCable({
  points,
  radius = 0.008,
  color = '#18181b',
}: {
  points: [number, number, number][];
  radius?: number;
  color?: string;
}) {
  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 24, radius, 8, false);
  }, [points, radius]);

  return (
    <mesh geometry={geom} castShadow>
      <meshStandardMaterial color={color} roughness={0.65} metalness={0.15} />
    </mesh>
  );
}

// Architectural Room Shell: Warm Oak Floor, Plaster Walls, Wood-Slat Acoustic Wall, Natural Sky Window
function ArchitecturalShell({
  isNight,
  walnutMap,
  walnutBump,
}: {
  isNight: boolean;
  walnutMap: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
}) {
  const floorTex = useMemo(() => createWoodFloorTextures(isNight), [isNight]);
  const plasterBump = useMemo(() => createPlasterBumpTexture(), []);
  const rugTex = useMemo(() => createRugTextures(isNight), [isNight]);
  const windowTex = useMemo(() => createWindowViewTexture(isNight), [isNight]);

  const wallMain = isNight ? '#1c1d22' : '#ece8e0';
  const wallSide = isNight ? '#202127' : '#f1ede6';
  const trimColor = isNight ? '#141519' : '#e2ddd4';

  // Curved organic monstera stems
  const plantStems = useMemo(() => {
    const configs = [
      { ang: 0.25, h: 0.62, lean: 0.28, s: 1.08 },
      { ang: 1.35, h: 0.56, lean: 0.34, s: 0.96 },
      { ang: 2.5, h: 0.72, lean: 0.24, s: 1.18 },
      { ang: 3.6, h: 0.5, lean: 0.36, s: 0.88 },
      { ang: 4.8, h: 0.65, lean: 0.26, s: 1.02 },
      { ang: 5.75, h: 0.46, lean: 0.38, s: 0.84 },
    ];
    return configs.map((c) => {
      const dx = Math.cos(c.ang);
      const dz = Math.sin(c.ang);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.52, 0),
        new THREE.Vector3(dx * c.lean * 0.45, 0.52 + c.h * 0.6, dz * c.lean * 0.45),
        new THREE.Vector3(dx * c.lean, 0.52 + c.h, dz * c.lean),
      ]);
      const tip = curve.getPoint(1);
      return {
        geom: new THREE.TubeGeometry(curve, 16, 0.011, 8, false),
        tip,
        ang: c.ang,
        s: c.s,
      };
    });
  }, []);

  return (
    <group>
      {/* Architectural Floor Slab */}
      <RoundedBox args={[6.8, 0.34, 6.4]} radius={0.05} position={[0, -0.17, 0]} receiveShadow>
        <meshStandardMaterial color={isNight ? '#111216' : '#d6d1c7'} roughness={0.8} />
      </RoundedBox>

      {/* Natural Oak Plank Floor */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.55, 6.15]} />
        <meshStandardMaterial
          map={floorTex.map}
          bumpMap={floorTex.bumpMap}
          bumpScale={0.016}
          roughness={0.48}
          metalness={0.03}
        />
      </mesh>

      {/* Woven Studio Area Rug */}
      <mesh position={[0.02, 0.013, 0.42]} receiveShadow>
        <cylinderGeometry args={[2.12, 2.15, 0.018, 64]} />
        <meshStandardMaterial
          map={rugTex.map}
          bumpMap={rugTex.bumpMap}
          bumpScale={0.022}
          roughness={0.95}
          color={isNight ? '#272a33' : '#e5dfd6'}
        />
      </mesh>

      {/* 4 Enclosed Matte-Plaster Walls */}
      <RoundedBox args={[6.8, 4.25, 0.28]} radius={0.03} position={[0, 1.98, -3.06]} receiveShadow>
        <meshStandardMaterial color={wallMain} bumpMap={plasterBump} bumpScale={0.007} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.28, 4.25, 6.4]} radius={0.03} position={[-3.26, 1.98, 0]} receiveShadow>
        <meshStandardMaterial color={wallSide} bumpMap={plasterBump} bumpScale={0.007} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.28, 4.25, 6.4]} radius={0.03} position={[3.26, 1.98, 0]} receiveShadow>
        <meshStandardMaterial color={wallMain} bumpMap={plasterBump} bumpScale={0.007} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[6.8, 4.25, 0.28]} radius={0.03} position={[0, 1.98, 3.06]} receiveShadow>
        <meshStandardMaterial color={wallSide} bumpMap={plasterBump} bumpScale={0.007} roughness={0.9} />
      </RoundedBox>

      {/* Baseboard Molding Trim (All 4 Walls) */}
      <mesh position={[0, 0.085, -2.91]} receiveShadow>
        <boxGeometry args={[6.5, 0.17, 0.035]} />
        <meshStandardMaterial color={trimColor} roughness={0.55} />
      </mesh>
      <mesh position={[-3.11, 0.085, 0]} receiveShadow>
        <boxGeometry args={[0.035, 0.17, 6.1]} />
        <meshStandardMaterial color={trimColor} roughness={0.55} />
      </mesh>
      <mesh position={[3.11, 0.085, 0]} receiveShadow>
        <boxGeometry args={[0.035, 0.17, 6.1]} />
        <meshStandardMaterial color={trimColor} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.085, 2.91]} receiveShadow>
        <boxGeometry args={[6.5, 0.17, 0.035]} />
        <meshStandardMaterial color={trimColor} roughness={0.55} />
      </mesh>

      {/* Architectural Walnut Acoustic Slat Feature Wall behind Desk */}
      <group position={[-0.08, 2.02, -2.89]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.5, 3.65, 0.028]} />
          <meshStandardMaterial color="#18181b" roughness={0.96} />
        </mesh>
        {Array.from({ length: 21 }).map((_, i) => (
          <mesh key={i} position={[-1.18 + i * 0.118, 0, 0.028]} castShadow receiveShadow>
            <boxGeometry args={[0.064, 3.6, 0.042]} />
            <meshStandardMaterial
              map={walnutMap}
              bumpMap={walnutBump}
              bumpScale={0.01}
              roughness={0.46}
              metalness={0.04}
            />
          </mesh>
        ))}
        {/* Subtle Warm Architectural Cove Wash (Warm White, NOT neon cyan) */}
        <mesh position={[0, 1.84, 0.02]}>
          <boxGeometry args={[2.46, 0.025, 0.024]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f5c97a"
            emissiveIntensity={isNight ? 1.5 : 0.35}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Recessed Architectural Window with Real Exterior Sky/Foliage View */}
      <group position={[-3.11, 2.22, -1.78]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.42, 1.98, 0.1]} />
          <meshStandardMaterial color="#27272a" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[1.28, 1.82]} />
          <meshStandardMaterial
            map={windowTex}
            emissive="#ffffff"
            emissiveMap={windowTex}
            emissiveIntensity={isNight ? 0.55 : 1.05}
          />
        </mesh>
        {/* Subtle reflective window glass */}
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[1.28, 1.82]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.12}
            roughness={0.06}
            clearcoat={1}
          />
        </mesh>
        {/* Clean Architectural Mullions */}
        <mesh position={[0, 0, 0.058]}>
          <boxGeometry args={[0.036, 1.84, 0.028]} />
          <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.18, 0.058]}>
          <boxGeometry args={[1.3, 0.036, 0.028]} />
          <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Natural Wood Venetian Blinds (Top Third) */}
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[0, 0.8 - i * 0.085, 0.072]} rotation={[0.38, 0, 0]}>
            <boxGeometry args={[1.26, 0.052, 0.008]} />
            <meshStandardMaterial color={isNight ? '#3f3f46' : '#e7e0d5'} roughness={0.55} />
          </mesh>
        ))}
        {/* Solid Walnut Window Sill */}
        <mesh position={[0, -1.02, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.56, 0.065, 0.24]} />
          <meshStandardMaterial map={walnutMap} roughness={0.44} />
        </mesh>
      </group>

      {/* Pegboard Engineering Tool Wall on Right Wall */}
      <group position={[3.09, 2.25, 0.55]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[2.15, 1.12, 0.045]} radius={0.015} castShadow>
          <meshStandardMaterial color="#27272a" metalness={0.45} roughness={0.52} />
        </RoundedBox>
        {/* Small storage cups & steel tools */}
        {[-0.78, -0.42, -0.05, 0.34, 0.72].map((x, idx) => (
          <group key={idx} position={[x, 0.12, 0.04]}>
            <mesh castShadow>
              <boxGeometry args={[0.045, 0.34 + (idx % 2) * 0.1, 0.02]} />
              <meshStandardMaterial color="#a1a1aa" metalness={0.88} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 0.12, 12]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#b45309' : '#1d4ed8'} roughness={0.45} />
            </mesh>
          </group>
        ))}
        {/* Pegboard Parts Shelf */}
        <mesh position={[0, -0.34, 0.09]} castShadow>
          <boxGeometry args={[1.65, 0.028, 0.16]} />
          <meshStandardMaterial map={walnutMap} roughness={0.45} />
        </mesh>
      </group>

      {/* Modern Studio Entrance Door behind Player */}
      <group position={[0.2, 1.22, 2.89]} rotation={[0, Math.PI, 0]}>
        <mesh>
          <boxGeometry args={[1.28, 2.48, 0.08]} />
          <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.02, 0.02]}>
          <boxGeometry args={[1.14, 2.38, 0.05]} />
          <meshStandardMaterial map={walnutMap} bumpMap={walnutBump} bumpScale={0.01} roughness={0.46} />
        </mesh>
        {/* Brushed Brass Lever Handle */}
        <mesh position={[0.42, -0.1, 0.08]}>
          <boxGeometry args={[0.16, 0.028, 0.036]} />
          <meshStandardMaterial color="#d4a353" metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* Matte Architectural Ceiling + Minimalist Track Spotlights */}
      <mesh position={[0, 4.02, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.8, 6.4]} />
        <meshStandardMaterial color={isNight ? '#15161b' : '#f4f1eb'} roughness={0.92} />
      </mesh>
      {[-1.25, 1.25].map((x, idx) => (
        <group key={idx} position={[x, 3.94, -0.25]}>
          <mesh>
            <boxGeometry args={[0.05, 0.04, 3.8]} />
            <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.35} />
          </mesh>
          {[-1.35, 0, 1.35].map((z, j) => (
            <group key={j} position={[0, -0.075, z]}>
              <mesh>
                <cylinderGeometry args={[0.048, 0.056, 0.11, 18]} />
                <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh position={[0, -0.058, 0]}>
                <circleGeometry args={[0.042, 16]} />
                <meshStandardMaterial
                  color="#fffbeb"
                  emissive="#fde68a"
                  emissiveIntensity={isNight ? 1.8 : 0.65}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Organic Terracotta/Stone Planter with Curved Stems & Veined Leaves */}
      <group position={[-2.42, 0, 2.24]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.29, 0.21, 0.56, 32]} />
          <meshStandardMaterial color={isNight ? '#3f3f46' : '#d6c8b8'} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.285, 0.022, 12, 32]} />
          <meshStandardMaterial color={isNight ? '#52525b' : '#cbbca9'} roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.035, 24]} />
          <meshStandardMaterial color="#3b2618" roughness={0.95} />
        </mesh>
        {plantStems.map((st, idx) => (
          <group key={idx}>
            <mesh geometry={st.geom} castShadow>
              <meshStandardMaterial color="#1f5132" roughness={0.65} />
            </mesh>
            <mesh
              position={[st.tip.x, st.tip.y, st.tip.z]}
              rotation={[0.45, -st.ang + Math.PI / 2, 0]}
              scale={[0.21 * st.s, 0.014, 0.3 * st.s]}
              castShadow
            >
              <sphereGeometry args={[1, 16, 10]} />
              <meshPhysicalMaterial
                color={idx % 2 === 0 ? '#275d3b' : '#2f6e46'}
                roughness={0.34}
                clearcoat={0.38}
                clearcoatRoughness={0.35}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// Individual Clickable Museum-Matted Award Frame on the 3D Wall
function AwardCertificateFrame3D({
  position,
  awardIndex,
  isNight,
  onSelectAward,
}: {
  position: [number, number, number];
  awardIndex: number;
  isNight: boolean;
  onSelectAward: (awardId: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const comp = COMPETITIONS[awardIndex];

  const fallbackCert = useMemo(
    () =>
      createCertificatePlaqueTexture({
        award: comp.award,
        event: comp.title,
        organizer: comp.organizer,
        project: comp.project,
        year: comp.year,
        accent: comp.tier === 'gold' ? '#b45309' : '#1d4ed8',
      }),
    [comp]
  );

  // Automatically shows: 1) User's scanned certificate in public/images/certificates/<id>-cert.*
  //                      2) Real stage/proof photo from PDF if no certificate scan yet
  //                      3) Crisp engraved certificate fallback
  const frameTex = useMultiImageTexture(
    [comp.certificateImage, comp.proofImage || comp.image],
    fallbackCert
  );

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelectAward(comp.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Slim Matte-Black Museum Frame */}
      <RoundedBox args={[0.74, 0.56, 0.042]} radius={0.008} castShadow>
        <meshStandardMaterial
          color="#18181b"
          metalness={0.45}
          roughness={0.38}
          emissive={hovered ? '#b45309' : '#000000'}
          emissiveIntensity={hovered ? 0.35 : 0}
        />
      </RoundedBox>
      {/* Crisp Archival White Mat Board */}
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.68, 0.5]} />
        <meshStandardMaterial color="#f8f6f0" roughness={0.85} />
      </mesh>
      {/* Award Certificate / Proof Photo */}
      <mesh position={[0, 0.015, 0.025]}>
        <planeGeometry args={[0.58, 0.39]} />
        <meshStandardMaterial
          key={frameTex ? frameTex.uuid : 'none'}
          map={frameTex}
          emissive="#ffffff"
          emissiveMap={frameTex}
          emissiveIntensity={isNight ? 0.25 : 0.04}
        />
      </mesh>
      {/* Engraved Brass Plaque Plate under Art inside Mat */}
      <mesh position={[0, -0.215, 0.025]}>
        <planeGeometry args={[0.32, 0.038]} />
        <meshStandardMaterial color="#c89d54" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Protective Museum Glass */}
      <mesh position={[0, 0, 0.029]}>
        <planeGeometry args={[0.68, 0.5]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.12}
          roughness={0.06}
          clearcoat={1}
        />
      </mesh>
    </group>
  );
}

// Sculpted LatheGeometry Classic Gold Cup Trophy + Ribboned Medal + 4 Framed Certificates Wall
function RealisticAwardsGallery({
  isActive,
  isNight,
  onSelectStation,
  onSelectAward,
  walnutMap,
}: {
  isActive: boolean;
  isNight: boolean;
  onSelectStation: () => void;
  onSelectAward: (awardId: string) => void;
  walnutMap: THREE.CanvasTexture;
}) {
  const [hovered, setHovered] = useState(false);

  // Smooth sculpted LatheGeometry profile for the classic gold cup trophy
  const trophyCupGeom = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.068, 0.0),
      new THREE.Vector2(0.055, 0.03),
      new THREE.Vector2(0.024, 0.07),
      new THREE.Vector2(0.022, 0.14),
      new THREE.Vector2(0.042, 0.17),
      new THREE.Vector2(0.075, 0.22),
      new THREE.Vector2(0.115, 0.31),
      new THREE.Vector2(0.128, 0.37),
      new THREE.Vector2(0.112, 0.37),
      new THREE.Vector2(0.092, 0.28),
      new THREE.Vector2(0.045, 0.21),
      new THREE.Vector2(0.0, 0.2),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  // Featured Certificate Plaque on Shelf (ITCC 2026 Official Certificate visual)
  const featuredCertTex = useMemo(
    () =>
      createCertificatePlaqueTexture({
        award: 'TOP 2 WINNER',
        event: 'IoT ITCC 2026',
        organizer: 'Udayana University',
        project: 'INSPIRA — Smart Portable Inhaler & Respiratory Assistant',
        year: '2026',
        accent: '#b45309',
      }),
    []
  );
  const itccCertTex = useMultiImageTexture([COMPETITIONS[0].certificateImage], featuredCertTex);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group position={[-2.22, 1.55, -2.86]}>
      {/* Warm Brass Gallery Picture Light illuminating the 4 Award Frames */}
      <group position={[0, 1.58, 0.16]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 1.15, 16]} />
          <meshStandardMaterial color="#b48a46" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.018, 0]}>
          <boxGeometry args={[1.05, 0.012, 0.018]} />
          <meshStandardMaterial
            color="#fffbeb"
            emissive="#f5c97a"
            emissiveIntensity={isNight ? 2.0 : 0.45}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 2x2 Museum-Matted Award Proof & Certificate Frames (All Individually Clickable!) */}
      <AwardCertificateFrame3D
        position={[-0.42, 1.16, 0.01]}
        awardIndex={0}
        isNight={isNight}
        onSelectAward={onSelectAward}
      />
      <AwardCertificateFrame3D
        position={[0.42, 1.16, 0.01]}
        awardIndex={1}
        isNight={isNight}
        onSelectAward={onSelectAward}
      />
      <AwardCertificateFrame3D
        position={[-0.42, 0.52, 0.01]}
        awardIndex={2}
        isNight={isNight}
        onSelectAward={onSelectAward}
      />
      <AwardCertificateFrame3D
        position={[0.42, 0.52, 0.01]}
        awardIndex={3}
        isNight={isNight}
        onSelectAward={onSelectAward}
      />

      {/* Floating Solid Walnut Trophy Showcase Shelf */}
      <group
        position={[0, 0.02, 0.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox args={[1.76, 0.068, 0.42]} radius={0.012} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={walnutMap}
            roughness={0.4}
            clearcoat={0.2}
            emissive={hovered || isActive ? '#b45309' : '#000000'}
            emissiveIntensity={hovered || isActive ? 0.12 : 0}
          />
        </RoundedBox>
        {/* Subtle Warm Under-Shelf Wash */}
        <mesh position={[0, -0.038, -0.06]}>
          <boxGeometry args={[1.6, 0.01, 0.02]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f5c97a"
            emissiveIntensity={isNight ? 1.6 : 0.25}
            toneMapped={false}
          />
        </mesh>

        {/* Sculpted LatheGeometry Gold Trophy Cup (ITCC 2026) */}
        <group position={[-0.58, 0.036, 0.02]}>
          {/* Stepped Obsidian Marble Plinth */}
          <RoundedBox args={[0.2, 0.09, 0.2]} radius={0.008} position={[0, 0.045, 0]} castShadow>
            <meshPhysicalMaterial color="#18181b" roughness={0.18} clearcoat={0.85} />
          </RoundedBox>
          <mesh position={[0, 0.048, 0.102]}>
            <planeGeometry args={[0.13, 0.042]} />
            <meshStandardMaterial color="#d4a353" metalness={0.94} roughness={0.18} />
          </mesh>
          {/* Smooth Sculpted Cup */}
          <mesh geometry={trophyCupGeom} position={[0, 0.09, 0]} castShadow>
            <meshStandardMaterial color="#e0b354" metalness={0.95} roughness={0.14} />
          </mesh>
          {/* Elegant Curved Handles */}
          {[-0.11, 0.11].map((hx, i) => (
            <mesh key={i} position={[hx, 0.37, 0]}>
              <torusGeometry args={[0.052, 0.01, 12, 24]} />
              <meshStandardMaterial color="#e0b354" metalness={0.95} roughness={0.14} />
            </mesh>
          ))}
        </group>

        {/* Standing Glass-Framed Certificate Plaque on Brass Easel (Center-Left) */}
        <group position={[-0.08, 0.23, -0.02]} rotation={[-0.14, 0.06, 0]}>
          <RoundedBox args={[0.42, 0.32, 0.026]} radius={0.008} castShadow>
            <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 0, 0.015]}>
            <planeGeometry args={[0.37, 0.27]} />
            <meshStandardMaterial map={itccCertTex} roughness={0.4} />
          </mesh>
        </group>

        {/* Gold Medal on Velvet Display Stand (UNDIP Best Idea) */}
        <group position={[0.35, 0.036, 0.04]} rotation={[0, -0.15, 0]}>
          <RoundedBox args={[0.16, 0.03, 0.14]} radius={0.006} position={[0, 0.015, 0]} castShadow>
            <meshStandardMaterial color="#18181b" roughness={0.4} />
          </RoundedBox>
          {/* Velvet Easel Back */}
          <mesh position={[0, 0.15, -0.02]} rotation={[-0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.14, 0.24, 0.02]} />
            <meshStandardMaterial color="#1e293b" roughness={0.92} />
          </mesh>
          {/* Navy Silk Ribbon V */}
          <mesh position={[-0.025, 0.21, 0.005]} rotation={[-0.22, 0, -0.25]}>
            <boxGeometry args={[0.028, 0.14, 0.006]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.65} />
          </mesh>
          <mesh position={[0.025, 0.21, 0.005]} rotation={[-0.22, 0, 0.25]}>
            <boxGeometry args={[0.028, 0.14, 0.006]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.65} />
          </mesh>
          {/* Embossed Gold Medal Disc */}
          <mesh position={[0, 0.125, 0.022]} rotation={[Math.PI / 2 - 0.22, 0, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.056, 0.014, 28]} />
            <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.14} />
          </mesh>
        </group>

        {/* Frosted Architectural Acrylic Award Block (Nestlé & INGENIC) */}
        <group position={[0.66, 0.036, 0]}>
          <RoundedBox args={[0.16, 0.04, 0.14]} radius={0.006} position={[0, 0.02, 0]} castShadow>
            <meshStandardMaterial color="#b48a46" metalness={0.85} roughness={0.22} />
          </RoundedBox>
          <RoundedBox args={[0.14, 0.28, 0.045]} radius={0.008} position={[0, 0.18, 0]} castShadow>
            <meshPhysicalMaterial
              color="#e2e8f0"
              transmission={0.78}
              thickness={0.12}
              roughness={0.12}
              ior={1.52}
              clearcoat={1}
            />
          </RoundedBox>
        </group>
      </group>
    </group>
  );
}

// Refined Industrial-Design Dual-Monitor Desk + Walnut Riser + Braided Cables + SFF Walnut-Slat PC
function RealisticWorkstation({
  isActive,
  isNight,
  onSelect,
  walnutMap,
  walnutBump,
}: {
  isActive: boolean;
  isNight: boolean;
  onSelect: () => void;
  walnutMap: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
}) {
  const [hovered, setHovered] = useState(false);
  const fan1 = useRef<THREE.Group>(null);
  const fan2 = useRef<THREE.Group>(null);

  const woolFelt = useMemo(() => createWoolFeltTexture(), []);
  const [profileImg, setProfileImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    let active = true;
    const base = ROOM_IMAGES.profile.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const candidates = [`${base}.png`, `${base}.jpg`, `${base}.jpeg`, `${base}.webp`];
    const tryLoad = (idx: number) => {
      if (!active || idx >= candidates.length) return;
      const img = new Image();
      img.onload = () => {
        if (active) setProfileImg(img);
      };
      img.onerror = () => tryLoad(idx + 1);
      img.src = candidates[idx];
    };
    tryLoad(0);
    return () => {
      active = false;
    };
  }, []);

  const webMonitorTex = useMemo(
    () => createWebsiteMonitorTexture(isNight, profileImg),
    [isNight, profileImg]
  );
  const fallbackCode = useMemo(() => createScreenTexture('verticalCode'), []);
  const codeTex = useMultiImageTexture([ROOM_IMAGES.monitorSide], fallbackCode);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    const spin = delta * 5.2;
    if (fan1.current) fan1.current.rotation.z -= spin;
    if (fan2.current) fan2.current.rotation.z -= spin;
  });

  return (
    <group
      position={[-0.12, 0, -1.72]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Solid Beveled Walnut Tabletop */}
      <RoundedBox args={[3.4, 0.085, 1.48]} radius={0.02} position={[0, 1.03, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={walnutMap}
          bumpMap={walnutBump}
          bumpScale={0.012}
          roughness={0.4}
          clearcoat={0.18}
          clearcoatRoughness={0.4}
          emissive={hovered || isActive ? '#1d4ed8' : '#000000'}
          emissiveIntensity={hovered || isActive ? 0.07 : 0}
        />
      </RoundedBox>

      {/* Machined Aluminum Desk Cable Grommet */}
      <mesh position={[-0.08, 1.074, -0.52]}>
        <cylinderGeometry args={[0.048, 0.048, 0.008, 24]} />
        <meshStandardMaterial color="#27272a" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Sit-Stand Powder-Coated Charcoal Legs */}
      {[-1.4, 1.4].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[0.085, 0.98, 0.1]} />
            <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
          </mesh>
          <RoundedBox args={[0.1, 0.042, 1.12]} radius={0.014} position={[0, 0.022, 0]} castShadow>
            <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
          </RoundedBox>
        </group>
      ))}
      <mesh position={[0, 0.89, -0.34]} castShadow>
        <boxGeometry args={[2.75, 0.055, 0.075]} />
        <meshStandardMaterial color="#27272a" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Grovemade-Style Walnut Monitor Riser Desk Shelf */}
      <group position={[-0.14, 1.135, -0.4]}>
        <RoundedBox args={[1.62, 0.032, 0.34]} radius={0.008} castShadow receiveShadow>
          <meshStandardMaterial map={walnutMap} roughness={0.42} />
        </RoundedBox>
        {[-0.68, 0.68].map((rx, i) => (
          <mesh key={i} position={[rx, -0.04, 0]} castShadow>
            <boxGeometry args={[0.045, 0.068, 0.28]} />
            <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.45} />
          </mesh>
        ))}
        {/* Brushed Aluminum Audio DAC / Studio Volume Controller tucked under Riser */}
        <group position={[-0.36, -0.048, 0.05]}>
          <RoundedBox args={[0.24, 0.042, 0.16]} radius={0.008} castShadow>
            <meshStandardMaterial color="#27272a" metalness={0.82} roughness={0.28} />
          </RoundedBox>
          <mesh position={[0.07, 0.004, 0.088]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.022, 20]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
        {/* Hardcover Engineering Notebook + Brass Pen tucked under Riser */}
        <RoundedBox args={[0.26, 0.022, 0.19]} radius={0.004} position={[0.24, -0.055, 0.06]} castShadow>
          <meshStandardMaterial color="#3f3f46" roughness={0.8} />
        </RoundedBox>
        <mesh position={[0.42, -0.058, 0.08]} rotation={[0, 0.18, Math.PI / 2]}>
          <cylinderGeometry args={[0.006, 0.006, 0.18, 10]} />
          <meshStandardMaterial color="#c89d54" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Natural Wool-Felt Desk Pad */}
      <RoundedBox args={[1.56, 0.01, 0.64]} radius={0.006} position={[-0.12, 1.078, 0.24]} receiveShadow>
        <meshStandardMaterial
          map={woolFelt.map}
          bumpMap={woolFelt.bumpMap}
          bumpScale={0.014}
          roughness={0.95}
        />
      </RoundedBox>

      {/* Sculpted Anodized Aluminum 75% Mechanical Keyboard (No garish RGB) */}
      <group position={[-0.2, 1.1, 0.26]} rotation={[0.065, 0, 0]}>
        <RoundedBox args={[0.68, 0.032, 0.24]} radius={0.01} castShadow>
          <meshStandardMaterial color="#27272a" metalness={0.78} roughness={0.28} />
        </RoundedBox>
        {[-0.075, -0.025, 0.025, 0.075].map((z, r) => (
          <mesh key={r} position={[0, 0.022, z]} castShadow>
            <boxGeometry args={[0.62, 0.016, 0.038]} />
            <meshStandardMaterial color={r === 0 ? '#52525b' : '#e4e4e7'} roughness={0.55} />
          </mesh>
        ))}
        {/* Brass Accent Esc Key */}
        <mesh position={[-0.28, 0.025, -0.075]}>
          <boxGeometry args={[0.036, 0.018, 0.036]} />
          <meshStandardMaterial color="#c89d54" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>
      {/* Coiled/Curved Braided USB-C Keyboard Cable */}
      <CurvedCable
        points={[
          [-0.2, 1.095, 0.14],
          [-0.2, 1.09, -0.06],
          [-0.12, 1.088, -0.28],
          [-0.08, 1.075, -0.52],
        ]}
        radius={0.0065}
        color="#3f3f46"
      />

      {/* Sculpted Wireless Ergonomic Mouse */}
      <mesh position={[0.4, 1.095, 0.26]} scale={[0.058, 0.032, 0.098]} castShadow>
        <sphereGeometry args={[1, 22, 14]} />
        <meshPhysicalMaterial color="#27272a" roughness={0.32} clearcoat={0.35} />
      </mesh>

      {/* Articulated Dual-Monitor VESA Arm (strictly behind monitors — zero clipping) */}
      <group position={[-0.08, 1.08, -0.64]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.036, 0.84, 18]} />
          <meshStandardMaterial color="#18181b" metalness={0.78} roughness={0.28} />
        </mesh>
        {/* Rear Left VESA Arm Link */}
        <mesh position={[-0.1, 0.56, 0.05]} rotation={[0, 0.2, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.28, 12]} />
          <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.3} />
        </mesh>
        {/* Rear Right VESA Arm Link (routed strictly behind screens) */}
        <mesh position={[0.42, 0.56, 0.05]} rotation={[0, -0.18, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.82, 12]} />
          <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>
      {/* Monitor Rear DisplayPort Cables routed cleanly to Desk Grommet */}
      <CurvedCable
        points={[
          [-0.22, 1.56, -0.46],
          [-0.16, 1.32, -0.58],
          [-0.08, 1.075, -0.52],
        ]}
        radius={0.007}
        color="#18181b"
      />

      {/* Primary Ultrawide Display showing Live Website Portfolio Preview */}
      <group position={[-0.22, 1.66, -0.42]} rotation={[0, 0, 0]}>
        <RoundedBox args={[1.62, 0.82, 0.045]} radius={0.016} castShadow>
          <meshStandardMaterial color="#111216" metalness={0.55} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.006, 0.025]}>
          <planeGeometry args={[1.55, 0.75]} />
          <meshBasicMaterial
            key={webMonitorTex.uuid}
            map={webMonitorTex}
            color={isNight ? '#e4e4e7' : '#dedcd6'}
          />
        </mesh>
        {/* BenQ-style Architectural Monitor Lightbar */}
        <mesh position={[0, 0.43, 0.045]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 0.78, 16]} />
          <meshStandardMaterial color="#18181b" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* Secondary Vertical Coding/Poster Monitor */}
      <group position={[0.88, 1.68, -0.25]} rotation={[0, -0.42, 0]}>
        <RoundedBox args={[0.62, 0.94, 0.042]} radius={0.016} castShadow>
          <meshStandardMaterial color="#111216" metalness={0.55} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.56, 0.88]} />
          <meshBasicMaterial
            key={codeTex ? codeTex.uuid : 'code-none'}
            map={codeTex}
            color={isNight ? '#e4e4e7' : '#e2e0da'}
          />
        </mesh>
      </group>

      {/* Studio Reference Monitors on Acoustic Isolation Wedges */}
      {[-1.18, 0.7].map((x, idx) => (
        <group key={idx} position={[x, 1.25, -0.44]} rotation={[-0.08, idx === 0 ? 0.24 : -0.24, 0]}>
          {/* Acoustic Isolation Foam Wedge */}
          <mesh position={[0, -0.17, 0]}>
            <boxGeometry args={[0.23, 0.035, 0.25]} />
            <meshStandardMaterial color="#18181b" roughness={0.95} />
          </mesh>
          <RoundedBox args={[0.23, 0.34, 0.24]} radius={0.018} castShadow>
            <meshStandardMaterial color="#1c1c20" roughness={0.48} metalness={0.18} />
          </RoundedBox>
          <mesh position={[0, -0.055, 0.122]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.072, 0.05, 0.016, 28]} />
            <meshStandardMaterial color="#b48a46" metalness={0.68} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.09, 0.122]}>
            <sphereGeometry args={[0.028, 18, 18]} />
            <meshStandardMaterial color="#3f3f46" metalness={0.82} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Fractal North-Inspired Minimalist Matte-Black & Walnut-Slat Workstation PC */}
      <group position={[1.38, 1.41, -0.14]} rotation={[0, -0.16, 0]}>
        <RoundedBox args={[0.36, 0.66, 0.64]} radius={0.018} castShadow>
          <meshStandardMaterial color="#18181b" metalness={0.62} roughness={0.38} />
        </RoundedBox>
        {/* Iconic Vertical Walnut Front Slats */}
        {[-0.12, -0.072, -0.024, 0.024, 0.072, 0.12].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0, 0.326]} castShadow>
            <boxGeometry args={[0.026, 0.6, 0.016]} />
            <meshStandardMaterial map={walnutMap} roughness={0.45} />
          </mesh>
        ))}
        {/* Subtle Warm Brass Power Button */}
        <mesh position={[0.1, 0.334, 0.26]}>
          <cylinderGeometry args={[0.014, 0.014, 0.008, 16]} />
          <meshStandardMaterial color="#d4a353" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Clean Interior GPU & Matte Dark Cooling Fans */}
        <mesh position={[-0.165, 0, 0]}>
          <boxGeometry args={[0.04, 0.58, 0.56]} />
          <meshStandardMaterial color="#09090b" roughness={0.75} />
        </mesh>
        <mesh position={[-0.17, -0.07, -0.02]}>
          <boxGeometry args={[0.036, 0.065, 0.4]} />
          <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.3} />
        </mesh>
        {/* Subtle Warm-White Interior Accent Strip */}
        <mesh position={[-0.17, 0.25, 0]}>
          <boxGeometry args={[0.01, 0.01, 0.44]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f5c97a"
            emissiveIntensity={isNight ? 1.1 : 0.25}
            toneMapped={false}
          />
        </mesh>
        {[0.12, -0.14].map((y, idx) => (
          <group key={idx} position={[-0.172, y, 0.14]} rotation={[0, -Math.PI / 2, 0]}>
            <group ref={idx === 0 ? fan1 : fan2}>
              {[0, 1, 2, 3].map((b) => (
                <mesh key={b} rotation={[0, 0, (b * Math.PI) / 2]}>
                  <boxGeometry args={[0.13, 0.022, 0.008]} />
                  <meshStandardMaterial color="#3f3f46" roughness={0.5} />
                </mesh>
              ))}
            </group>
          </group>
        ))}
        {/* Smoked Tempered Glass Side Panel */}
        <mesh position={[-0.184, 0, 0]}>
          <boxGeometry args={[0.01, 0.61, 0.59]} />
          <meshPhysicalMaterial
            color="#27272a"
            transmission={0.72}
            transparent
            roughness={0.07}
            ior={1.52}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* Sculpted Matte-Black & Brass Architect Lamp */}
      <group position={[-1.4, 1.075, 0.15]} rotation={[0, 0.55, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.105, 0.12, 0.036, 28]} />
          <meshStandardMaterial color="#18181b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.24, -0.04]} rotation={[-0.2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.48, 12]} />
          <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Brass Elbow Joint */}
        <mesh position={[0, 0.47, -0.09]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.045, 16]} />
          <meshStandardMaterial color="#c89d54" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.57, 0.08]} rotation={[0.78, 0, 0]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, 0.44, 12]} />
          <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.66, 0.24]} rotation={[0.38, 0, 0]} castShadow>
          <coneGeometry args={[0.125, 0.17, 28]} />
          <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.59, 0.26]}>
          <sphereGeometry args={[0.044, 16, 16]} />
          <meshStandardMaterial
            color="#fffbeb"
            emissive="#f5c97a"
            emissiveIntensity={isNight ? 2.4 : 0.4}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Contoured Architectural Ergonomic Chair */}
      <group position={[-0.02, 0, 1.18]} rotation={[0, -0.34, 0]}>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i * Math.PI * 2) / 5;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[0.19, 0.08, 0]} rotation={[0, 0, -0.11]} castShadow>
                <boxGeometry args={[0.37, 0.03, 0.04]} />
                <meshStandardMaterial color="#a1a1aa" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[0.35, 0.032, 0]} castShadow>
                <cylinderGeometry args={[0.03, 0.03, 0.028, 16]} />
                <meshStandardMaterial color="#18181b" roughness={0.65} />
              </mesh>
            </group>
          );
        })}
        <mesh position={[0, 0.29, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.042, 0.42, 18]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.85} roughness={0.22} />
        </mesh>
        <RoundedBox args={[0.64, 0.085, 0.6]} radius={0.038} position={[0, 0.53, 0]} castShadow>
          <meshStandardMaterial color="#27272a" roughness={0.88} />
        </RoundedBox>
        {[-0.34, 0.34].map((x, idx) => (
          <group key={idx} position={[x, 0.67, 0.02]}>
            <mesh position={[0, -0.07, 0]} castShadow>
              <boxGeometry args={[0.035, 0.17, 0.042]} />
              <meshStandardMaterial color="#18181b" metalness={0.75} roughness={0.3} />
            </mesh>
            <RoundedBox args={[0.075, 0.032, 0.32]} radius={0.014} position={[0, 0.025, 0]} castShadow>
              <meshStandardMaterial color="#18181b" roughness={0.55} />
            </RoundedBox>
          </group>
        ))}
        {/* Curved Mesh Backrest with Aluminum Spine */}
        <RoundedBox args={[0.58, 0.7, 0.05]} radius={0.028} position={[0, 0.93, 0.27]} rotation={[-0.08, 0, 0]} castShadow>
          <meshStandardMaterial color="#27272a" roughness={0.85} />
        </RoundedBox>
        <mesh position={[0, 0.78, 0.305]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.42, 0.08, 0.025]} />
          <meshStandardMaterial color="#52525b" metalness={0.5} roughness={0.4} />
        </mesh>
        <RoundedBox args={[0.32, 0.14, 0.05]} radius={0.028} position={[0, 1.36, 0.29]} castShadow>
          <meshStandardMaterial color="#27272a" roughness={0.8} />
        </RoundedBox>
      </group>
    </group>
  );
}

// Precision Engineering & Robotics Workbench (About & Skills)
// Features: Machined 6-DOF Arm with Cable Conduit, Mini 4-Wheel Robot Prototype (SukaJalan / Line Follower),
// Active 3D Printer with Filament Feed, Oscilloscope, ESP32 PCB & Monocrystalline Solar Rig
function RealisticRoboticsBench({
  isActive,
  isNight,
  onSelect,
  walnutMap,
  walnutBump,
}: {
  isActive: boolean;
  isNight: boolean;
  onSelect: () => void;
  walnutMap: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
}) {
  const [hovered, setHovered] = useState(false);
  const turretRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const printerHeadRef = useRef<THREE.Group>(null);

  const pcbTex = useMemo(() => createPcbTexture(), []);
  const solarTex = useMemo(() => createSolarCellTexture(), []);
  const scopeTex = useMemo(() => createScreenTexture('oscilloscope'), []);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (turretRef.current) turretRef.current.rotation.y = Math.sin(t * 0.55) * 0.5 + 0.2;
    if (shoulderRef.current) shoulderRef.current.rotation.z = Math.sin(t * 0.78) * 0.14 + 0.2;
    if (elbowRef.current) elbowRef.current.rotation.z = Math.cos(t * 0.78) * 0.2 - 0.55;
    if (printerHeadRef.current) {
      printerHeadRef.current.position.x = Math.sin(t * 1.8) * 0.15;
      printerHeadRef.current.position.y = 0.22 + ((t * 0.03) % 0.12);
    }
  });

  return (
    <group
      position={[2.22, 0, 0.65]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Heavy Butcher-Block Workbench Top */}
      <RoundedBox args={[1.64, 0.095, 2.58]} radius={0.02} position={[0, 0.96, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={walnutMap}
          bumpMap={walnutBump}
          bumpScale={0.014}
          roughness={0.44}
          clearcoat={0.14}
          emissive={hovered || isActive ? '#0284c7' : '#000000'}
          emissiveIntensity={hovered || isActive ? 0.08 : 0}
        />
      </RoundedBox>

      {/* Industrial Frame & Machinist Tool Chest */}
      {[
        [-0.72, 0.47, -1.16],
        [0.72, 0.47, -1.16],
        [-0.72, 0.47, 1.16],
        [0.72, 0.47, 1.16],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow>
          <boxGeometry args={[0.075, 0.94, 0.075]} />
          <meshStandardMaterial color="#18181b" metalness={0.72} roughness={0.32} />
        </mesh>
      ))}
      <RoundedBox args={[1.38, 0.68, 0.9]} radius={0.018} position={[0, 0.48, 0.6]} castShadow>
        <meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.42} />
      </RoundedBox>
      {[0.69, 0.52, 0.35, 0.19].map((y, i) => (
        <mesh key={i} position={[-0.7, y, 0.6]}>
          <boxGeometry args={[0.025, 0.024, 0.48]} />
          <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}

      {/* Matte Slate Anti-Static Work Mat */}
      <RoundedBox args={[0.92, 0.012, 1.15]} radius={0.008} position={[-0.18, 1.014, 0.42]} receiveShadow>
        <meshStandardMaterial color="#2a4359" roughness={0.82} />
      </RoundedBox>

      {/* Precision 6-DOF Industrial Robotic Arm */}
      <group position={[0.16, 1.01, -0.8]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.23, 0.27, 0.09, 32]} />
          <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.28} />
        </mesh>
        {/* Base Flange Mounting Bolts */}
        {[0, 1, 2, 3, 4, 5].map((b) => {
          const a = (b * Math.PI * 2) / 6;
          return (
            <mesh key={b} position={[Math.cos(a) * 0.21, 0.052, Math.sin(a) * 0.21]}>
              <cylinderGeometry args={[0.014, 0.014, 0.018, 10]} />
              <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.2} />
            </mesh>
          );
        })}
        <group ref={turretRef} position={[0, 0.075, 0]}>
          <mesh position={[0, 0.085, 0]} castShadow>
            <cylinderGeometry args={[0.145, 0.175, 0.15, 28]} />
            <meshStandardMaterial color="#3f3f46" metalness={0.78} roughness={0.28} />
          </mesh>
          <group ref={shoulderRef} position={[0, 0.21, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.095, 0.19, 24]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.6} roughness={0.28} />
            </mesh>
            {/* Tapered Cylindrical Lower Arm Segment */}
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.052, 0.068, 0.54, 24]} />
              <meshPhysicalMaterial color="#e4e4e7" metalness={0.35} roughness={0.26} clearcoat={0.45} />
            </mesh>
            <group ref={elbowRef} position={[0, 0.55, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.078, 0.078, 0.16, 24]} />
                <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.22, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.052, 0.44, 24]} />
                <meshPhysicalMaterial color="#f4f4f5" metalness={0.35} roughness={0.26} clearcoat={0.45} />
              </mesh>
              {/* Twin Articulated Parallel Gripper */}
              <group position={[0, 0.45, 0]}>
                <RoundedBox args={[0.17, 0.055, 0.09]} radius={0.012} castShadow>
                  <meshStandardMaterial color="#18181b" metalness={0.82} roughness={0.25} />
                </RoundedBox>
                {[-0.06, 0.06].map((gx, i) => (
                  <mesh key={i} position={[gx, 0.085, 0]} castShadow>
                    <boxGeometry args={[0.022, 0.11, 0.04]} />
                    <meshStandardMaterial color="#a1a1aa" metalness={0.88} roughness={0.22} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* Precision Gantry 3D Printer with Leadscrews & Filament Feed */}
      <group position={[0.25, 1.01, 0.14]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[0.6, 0.075, 0.54]} radius={0.014} position={[0, 0.038, 0]} castShadow>
          <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.082, 0]}>
          <boxGeometry args={[0.42, 0.014, 0.42]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.7} roughness={0.32} />
        </mesh>
        {/* Aluminum Extrusion Columns + Chrome Z-Axis Leadscrews */}
        {[-0.27, 0.27].map((gx, idx) => (
          <group key={idx}>
            <mesh position={[gx, 0.35, 0]} castShadow>
              <boxGeometry args={[0.036, 0.6, 0.036]} />
              <meshStandardMaterial color="#18181b" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[gx * 0.84, 0.35, -0.02]}>
              <cylinderGeometry args={[0.007, 0.007, 0.58, 10]} />
              <meshStandardMaterial color="#d4d4d8" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[0.58, 0.036, 0.036]} />
          <meshStandardMaterial color="#18181b" metalness={0.82} roughness={0.28} />
        </mesh>
        {/* Top Filament Spool */}
        <mesh position={[0.14, 0.77, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.09, 0.028, 14, 28]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.38} />
        </mesh>
        {/* Moving Extruder Carriage */}
        <group ref={printerHeadRef} position={[0, 0.24, 0]}>
          <mesh position={[0, 0.038, 0]}>
            <boxGeometry args={[0.54, 0.024, 0.024]} />
            <meshStandardMaterial color="#a1a1aa" metalness={0.88} roughness={0.2} />
          </mesh>
          <RoundedBox args={[0.095, 0.1, 0.085]} radius={0.01} castShadow>
            <meshStandardMaterial color="#27272a" roughness={0.38} metalness={0.5} />
          </RoundedBox>
          <mesh position={[0, -0.068, 0]}>
            <coneGeometry args={[0.016, 0.036, 12]} />
            <meshStandardMaterial color="#d4a353" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
        {/* 3D-Printed Casing Prototype on Build Plate */}
        <RoundedBox args={[0.15, 0.09, 0.11]} radius={0.015} position={[0, 0.135, 0]} castShadow>
          <meshPhysicalMaterial color="#e4e4e7" roughness={0.32} clearcoat={0.25} />
        </RoundedBox>
      </group>

      {/* Mini Autonomous Line-Follower / SukaJalan Wheeled Robot Prototype on Work Mat */}
      <group position={[-0.22, 1.04, 0.68]} rotation={[0, -0.45, 0]}>
        {/* Acrylic/Aluminum Chassis Deck */}
        <RoundedBox args={[0.26, 0.022, 0.2]} radius={0.008} position={[0, 0.035, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.35} />
        </RoundedBox>
        {/* Top Sensor / ESP32 Board */}
        <RoundedBox args={[0.14, 0.028, 0.12]} radius={0.006} position={[-0.02, 0.065, 0]} castShadow>
          <meshStandardMaterial map={pcbTex} roughness={0.4} />
        </RoundedBox>
        {/* Front Sensor Array Bar */}
        <mesh position={[0.135, 0.024, 0]}>
          <boxGeometry args={[0.028, 0.014, 0.16]} />
          <meshStandardMaterial color="#0f766e" roughness={0.4} />
        </mesh>
        {/* Rubber Tires with Yellow/Metallic Hubs */}
        {[
          [-0.06, 0.04, 0.112],
          [-0.06, 0.04, -0.112],
          [0.07, 0.04, 0.112],
          [0.07, 0.04, -0.112],
        ].map((wp, i) => (
          <mesh key={i} position={wp as [number, number, number]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.024, 20]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Benchtop Digital Oscilloscope */}
      <group position={[-0.28, 1.18, -0.26]} rotation={[0, -Math.PI / 2 + 0.18, 0]}>
        <RoundedBox args={[0.45, 0.32, 0.21]} radius={0.018} castShadow>
          <meshStandardMaterial color="#e4e4e7" roughness={0.42} metalness={0.18} />
        </RoundedBox>
        <mesh position={[-0.06, 0.02, 0.108]}>
          <planeGeometry args={[0.25, 0.18]} />
          <meshStandardMaterial
            map={scopeTex}
            emissive="#ffffff"
            emissiveMap={scopeTex}
            emissiveIntensity={isNight ? 0.9 : 0.48}
          />
        </mesh>
        {[0.075, 0, -0.075].map((y, idx) => (
          <mesh key={idx} position={[0.145, y, 0.112]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.022, 16]} />
            <meshStandardMaterial color="#27272a" metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Detailed ESP32/RPi Development PCB */}
      <RoundedBox args={[0.38, 0.026, 0.28]} radius={0.006} position={[-0.26, 1.032, 0.25]} castShadow>
        <meshStandardMaterial map={pcbTex} roughness={0.38} metalness={0.2} />
      </RoundedBox>

      {/* Monocrystalline Solar Panel Rig (PMKI Off-Grid 600W) */}
      <group position={[0.24, 1.17, 0.96]} rotation={[0.42, -0.52, 0]}>
        <RoundedBox args={[0.5, 0.032, 0.36]} radius={0.008} castShadow>
          <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.24} />
        </RoundedBox>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.45, 0.31]} />
          <meshPhysicalMaterial
            map={solarTex}
            roughness={0.12}
            metalness={0.38}
            clearcoat={0.92}
            clearcoatRoughness={0.08}
          />
        </mesh>
        <mesh position={[0, -0.095, 0]}>
          <cylinderGeometry args={[0.018, 0.028, 0.19, 14]} />
          <meshStandardMaterial color="#3f3f46" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

// Glass-Framed ICSMech 2026 Research Poster (Publications & Speaking)
function RealisticResearchStation({
  isActive,
  isNight,
  onSelect,
}: {
  isActive: boolean;
  isNight: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const fallbackPoster = useMemo(() => createScreenTexture('poster'), []);
  const posterTex = useMultiImageTexture([ROOM_IMAGES.posterIcsmech], fallbackPoster);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group
      position={[2.02, 2.34, -2.86]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <RoundedBox args={[1.88, 1.24, 0.065]} radius={0.014} castShadow>
        <meshStandardMaterial
          color="#18181b"
          metalness={0.55}
          roughness={0.35}
          emissive={hovered || isActive ? '#6d28d9' : '#000000'}
          emissiveIntensity={hovered || isActive ? 0.2 : 0}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.036]}>
        <planeGeometry args={[1.76, 1.12]} />
        <meshStandardMaterial
          key={posterTex ? posterTex.uuid : 'poster-none'}
          map={posterTex}
          emissive="#ffffff"
          emissiveMap={posterTex}
          emissiveIntensity={isNight ? 0.3 : 0.04}
        />
      </mesh>
      <mesh position={[0, 0, 0.041]}>
        <planeGeometry args={[1.78, 1.14]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.12}
          roughness={0.05}
          clearcoat={1}
        />
      </mesh>
      {/* Warm Brass Gallery Picture Light */}
      <group position={[0, 0.72, 0.16]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.76, 16]} />
          <meshStandardMaterial color="#b48a46" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.018, 0]}>
          <boxGeometry args={[0.68, 0.012, 0.018]} />
          <meshStandardMaterial
            color="#fffbeb"
            emissive="#f5c97a"
            emissiveIntensity={isNight ? 1.9 : 0.4}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function PinnedPhotoCard({
  pos,
  color,
  rot,
  imageUrl,
}: {
  pos: [number, number, number];
  color: string;
  rot: number;
  imageUrl: string;
}) {
  const photoTex = useMultiImageTexture([imageUrl], null);
  return (
    <group position={pos} rotation={[0, 0, rot]}>
      <mesh castShadow>
        <boxGeometry args={[0.48, 0.36, 0.012]} />
        <meshStandardMaterial color="#fafaf9" roughness={0.55} />
      </mesh>
      {photoTex ? (
        <mesh key={`photo-${photoTex.uuid}`} position={[0, -0.008, 0.009]}>
          <planeGeometry args={[0.44, 0.3]} />
          <meshStandardMaterial key={photoTex.uuid} map={photoTex} roughness={0.42} />
        </mesh>
      ) : (
        <mesh key="placeholder-bar" position={[0, 0.13, 0.009]}>
          <boxGeometry args={[0.42, 0.055, 0.006]} />
          <meshStandardMaterial color={color} />
        </mesh>
      )}
      <mesh position={[0, 0.155, 0.018]}>
        <sphereGeometry args={[0.018, 12, 12]} />
        <meshStandardMaterial color="#b48a46" metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
}

// Dedicated Framed Portrait Gallery Station on Left Wall (About & Skills)
function RealisticAboutPortrait({
  isActive,
  isNight,
  onSelect,
  walnutMap,
}: {
  isActive: boolean;
  isNight: boolean;
  onSelect: () => void;
  walnutMap: THREE.CanvasTexture;
}) {
  const [hovered, setHovered] = useState(false);
  const fallbackPortrait = useMemo(() => createScreenTexture('phone'), []);
  const portraitTex = useMultiImageTexture([ROOM_IMAGES.profile], fallbackPortrait);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group
      position={[-3.09, 2.02, -0.32]}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Solid Walnut & Charcoal Museum Portrait Frame */}
      <RoundedBox args={[0.88, 1.12, 0.055]} radius={0.014} castShadow>
        <meshStandardMaterial
          map={walnutMap}
          roughness={0.42}
          emissive={hovered || isActive ? '#0ea5e9' : '#000000'}
          emissiveIntensity={hovered || isActive ? 0.16 : 0}
        />
      </RoundedBox>
      {/* Archival Warm White Mat Board */}
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.78, 1.02]} />
        <meshStandardMaterial color="#f8f6f0" roughness={0.85} />
      </mesh>
      {/* Real Portrait Photo (profile.png) */}
      <mesh position={[0, 0.03, 0.033]}>
        <planeGeometry args={[0.64, 0.8]} />
        <meshStandardMaterial
          key={portraitTex ? portraitTex.uuid : 'portrait-none'}
          map={portraitTex}
          emissive="#ffffff"
          emissiveMap={portraitTex}
          emissiveIntensity={isNight ? 0.2 : 0.03}
        />
      </mesh>
      {/* Brass Nameplate under Portrait */}
      <mesh position={[0, -0.435, 0.034]}>
        <planeGeometry args={[0.42, 0.048]} />
        <meshStandardMaterial color="#c89d54" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Subtle Anti-Glare Museum Glass */}
      <mesh position={[0, 0, 0.037]}>
        <planeGeometry args={[0.78, 1.02]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.1}
          roughness={0.06}
          clearcoat={1}
        />
      </mesh>
      {/* Warm Brass Gallery Light above Portrait */}
      <group position={[0, 0.65, 0.14]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.52, 16]} />
          <meshStandardMaterial color="#b48a46" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.016, 0]}>
          <boxGeometry args={[0.44, 0.01, 0.016]} />
          <meshStandardMaterial
            color="#fffbeb"
            emissive="#f5c97a"
            emissiveIntensity={isNight ? 1.8 : 0.38}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

// Cork Pinboard + Working Minimalist Wall Clock (Experience & Leadership)
function RealisticExperienceWall({
  isActive,
  isNight,
  onSelect,
  walnutMap,
}: {
  isActive: boolean;
  isNight: boolean;
  onSelect: () => void;
  walnutMap: THREE.CanvasTexture;
}) {
  const [hovered, setHovered] = useState(false);
  const corkTex = useMemo(() => createCorkTextures(), []);
  const secHand = useRef<THREE.Mesh>(null);
  const minHand = useRef<THREE.Mesh>(null);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (secHand.current) secHand.current.rotation.z = -(t * 0.35);
    if (minHand.current) minHand.current.rotation.z = -(t * 0.025 + 0.8);
  });

  return (
    <group
      position={[-3.09, 2.16, 1.28]}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <RoundedBox args={[1.96, 1.32, 0.065]} radius={0.015} castShadow>
        <meshStandardMaterial
          map={walnutMap}
          roughness={0.45}
          emissive={hovered || isActive ? '#059669' : '#000000'}
          emissiveIntensity={hovered || isActive ? 0.14 : 0}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.036]} receiveShadow>
        <boxGeometry args={[1.8, 1.16, 0.014]} />
        <meshStandardMaterial map={corkTex.map} bumpMap={corkTex.bumpMap} bumpScale={0.018} roughness={0.92} />
      </mesh>
      {[
        { pos: [-0.54, 0.25, 0.056], color: '#1d4ed8', rot: 0.035 },
        { pos: [0.02, 0.28, 0.056], color: '#059669', rot: -0.025 },
        { pos: [0.56, 0.22, 0.056], color: '#b45309', rot: 0.025 },
        { pos: [-0.4, -0.26, 0.056], color: '#6d28d9', rot: -0.035 },
        { pos: [0.24, -0.24, 0.056], color: '#0284c7', rot: 0.025 },
      ].map((c, idx) => (
        <PinnedPhotoCard
          key={idx}
          pos={c.pos as [number, number, number]}
          color={c.color}
          rot={c.rot}
          imageUrl={ROOM_IMAGES.pinboard[idx]}
        />
      ))}

      {/* Braun-Style Minimalist Analog Wall Clock */}
      <group position={[0, 1.06, 0.02]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.045, 36]} />
          <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <circleGeometry args={[0.23, 36]} />
          <meshStandardMaterial color={isNight ? '#27272a' : '#fafaf9'} roughness={0.6} />
        </mesh>
        <mesh ref={minHand} position={[0, 0, 0.031]}>
          <boxGeometry args={[0.014, 0.16, 0.005]} />
          <meshStandardMaterial color={isNight ? '#e4e4e7' : '#18181b'} />
        </mesh>
        <mesh ref={secHand} position={[0, 0, 0.035]}>
          <boxGeometry args={[0.007, 0.185, 0.005]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>
      </group>
    </group>
  );
}

// 3D Holographic Communications Emitter Station (Contact)
function HologramCommsStation({
  isActive,
  isNight,
  onSelect,
}: {
  isActive: boolean;
  isNight: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const holoGroupRef = useRef<THREE.Group>(null);
  const globeRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);

  const holoTex = useMemo(() => createHologramCommsTexture(), []);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (holoGroupRef.current) {
      holoGroupRef.current.position.y = 0.34 + Math.sin(t * 2.1) * 0.018;
    }
    if (globeRef.current) {
      globeRef.current.rotation.y = t * 0.55;
      globeRef.current.rotation.x = Math.sin(t * 0.4) * 0.18;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.85;
      ring1Ref.current.rotation.x = 1.15;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.65;
      ring2Ref.current.rotation.y = 0.9;
    }
    if (pulseRingRef.current) {
      const p = (t * 0.55) % 1;
      pulseRingRef.current.position.y = 0.05 + p * 0.48;
      const s = 0.55 + p * 0.85;
      pulseRingRef.current.scale.set(s, s, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * (hovered || isActive ? 0.65 : 0.42);
    }
  });

  const holoIntensity = hovered || isActive ? 1.55 : isNight ? 1.25 : 0.95;

  return (
    <group
      position={[-1.42, 1.0725, -1.24]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Machined Anodized Aluminum Circular Hologram Emitter Base */}
      <mesh position={[0, 0.022, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.165, 0.185, 0.044, 36]} />
        <meshStandardMaterial color="#18181b" metalness={0.85} roughness={0.24} />
      </mesh>
      {/* Knurled Brass Outer Bezel Ring */}
      <mesh position={[0, 0.042, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.148, 0.008, 12, 36]} />
        <meshStandardMaterial color="#c89d54" metalness={0.92} roughness={0.2} />
      </mesh>
      {/* Glowing Optical Projector Lens Ring */}
      <mesh position={[0, 0.046, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.095, 32]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={holoIntensity * 1.4}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.115, 0.006, 10, 32]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={holoIntensity}
          toneMapped={false}
        />
      </mesh>

      {/* Volumetric Upward Hologram Projection Cone */}
      <mesh position={[0, 0.29, 0]}>
        <cylinderGeometry args={[0.24, 0.085, 0.48, 32, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={hovered || isActive ? 0.14 : isNight ? 0.11 : 0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Rising Signal Pulse Ring */}
      <mesh ref={pulseRingRef} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.14, 0.004, 8, 32]} />
        <meshBasicMaterial
          color="#7dd3fc"
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Levitating 3D Hologram Core (Wireframe Comms Globe + Dual Orbital Rings + HUD Card) */}
      <group ref={holoGroupRef} position={[0, 0.34, 0]}>
        {/* Geodesic Wireframe Globe */}
        <mesh ref={globeRef}>
          <icosahedronGeometry args={[0.105, 1]} />
          <meshBasicMaterial
            color="#38bdf8"
            wireframe
            transparent
            opacity={hovered || isActive ? 0.85 : 0.65}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Inner Signal Core */}
        <mesh>
          <sphereGeometry args={[0.042, 16, 16]} />
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#38bdf8"
            emissiveIntensity={holoIntensity * 1.4}
            transparent
            opacity={0.75}
            toneMapped={false}
          />
        </mesh>

        {/* Orbital Ring 1 */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[0.155, 0.0035, 8, 40]} />
          <meshBasicMaterial
            color="#7dd3fc"
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Orbital Ring 2 */}
        <mesh ref={ring2Ref}>
          <torusGeometry args={[0.185, 0.0028, 8, 40]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Floating Holographic Comms HUD Card */}
        <group position={[0.04, 0.22, 0.02]} rotation={[-0.08, 0.38, 0]}>
          <mesh>
            <planeGeometry args={[0.48, 0.3]} />
            <meshStandardMaterial
              map={holoTex}
              emissive="#38bdf8"
              emissiveMap={holoTex}
              emissiveIntensity={holoIntensity}
              transparent
              opacity={0.92}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Matte Stoneware Coffee Mug on Cork Coaster (flush on solid walnut desktop) */}
      <group position={[0.34, 0, 0.08]}>
        {/* Cork Coaster flush at y = 0 */}
        <mesh position={[0, 0.004, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.092, 0.092, 0.008, 28]} />
          <meshStandardMaterial color="#b98b5b" roughness={0.9} />
        </mesh>
        {/* Hollow Outer Ceramic Mug Wall (openEnded) sitting flush on coaster at y = 0.008 */}
        <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.072, 0.066, 0.164, 32, 1, true]} />
          <meshPhysicalMaterial
            color="#eceae4"
            roughness={0.28}
            clearcoat={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Mug Solid Base */}
        <mesh position={[0, 0.012, 0]}>
          <cylinderGeometry args={[0.066, 0.066, 0.008, 28]} />
          <meshPhysicalMaterial color="#eceae4" roughness={0.28} clearcoat={0.55} />
        </mesh>
        {/* Smooth Rounded Ceramic Lip Rim */}
        <mesh position={[0, 0.172, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.071, 0.005, 12, 32]} />
          <meshPhysicalMaterial color="#eceae4" roughness={0.24} clearcoat={0.6} />
        </mesh>
        {/* Sculpted Ceramic Handle (vertical C-arch on right side) */}
        <mesh position={[0.068, 0.092, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <torusGeometry args={[0.038, 0.0095, 12, 24, Math.PI]} />
          <meshPhysicalMaterial color="#eceae4" roughness={0.28} clearcoat={0.55} />
        </mesh>
        {/* Glossy Dark Coffee Surface recessed cleanly inside mug */}
        <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.068, 28]} />
          <meshPhysicalMaterial color="#2b1408" roughness={0.08} clearcoat={1} />
        </mesh>
      </group>
    </group>
  );
}

// Restraint Editorial 3D Hotspot Pin
function HotspotPin({
  stationId,
  activeStation,
  onSelect,
}: {
  stationId: StationId;
  activeStation: StationId;
  onSelect: (id: StationId) => void;
}) {
  const cfg = STATIONS[stationId];
  if (!cfg.hotspotPos) return null;
  const isSelected = activeStation === stationId;

  return (
    <Html position={cfg.hotspotPos} center distanceFactor={5.4} zIndexRange={[10, 0]}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onSelect(stationId);
        }}
        className="group relative flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-tight transition-all duration-200 hover:scale-105 focus:outline-none"
        style={{
          background: isSelected ? '#18181b' : 'rgba(24, 24, 27, 0.72)',
          color: '#fafaf9',
          border: `1px solid ${isSelected ? '#d4a353' : 'rgba(255,255,255,0.22)'}`,
          backdropFilter: 'blur(10px)',
          boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
          whiteSpace: 'nowrap',
        }}
      >
        <span
          className="inline-flex h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: isSelected ? '#eab308' : cfg.accent }}
        />
        <span className="font-display">{cfg.shortLabel}</span>
      </button>
    </Html>
  );
}

export const StudioRoom3D: React.FC<StudioRoom3DProps> = ({
  activeStation,
  onSelectStation,
  onSelectAward,
  onOpenWebsite,
  isNight,
  showHotspots,
  cameraMode,
}) => {
  const walnut = useMemo(() => createWalnutTextures(), []);
  const interactiveStations: StationId[] = [
    'about',
    'projects',
    'competitions',
    'publications',
    'experience',
    'contact',
  ];

  const handleAwardClick = (awardId: string) => {
    onSelectStation('competitions');
    onSelectAward?.(awardId);
  };

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isNight ? 1.0 : 1.04,
      }}
      camera={{ position: STATIONS.overview.cameraPos, fov: 58, near: 0.08, far: 45 }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      onPointerMissed={() => {
        if (activeStation !== 'overview') {
          onSelectStation('overview');
        }
      }}
    >
      <color attach="background" args={[isNight ? '#111216' : '#e5e0d8']} />

      {/* Natural Architectural Studio Environment Reflections (Neutral/Warm, Zero Neon) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isNight ? 0.55 : 2.1}
          color={isNight ? '#94a3b8' : '#fffdf7'}
          position={[-6, 3.2, -1]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 0.95 : 1.4}
          color="#fff4e0"
          position={[2, 6, 2]}
          rotation={[Math.PI / 2.4, 0, 0]}
          scale={[5, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 0.45 : 0.7}
          color="#e2e8f0"
          position={[5, 3, -3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 3, 1]}
        />
      </Environment>

      {/* Physically Balanced Architectural Daylight & Cozy Evening Tungsten Lighting */}
      <ambientLight intensity={isNight ? 0.3 : 0.62} color={isNight ? '#d6d3d1' : '#faf7f2'} />
      <hemisphereLight
        args={[isNight ? '#64748b' : '#f5f2eb', isNight ? '#1c1917' : '#c7b8a3', isNight ? 0.35 : 0.55]}
      />

      {/* Primary Ceiling Soft Key Light with Soft Shadows */}
      <pointLight
        position={[0.1, 3.55, 0.1]}
        intensity={isNight ? 4.2 : 11.5}
        distance={14}
        decay={1.55}
        color={isNight ? '#ffe4b5' : '#fff9f0'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
      />

      {/* Natural Window Daylight / Twilight Fill */}
      <pointLight
        position={[-2.5, 2.2, -1.45]}
        intensity={isNight ? 1.2 : 4.2}
        distance={8.5}
        decay={1.8}
        color={isNight ? '#93c5fd' : '#fff4de'}
      />

      {/* Warm Practical Architect Desk Lamp */}
      <pointLight
        position={[-1.35, 1.55, -1.3]}
        intensity={isNight ? 3.4 : 0.7}
        distance={5.2}
        decay={2}
        color="#f5c97a"
      />

      {/* Dedicated Museum Gallery Accent Wash over Awards & Certificates Wall */}
      <pointLight
        position={[-2.2, 2.85, -2.15]}
        intensity={isNight ? 2.6 : 1.4}
        distance={4.8}
        decay={2}
        color="#ffe8c2"
      />

      {/* Enclosed Architectural Studio */}
      <group position={[0, 0, 0]}>
        <ArchitecturalShell isNight={isNight} walnutMap={walnut.map} walnutBump={walnut.bumpMap} />

        {/* PC Dual-Monitor Workstation -> Opens Full Website Portfolio Mode */}
        <RealisticWorkstation
          isActive={false}
          isNight={isNight}
          onSelect={onOpenWebsite}
          walnutMap={walnut.map}
          walnutBump={walnut.bumpMap}
        />

        {/* Right Robotics & IoT Workbench -> Projects */}
        <RealisticRoboticsBench
          isActive={activeStation === 'projects'}
          isNight={isNight}
          onSelect={() => onSelectStation('projects')}
          walnutMap={walnut.map}
          walnutBump={walnut.bumpMap}
        />

        {/* Framed Portrait Station on Left Wall -> About & Skills */}
        <RealisticAboutPortrait
          isActive={activeStation === 'about'}
          isNight={isNight}
          onSelect={() => onSelectStation('about')}
          walnutMap={walnut.map}
        />

        <RealisticAwardsGallery
          isActive={activeStation === 'competitions'}
          isNight={isNight}
          onSelectStation={() => onSelectStation('competitions')}
          onSelectAward={handleAwardClick}
          walnutMap={walnut.map}
        />

        <RealisticResearchStation
          isActive={activeStation === 'publications'}
          isNight={isNight}
          onSelect={() => onSelectStation('publications')}
        />

        <RealisticExperienceWall
          isActive={activeStation === 'experience'}
          isNight={isNight}
          onSelect={() => onSelectStation('experience')}
          walnutMap={walnut.map}
        />

        {/* 3D Hologram Communications Emitter -> Contact */}
        <HologramCommsStation
          isActive={activeStation === 'contact'}
          isNight={isNight}
          onSelect={() => onSelectStation('contact')}
        />

        {/* PC Workstation Floating Pin -> Smooth Zoom Into Monitor Website */}
        {showHotspots && activeStation !== 'computer' && (
          <Html position={[-0.34, 2.34, -2.1]} center distanceFactor={5.4} zIndexRange={[10, 0]}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenWebsite();
              }}
              className="group relative flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-tight transition-all duration-200 hover:scale-105 focus:outline-none"
              style={{
                background: 'rgba(24, 24, 27, 0.78)',
                color: '#fafaf9',
                border: '1px solid rgba(255,255,255,0.28)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
                whiteSpace: 'nowrap',
              }}
            >
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="font-display">Website CV</span>
            </button>
          </Html>
        )}

        {showHotspots &&
          activeStation !== 'computer' &&
          interactiveStations.map((id) => (
            <HotspotPin
              key={id}
              stationId={id}
              activeStation={activeStation}
              onSelect={onSelectStation}
            />
          ))}
      </group>

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={isNight ? 0.52 : 0.28}
        scale={10}
        blur={2.2}
        far={4}
      />

      {/* Restrained Photographic Post-Processing (No Garish Glow) */}
      <EffectComposer multisampling={4}>
        <Bloom
          mipmapBlur
          luminanceThreshold={1.35}
          intensity={isNight ? 0.24 : 0.08}
        />
        <Vignette eskil={false} offset={0.32} darkness={isNight ? 0.28 : 0.1} />
      </EffectComposer>

      {cameraMode === 'fpv' ? (
        <FirstPersonRig activeStation={activeStation} />
      ) : (
        <SmoothOrbitRig activeStation={activeStation} />
      )}
    </Canvas>
  );
};
