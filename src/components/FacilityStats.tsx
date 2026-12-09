"use client";

import { useRef, useState } from "react";

const STATS = [
  { value: "99.98%", label: "Cold-Chain Uptime" },
  { value: "< 18m", label: "Emergency Dispatch" },
  { value: "4,800+", label: "Cryo Unit Capacity" },
  { value: "24 / 7", label: "NAT Lab Screening" },
];

const TELEMETRY = [
  { zone: "Primary RBC Vault", range: "+2°C to +6°C", current: "+4.1°C", load: "84%" },
  { zone: "Fresh Frozen Plasma", range: "-30°C to -40°C", current: "-34.8°C", load: "76%" },
  { zone: "Cryo-LN2 Reserve", range: "-78°C to -82°C", current: "-80.2°C", load: "62%" },
  { zone: "Platelet Agitator Bay", range: "+20°C to +24°C", current: "+22.0°C", load: "71%" },
];

export default function FacilityStats() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });
  const [hovered, setHovered] = useState(false);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (y - 0.5) * -14,
      ry: (x - 0.5) * 14,
      mx: x * 100,
      my: y * 100,
    });
  }

  return (
    <section style={{ position: "relative", background: "#0c0d15", overflow: "hidden" }}>
      <div className="max-w-7xl mx-auto px-8 md:px-14 py-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <p
            style={{
              color: "var(--color-ice)",
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "0.35em",
              textTransform: "uppercase",
              marginBottom: "18px",
            }}
          >
            Clinical Reliability
          </p>

          <h2
            style={{
              fontWeight: 900,
              fontSize: "clamp(2.2rem, 4vw, 3.4rem)",
              color: "#fff",
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              marginBottom: "20px",
            }}
          >
            Engineered For
            <br />
            <span style={{ color: "rgba(248,250,252,0.4)" }}>Zero Failure.</span>
          </h2>

          <p
            style={{
              color: "rgba(148,163,184,0.85)",
              fontSize: "0.9rem",
              lineHeight: 1.8,
              maxWidth: "440px",
              marginBottom: "40px",
            }}
          >
            Every chamber is backed by triple-redundant power, automated liquid nitrogen failsafes, and continuous barcoded compatibility verification for partner hospitals.
          </p>

          <div
            className="grid grid-cols-2 mb-10"
            style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "28px" }}
          >
            {STATS.map((s, i) => (
              <div
                key={s.label}
                style={{
                  padding: "18px 0",
                  paddingRight: i % 2 === 0 ? "24px" : 0,
                  paddingLeft: i % 2 === 1 ? "24px" : 0,
                  borderRight: i % 2 === 0 ? "1px solid rgba(255,255,255,0.08)" : "none",
                  borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.08)" : "none",
                }}
              >
                <div style={{ fontWeight: 900, fontSize: "2rem", color: "#fff", lineHeight: 1 }}>
                  {s.value}
                </div>
                <div
                  style={{
                    fontSize: "9px",
                    color: "rgba(148,163,184,0.75)",
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    marginTop: "6px",
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Tilt Telemetry Panel */}
        <div style={{ perspective: "1000px" }}>
          <div style={{ position: "relative" }}>
            <div
              style={{
                position: "absolute",
                inset: "-36px",
                background: `radial-gradient(ellipse at ${tilt.mx}% ${tilt.my}%, rgba(220,38,38,0.22) 0%, rgba(56,189,248,0.12) 40%, transparent 70%)`,
                borderRadius: "50%",
                pointerEvents: "none",
              }}
            />
            <div
              ref={cardRef}
              onMouseEnter={() => setHovered(true)}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => {
                setHovered(false);
                setTilt({ rx: 0, ry: 0, mx: 50, my: 50 });
              }}
              style={{
                background: "linear-gradient(155deg, #151824 0%, #0b0c14 100%)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "24px",
                padding: "32px",
                cursor: "pointer",
                transformStyle: "preserve-3d",
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${
                  hovered ? 1.02 : 1
                }, ${hovered ? 1.02 : 1}, 1)`,
                transition: hovered
                  ? "transform 0.1s ease"
                  : "transform 0.6s cubic-bezier(0.23,1,0.32,1)",
                boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p
                    style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      letterSpacing: "0.28em",
                      textTransform: "uppercase",
                      color: "var(--color-ice)",
                    }}
                  >
                    Live Chamber Telemetry
                  </p>
                  <p style={{ fontSize: "1.15rem", fontWeight: 800, color: "#fff" }}>
                    All 4 Storage Zones Nominal
                  </p>
                </div>
                <span
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.16em",
                    color: "#38bdf8",
                    background: "rgba(56,189,248,0.12)",
                    border: "1px solid rgba(56,189,248,0.3)",
                    padding: "5px 12px",
                    borderRadius: "999px",
                  }}
                >
                  AABB · ISO
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {TELEMETRY.map((row) => (
                  <div
                    key={row.zone}
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      borderRadius: "14px",
                      padding: "14px 16px",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "#fff" }}>
                        {row.zone}
                      </span>
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: "0.95rem",
                          color: row.current.startsWith("-")
                            ? "var(--color-ice)"
                            : "var(--color-crimson-light)",
                        }}
                      >
                        {row.current}
                      </span>
                    </div>
                    <div
                      className="flex items-center justify-between"
                      style={{ fontSize: "11px", color: "rgba(148,163,184,0.8)" }}
                    >
                      <span>Spec: {row.range}</span>
                      <span>Capacity: {row.load}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Curved bottom divider */}
      <div style={{ lineHeight: 0, overflow: "hidden" }}>
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" style={{ width: "100%", height: "56px", display: "block" }}>
          <path d="M0,70 C360,0 1080,0 1440,70 L1440,70 L0,70 Z" fill="#09090f" />
        </svg>
      </div>
    </section>
  );
}
