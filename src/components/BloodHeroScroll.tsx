"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STORY_SCENES = [
  {
    from: 0.14,
    to: 0.35,
    label: "Stage 01 · Screening & Separation",
    badge: "+22°C Processing",
    text: "Every donated unit is NAT-tested, cross-matched, and centrifuged into packed RBCs, plasma, and platelets.",
    align: "right" as const,
  },
  {
    from: 0.36,
    to: 0.58,
    label: "Stage 02 · RBC Thermal Vault",
    badge: "+4.1°C Regulated",
    text: "Red blood cells stay viable up to 42 days inside dual-compressor vaults monitored every 5 seconds.",
    align: "left" as const,
  },
  {
    from: 0.59,
    to: 0.8,
    label: "Stage 03 · Cryo Plasma Preservation",
    badge: "-80.2°C Ultra-Cold",
    text: "Fresh frozen plasma and cryoprecipitate are locked in liquid-nitrogen-backed chambers for up to 12 months.",
    align: "right" as const,
  },
  {
    from: 0.81,
    to: 1.0,
    label: "Stage 04 · Hospital Dispatch",
    badge: "< 18 min Dispatch",
    text: "GPS-tracked isothermal transport cases deliver matched units to surgical suites and trauma centers 24/7.",
    align: "left" as const,
  },
];

function createBloodCellGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 40, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r2 = Math.min(1, x * x + z * z);
    const thickness = 0.2 + 0.52 * r2 * (1 - 0.18 * r2);
    pos.setY(i, y * thickness);
  }
  geo.computeVertexNormals();
  return geo;
}

interface CellSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
}

function BloodCellsCluster({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const cellGeo = useMemo(() => createBloodCellGeometry(), []);

  const cells = useMemo<CellSpec[]>(() => {
    const list: CellSpec[] = [];
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const radius = 1.6 + (i % 4) * 0.85;
      list.push({
        pos: [
          Math.cos(angle) * radius + ((i % 3) - 1) * 0.4,
          ((i % 5) - 2) * 0.75,
          Math.sin(angle) * radius - 0.8,
        ],
        rot: [i * 0.6, i * 0.9, i * 0.4],
        scale: 0.24 + (i % 4) * 0.08,
        speed: 0.35 + (i % 5) * 0.12,
        phase: i * 0.7,
      });
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progressRef.current;
    if (!groupRef.current) return;

    groupRef.current.rotation.y = t * 0.14 + p * Math.PI * 2.2;
    groupRef.current.rotation.x = Math.sin(p * Math.PI) * 0.35;

    groupRef.current.children.forEach((child, idx) => {
      const spec = cells[idx];
      if (!spec) return;
      child.rotation.x = spec.rot[0] + t * spec.speed * 0.5;
      child.rotation.z = spec.rot[2] + t * spec.speed * 0.4;
      child.position.y = spec.pos[1] + Math.sin(t * spec.speed + spec.phase) * 0.18;
    });
  });

  return (
    <group ref={groupRef}>
      {cells.map((c, idx) => (
        <mesh key={idx} geometry={cellGeo} position={c.pos} rotation={c.rot} scale={c.scale}>
          <meshStandardMaterial
            color={idx % 5 === 0 ? "#ef4444" : "#b91c1c"}
            roughness={0.28}
            metalness={0.18}
            emissive="#450a0a"
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}
    </group>
  );
}

function CryoRings({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progressRef.current;
    if (outerRef.current) {
      outerRef.current.rotation.x = Math.PI / 3 + p * Math.PI * 1.4;
      outerRef.current.rotation.y = t * 0.25 + p * 2.0;
    }
    if (innerRef.current) {
      innerRef.current.rotation.x = -Math.PI / 4 + t * 0.2;
      innerRef.current.rotation.z = p * Math.PI * 2;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.35;
      const pulse = 1 + Math.sin(t * 2.2) * 0.04 + p * 0.18;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[0.4, 0, -0.4]}>
      <mesh ref={outerRef}>
        <torusGeometry args={[2.55, 0.022, 16, 120]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
      </mesh>
      <mesh ref={innerRef}>
        <torusGeometry args={[1.95, 0.028, 16, 120]} />
        <meshBasicMaterial color="#dc2626" transparent opacity={0.65} />
      </mesh>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color="#1e293b"
          wireframe
          emissive="#38bdf8"
          emissiveIntensity={0.75}
        />
      </mesh>
    </group>
  );
}

function CryoParticles() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(1200);
    for (let i = 0; i < 1200; i += 3) {
      arr[i] = (Math.random() - 0.5) * 20;
      arr[i + 1] = (Math.random() - 0.5) * 12;
      arr[i + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.02;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial size={0.045} color="#38bdf8" sizeAttenuation transparent opacity={0.55} />
    </Points>
  );
}

function ScrollCamera({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const { camera } = useThree();

  useFrame(() => {
    const p = progressRef.current;
    const targetX = Math.sin(p * Math.PI * 1.5) * 1.6;
    const targetY = 0.4 - p * 0.8;
    const targetZ = 6.8 - p * 2.2;

    camera.position.x += (targetX - camera.position.x) * 0.08;
    camera.position.y += (targetY - camera.position.y) * 0.08;
    camera.position.z += (targetZ - camera.position.z) * 0.08;
    camera.lookAt(0, 0, -0.4);
  });

  return null;
}

export default function BloodHeroScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const activeStoryRef = useRef(-1);
  const [storyIdx, setStoryIdx] = useState(-1);
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const overlay = overlayRef.current;
    if (!container) return;

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.5,
      onUpdate(self) {
        progressRef.current = self.progress;
        setProgressPct(Math.round(self.progress * 100));

        const idx = STORY_SCENES.findIndex(
          (s) => self.progress >= s.from && self.progress <= s.to
        );
        if (idx !== activeStoryRef.current) {
          activeStoryRef.current = idx;
          setStoryIdx(idx);
        }
      },
    });

    let overlayTween: gsap.core.Tween | undefined;
    if (overlay) {
      overlayTween = gsap.to(overlay, {
        opacity: 0,
        y: -40,
        ease: "power2.in",
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "9% top",
          scrub: true,
        },
      });
    }

    return () => {
      st.kill();
      overlayTween?.kill();
    };
  }, []);

  const currentScene = storyIdx >= 0 ? STORY_SCENES[storyIdx] : null;

  return (
    <div ref={containerRef} className="relative" style={{ height: "500vh" }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <Canvas
          camera={{ position: [0, 0.4, 6.8], fov: 50 }}
          gl={{ antialias: true, alpha: false }}
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 65% 45%, #1d0a12 0%, #0b0c14 55%, #07070c 100%)",
          }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[5, 6, 5]} intensity={1.5} color="#ffffff" />
          <pointLight position={[-4, 2, 3]} intensity={2.2} color="#dc2626" />
          <pointLight position={[4, -2, 2]} intensity={1.6} color="#38bdf8" />
          <ScrollCamera progressRef={progressRef} />
          <CryoParticles />
          <CryoRings progressRef={progressRef} />
          <BloodCellsCluster progressRef={progressRef} />
        </Canvas>

        {/* Legibility vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, rgba(9,9,15,0.78) 0%, rgba(9,9,15,0.35) 50%, transparent 100%)",
          }}
        />

        {/* Hero overlay */}
        <div
          ref={overlayRef}
          className="absolute inset-0 flex flex-col justify-center z-10 px-8 md:px-16"
          style={{ paddingTop: "72px", maxWidth: "680px" }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div style={{ width: 28, height: 1, background: "var(--color-ice)" }} />
            <p
              style={{
                color: "var(--color-ice)",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.38em",
                textTransform: "uppercase",
              }}
            >
              Cryogenic Blood Bank · ISO 15189
            </p>
          </div>

          <h1
            style={{
              fontWeight: 900,
              color: "#fff",
              fontSize: "clamp(2.1rem, 4.4vw, 3.6rem)",
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              marginBottom: "1.3rem",
              textTransform: "uppercase",
              textShadow: "0 4px 40px rgba(0,0,0,0.7)",
            }}
          >
            Every Drop
            <br />
            <span style={{ color: "var(--color-crimson-light)" }}>Preserved.</span>
          </h1>

          <div
            style={{
              width: 52,
              height: 2,
              background: "linear-gradient(to right, var(--color-crimson), var(--color-ice))",
              marginBottom: "1.4rem",
            }}
          />

          <p
            style={{
              color: "rgba(248,250,252,0.7)",
              fontSize: "0.92rem",
              lineHeight: 1.8,
              maxWidth: "410px",
              marginBottom: "2.2rem",
            }}
          >
            Automated cold-chain preservation from +4°C packed RBC vaults to -80°C ultra-cold plasma storage. Built for rapid emergency hospital dispatch.
          </p>

          <div className="flex gap-3 flex-wrap mb-8">
            <a
              href="#need-blood"
              style={{
                padding: "13px 30px",
                background: "var(--color-crimson)",
                color: "#fff",
                fontSize: "10px",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                fontWeight: 700,
                borderRadius: "8px",
                boxShadow: "0 6px 28px rgba(220,38,38,0.45)",
                textDecoration: "none",
              }}
            >
              Find Nearest Center
            </a>
            <a
              href="#sos-requests"
              style={{
                padding: "13px 30px",
                background: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(10px)",
                color: "#fff",
                fontSize: "10px",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                fontWeight: 600,
                border: "1px solid rgba(56,189,248,0.35)",
                borderRadius: "8px",
                textDecoration: "none",
              }}
            >
              Post SOS Request
            </a>
          </div>

          <p
            style={{
              color: "rgba(148,163,184,0.7)",
              fontSize: "10px",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
            }}
          >
            ↓ Scroll to inspect cold-chain stages
          </p>
        </div>

        {/* Scroll progress meter (top right) */}
        <div
          className="hidden md:flex items-center gap-3 z-20 pointer-events-none"
          style={{
            position: "absolute",
            top: "92px",
            right: "48px",
            background: "rgba(9,9,15,0.65)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "999px",
            padding: "8px 16px",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--color-ice)",
              animation: "pulse-dot 1.8s infinite",
            }}
          />
          <span
            style={{
              fontSize: "10px",
              fontWeight: 600,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(248,250,252,0.8)",
            }}
          >
            3D Vault Scan · {progressPct}%
          </span>
        </div>

        {/* Story panels during scroll */}
        {currentScene && (
          <div
            key={storyIdx}
            className="absolute pointer-events-none z-20"
            style={{
              bottom: "13%",
              ...(currentScene.align === "right" ? { right: "6vw" } : { left: "6vw" }),
              maxWidth: "360px",
              background: "rgba(9,9,15,0.72)",
              backdropFilter: "blur(14px)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "16px",
              padding: "22px 24px",
              animation: "story-fade-in 0.55s ease forwards",
            }}
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <p
                style={{
                  color: "var(--color-ice)",
                  fontSize: "9px",
                  fontWeight: 700,
                  letterSpacing: "0.28em",
                  textTransform: "uppercase",
                  margin: 0,
                }}
              >
                {currentScene.label}
              </p>
              <span
                style={{
                  fontSize: "9px",
                  fontWeight: 700,
                  color: "#fff",
                  background: "rgba(220,38,38,0.85)",
                  padding: "3px 8px",
                  borderRadius: "999px",
                  whiteSpace: "nowrap",
                }}
              >
                {currentScene.badge}
              </span>
            </div>
            <p
              style={{
                color: "rgba(248,250,252,0.92)",
                fontSize: "0.95rem",
                fontWeight: 500,
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              {currentScene.text}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
