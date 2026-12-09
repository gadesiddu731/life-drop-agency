"use client";

import { useEffect, useState } from "react";
import {
  BLOOD_GROUPS,
  BloodGroup,
  Facility,
  MANDAL_COORDS,
  formatStockTimestamp,
  isValidPhone,
} from "@/lib/bloodNetwork";

interface FacilitiesDirectorySectionProps {
  facilities: Facility[];
  onUpdateFacilityStock: (facilityId: string, stock: Partial<Record<BloodGroup, number>>) => void;
  onAddFacility: (facility: Omit<Facility, "id" | "updatedAt">) => void;
  onNotify: (msg: string) => void;
}

type StockDraft = Record<BloodGroup, number>;

function makeDraft(stock?: Partial<Record<BloodGroup, number>>): StockDraft {
  const draft = {} as StockDraft;
  BLOOD_GROUPS.forEach((g) => {
    draft[g] = Math.max(0, Number(stock?.[g]) || 0);
  });
  return draft;
}

function StockStepperGrid({
  draft,
  onChange,
}: {
  draft: StockDraft;
  onChange: (group: BloodGroup, value: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {BLOOD_GROUPS.map((group) => (
        <div
          key={group}
          style={{
            background: "var(--color-obsidian-700)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "12px",
            padding: "10px",
            textAlign: "center",
          }}
        >
          <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#fff", marginBottom: "6px" }}>
            {group}
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              aria-label={`Decrease ${group}`}
              onClick={() => onChange(group, Math.max(0, draft[group] - 1))}
              style={{
                width: 26,
                height: 26,
                borderRadius: "6px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              -
            </button>
            <input
              type="number"
              min={0}
              max={999}
              aria-label={`${group} units`}
              value={draft[group]}
              onChange={(e) => onChange(group, Math.max(0, Number.parseInt(e.target.value, 10) || 0))}
              style={{
                width: 44,
                textAlign: "center",
                padding: "4px",
                borderRadius: "6px",
                background: "#09090f",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#fff",
                fontSize: "0.85rem",
                fontWeight: 700,
              }}
            />
            <button
              type="button"
              aria-label={`Increase ${group}`}
              onClick={() => onChange(group, draft[group] + 1)}
              style={{
                width: 26,
                height: 26,
                borderRadius: "6px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              +
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FacilitiesDirectorySection({
  facilities,
  onUpdateFacilityStock,
  onAddFacility,
  onNotify,
}: FacilitiesDirectorySectionProps) {
  const [search, setSearch] = useState("");
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>(facilities[0]?.id ?? "");
  const [stockDraft, setStockDraft] = useState<StockDraft>(() => makeDraft(facilities[0]?.stock));

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newFacName, setNewFacName] = useState("");
  const [newFacType, setNewFacType] = useState("Blood Storage Unit");
  const [newFacMandal, setNewFacMandal] = useState("");
  const [newFacPhone, setNewFacPhone] = useState("");
  const [newFacZone, setNewFacZone] = useState("");
  const [newFacStockDraft, setNewFacStockDraft] = useState<StockDraft>(() => makeDraft());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setStockModalOpen(false);
        setAddModalOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const query = search.trim().toLowerCase();
  const filteredFacilities = facilities.filter((fac) => {
    if (!query) return true;
    return (
      fac.name.toLowerCase().includes(query) ||
      fac.mandal.toLowerCase().includes(query) ||
      fac.zone.toLowerCase().includes(query)
    );
  });

  function openStockModal(facId?: string) {
    if (facilities.length === 0) return;
    const targetId = facId || facilities[0].id;
    const fac = facilities.find((f) => f.id === targetId) || facilities[0];
    setSelectedFacilityId(fac.id);
    setStockDraft(makeDraft(fac.stock));
    setStockModalOpen(true);
  }

  function handleSelectFacilityChange(facId: string) {
    setSelectedFacilityId(facId);
    const fac = facilities.find((f) => f.id === facId);
    if (fac) setStockDraft(makeDraft(fac.stock));
  }

  function handleStockSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned: Partial<Record<BloodGroup, number>> = {};
    BLOOD_GROUPS.forEach((g) => {
      if (stockDraft[g] > 0) cleaned[g] = stockDraft[g];
    });
    onUpdateFacilityStock(selectedFacilityId, cleaned);
    setStockModalOpen(false);
  }

  function openAddFacilityModal() {
    setNewFacName("");
    setNewFacType("Blood Storage Unit");
    setNewFacMandal("");
    setNewFacPhone("");
    setNewFacZone("");
    setNewFacStockDraft(makeDraft());
    setAddModalOpen(true);
  }

  function handleAddFacilitySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newFacName.trim() || !newFacMandal.trim() || !newFacPhone.trim()) {
      onNotify("Please fill in Hospital Name, Mandal, and Desk Phone.");
      return;
    }
    if (!isValidPhone(newFacPhone)) {
      onNotify("Please enter a valid 10-12 digit desk phone number.");
      return;
    }

    const matchedKey = Object.keys(MANDAL_COORDS).find(
      (m) => m.toLowerCase() === newFacMandal.trim().toLowerCase()
    );
    const cleanedStock: Partial<Record<BloodGroup, number>> = {};
    BLOOD_GROUPS.forEach((g) => {
      if (newFacStockDraft[g] > 0) cleanedStock[g] = newFacStockDraft[g];
    });

    onAddFacility({
      name: newFacName.trim(),
      type: newFacType,
      mandal: newFacMandal.trim(),
      zone: newFacZone.trim() || `${newFacMandal.trim()} • Agency Blood Support Point`,
      phone: newFacPhone.replace(/\s+/g, ""),
      coords: matchedKey ? MANDAL_COORDS[matchedKey] : null,
      stock: cleanedStock,
    });
    setAddModalOpen(false);
  }

  return (
    <section id="phc-blood-banks" style={{ background: "#ffffff", padding: "88px 0" }}>
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
          <div>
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
              Hospital Directory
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
              PHCs, Area Hospitals &amp; Blood Storage Units
            </h2>
            <p style={{ color: "rgba(9,9,15,0.6)", fontSize: "0.9rem", maxWidth: "560px" }}>
              Check blood storage unit stock status, transport distance, and emergency coordinator contacts in agency zones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by hospital or mandal..."
              aria-label="Filter hospitals or mandals"
              style={{
                padding: "10px 14px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#09090f",
                fontSize: "0.86rem",
                minWidth: "210px",
              }}
            />
            <button
              type="button"
              onClick={() => openStockModal()}
              style={{
                padding: "10px 16px",
                borderRadius: "10px",
                background: "var(--color-crimson)",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
              }}
            >
              Update Daily Blood Units
            </button>
            <button
              type="button"
              onClick={openAddFacilityModal}
              style={{
                padding: "10px 16px",
                borderRadius: "10px",
                background: "#ffffff",
                color: "#09090f",
                fontSize: "12px",
                fontWeight: 700,
                border: "1px solid #cbd5e1",
                cursor: "pointer",
              }}
            >
              + Add Hospital / Unit
            </button>
          </div>
        </div>

        {filteredFacilities.length === 0 ? (
          <div
            style={{
              background: "#f8fafc",
              border: "1px dashed #cbd5e1",
              borderRadius: "18px",
              padding: "36px",
              textAlign: "center",
              color: "#64748b",
            }}
          >
            No PHC or Blood Bank matched &quot;{search}&quot;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFacilities.map((fac) => {
              const entries = Object.entries(fac.stock) as [BloodGroup, number][];
              return (
                <article
                  key={fac.id}
                  className="flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "20px",
                    boxShadow: "0 10px 30px rgba(9,9,15,0.05)",
                    padding: "22px",
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: "inline-block",
                        fontSize: "10px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.14em",
                        color: "#0f766e",
                        background: "#ccfbf1",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        marginBottom: "10px",
                      }}
                    >
                      {fac.type}
                    </span>

                    <h3 style={{ fontWeight: 800, fontSize: "1.05rem", color: "#09090f", marginBottom: "6px" }}>
                      {fac.name}
                    </h3>
                    <p style={{ fontSize: "0.84rem", color: "#475569", marginBottom: "12px" }}>
                      <strong>Zone:</strong> {fac.zone}
                    </p>

                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>
                      Available Blood Units
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {entries.length === 0 ? (
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: 600,
                            padding: "4px 9px",
                            borderRadius: "6px",
                            background: "#fef3c7",
                            color: "#92400e",
                          }}
                        >
                          No units entered
                        </span>
                      ) : (
                        entries.map(([group, count]) => {
                          const isLow = (count ?? 0) <= 1;
                          return (
                            <span
                              key={group}
                              style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                padding: "4px 9px",
                                borderRadius: "6px",
                                background: isLow ? "#fee2e2" : "#ffffff",
                                color: isLow ? "#991b1b" : "#09090f",
                                border: isLow ? "1px solid #fecaca" : "1px solid #cbd5e1",
                              }}
                            >
                              {group}: {count}u
                            </span>
                          );
                        })
                      )}
                    </div>

                    <p style={{ fontSize: "11px", color: "#64748b", marginBottom: "16px" }}>
                      Updated: {mounted ? formatStockTimestamp(fac.updatedAt) : "Recent stock"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-3" style={{ borderTop: "1px solid #e2e8f0" }}>
                    <a
                      href={`tel:${fac.phone}`}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "#0f766e",
                        color: "#fff",
                        fontSize: "12px",
                        fontWeight: 700,
                        textDecoration: "none",
                      }}
                    >
                      Call Desk: {fac.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => openStockModal(fac.id)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "#ffffff",
                        border: "1px solid #cbd5e1",
                        color: "#09090f",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Update Units
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Update Daily Hospital Blood Units */}
      {stockModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setStockModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="stockModalTitle"
            style={{
              width: "100%",
              maxWidth: "560px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#10111a",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "20px",
              padding: "28px",
            }}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <p style={{ color: "var(--color-ice)", fontSize: "9px", fontWeight: 700, letterSpacing: "0.28em", textTransform: "uppercase", marginBottom: "4px" }}>
                  Daily Inventory Update
                </p>
                <h3 id="stockModalTitle" style={{ fontWeight: 800, fontSize: "1.2rem", color: "#fff" }}>
                  Update Hospital Blood Units
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setStockModalOpen(false)}
                style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "20px", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStockSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="stockFacilitySelect" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
                  Select Hospital / PHC / Blood Bank *
                </label>
                <select
                  id="stockFacilitySelect"
                  value={selectedFacilityId}
                  onChange={(e) => handleSelectFacilityChange(e.target.value)}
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
                  {facilities.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <p style={{ fontSize: "0.84rem", color: "rgba(148,163,184,0.85)", margin: 0 }}>
                Adjust today&apos;s available blood units for each blood group:
              </p>

              <StockStepperGrid
                draft={stockDraft}
                onChange={(group, val) => setStockDraft((prev) => ({ ...prev, [group]: val }))}
              />

              <div className="flex justify-end gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setStockModalOpen(false)}
                  style={{
                    padding: "10px 16px",
                    borderRadius: "8px",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "#fff",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 18px",
                    borderRadius: "8px",
                    background: "var(--color-crimson)",
                    border: "none",
                    color: "#fff",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Save Today&apos;s Blood Units
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Hospital / Blood Storage Unit */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="addFacilityModalTitle"
            style={{
              width: "100%",
              maxWidth: "580px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#10111a",
              border: "1px solid rgba(255,255,255,0.14)",
              borderRadius: "20px",
              padding: "28px",
            }}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <p style={{ color: "var(--color-ice)", fontSize: "9px", fontWeight: 700, letterSpacing: "0.28em", textTransform: "uppercase", marginBottom: "4px" }}>
                  Hospital Directory
                </p>
                <h3 id="addFacilityModalTitle" style={{ fontWeight: 800, fontSize: "1.2rem", color: "#fff" }}>
                  Add Hospital / Blood Unit
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAddModalOpen(false)}
                style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "20px", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddFacilitySubmit} className="flex flex-col gap-3.5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="newFacName" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Hospital / PHC / CHC Name *
                  </label>
                  <input
                    id="newFacName"
                    type="text"
                    value={newFacName}
                    onChange={(e) => setNewFacName(e.target.value)}
                    placeholder="e.g., PHC Hukumpeta"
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
                  <label htmlFor="newFacType" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Facility Type *
                  </label>
                  <select
                    id="newFacType"
                    value={newFacType}
                    onChange={(e) => setNewFacType(e.target.value)}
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
                    <option value="24x7 Blood Bank">24x7 Blood Bank</option>
                    <option value="Blood Storage Unit">Blood Storage Unit</option>
                    <option value="PHC Referral Point">PHC Referral Point</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="newFacMandal" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Agency Mandal / Area *
                  </label>
                  <input
                    id="newFacMandal"
                    type="text"
                    list="mandalSuggestions"
                    value={newFacMandal}
                    onChange={(e) => setNewFacMandal(e.target.value)}
                    placeholder="e.g., Paderu / Hukumpeta"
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
                  <datalist id="mandalSuggestions">
                    {Object.keys(MANDAL_COORDS).map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="newFacPhone" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                    Desk Contact Number *
                  </label>
                  <input
                    id="newFacPhone"
                    type="tel"
                    value={newFacPhone}
                    onChange={(e) => setNewFacPhone(e.target.value)}
                    placeholder="e.g., 08935250108"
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
                <label htmlFor="newFacZone" style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginBottom: "5px" }}>
                  Zone / Route Note (optional)
                </label>
                <input
                  id="newFacZone"
                  type="text"
                  value={newFacZone}
                  onChange={(e) => setNewFacZone(e.target.value)}
                  placeholder="e.g., Hukumpeta • 22 km from Paderu hub"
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

              <p style={{ fontSize: "0.84rem", color: "rgba(148,163,184,0.85)", margin: 0 }}>
                Initial Blood Units Available Today:
              </p>
              <StockStepperGrid
                draft={newFacStockDraft}
                onChange={(group, val) => setNewFacStockDraft((prev) => ({ ...prev, [group]: val }))}
              />

              <div className="flex justify-end gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  style={{
                    padding: "10px 16px",
                    borderRadius: "8px",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "#fff",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 18px",
                    borderRadius: "8px",
                    background: "var(--color-crimson)",
                    border: "none",
                    color: "#fff",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Add Hospital Blood Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
