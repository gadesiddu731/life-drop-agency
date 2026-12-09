"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const VAULT_SCENES = [
  {
    from: 0,
    to: 0.34,
    label: "Thermal Integrity",
    heading: "Zero-Degree\nPrecision",
    text: "Dual redundant refrigeration loops and liquid-nitrogen backup keep every chamber locked within ±0.2°C tolerance.",
    align: "left" as const,
  },
  {
    from: 0.35,
    to: 0.68,
    label: "RFID Traceability",
    heading: "Every Bag\nTracked Live",
    text: "Every unit carries an encrypted cryo-RFID tag recording donor screening, centrifuge timestamp, and thermal history.",
    align: "right" as const,
  },
  {
    from: 0.69,
    to: 1.0,
    label: "Rapid Release",
    heading: "Ready for\nCritical Care",
    text: "Automated robotic retrieval picks cross-matched units in under 90 seconds for immediate courier dispatch.",
    align: "left" as const,
  },
];

function CryoRack({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);

  const vials = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; isCrimson: boolean }> = [];
    const rings = [1.15, 1.95];
    rings.forEach((radius, rIdx) => {
      const count = rIdx === 0 ? 10 : 16;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        items.push({
          pos: [Math.cos(a) * radius, (rIdx === 0 ? 0.15 : -0.15), Math.sin(a) * radius],
          isCrimson: (i + rIdx) % 3 !== 0,
        });
      }
    });
    return items;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progressRef.current;
    if (!groupRef.current) return;
    groupRef.current.rotation.y = t * 0.12 + p * Math.PI * 1.8;
    groupRef.current.rotation.x = 0.25 + Math.sin(p * Math.PI) * 0.25;
  });

  return (
    <group ref={groupRef}>
      {/* Central cryo spindle */}
      <mesh>
        <cylinderGeometry args={[0.45, 0.45, 2.3, 32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Base & top cooling plates */}
      <mesh position={[0, -1.0, 0]}>
        <cylinderGeometry args={[2.35, 2.45, 0.12, 48]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <torusGeometry args={[2.25, 0.03, 16, 80]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
      </mesh>

      {/* Blood & plasma cryo canisters */}
      {vials.map((v, idx) => (
        <group key={idx} position={v.pos}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.13, 1.35, 16]} />
            <meshStandardMaterial
              color={v.isCrimson ? "#dc2626" : "#38bdf8"}
              emissive={v.isCrimson ? "#7f1d1d" : "#0369a1"}
              emissiveIntensity={0.65}
              roughness={0.22}
              metalness={0.3}
            />
          </mesh>
          <mesh position={[0, 0.74, 0]}>
            <cylinderGeometry args={[0.145, 0.145, 0.14, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function VaultCamera({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const { camera } = useThree();
  useFrame(() => {
    const p = progressRef.current;
    const targetY = 2.0 - p * 1.4;
    const targetZ = 6.2 - p * 1.5;
    camera.position.y += (targetY - camera.position.y) * 0.08;
    camera.position.z += (targetZ - camera.position.z) * 0.08;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function ColdChainVaultScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const activeRef = useRef(0);
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate(self) {
        progressRef.current = self.progress;
        const idx = VAULT_SCENES.findIndex(
          (s) => self.progress >= s.from && self.progress <= s.to
        );
        if (idx !== -1 && idx !== activeRef.current) {
          activeRef.current = idx;
          setSceneIdx(idx);
        }
      },
    });

    return () => st.kill();
  }, []);

  const scene = VAULT_SCENES[sceneIdx];

  return (
    <div id="cold-chain" ref={containerRef} className="relative" style={{ height: "400vh" }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <Canvas
          camera={{ position: [0, 2.0, 6.2], fov: 48 }}
          gl={{ antialias: true, alpha: false }}
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to bottom, #07080d 0%, #0a101d 50%, #09090f 100%)",
          }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} color="#e0f2fe" />
          <pointLight position={[-4, 2, -2]} intensity={1.8} color="#dc2626" />
          <pointLight position={[3, -2, 3]} intensity={1.4} color="#38bdf8" />
          <VaultCamera progressRef={progressRef} />
          <CryoRack progressRef={progressRef} />
        </Canvas>

        {/* Top label */}
        <div className="absolute top-24 left-0 right-0 flex items-center justify-center z-20 pointer-events-none">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: 32, height: 1, background: "rgba(56,189,248,0.45)" }} />
            <p
              style={{
                color: "rgba(248,250,252,0.7)",
                fontSize: "9px",
                fontWeight: 700,
                letterSpacing: "0.42em",
                textTransform: "uppercase",
                margin: 0,
              }}
            >
              HEMAVAULT Cryo Architecture
            </p>
            <div style={{ width: 32, height: 1, background: "rgba(56,189,248,0.45)" }} />
          </div>
        </div>

        {/* Story panel */}
        {scene && (
          <div
            key={sceneIdx}
            className="absolute z-20 pointer-events-none"
            style={{
              bottom: "13%",
              ...(scene.align === "right"
                ? { right: "6vw", textAlign: "right" }
                : { left: "6vw", textAlign: "left" }),
              maxWidth: "380px",
              animation: "story-fade-in 0.55s ease forwards",
            }}
          >
            <p
              style={{
                color: "var(--color-ice)",
                fontSize: "9px",
                fontWeight: 700,
                letterSpacing: "0.35em",
                textTransform: "uppercase",
                marginBottom: "10px",
              }}
            >
              {scene.label}
            </p>
            <div
              style={{
                width: 32,
                height: 1.5,
                background: "var(--color-crimson-light)",
                marginBottom: "14px",
                marginLeft: scene.align === "right" ? "auto" : 0,
              }}
            />
            <h3
              style={{
                fontWeight: 900,
                fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
                color: "#fff",
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                marginBottom: "12px",
                whiteSpace: "pre-line",
              }}
            >
              {scene.heading}
            </h3>
            <p
              style={{
                color: "rgba(248,250,252,0.72)",
                fontSize: "0.86rem",
                lineHeight: 1.75,
              }}
            >
              {scene.text}
            </p>
          </div>
        )}

        {/* Progress dots */}
        <div
          className="absolute z-20 flex flex-col gap-2 pointer-events-none"
          style={{ right: "28px", top: "50%", transform: "translateY(-50%)" }}
        >
          {VAULT_SCENES.map((_, i) => (
            <div
              key={i}
              style={{
                width: 4,
                height: i === sceneIdx ? 22 : 6,
                borderRadius: 99,
                background: i === sceneIdx ? "var(--color-crimson-light)" : "rgba(255,255,255,0.25)",
                transition: "all 0.35s ease",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
