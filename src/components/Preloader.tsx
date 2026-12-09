"use client";

import { useEffect, useState } from "react";

export default function Preloader() {
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setFading(true), 1700);
    const t2 = setTimeout(() => setGone(true), 2550);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#07070c",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: fading ? 0 : 1,
        transition: "opacity 0.85s cubic-bezier(0.4, 0, 0.2, 1)",
        pointerEvents: fading ? "none" : "all",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 60% 42% at 50% 50%, rgba(220,38,38,0.16) 0%, rgba(56,189,248,0.06) 45%, transparent 72%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          animation: "preloader-rise 0.9s cubic-bezier(0.16,1,0.3,1) 0.1s forwards",
          opacity: 0,
          textAlign: "center",
          marginBottom: "6px",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(2.4rem, 7vw, 5rem)",
            fontWeight: 700,
            letterSpacing: "0.38em",
            textTransform: "uppercase",
            color: "transparent",
            backgroundImage:
              "linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.75) 40%, #ef4444 55%, #ffffff 75%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            backgroundSize: "200% 100%",
            animation:
              "preloader-shimmer 2.4s ease 0.4s infinite, preloader-rise 0.9s cubic-bezier(0.16,1,0.3,1) 0.1s forwards",
            margin: 0,
            lineHeight: 1,
          }}
        >
          HEMAVAULT · LIFEDROP
        </p>
      </div>

      <div
        style={{
          width: "180px",
          height: "1px",
          background:
            "linear-gradient(to right, transparent, rgba(220,38,38,0.5), rgba(56,189,248,0.5), transparent)",
          margin: "18px 0",
          animation: "preloader-rise 0.7s ease 0.35s forwards",
          opacity: 0,
        }}
      />

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "9px",
          fontWeight: 600,
          letterSpacing: "0.52em",
          textTransform: "uppercase",
          color: "rgba(148,163,184,0.75)",
          animation: "preloader-rise 0.7s ease 0.45s forwards",
          opacity: 0,
          margin: 0,
          marginBottom: "44px",
        }}
      >
        Hospital Blood Support &amp; Cryo Network
      </p>

      <div
        style={{
          width: "150px",
          height: "2px",
          background: "rgba(255,255,255,0.08)",
          position: "relative",
          overflow: "hidden",
          animation: "preloader-rise 0.7s ease 0.55s forwards",
          opacity: 0,
          borderRadius: "2px",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to right, var(--color-crimson), var(--color-ice))",
            transformOrigin: "left center",
            animation: "preloader-bar 1.5s cubic-bezier(0.4, 0, 0.2, 1) 0.2s forwards",
            transform: "scaleX(0)",
          }}
        />
      </div>
    </div>
  );
}
