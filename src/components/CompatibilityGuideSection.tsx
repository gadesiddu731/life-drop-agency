"use client";

import { useState } from "react";
import { BLOOD_GROUPS, BloodGroup, COMPATIBILITY } from "@/lib/bloodNetwork";

export default function CompatibilityGuideSection() {
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>("AB+");
  const info = COMPATIBILITY[selectedGroup];

  return (
    <section id="compatibility" style={{ background: "#ffffff", padding: "88px 0 92px" }}>
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        <div className="mb-10 max-w-2xl">
          <p
            style={{
              color: "var(--color-crimson)",
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "0.35em",
              textTransform: "uppercase",
              marginBottom: "10px",
            }}
          >
            Medical Quick Reference
          </p>
          <h2
            style={{
              fontWeight: 900,
              fontSize: "clamp(1.7rem, 3.2vw, 2.45rem)",
              color: "#09090f",
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              marginBottom: "10px",
            }}
          >
            Blood Compatibility &amp; Agency Emergency Guide
          </h2>
          <p style={{ color: "rgba(9,9,15,0.62)", fontSize: "0.92rem", lineHeight: 1.65 }}>
            Select any patient blood group below to verify safe donor compatibility before transporting patients across hilly or remote routes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-start">
          {/* Interactive Compatibility Checker */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid var(--color-crimson)",
              borderRadius: "22px",
              padding: "28px",
              boxShadow: "0 14px 40px rgba(9,9,15,0.06)",
            }}
          >
            <h3 style={{ fontWeight: 800, fontSize: "1.15rem", color: "#09090f", marginBottom: "16px" }}>
              Interactive Compatibility Checker
            </h3>

            <div className="mb-5">
              <label
                htmlFor="compatBloodSelect"
                style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#09090f", marginBottom: "6px" }}
              >
                Patient Blood Group:
              </label>
              <select
                id="compatBloodSelect"
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value as BloodGroup)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#09090f",
                  fontSize: "0.92rem",
                  fontWeight: 700,
                }}
              >
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g === "AB+" ? "AB+ (Universal Recipient)" : g === "O-" ? "O- (Universal Donor)" : g}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "16px",
                }}
              >
                <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: "10px" }}>
                  Can Receive Blood From
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {info.receive.map((g) => (
                    <span
                      key={g}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "8px",
                        background: "#fee2e2",
                        color: "#991b1b",
                        fontWeight: 800,
                        fontSize: "0.85rem",
                      }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "16px",
                }}
              >
                <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginBottom: "10px" }}>
                  Can Donate Blood To
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {info.donate.map((g) => (
                    <span
                      key={g}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "8px",
                        background: "#ccfbf1",
                        color: "#115e59",
                        fontWeight: 800,
                        fontSize: "0.85rem",
                      }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p style={{ fontSize: "0.82rem", color: "#64748b", lineHeight: 1.6, margin: 0 }}>
              <strong style={{ color: "#09090f" }}>Important:</strong> Always confirm blood group and cross-matching at the hospital laboratory or blood bank before transfusion.
            </p>
          </div>

          {/* Why Agency Areas Struggle & How This Helps */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid #09090f",
              borderRadius: "22px",
              padding: "28px",
              boxShadow: "0 14px 40px rgba(9,9,15,0.06)",
            }}
          >
            <h3 style={{ fontWeight: 800, fontSize: "1.15rem", color: "#09090f", marginBottom: "16px" }}>
              Why Agency Areas Struggle &amp; How This Helps
            </h3>
            <ul className="flex flex-col gap-3.5" style={{ paddingLeft: "18px", margin: 0, fontSize: "0.88rem", color: "#475569", lineHeight: 1.65 }}>
              <li>
                <strong style={{ color: "#09090f" }}>Sickle Cell &amp; Maternal Emergencies:</strong> Remote agency areas frequently face sudden anemia, pregnancy complications, and sickle cell crises requiring fast O/B/A units.
              </li>
              <li>
                <strong style={{ color: "#09090f" }}>Transport Delays:</strong> Knowing whether a nearby CHC Blood Storage Unit has stock prevents wasted hours traveling to district headquarters.
              </li>
              <li>
                <strong style={{ color: "#09090f" }}>Local Mandal Volunteers:</strong> Building a village-level donor registry reduces dependence on distant city blood banks.
              </li>
              <li>
                <strong style={{ color: "#09090f" }}>Low-Network Ready:</strong> This app persists updates in your browser and generates pre-filled SMS / WhatsApp alerts for weak signal zones.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
