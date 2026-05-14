'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useRef, useMemo, useState, useEffect, useCallback, Suspense } from 'react';

/* ── Material configs matching the CARVIS app exactly ───────────────────────── */

const SHELL_STYLE = {
  color:     0xbfa0b0,   // pinkish-gray cortex
  emissive:  0x200810,
  roughness: 0.70,
  metalness: 0.00,
};

const TUMOUR_META: Record<string, { color: string; emissive: string }> = {
  ncr: { color: '#c0392b', emissive: '#5a0a05' },   // deep red – necrotic core
  ed:  { color: '#1a8fa0', emissive: '#062e34' },   // teal – edema
  et:  { color: '#e8a000', emissive: '#5a3c00' },   // amber-gold – enhancing tumour
};

const LEGEND = [
  { color: '#c0392b', label: 'NCR  Nekroz' },
  { color: '#1a8fa0', label: 'ED   Ödem'  },
  { color: '#e8a000', label: 'ET   Tümör'  },
];

/* ── GLB meshes ──────────────────────────────────────────────────────────────── */

function BrainMeshes({ clipPlane, shellOpacity }: { clipPlane: THREE.Plane; shellOpacity: number }) {
  const { scene } = useGLTF('/brain_mesh.glb');

  const { shell, tumours } = useMemo(() => {
    const shellMeshes: THREE.Mesh[] = [];
    const tumourMeshes: THREE.Mesh[] = [];

    scene.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const name = mesh.name.toLowerCase();

      if (name === 'brain') {
        // ── Real patient brain shell – semi-transparent PBR ──────────────
        const mat = new THREE.MeshPhysicalMaterial({
          color:              new THREE.Color(SHELL_STYLE.color),
          emissive:           new THREE.Color(SHELL_STYLE.emissive),
          roughness:          SHELL_STYLE.roughness,
          metalness:          SHELL_STYLE.metalness,
          transparent:        true,
          opacity:            shellOpacity,
          side:               THREE.FrontSide,
          depthWrite:         false,
          clearcoat:          0.30,
          clearcoatRoughness: 0.45,
          clippingPlanes:     [clipPlane],
        });
        const clone = new THREE.Mesh(mesh.geometry, mat);
        clone.name = 'brain';
        shellMeshes.push(clone);

        // BackSide silhouette outline (same trick as app)
        const outMat = new THREE.MeshBasicMaterial({
          color:       new THREE.Color(SHELL_STYLE.color),
          side:        THREE.BackSide,
          transparent: true,
          opacity:     shellOpacity * 0.30,
          depthWrite:  false,
          clippingPlanes: [clipPlane],
        });
        const outline = new THREE.Mesh(mesh.geometry, outMat);
        outline.scale.setScalar(1.012);
        outline.name = 'brain_outline';
        shellMeshes.push(outline);
      } else {
        // ── Tumour label mesh ─────────────────────────────────────────────
        const meta = TUMOUR_META[name] ?? TUMOUR_META['et'];
        const baseCol  = new THREE.Color(meta.color);
        const emisCol  = new THREE.Color(meta.emissive);
        const mat = new THREE.MeshStandardMaterial({
          color:          baseCol,
          emissive:       emisCol,
          emissiveIntensity: 1.0,
          roughness:      0.38,
          metalness:      0.04,
          transparent:    true,
          opacity:        0.92,
          side:           THREE.DoubleSide,
          clippingPlanes: [clipPlane],
        });
        const clone = new THREE.Mesh(mesh.geometry, mat);
        clone.name = name;
        tumourMeshes.push(clone);
      }
    });

    return { shell: shellMeshes, tumours: tumourMeshes };
  }, [scene, clipPlane]);

  // Update shell opacity live when slider moves
  useEffect(() => {
    shell.forEach((m) => {
      if (m.name === 'brain') {
        (m.material as THREE.MeshPhysicalMaterial).opacity = shellOpacity;
      } else if (m.name === 'brain_outline') {
        (m.material as THREE.MeshBasicMaterial).opacity = shellOpacity * 0.30;
      }
    });
  }, [shell, shellOpacity]);

  return (
    <>
      {shell.map((m, i)   => <primitive key={`shell-${i}`}  object={m} />)}
      {tumours.map((m, i) => <primitive key={`tumour-${i}`} object={m} />)}
    </>
  );
}

/* ── Scene ───────────────────────────────────────────────────────────────────── */

function BrainScene({
  clipX, shellOpacity, paused,
}: {
  clipX: number; shellOpacity: number; paused: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef  = useRef<THREE.PointLight>(null);
  const { gl }   = useThree();

  useEffect(() => {
    gl.localClippingEnabled = true;
    gl.toneMapping        = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;
    return () => { gl.localClippingEnabled = false; };
  }, [gl]);

  // Stable clip plane — update constant on every clipX change
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), clipX), []);
  useEffect(() => { clipPlane.constant = clipX; }, [clipX, clipPlane]);

  useFrame(({ clock }, delta) => {
    if (!paused && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.22;
    }
    // Pulsing inner glow
    if (glowRef.current) {
      glowRef.current.intensity = 0.20 + Math.sin(clock.elapsedTime * 1.6) * 0.10;
    }
  });

  return (
    <>
      {/* Lighting — matches the CARVIS app */}
      <hemisphereLight args={[0xc0d0e8, 0x180808, 0.30]} />
      <directionalLight position={[2, 2.5, 2]}    intensity={1.20} color="#fff6e8" />
      <directionalLight position={[-2, -0.3, 1]}  intensity={0.35} color="#7ab0e0" />
      <directionalLight position={[0, 2, -2.5]}   intensity={0.45} color="#ffe080" />
      <directionalLight position={[0, -2, 0.5]}   intensity={0.20} color="#203858" />
      {/* Inner tumour glow */}
      <pointLight ref={glowRef} position={[0, 0, 0]} intensity={0.25} color="#ff7040" distance={2.5} />

      <group ref={groupRef} rotation={[0.08, 0.4, 0]}>
        <Suspense fallback={null}>
          <BrainMeshes clipPlane={clipPlane} shellOpacity={shellOpacity} />
        </Suspense>
      </group>

      <OrbitControls
        enablePan={false}
        minDistance={1.5} maxDistance={5.0}
        dampingFactor={0.06} enableDamping
        autoRotateSpeed={0}
      />
    </>
  );
}

/* ── Loading spinner ─────────────────────────────────────────────────────────── */
function Loader() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
        <span className="font-mono text-[10px] text-white/30 uppercase tracking-widest">Yükleniyor…</span>
      </div>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────────────────────────── */

interface Props { onLoad?: () => void }

export function HeroBrain3D({ onLoad }: Props) {
  const [clipX,        setClipX]        = useState(1.2);
  const [shellOpacity, setShellOpacity] = useState(0.14);
  const [interacting,  setInteracting]  = useState(false);
  const [mounted,      setMounted]      = useState(false);

  useEffect(() => {
    setMounted(true);
    const t = setTimeout(() => onLoad?.(), 800);
    return () => clearTimeout(t);
  }, [onLoad]);

  const onDown = useCallback(() => setInteracting(true),  []);
  const onUp   = useCallback(() => setInteracting(false), []);

  if (!mounted) return null;

  return (
    <div className="relative w-full h-full select-none" style={{ minHeight: 360 }}>
      <Canvas
        camera={{ position: [0, 0.3, 3.2], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerLeave={onUp}
      >
        <BrainScene clipX={clipX} shellOpacity={shellOpacity} paused={interacting} />
      </Canvas>

      {/* ── Controls overlay ── */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10 pointer-events-auto">
        {/* Clip slider */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-widest text-white/40 w-12 text-right">✂ Kesit</span>
          <input
            type="range" min={-1.2} max={1.2} step={0.01}
            value={clipX}
            onChange={(e) => setClipX(parseFloat(e.target.value))}
            className="w-28 cursor-pointer"
            style={{ accentColor: '#3FE0BC', opacity: 0.75 }}
            aria-label="Kesit düzlemi"
            onPointerDown={(e) => e.stopPropagation()}
          />
        </div>
        {/* Shell opacity slider */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-widest text-white/40 w-12 text-right">Kabuk</span>
          <input
            type="range" min={0} max={0.40} step={0.01}
            value={shellOpacity}
            onChange={(e) => setShellOpacity(parseFloat(e.target.value))}
            className="w-28 cursor-pointer"
            style={{ accentColor: '#3FE0BC', opacity: 0.75 }}
            aria-label="Kabuk saydamlığı"
            onPointerDown={(e) => e.stopPropagation()}
          />
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
        {LEGEND.map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: l.color }} />
            <span className="font-mono text-[9px] text-white/50 uppercase tracking-wider">{l.label}</span>
          </div>
        ))}
      </div>

      {/* ── Hint ── */}
      <div className="absolute bottom-4 right-3 font-mono text-[9px] text-white/25 uppercase tracking-wider">
        Sürükle · Döndür
      </div>
    </div>
  );
}
