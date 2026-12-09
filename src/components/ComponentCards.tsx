"use client";

import { useState, useRef, useCallback } from "react";

export interface ComponentCardItem {
  code: string;
  label: string;
  title: string;
  desc: string;
  temp: string;
  shelfLife: string;
  method: string;
  indication: string;
  protocols: string[];
  accent: string;
  bgGradient: string;
}

export default function ComponentCards({ cards }: { cards: ComponentCardItem[] }) {
  const [active, setActive] = useState<number>(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = inspectorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (y - 0.5) * -8,
      ry: (x - 0.5) * 8,
      mx: x * 100,
      my: y * 100,
    });
  }, []);

  const resetTilt = useCallback(() => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50 });
  }, []);

  const current = cards[active] || cards[0];
  if (!current) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: 6-Chamber Selector Grid */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((card, i) => {
          const isActive = active === i;
          return (
            <button
              key={card.code}
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              className="text-left transition-all duration-200"
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: "20px",
                padding: "22px",
                cursor: "pointer",
                background: isActive ? "#09090f" : "#ffffff",
                border: isActive ? `1.5px solid ${card.accent}` : "1px solid #e2e8f0",
                boxShadow: isActive
                  ? "0 18px 40px rgba(9,9,15,0.22)"
                  : "0 8px 24px rgba(9,9,15,0.04)",
                transform: isActive ? "translateY(-2px)" : "translateY(0)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                minHeight: "176px",
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color: isActive ? card.accent : "#64748b",
                  }}
                >
                  {card.code} · {card.label}
                </span>
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    color: isActive ? "#fff" : "#09090f",
                    background: isActive ? "rgba(255,255,255,0.1)" : "#f1f5f9",
                    border: isActive ? "1px solid rgba(255,255,255,0.16)" : "1px solid #cbd5e1",
                    padding: "4px 10px",
                    borderRadius: "999px",
                  }}
                >
                  {card.temp}
                </span>
              </div>

              <div>
                <h3
                  style={{
                    fontWeight: 800,
                    fontSize: "1.18rem",
                    color: isActive ? "#fff" : "#09090f",
                    lineHeight: 1.2,
                    marginBottom: "8px",
                  }}
                >
                  {card.title.replace("\n", " ")}
                </h3>
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: isActive ? "rgba(148,163,184,0.9)" : "#475569",
                    }}
                  >
                    Viability: <strong style={{ color: isActive ? "#fff" : "#09090f" }}>{card.shelfLife}</strong>
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: isActive ? card.accent : "var(--color-crimson)",
                    }}
                  >
                    {isActive ? "Inspecting ●" : "Inspect →"}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right: 3D-Tilt Live Chamber Spotlight Panel */}
      <div className="lg:col-span-5" style={{ perspective: "1200px" }}>
        <div
          ref={inspectorRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
          style={{
            height: "100%",
            position: "relative",
            overflow: "hidden",
            borderRadius: "24px",
            padding: "30px",
            background: current.bgGradient,
            border: `1px solid ${current.accent}`,
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: "transform 0.16s ease, border-color 0.3s ease",
            boxShadow: "0 28px 64px rgba(9,9,15,0.28)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Cursor spotlight */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.12) 0%, transparent 55%)`,
              pointerEvents: "none",
            }}
          />

          {/* Decorative corner ring */}
          <div
            style={{
              position: "absolute",
              top: "-55px",
              right: "-55px",
              width: "210px",
              height: "210px",
              borderRadius: "50%",
              border: `1px solid ${current.accent}`,
              opacity: 0.25,
              pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative", zIndex: 10 }}>
            <div className="flex items-center justify-between gap-2 mb-5">
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.26em",
                  textTransform: "uppercase",
                  color: current.accent,
                }}
              >
                {current.code} · {current.label}
              </span>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  color: "#fff",
                  background: "rgba(255,255,255,0.09)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  padding: "5px 12px",
                  borderRadius: "999px",
                }}
              >
                {current.temp}
              </span>
            </div>

            <h3
              style={{
                fontWeight: 900,
                fontSize: "clamp(1.6rem, 2.4vw, 2.1rem)",
                color: "#fff",
                lineHeight: 1.12,
                letterSpacing: "-0.02em",
                marginBottom: "12px",
              }}
            >
              {current.title.replace("\n", " ")}
            </h3>

            <p
              style={{
                color: "rgba(248,250,252,0.78)",
                fontSize: "0.9rem",
                lineHeight: 1.65,
                marginBottom: "22px",
              }}
            >
              {current.desc}
            </p>

            {/* 2x2 Chamber Telemetry Specs */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { k: "Viability Window", v: current.shelfLife },
                { k: "Preservative / Method", v: current.method },
                { k: "Thermal Spec", v: current.temp },
                { k: "Clinical Indication", v: current.indication },
              ].map((spec) => (
                <div
                  key={spec.k}
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    padding: "11px 13px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: "rgba(148,163,184,0.85)",
                      marginBottom: "4px",
                    }}
                  >
                    {spec.k}
                  </div>
                  <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#fff" }}>{spec.v}</div>
                </div>
              ))}
            </div>

            {/* Handling Protocol Chips */}
            <div className="flex flex-wrap gap-2 mb-6">
              {current.protocols.map((proto) => (
                <span
                  key={proto}
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "#e2e8f0",
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    padding: "5px 10px",
                    borderRadius: "8px",
                  }}
                >
                  ✓ {proto}
                </span>
              ))}
            </div>
          </div>

          <div
            className="flex flex-wrap gap-2.5 pt-4"
            style={{ position: "relative", zIndex: 10, borderTop: "1px solid rgba(255,255,255,0.12)" }}
          >
            <a
              href="#need-blood"
              style={{
                flex: "1 1 auto",
                textAlign: "center",
                background: "#fff",
                color: "#09090f",
                fontSize: "10px",
                fontWeight: 800,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                padding: "11px 16px",
                borderRadius: "10px",
                textDecoration: "none",
              }}
            >
              Check Nearby Stock
            </a>
            <a
              href="#sos-requests"
              style={{
                flex: "1 1 auto",
                textAlign: "center",
                background: "rgba(220,38,38,0.85)",
                color: "#fff",
                fontSize: "10px",
                fontWeight: 800,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                padding: "11px 16px",
                borderRadius: "10px",
                textDecoration: "none",
              }}
            >
              Post SOS Request
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
