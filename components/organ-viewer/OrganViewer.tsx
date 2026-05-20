'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, ContactShadows, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { type RegionDef, regionsFor } from '@/lib/regions';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

interface Props {
  organ: 'brain' | 'liver' | 'lung';
  selected: string | null;
  hovered: string | null;
  onHover: (slug: string | null) => void;
  onSelect: (slug: string) => void;
  /** Called when the user scrolls the wheel outward far enough to release focus. */
  onReset?: () => void;
  /** Increment to force camera + autorotate state reset. */
  resetToken?: number;
}

const MODEL_URL = {
  brain: '/models/brain.glb',
  liver: '/models/liver.glb',
  lung: '/models/lung.glb',
} as const;

const ORGAN_CONFIG = {
  brain: { groupScale: 1.4, cameraDistance: 4.6, paletteHue: [180, 230] as [number, number] },
  liver: { groupScale: 1.4, cameraDistance: 4.2, paletteHue: [10, 35] as [number, number] },
  lung:  { groupScale: 1.4, cameraDistance: 4.4, paletteHue: [200, 240] as [number, number] },
} as const;

useGLTF.preload(MODEL_URL.brain);
useGLTF.preload(MODEL_URL.liver);
useGLTF.preload(MODEL_URL.lung);

function hslToHex(h: number, s: number, l: number): string {
  const c = new THREE.Color();
  c.setHSL(h / 360, s, l);
  return '#' + c.getHexString();
}

// ----- Single region (shared between GLB-mesh and primitive-mesh paths) -----

interface RegionVisualProps {
  region: RegionDef;
  index: number;
  total: number;
  hue: [number, number];
  hovered: boolean;
  selected: boolean;
  onHover: (slug: string | null) => void;
  onSelect: (slug: string) => void;
  geometry?: THREE.BufferGeometry; // if from GLB
  accentColor: string;
  label?: { offset?: [number, number, number] };
}

function RegionVisual(props: RegionVisualProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { region, index, total, hue, hovered, selected, onHover, onSelect, geometry, accentColor } = props;

  const baseHue = hue[0] + (hue[1] - hue[0]) * (index / Math.max(1, total - 1));
  const baseColor = useMemo(() => hslToHex(baseHue, 0.34, 0.62), [baseHue]);
  const emissiveColor = useMemo(() => hslToHex(baseHue, 0.6, 0.5), [baseHue]);

  useFrame((_, delta) => {
    const m = meshRef.current;
    if (!m) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    const targetEm = selected ? 0.55 : hovered ? 0.28 : 0.05;
    mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetEm, 6, delta);
    const targetColor = new THREE.Color(selected ? accentColor : baseColor);
    mat.color.lerp(targetColor, Math.min(1, 8 * delta));
  });

  const primitiveGeom = useMemo(() => {
    if (geometry) return null;
    if (region.shape === 'box') return <boxGeometry args={[1, 1, 1]} />;
    return <sphereGeometry args={[0.5, 32, 32]} />;
  }, [geometry, region.shape]);

  const usePosition = !geometry; // GLB meshes carry their own world coords
  const useScale = !geometry;

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        position={usePosition ? region.position : undefined}
        scale={useScale ? (region.scale ?? [0.4, 0.4, 0.4]) : undefined}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(region.slug);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(region.slug);
        }}
        castShadow
        receiveShadow
      >
        {primitiveGeom}
        <meshStandardMaterial
          color={baseColor}
          emissive={emissiveColor}
          emissiveIntensity={0.05}
          roughness={0.42}
          metalness={0.06}
        />
      </mesh>

      {(hovered || selected) && (
        <Html
          position={
            geometry
              ? labelPositionFor(geometry)
              : [region.position[0], region.position[1] + (region.scale?.[1] ?? 0.4) + 0.18, region.position[2]]
          }
          center
          distanceFactor={8}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono, ui-monospace)',
              fontSize: 11,
              padding: '4px 8px',
              background: 'rgb(var(--accent) / 0.94)',
              color: 'rgb(var(--bg))',
              borderRadius: 2,
              whiteSpace: 'nowrap',
              transform: 'translateY(-4px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.22)',
            }}
          >
            {region.name}
          </div>
        </Html>
      )}
    </group>
  );
}

function labelPositionFor(geom: THREE.BufferGeometry): [number, number, number] {
  if (!geom.boundingBox) geom.computeBoundingBox();
  const bb = geom.boundingBox!;
  const c = new THREE.Vector3();
  bb.getCenter(c);
  return [c.x, bb.max.y + 0.05, c.z];
}

// ----- Brain: 10 named lobes from GLB + 2 primitive (cerebellum, corpus-callosum) -----

function BrainModel({
  hovered,
  selected,
  onHover,
  onSelect,
  accentColor,
}: {
  hovered: string | null;
  selected: string | null;
  onHover: (slug: string | null) => void;
  onSelect: (slug: string) => void;
  accentColor: string;
}) {
  const gltf = useGLTF(MODEL_URL.brain) as unknown as { nodes: Record<string, THREE.Mesh> };
  const regions = regionsFor('brain');
  const hue = ORGAN_CONFIG.brain.paletteHue;

  return (
    <group>
      {regions.map((r, i) => {
        const node = gltf.nodes?.[r.slug];
        const geometry = node?.geometry;
        return (
          <RegionVisual
            key={r.slug}
            region={r}
            index={i}
            total={regions.length}
            hue={hue}
            hovered={hovered === r.slug}
            selected={selected === r.slug}
            onHover={onHover}
            onSelect={onSelect}
            geometry={geometry}
            accentColor={accentColor}
          />
        );
      })}
    </group>
  );
}

// ----- Liver / Lung: single GLB shell + region markers inside -----

function ShelledModel({
  organ,
  hovered,
  selected,
  onHover,
  onSelect,
  accentColor,
}: {
  organ: 'liver' | 'lung';
  hovered: string | null;
  selected: string | null;
  onHover: (slug: string | null) => void;
  onSelect: (slug: string) => void;
  accentColor: string;
}) {
  const gltf = useGLTF(MODEL_URL[organ]) as unknown as { nodes: Record<string, THREE.Mesh> };
  const shellName = organ === 'liver' ? 'liver-shell' : 'lung-shell';
  const shellGeom = gltf.nodes?.[shellName]?.geometry;

  const regions = regionsFor(organ);
  const hue = ORGAN_CONFIG[organ].paletteHue;

  // Compute shell bounding box once to position region markers within it
  const shellBbox = useMemo(() => {
    if (!shellGeom) return null;
    if (!shellGeom.boundingBox) shellGeom.computeBoundingBox();
    return shellGeom.boundingBox!.clone();
  }, [shellGeom]);

  return (
    <group>
      {shellGeom && (
        <mesh geometry={shellGeom} castShadow receiveShadow>
          <meshStandardMaterial
            color={organ === 'liver' ? '#9b3b2e' : '#b8b8d0'}
            roughness={0.55}
            metalness={0.05}
            transparent
            opacity={0.32}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {regions.map((r, i) => {
        // Project the placeholder [-1,1] region position into the shell bbox space
        const pos: [number, number, number] = shellBbox
          ? [
              shellBbox.min.x + (r.position[0] + 1) * 0.5 * (shellBbox.max.x - shellBbox.min.x),
              shellBbox.min.y + (r.position[1] + 1) * 0.5 * (shellBbox.max.y - shellBbox.min.y),
              shellBbox.min.z + (r.position[2] + 1) * 0.5 * (shellBbox.max.z - shellBbox.min.z),
            ]
          : r.position;
        const adjusted: RegionDef = { ...r, position: pos, scale: [0.13, 0.13, 0.13], shape: 'sphere' };
        return (
          <RegionVisual
            key={r.slug}
            region={adjusted}
            index={i}
            total={regions.length}
            hue={hue}
            hovered={hovered === r.slug}
            selected={selected === r.slug}
            onHover={onHover}
            onSelect={onSelect}
            accentColor={accentColor}
          />
        );
      })}
    </group>
  );
}

// ----- Camera rig -----

function CameraRig({
  selected,
  regions,
  defaultDistance,
  controlsRef,
  interactingRef,
}: {
  selected: string | null;
  regions: RegionDef[];
  defaultDistance: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  interactingRef: React.RefObject<boolean>;
}) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 0.2, defaultDistance));
  const animating = useRef(false);
  const reduced = useMemo(() => prefersReducedMotion(), []);

  useEffect(() => {
    if (!selected) {
      target.current.set(0, 0, 0);
      desiredPos.current.set(0, 0.2, defaultDistance);
    } else {
      const r = regions.find((x) => x.slug === selected);
      if (!r) return;
      target.current.set(...r.position);
      const dir = new THREE.Vector3(...r.position).normalize();
      if (dir.lengthSq() < 0.01) dir.set(0, 0.4, 1).normalize();
      // Gentle focus framing — keeps surrounding anatomy in view (was 0.6, felt too tight).
      const dist = defaultDistance * 0.82;
      desiredPos.current.copy(new THREE.Vector3(...r.position)).add(dir.multiplyScalar(dist));
    }
    animating.current = true;
    if (reduced) {
      camera.position.copy(desiredPos.current);
      camera.lookAt(target.current);
      const ctrls = controlsRef.current;
      if (ctrls) {
        ctrls.target.copy(target.current);
        ctrls.update();
      }
      animating.current = false;
    }
  }, [selected, regions, camera, defaultDistance, reduced, controlsRef]);

  useFrame((_, delta) => {
    if (reduced) return;
    if (!animating.current) return;
    if (interactingRef.current) {
      // User took over; release control immediately.
      animating.current = false;
      return;
    }

    const dx = desiredPos.current.x - camera.position.x;
    const dy = desiredPos.current.y - camera.position.y;
    const dz = desiredPos.current.z - camera.position.z;
    const dist2 = dx * dx + dy * dy + dz * dz;

    if (dist2 < 0.0025) {
      camera.position.copy(desiredPos.current);
      camera.lookAt(target.current);
      const ctrls = controlsRef.current;
      if (ctrls) {
        ctrls.target.copy(target.current);
        ctrls.update();
      }
      animating.current = false;
      return;
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, 2.6, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, 2.6, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, 2.6, delta);

    const ctrls = controlsRef.current;
    if (ctrls) {
      ctrls.target.lerp(target.current, Math.min(1, 4 * delta));
      ctrls.update();
    } else {
      camera.lookAt(target.current);
    }
  });

  return null;
}

// ----- Zoom-out release: scrolling the wheel outward past the overview
//       distance deselects the focused region and returns to the full view. -----

function ZoomOutReleaser({
  selected,
  defaultDistance,
  controlsRef,
  onReset,
}: {
  selected: string | null;
  defaultDistance: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onReset?: () => void;
}) {
  const { camera, gl } = useThree();
  useEffect(() => {
    if (!selected || !onReset) return;
    const el = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY <= 0) return; // only react to the zoom-out direction
      const ctrls = controlsRef.current;
      if (!ctrls) return;
      if (camera.position.distanceTo(ctrls.target) >= defaultDistance * 0.92) {
        onReset();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: true });
    return () => el.removeEventListener('wheel', onWheel);
  }, [selected, defaultDistance, controlsRef, onReset, camera, gl]);
  return null;
}

function ViewerFallback() {
  return (
    <Html center>
      <div className="text-[12px] font-mono text-muted">3B model yükleniyor…</div>
    </Html>
  );
}

function useThemedTokens() {
  const [tokens, setTokens] = useState({ canvasBg: '#f8f5ef', accent: '#0E7D6F' });
  useEffect(() => {
    const read = () => {
      const styles = getComputedStyle(document.documentElement);
      const toRgb = (varName: string, fallback: string) => {
        const v = styles.getPropertyValue(varName).trim();
        if (!v) return fallback;
        const parts = v.split(/[\s,]+/).filter(Boolean).slice(0, 3);
        if (parts.length !== 3) return fallback;
        return `rgb(${parts.join(',')})`;
      };
      setTokens({
        canvasBg: toRgb('--canvas-bg', '#f8f5ef'),
        accent: toRgb('--accent', '#0E7D6F'),
      });
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    return () => mo.disconnect();
  }, []);
  return tokens;
}

export function OrganViewer({ organ, selected, hovered, onHover, onSelect, onReset, resetToken = 0 }: Props) {
  const regions = useMemo(() => regionsFor(organ), [organ]);
  const cfg = ORGAN_CONFIG[organ];
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const interactingRef = useRef(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const { canvasBg, accent } = useThemedTokens();

  // Region click counts as "user interacted" too; stop autoRotate after click.
  useEffect(() => {
    if (selected !== null && !userInteracted) setUserInteracted(true);
  }, [selected, userInteracted]);

  // Reset-token bump → fully restore initial state (autoRotate + camera + controls).
  useEffect(() => {
    if (resetToken === 0) return;
    setUserInteracted(false);
    const ctrls = controlsRef.current;
    if (ctrls) {
      ctrls.reset();
    }
  }, [resetToken]);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.3, cfg.cameraDistance], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      style={{ width: '100%', height: '100%' }}
      shadows
    >
      <color attach="background" args={[canvasBg]} />

      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 5]} intensity={1.0} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-5, 2, -3]} intensity={0.4} color="#cfe9ff" />
      <directionalLight position={[0, -4, 2]} intensity={0.25} color="#fff1e0" />

      <Suspense fallback={<ViewerFallback />}>
        <group scale={cfg.groupScale}>
          {organ === 'brain' ? (
            <BrainModel
              hovered={hovered}
              selected={selected}
              onHover={onHover}
              onSelect={onSelect}
              accentColor={accent}
            />
          ) : (
            <ShelledModel
              organ={organ}
              hovered={hovered}
              selected={selected}
              onHover={onHover}
              onSelect={onSelect}
              accentColor={accent}
            />
          )}
        </group>

        <ContactShadows position={[0, -1.5, 0]} opacity={0.28} scale={6} blur={2.4} far={3.5} />
      </Suspense>

      <CameraRig
        selected={selected}
        regions={regions}
        defaultDistance={cfg.cameraDistance}
        controlsRef={controlsRef}
        interactingRef={interactingRef}
      />
      <ZoomOutReleaser
        selected={selected}
        defaultDistance={cfg.cameraDistance}
        controlsRef={controlsRef}
        onReset={onReset}
      />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={true}
        zoomSpeed={0.7}
        rotateSpeed={0.9}
        minDistance={cfg.cameraDistance * 0.35}
        maxDistance={cfg.cameraDistance * 2.2}
        enableDamping
        dampingFactor={0.14}
        autoRotate={!userInteracted && selected === null}
        autoRotateSpeed={0.35}
        onStart={() => {
          interactingRef.current = true;
          if (!userInteracted) setUserInteracted(true);
        }}
        onEnd={() => {
          interactingRef.current = false;
        }}
      />
    </Canvas>
  );
}
