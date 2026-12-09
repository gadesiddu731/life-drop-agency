"use client";

import { useState } from "react";
import {
  BLOOD_GROUPS,
  BloodGroup,
  COMPATIBILITY,
  Donor,
  isValidPhone,
} from "@/lib/bloodNetwork";

interface DonorNetworkSectionProps {
  donors: Donor[];
  bloodFilter: BloodGroup | "ALL";
  onBloodFilterChange: (val: BloodGroup | "ALL") => void;
  includeCompatible: boolean;
  onIncludeCompatibleChange: (val: boolean) => void;
  onToggleDonorAvailability: (id: string) => void;
  onRegisterDonor: (donor: Omit<Donor, "id">) => void;
  onNotify: (msg: string) => void;
}

export default function DonorNetworkSection({
  donors,
  bloodFilter,
  onBloodFilterChange,
  includeCompatible,
  onIncludeCompatibleChange,
  onToggleDonorAvailability,
  onRegisterDonor,
  onNotify,
}: DonorNetworkSectionProps) {
  const [areaQuery, setAreaQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(true);

  // Registration form state
  const [fullName, setFullName] = useState("");
  const [regBloodGroup, setRegBloodGroup] = useState<BloodGroup | "">("");
  const [regArea, setRegArea] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAge, setRegAge] = useState("25");
  const [regAvailability, setRegAvailability] = useState<"Available Now" | "Resting">("Available Now");

  const allowedGroups =
    bloodFilter === "ALL"
      ? null
      : includeCompatible
        ? COMPATIBILITY[bloodFilter]?.receive || [bloodFilter]
        : [bloodFilter];

  const normalizedQuery = areaQuery.trim().toLowerCase();
  const filteredDonors = donors.filter((donor) => {
    if (allowedGroups && !allowedGroups.includes(donor.bloodGroup)) return false;
    if (availableOnly && donor.availability !== "Available Now") return false;
    if (normalizedQuery && !donor.area.toLowerCase().includes(normalizedQuery)) return false;
    return true;
  });

  const groupSummary =
    bloodFilter === "ALL"
      ? "across all blood groups"
      : includeCompatible
        ? `compatible with ${bloodFilter} (${allowedGroups?.join(", ")})`
        : `with exact group ${bloodFilter}`;

  function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ageNum = Number.parseInt(regAge, 10);
    if (!fullName.trim() || !regBloodGroup || !regArea.trim() || !regPhone.trim()) {
      onNotify("Please complete all required donor registration fields.");
      return;
    }
    if (!isValidPhone(regPhone)) {
      onNotify("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (Number.isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
      onNotify("Donor age must be between 18 and 65 years.");
      return;
    }

    onRegisterDonor({
      name: fullName.trim(),
      bloodGroup: regBloodGroup,
      area: regArea.trim(),
      age: ageNum,
      phone: regPhone.replace(/\s+/g, ""),
      availability: regAvailability,
    });

    setFullName("");
    setRegBloodGroup("");
    setRegArea("");
    setRegPhone("");
    setRegAge("25");
    setRegAvailability("Available Now");
    document.getElementById("find-donors")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section id="find-donors" style={{ background: "var(--color-obsidian)", padding: "88px 0" }}>
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        {/* Find Local Blood Donors */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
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
              Volunteer Network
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
              Find Local Blood Donors
            </h2>
            <p style={{ color: "rgba(148,163,184,0.85)", fontSize: "0.9rem", maxWidth: "580px" }}>
              Search verified volunteer donors across agency mandals. Enable compatible matching when an exact group isn&apos;t available nearby.
            </p>
          </div>
          <a
            href="#register-donor"
            style={{
              padding: "10px 18px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(56,189,248,0.35)",
              color: "#fff",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            + Register New Donor
          </a>
        </div>

        {/* Filter Bar */}
        <div
          style={{
            background: "var(--color-obsidian-800)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "18px",
            padding: "20px",
            marginBottom: "18px",
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label htmlFor="donorBloodFilter" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                Needed Blood Group
              </label>
              <select
                id="donorBloodFilter"
                value={bloodFilter}
                onChange={(e) => onBloodFilterChange(e.target.value as BloodGroup | "ALL")}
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
                <option value="ALL">All Blood Groups</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label htmlFor="donorAreaFilter" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                Agency Area / Mandal
              </label>
              <input
                id="donorAreaFilter"
                type="text"
                value={areaQuery}
                onChange={(e) => setAreaQuery(e.target.value)}
                placeholder="Search mandal or village..."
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

            <div className="md:col-span-5 flex flex-wrap gap-5 pb-2">
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={includeCompatible}
                  onChange={(e) => onIncludeCompatibleChange(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: "var(--color-crimson)" }}
                />
                <span>Include Compatible Donors</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: "var(--color-ice)" }}
                />
                <span>Available Now Only</span>
              </label>
            </div>
          </div>
        </div>

        <p style={{ fontSize: "0.86rem", color: "rgba(148,163,184,0.9)", marginBottom: "18px" }}>
          Showing <strong style={{ color: "#fff" }}>{filteredDonors.length}</strong> volunteer donor(s) {groupSummary}.
        </p>

        {filteredDonors.length === 0 ? (
          <div
            style={{
              background: "var(--color-obsidian-800)",
              border: "1px dashed rgba(255,255,255,0.15)",
              borderRadius: "18px",
              padding: "32px",
              textAlign: "center",
              color: "rgba(148,163,184,0.85)",
              marginBottom: "56px",
            }}
          >
            No matching volunteer donors found. Try clearing the area filter or enabling compatible donors.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
            {filteredDonors.map((donor) => {
              const isAvailable = donor.availability === "Available Now";
              return (
                <article
                  key={donor.id}
                  style={{
                    background: "var(--color-obsidian-800)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "18px",
                    padding: "20px",
                  }}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 style={{ fontWeight: 800, fontSize: "1.05rem", color: "#fff", marginBottom: "6px" }}>
                        {donor.name}
                      </h3>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          padding: "3px 10px",
                          borderRadius: "999px",
                          background: isAvailable ? "rgba(56,189,248,0.14)" : "rgba(245,158,11,0.15)",
                          color: isAvailable ? "var(--color-ice)" : "#fbbf24",
                          border: isAvailable
                            ? "1px solid rgba(56,189,248,0.35)"
                            : "1px solid rgba(245,158,11,0.35)",
                        }}
                      >
                        {donor.availability}
                      </span>
                    </div>
                    <span
                      style={{
                        minWidth: "42px",
                        textAlign: "center",
                        padding: "5px 10px",
                        borderRadius: "8px",
                        background: "var(--color-crimson)",
                        color: "#fff",
                        fontWeight: 800,
                        fontSize: "0.88rem",
                      }}
                    >
                      {donor.bloodGroup}
                    </span>
                  </div>

                  <div style={{ fontSize: "0.84rem", color: "rgba(148,163,184,0.9)", marginBottom: "14px" }}>
                    <div>
                      <strong style={{ color: "#e2e8f0" }}>Area:</strong> {donor.area}
                    </div>
                    <div>
                      <strong style={{ color: "#e2e8f0" }}>Age:</strong> {donor.age} yrs
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`tel:${donor.phone}`}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "var(--color-crimson)",
                        color: "#fff",
                        fontSize: "12px",
                        fontWeight: 700,
                        textDecoration: "none",
                      }}
                    >
                      Call {donor.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => onToggleDonorAvailability(donor.id)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.14)",
                        color: "#e2e8f0",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {isAvailable ? "Mark Resting" : "Mark Available"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Register as a Volunteer Donor */}
        <div
          id="register-donor"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-12"
          style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="lg:col-span-5">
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
              Save Lives Locally
            </p>
            <h3
              style={{
                fontWeight: 900,
                fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)",
                color: "#fff",
                lineHeight: 1.15,
                marginBottom: "12px",
              }}
            >
              Register as a Volunteer Donor
            </h3>
            <p style={{ color: "rgba(148,163,184,0.85)", fontSize: "0.9rem", lineHeight: 1.7, marginBottom: "20px" }}>
              If you live or work in an agency mandal, your name in the local registry can save a neighbor, mother, or child during an emergency.
            </p>

            <div
              style={{
                background: "var(--color-obsidian-800)",
                border: "1px solid rgba(56,189,248,0.22)",
                borderRadius: "16px",
                padding: "20px",
              }}
            >
              <h4 style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--color-ice)", marginBottom: "10px" }}>
                Basic Donor Eligibility
              </h4>
              <ul className="flex flex-col gap-2" style={{ fontSize: "0.84rem", color: "rgba(248,250,252,0.78)", paddingLeft: "18px", margin: 0 }}>
                <li>Age between 18 and 65 years</li>
                <li>Weight at least 45 kg (or as advised by PHC doctor)</li>
                <li>Minimum 3 months gap since last blood donation</li>
                <li>No fever, active infection, or severe anemia</li>
              </ul>
            </div>
          </div>

          <div
            className="lg:col-span-7"
            style={{
              background: "linear-gradient(155deg, #151824 0%, #0d0e17 100%)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "22px",
              padding: "28px",
            }}
          >
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="regFullName" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                    Full Name *
                  </label>
                  <input
                    id="regFullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Sita Ramulu"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="regBloodGroup" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                    Blood Group *
                  </label>
                  <select
                    id="regBloodGroup"
                    value={regBloodGroup}
                    onChange={(e) => setRegBloodGroup(e.target.value as BloodGroup | "")}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.9rem",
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="regArea" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                    Mandal / Village *
                  </label>
                  <input
                    id="regArea"
                    type="text"
                    value={regArea}
                    onChange={(e) => setRegArea(e.target.value)}
                    placeholder="e.g., Chintapalli"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="regPhone" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                    Mobile Number *
                  </label>
                  <input
                    id="regPhone"
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="regAge" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                    Age (18-65) *
                  </label>
                  <input
                    id="regAge"
                    type="number"
                    min={18}
                    max={65}
                    value={regAge}
                    onChange={(e) => setRegAge(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="regAvailability" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                    Current Availability *
                  </label>
                  <select
                    id="regAvailability"
                    value={regAvailability}
                    onChange={(e) => setRegAvailability(e.target.value as "Available Now" | "Resting")}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "var(--color-obsidian-700)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#fff",
                      fontSize: "0.9rem",
                    }}
                  >
                    <option value="Available Now">Available Now</option>
                    <option value="Resting">Resting (Recently Donated)</option>
                  </select>
                </div>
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
                Add Me to Donor Network
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
