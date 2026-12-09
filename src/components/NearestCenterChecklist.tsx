"use client";

import { useMemo, useState } from "react";
import {
  BLOOD_GROUPS,
  BloodGroup,
  Coords,
  Facility,
  MANDAL_COORDS,
  haversineKm,
  resolveFacilityCoords,
} from "@/lib/bloodNetwork";

interface NearestCenterChecklistProps {
  facilities: Facility[];
  checklist: Record<string, boolean>;
  onToggleStep: (step: string, checked: boolean) => void;
  onStillShortSos: (bloodGroup: BloodGroup, units: number, area: string) => void;
  onNotify: (message: string) => void;
}

export default function NearestCenterChecklist({
  facilities,
  checklist,
  onToggleStep,
  onStillShortSos,
  onNotify,
}: NearestCenterChecklistProps) {
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [unitsNeeded, setUnitsNeeded] = useState<number>(2);
  const [mandal, setMandal] = useState<string>("Paderu");
  const [userCoords, setUserCoords] = useState<Coords | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>("");

  const refCoords = useMemo(() => {
    if (userCoords) return userCoords;
    return MANDAL_COORDS[mandal] || MANDAL_COORDS.Paderu;
  }, [userCoords, mandal]);

  const rankedFacilities = useMemo(() => {
    return facilities
      .map((fac) => {
        const availableUnits = fac.stock[bloodGroup] || 0;
        const coords = resolveFacilityCoords(fac);
        const distanceKm = coords ? haversineKm(refCoords, coords) : null;
        return {
          ...fac,
          coords,
          availableUnits,
          hasEnough: availableUnits >= unitsNeeded,
          distanceKm,
        };
      })
      .sort((a, b) => {
        if (a.hasEnough !== b.hasEnough) return a.hasEnough ? -1 : 1;
        if ((a.availableUnits > 0) !== (b.availableUnits > 0)) return a.availableUnits > 0 ? -1 : 1;
        const distA = a.distanceKm ?? Number.MAX_SAFE_INTEGER;
        const distB = b.distanceKm ?? Number.MAX_SAFE_INTEGER;
        return distA - distB;
      });
  }, [facilities, bloodGroup, unitsNeeded, refCoords]);

  function handleUseGps() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("GPS is not supported in this browser. Please choose your mandal above.");
      return;
    }

    setGpsStatus("Detecting your coordinates...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const detected: Coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserCoords(detected);

        let nearestMandal = "Paderu";
        let minKm = Infinity;
        Object.entries(MANDAL_COORDS).forEach(([name, coords]) => {
          const dist = haversineKm(detected, coords);
          if (dist < minKm) {
            minKm = dist;
            nearestMandal = name;
          }
        });
        setMandal(nearestMandal);
        setGpsStatus(`GPS active (~${minKm} km from ${nearestMandal}). Distances updated.`);
      },
      () => {
        setGpsStatus("Could not access GPS permission. Using selected mandal distance.");
      },
      { timeout: 8000 }
    );
  }

  async function handleCopyDetails() {
    const bestCenter = rankedFacilities[0];
    if (!bestCenter) return;
    const distText = bestCenter.distanceKm !== null ? `~${bestCenter.distanceKm} km` : bestCenter.mandal;
    const summary = [
      "LifeDrop Agency — Blood Collection Details",
      `Needed: ${unitsNeeded} unit(s) of ${bloodGroup} (from ${mandal})`,
      `Nearest Center: ${bestCenter.name} (${distText})`,
      `Desk Phone: ${bestCenter.phone}`,
      "Carry: 1) Doctor Blood Requisition Slip, 2) Patient Cross-Match Sample Tube, 3) Govt/Aarogyasri/Tribal ID + Family Donor, 4) Cold Box.",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      onNotify("Attender details copied to clipboard.");
    } catch {
      const temp = document.createElement("textarea");
      temp.value = summary;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      onNotify("Attender details copied.");
    }
  }

  const checklistSteps = [
    {
      step: "1",
      title: "Step 1: Doctor's Blood Requisition Slip",
      desc: `Ask your PHC/Hospital doctor for a signed Blood Request Form mentioning blood group and exact units (e.g., ${unitsNeeded} unit${unitsNeeded === 1 ? "" : "s"}).`,
    },
    {
      step: "2",
      title: "Step 2: Patient Blood Sample Tube (Cross-Match)",
      desc: "Carry the patient's sealed & labeled blood sample vial from the hospital nurse for lab cross-matching.",
    },
    {
      step: "3",
      title: "Step 3: Govt ID / Aarogyasri / Replacement Donor",
      desc: "Bring patient ID + Ration/Aarogyasri/Tribal card (often free in Govt blood banks). Keep 1–2 family donors ready if replacement is asked.",
    },
    {
      step: "4",
      title: "Step 4: Insulated Cold Box for Transport",
      desc: "If taking blood back to another PHC, carry it only in a hospital cold-chain box (never in direct sunlight or warm bags).",
    },
  ];

  const checkedCount = checklistSteps.filter((s) => Boolean(checklist[s.step])).length;

  return (
    <section id="need-blood" style={{ background: "#ffffff", padding: "88px 0" }}>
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
            For Patients &amp; Families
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
            Find Nearest Blood Center &amp; How to Take Blood
          </h2>
          <p style={{ color: "rgba(9,9,15,0.62)", fontSize: "0.92rem", lineHeight: 1.65 }}>
            Need <strong>{unitsNeeded}</strong> unit(s) of blood? Enter your blood group, units needed, and location to see which nearby center has enough stock and what documents to carry.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-start">
          {/* Left Card: Nearest Center Finder */}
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
            <h3 style={{ fontWeight: 800, fontSize: "1.15rem", color: "#09090f", marginBottom: "4px" }}>
              1. Find Nearest Center With Your Blood Units
            </h3>
            <p style={{ fontSize: "0.85rem", color: "rgba(9,9,15,0.58)", marginBottom: "20px" }}>
              Centers with enough units and shortest distance appear at the top.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label
                  htmlFor="finderBloodGroup"
                  style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#09090f", marginBottom: "6px" }}
                >
                  Blood Group Needed
                </label>
                <select
                  id="finderBloodGroup"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#09090f",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                  }}
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="finderUnits"
                  style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#09090f", marginBottom: "6px" }}
                >
                  Units Needed
                </label>
                <input
                  id="finderUnits"
                  type="number"
                  min={1}
                  max={10}
                  value={unitsNeeded}
                  onChange={(e) => setUnitsNeeded(Math.max(1, Number.parseInt(e.target.value, 10) || 1))}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#09090f",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end mb-2">
              <div>
                <label
                  htmlFor="finderLocation"
                  style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#09090f", marginBottom: "6px" }}
                >
                  Your Current Mandal / Area
                </label>
                <select
                  id="finderLocation"
                  value={mandal}
                  onChange={(e) => {
                    setMandal(e.target.value);
                    setUserCoords(null);
                    setGpsStatus("");
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#09090f",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                  }}
                >
                  {Object.keys(MANDAL_COORDS).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleUseGps}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1px solid #09090f",
                  background: "#09090f",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Use My GPS Location
              </button>
            </div>

            {gpsStatus && (
              <p aria-live="polite" style={{ fontSize: "12px", color: "#0f766e", marginBottom: "12px", fontWeight: 600 }}>
                {gpsStatus}
              </p>
            )}

            <div className="flex flex-col gap-3 mt-4">
              {rankedFacilities.map((fac) => {
                const stockText = fac.hasEnough
                  ? `${fac.availableUnits} unit${fac.availableUnits === 1 ? "" : "s"} of ${bloodGroup} available (Enough for ${unitsNeeded} unit${unitsNeeded === 1 ? "" : "s"})`
                  : fac.availableUnits > 0
                    ? `${fac.availableUnits} unit${fac.availableUnits === 1 ? "" : "s"} of ${bloodGroup} available (Short by ${unitsNeeded - fac.availableUnits})`
                    : `0 units of ${bloodGroup} reported — call desk or check compatible group`;

                const distLabel = fac.distanceKm !== null ? `~${fac.distanceKm} km away` : `${fac.mandal} zone`;
                const mapsQuery = fac.coords
                  ? `${fac.coords.lat},${fac.coords.lng}`
                  : encodeURIComponent(`${fac.name} ${fac.mandal}`);
                const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;

                return (
                  <div
                    key={fac.id}
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "14px 16px",
                    }}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "#09090f" }}>{fac.name}</div>
                      <div style={{ fontSize: "12px", color: "#64748b", whiteSpace: "nowrap", fontWeight: 600 }}>
                        {distLabel}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "inline-block",
                        fontSize: "12px",
                        fontWeight: 600,
                        padding: "4px 10px",
                        borderRadius: "6px",
                        marginBottom: "12px",
                        background: fac.hasEnough ? "#dcfce7" : "#fef3c7",
                        color: fac.hasEnough ? "#166534" : "#92400e",
                      }}
                    >
                      {stockText}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`tel:${fac.phone}`}
                        style={{
                          padding: "7px 12px",
                          borderRadius: "8px",
                          background: "var(--color-crimson)",
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        Call: {fac.phone}
                      </a>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          padding: "7px 12px",
                          borderRadius: "8px",
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          color: "#09090f",
                          fontSize: "12px",
                          fontWeight: 600,
                          textDecoration: "none",
                        }}
                      >
                        Get Directions
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Card: 4-Step Checklist */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderTop: "3px solid #0f766e",
              borderRadius: "22px",
              padding: "28px",
              boxShadow: "0 14px 40px rgba(9,9,15,0.06)",
            }}
          >
            <h3 style={{ fontWeight: 800, fontSize: "1.15rem", color: "#09090f", marginBottom: "4px" }}>
              2. How to Take Blood from the Blood Center
            </h3>
            <p style={{ fontSize: "0.85rem", color: "rgba(9,9,15,0.58)", marginBottom: "20px" }}>
              Before traveling to the blood bank, tick off these 4 required steps so your trip is not wasted:
            </p>

            <div className="flex flex-col gap-3 mb-4">
              {checklistSteps.map((item) => {
                const checked = Boolean(checklist[item.step]);
                return (
                  <label
                    key={item.step}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "12px",
                      padding: "14px",
                      borderRadius: "14px",
                      background: checked ? "#f0fdf4" : "#ffffff",
                      border: checked ? "1px solid #86efac" : "1px solid #e2e8f0",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => onToggleStep(item.step, e.target.checked)}
                      style={{
                        marginTop: "3px",
                        width: "16px",
                        height: "16px",
                        accentColor: "#0f766e",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    />
                    <span className="flex flex-col gap-1">
                      <strong style={{ fontSize: "0.9rem", color: "#09090f" }}>{item.title}</strong>
                      <span style={{ fontSize: "0.83rem", color: "#475569", lineHeight: 1.5 }}>{item.desc}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5" style={{ fontSize: "13px", fontWeight: 700, color: "#0f766e" }}>
                <span>Checklist Readiness</span>
                <span>{checkedCount} of {checklistSteps.length} steps ready</span>
              </div>
              <div style={{ height: "6px", borderRadius: "999px", background: "#e2e8f0", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${(checkedCount / checklistSteps.length) * 100}%`,
                    background: "linear-gradient(90deg, #0f766e, #10b981)",
                    transition: "width 0.25s ease",
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCopyDetails}
                style={{
                  padding: "11px 18px",
                  borderRadius: "10px",
                  background: "#0f766e",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 700,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Copy Details for Attender
              </button>
              <button
                type="button"
                onClick={() => onStillShortSos(bloodGroup, unitsNeeded, mandal)}
                style={{
                  padding: "11px 18px",
                  borderRadius: "10px",
                  background: "var(--color-crimson)",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 700,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Still Short? Post SOS
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
