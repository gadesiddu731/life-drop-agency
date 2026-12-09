"use client";

import { BLOOD_GROUPS, BloodGroup, COMPATIBILITY, Donor } from "@/lib/bloodNetwork";

interface QuickEmergencyMatchProps {
  selectedGroup: BloodGroup;
  onSelectGroup: (group: BloodGroup) => void;
  onViewMatchingDonors: (group: BloodGroup) => void;
  donors: Donor[];
  urgentCount: number;
  facilityCount: number;
}

export default function QuickEmergencyMatch({
  selectedGroup,
  onSelectGroup,
  onViewMatchingDonors,
  donors,
  urgentCount,
  facilityCount,
}: QuickEmergencyMatchProps) {
  const compatible = COMPATIBILITY[selectedGroup]?.receive ?? [selectedGroup];
  const availableDonors = donors.filter((d) => d.availability === "Available Now");
  const matchingCount = availableDonors.filter((d) => compatible.includes(d.bloodGroup)).length;

  return (
    <section
      id="quick-match"
      style={{
        background:
          "radial-gradient(circle at 18% 25%, rgba(220,38,38,0.14) 0%, transparent 45%), radial-gradient(circle at 85% 75%, rgba(56,189,248,0.1) 0%, transparent 45%), #09090f",
        padding: "88px 0",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Agency Mission + Live Network Summary */}
        <div className="lg:col-span-7">
          <div className="flex items-center gap-3 mb-4">
            <span
              style={{
                fontSize: "9px",
                fontWeight: 700,
                letterSpacing: "0.28em",
                textTransform: "uppercase",
                color: "var(--color-ice)",
                background: "rgba(56,189,248,0.12)",
                border: "1px solid rgba(56,189,248,0.3)",
                padding: "5px 12px",
                borderRadius: "999px",
              }}
            >
              Built for Agency, Tribal &amp; Remote Areas
            </span>
          </div>

          <h2
            style={{
              fontWeight: 900,
              fontSize: "clamp(1.9rem, 3.6vw, 3rem)",
              color: "#fff",
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              marginBottom: "16px",
            }}
          >
            Fast Blood Support When{" "}
            <span style={{ color: "var(--color-crimson-light)" }}>Every Minute Matters.</span>
          </h2>

          <p
            style={{
              color: "rgba(148,163,184,0.9)",
              fontSize: "0.94rem",
              lineHeight: 1.75,
              maxWidth: "580px",
              marginBottom: "28px",
            }}
          >
            Bridging remote hospitals, PHCs, CHCs, and local volunteer blood donors. Post an urgent SOS request, locate compatible donors in your mandal, or verify nearby blood storage units—offline-ready in browser storage.
          </p>

          <div className="flex flex-wrap gap-3 mb-8">
            <a
              href="#need-blood"
              style={{
                padding: "12px 24px",
                background: "var(--color-crimson)",
                color: "#fff",
                fontSize: "10px",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                fontWeight: 700,
                borderRadius: "8px",
                textDecoration: "none",
                boxShadow: "0 6px 24px rgba(220,38,38,0.4)",
              }}
            >
              Find Nearest Blood Center
            </a>
            <a
              href="#sos-requests"
              style={{
                padding: "12px 24px",
                background: "rgba(255,255,255,0.06)",
                color: "#fff",
                fontSize: "10px",
                letterSpacing: "0.2em",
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

          {/* Live Network Stats */}
          <div className="grid grid-cols-3 gap-3 max-w-lg" aria-label="Live Network Summary">
            {[
              { value: urgentCount, label: "Urgent Requests", accent: "var(--color-crimson-light)" },
              { value: availableDonors.length, label: "Available Donors", accent: "var(--color-ice)" },
              { value: facilityCount, label: "PHCs & Blood Units", accent: "#fff" },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: "var(--color-obsidian-800)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "14px",
                  padding: "16px",
                }}
              >
                <div style={{ fontSize: "1.65rem", fontWeight: 900, color: stat.accent, lineHeight: 1.1 }}>
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    color: "rgba(148,163,184,0.8)",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    marginTop: "6px",
                    fontWeight: 600,
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quick Emergency Match Card */}
        <aside
          className="lg:col-span-5"
          aria-label="Quick Emergency Match"
          style={{
            background: "linear-gradient(155deg, #151824 0%, #0d0e17 100%)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "22px",
            padding: "28px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          }}
        >
          <p
            style={{
              color: "var(--color-ice)",
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              marginBottom: "6px",
            }}
          >
            Instant Triage
          </p>
          <h3 style={{ fontWeight: 800, fontSize: "1.25rem", color: "#fff", marginBottom: "6px" }}>
            Quick Emergency Match
          </h3>
          <p style={{ fontSize: "0.84rem", color: "rgba(148,163,184,0.85)", marginBottom: "18px", lineHeight: 1.5 }}>
            Select the blood group needed at the hospital to see compatible donors right away.
          </p>

          <div className="grid grid-cols-4 gap-2.5 mb-5" role="group" aria-label="Select Blood Group">
            {BLOOD_GROUPS.map((group) => {
              const active = selectedGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => onSelectGroup(group)}
                  style={{
                    padding: "10px 8px",
                    borderRadius: "10px",
                    fontSize: "0.92rem",
                    fontWeight: 800,
                    cursor: "pointer",
                    background: active ? "var(--color-crimson)" : "rgba(255,255,255,0.04)",
                    color: active ? "#fff" : "rgba(248,250,252,0.8)",
                    border: active
                      ? "1px solid var(--color-crimson-light)"
                      : "1px solid rgba(255,255,255,0.1)",
                    transition: "all 0.2s ease",
                  }}
                >
                  {group}
                </button>
              );
            })}
          </div>

          <div
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "12px",
              padding: "14px 16px",
              marginBottom: "18px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              fontSize: "0.86rem",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <span style={{ color: "rgba(148,163,184,0.85)" }}>Compatible Donor Groups:</span>
              <strong style={{ color: "#fff", textAlign: "right" }}>{compatible.join(", ")}</strong>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span style={{ color: "rgba(148,163,184,0.85)" }}>Matching Available Donors:</span>
              <strong style={{ color: "var(--color-ice)" }}>{matchingCount} available</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewMatchingDonors(selectedGroup)}
            style={{
              width: "100%",
              padding: "13px 20px",
              borderRadius: "10px",
              background: "var(--color-crimson)",
              color: "#fff",
              fontWeight: 700,
              fontSize: "11px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              border: "1px solid rgba(239,68,68,0.45)",
              cursor: "pointer",
            }}
          >
            View Matching Donors
          </button>
        </aside>
      </div>
    </section>
  );
}
