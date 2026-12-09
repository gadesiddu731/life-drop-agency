"use client";

import { useEffect, useState } from "react";
import {
  BLOOD_GROUPS,
  BloodGroup,
  SosRequest,
  UrgencyLevel,
  buildSosShareText,
  formatRelativeTime,
  isValidPhone,
} from "@/lib/bloodNetwork";

interface SosPrefill {
  bloodGroup: BloodGroup;
  units: number;
  area: string;
  seq: number;
}

interface SosRequestsSectionProps {
  sosRequests: SosRequest[];
  prefill: SosPrefill | null;
  onAddSos: (req: Omit<SosRequest, "id" | "createdAt" | "status">) => void;
  onToggleStatus: (id: string) => void;
  onNotify: (msg: string) => void;
}

const URGENCY_BADGE: Record<string, { color: string; bg: string; border: string }> = {
  Critical: { color: "#fca5a5", bg: "rgba(220,38,38,0.22)", border: "rgba(239,68,68,0.45)" },
  Urgent: { color: "#fcd34d", bg: "rgba(245,158,11,0.18)", border: "rgba(245,158,11,0.4)" },
  Scheduled: { color: "#cbd5e1", bg: "rgba(148,163,184,0.15)", border: "rgba(148,163,184,0.3)" },
  Fulfilled: { color: "#7dd3fc", bg: "rgba(56,189,248,0.16)", border: "rgba(56,189,248,0.38)" },
};

export default function SosRequestsSection({
  sosRequests,
  prefill,
  onAddSos,
  onToggleStatus,
  onNotify,
}: SosRequestsSectionProps) {
  const [statusFilter, setStatusFilter] = useState<"active" | "fulfilled" | "all">("active");
  const [patientName, setPatientName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | "">("");
  const [units, setUnits] = useState("1");
  const [urgency, setUrgency] = useState<UrgencyLevel>("Critical");
  const [hospital, setHospital] = useState("");
  const [area, setArea] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setBloodGroup(prefill.bloodGroup);
    setUnits(String(prefill.units || 1));
    setArea(prefill.area);
    const input = document.getElementById("sosPatientName");
    if (input) input.focus();
  }, [prefill]);

  const filtered = sosRequests.filter((req) => {
    if (statusFilter === "active") return req.status === "active";
    if (statusFilter === "fulfilled") return req.status === "fulfilled";
    return true;
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedUnits = Number.parseInt(units, 10);
    if (!patientName.trim() || !bloodGroup || !hospital.trim() || !area.trim() || !phone.trim() || Number.isNaN(parsedUnits) || parsedUnits < 1) {
      onNotify("Please fill in all required SOS request fields.");
      return;
    }
    if (!isValidPhone(phone)) {
      onNotify("Please enter a valid 10-digit mobile number.");
      return;
    }

    onAddSos({
      patientName: patientName.trim(),
      bloodGroup,
      units: parsedUnits,
      urgency,
      hospital: hospital.trim(),
      area: area.trim(),
      phone: phone.replace(/\s+/g, ""),
      notes: notes.trim(),
    });

    setPatientName("");
    setBloodGroup("");
    setUnits("1");
    setUrgency("Critical");
    setHospital("");
    setArea("");
    setPhone("");
    setNotes("");
    setStatusFilter("active");
  }

  return (
    <section id="sos-requests" style={{ background: "var(--color-obsidian)", padding: "88px 0" }}>
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p
              style={{
                color: "var(--color-crimson-light)",
                fontSize: "9px",
                fontWeight: 700,
                letterSpacing: "0.35em",
                textTransform: "uppercase",
                marginBottom: "10px",
              }}
            >
              Emergency Feed
            </p>
            <h2
              style={{
                fontWeight: 900,
                fontSize: "clamp(1.8rem, 3.4vw, 2.6rem)",
                color: "#fff",
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                marginBottom: "10px",
              }}
            >
              Urgent Hospital Blood Requests
            </h2>
            <p style={{ color: "rgba(148,163,184,0.85)", fontSize: "0.9rem", maxWidth: "560px" }}>
              Active blood needs reported from area hospitals, CHCs, and PHCs. Call directly or share via WhatsApp/SMS.
            </p>
          </div>

          <div style={{ minWidth: "220px" }}>
            <select
              aria-label="Filter SOS Requests"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "active" | "fulfilled" | "all")}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "10px",
                background: "var(--color-obsidian-800)",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#fff",
                fontSize: "0.88rem",
                fontWeight: 600,
              }}
            >
              <option value="active">Active Requests</option>
              <option value="fulfilled">Fulfilled Requests</option>
              <option value="all">All Requests</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: SOS Feed Cards */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {filtered.length === 0 ? (
              <div
                style={{
                  background: "var(--color-obsidian-800)",
                  border: "1px dashed rgba(255,255,255,0.15)",
                  borderRadius: "18px",
                  padding: "36px",
                  textAlign: "center",
                  color: "rgba(148,163,184,0.85)",
                  fontSize: "0.92rem",
                }}
              >
                No {statusFilter === "all" ? "" : statusFilter} blood requests found right now.
              </div>
            ) : (
              filtered.map((req) => {
                const isFulfilled = req.status === "fulfilled";
                const badgeKey = isFulfilled ? "Fulfilled" : req.urgency;
                const badge = URGENCY_BADGE[badgeKey] || URGENCY_BADGE.Urgent;
                const shareText = encodeURIComponent(buildSosShareText(req));

                return (
                  <article
                    key={req.id}
                    style={{
                      background: "var(--color-obsidian-800)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderLeft: `4px solid ${isFulfilled ? "var(--color-ice)" : "var(--color-crimson)"}`,
                      borderRadius: "18px",
                      padding: "22px",
                      opacity: isFulfilled ? 0.8 : 1,
                    }}
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          letterSpacing: "0.14em",
                          textTransform: "uppercase",
                          color: badge.color,
                          background: badge.bg,
                          border: `1px solid ${badge.border}`,
                          padding: "4px 10px",
                          borderRadius: "999px",
                        }}
                      >
                        {badgeKey}
                      </span>
                      <span
                        style={{
                          minWidth: "44px",
                          textAlign: "center",
                          padding: "5px 12px",
                          borderRadius: "8px",
                          background: "var(--color-crimson)",
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: "0.9rem",
                        }}
                      >
                        {req.bloodGroup}
                      </span>
                    </div>

                    <h3 style={{ fontWeight: 800, fontSize: "1.12rem", color: "#fff", marginBottom: "10px" }}>
                      {req.patientName}
                    </h3>

                    <div
                      className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 mb-3"
                      style={{ fontSize: "0.85rem", color: "rgba(148,163,184,0.9)" }}
                    >
                      <div>
                        <strong style={{ color: "#e2e8f0" }}>Hospital:</strong> {req.hospital}
                      </div>
                      <div>
                        <strong style={{ color: "#e2e8f0" }}>Agency Area:</strong> {req.area}
                      </div>
                      <div>
                        <strong style={{ color: "#e2e8f0" }}>Units Needed:</strong> {req.units} unit(s)
                      </div>
                      <div>
                        <strong style={{ color: "#e2e8f0" }}>Posted:</strong>{" "}
                        {mounted ? formatRelativeTime(req.createdAt) : "Recently"}
                      </div>
                    </div>

                    {req.notes && (
                      <p style={{ fontSize: "0.84rem", color: "rgba(248,250,252,0.72)", marginBottom: "14px" }}>
                        <strong style={{ color: "var(--color-ice)" }}>Note:</strong> {req.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`tel:${req.phone}`}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "8px",
                          background: "var(--color-crimson)",
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        Call Attender
                      </a>
                      <a
                        href={`https://wa.me/?text=${shareText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          padding: "8px 14px",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.14)",
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: 600,
                          textDecoration: "none",
                        }}
                      >
                        Share WhatsApp
                      </a>
                      <a
                        href={`sms:?body=${shareText}`}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.14)",
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: 600,
                          textDecoration: "none",
                        }}
                      >
                        Send SMS Alert
                      </a>
                      <button
                        type="button"
                        onClick={() => onToggleStatus(req.id)}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "8px",
                          background: isFulfilled ? "transparent" : "rgba(56,189,248,0.14)",
                          border: isFulfilled
                            ? "1px solid rgba(255,255,255,0.18)"
                            : "1px solid rgba(56,189,248,0.4)",
                          color: isFulfilled ? "#cbd5e1" : "var(--color-ice)",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {isFulfilled ? "Reopen Request" : "Mark Fulfilled"}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Right: Post SOS Form */}
          <div
            className="lg:col-span-5"
            style={{
              background: "linear-gradient(155deg, #151824 0%, #0d0e17 100%)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "22px",
              padding: "28px",
            }}
          >
            <h3 style={{ fontWeight: 800, fontSize: "1.15rem", color: "#fff", marginBottom: "6px" }}>
              Post an Emergency Blood Request
            </h3>
            <p style={{ fontSize: "0.84rem", color: "rgba(148,163,184,0.85)", marginBottom: "20px", lineHeight: 1.5 }}>
              Need blood at an agency hospital or PHC? Post here to alert nearby donors and generate a one-tap share message.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sosPatientName" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Patient Name *
                  </label>
                  <input
                    id="sosPatientName"
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g., Demo Patient"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.88rem",
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="sosBloodGroup" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Blood Group Needed *
                  </label>
                  <select
                    id="sosBloodGroup"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup | "")}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.88rem",
                    }}
                  >
                    <option value="">Select group</option>
                    {BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sosUnits" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Units Required *
                  </label>
                  <input
                    id="sosUnits"
                    type="number"
                    min={1}
                    max={10}
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.88rem",
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="sosUrgency" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Urgency Level *
                  </label>
                  <select
                    id="sosUrgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.88rem",
                    }}
                  >
                    <option value="Critical">Critical (Immediate)</option>
                    <option value="Urgent">Urgent (Today)</option>
                    <option value="Scheduled">Scheduled (48 hrs)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="sosHospital" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                  Hospital / PHC / CHC Name *
                </label>
                <input
                  id="sosHospital"
                  type="text"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  placeholder="e.g., Area Hospital Paderu"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "var(--color-obsidian-700)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "#fff",
                    fontSize: "0.88rem",
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sosArea" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Agency Area / Mandal *
                  </label>
                  <input
                    id="sosArea"
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g., Paderu / Araku"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.88rem",
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="sosPhone" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Attender Contact Number *
                  </label>
                  <input
                    id="sosPhone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.88rem",
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sosNotes" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                  Medical Case / Notes (optional)
                </label>
                <input
                  id="sosNotes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Delivery emergency / Sickle cell / Accident"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "var(--color-obsidian-700)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "#fff",
                    fontSize: "0.88rem",
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  marginTop: "6px",
                  padding: "13px 18px",
                  borderRadius: "10px",
                  background: "var(--color-crimson)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "11px",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Publish SOS Blood Request
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
