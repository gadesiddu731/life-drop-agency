"use client";

import { useEffect, useRef, useState } from "react";
import Preloader from "@/components/Preloader";
import BloodHeroWrapper from "@/components/BloodHeroWrapper";
import QuickEmergencyMatch from "@/components/QuickEmergencyMatch";
import NearestCenterChecklist from "@/components/NearestCenterChecklist";
import SosRequestsSection from "@/components/SosRequestsSection";
import ComponentCards, { ComponentCardItem } from "@/components/ComponentCards";
import DonorNetworkSection from "@/components/DonorNetworkSection";
import FacilitiesDirectorySection from "@/components/FacilitiesDirectorySection";
import LiveInventoryGrid from "@/components/LiveInventoryGrid";
import ColdChainVaultWrapper from "@/components/ColdChainVaultWrapper";
import FacilityStats from "@/components/FacilityStats";
import CompatibilityGuideSection from "@/components/CompatibilityGuideSection";
import {
  BloodGroup,
  DEFAULT_DONORS,
  DEFAULT_FACILITIES,
  DEFAULT_SOS,
  Donor,
  Facility,
  STORAGE_KEYS,
  SosRequest,
  loadStorage,
  saveStorage,
} from "@/lib/bloodNetwork";

const COMPONENT_CARDS: ComponentCardItem[] = [
  {
    code: "CH-01",
    label: "RBC Vault",
    title: "Packed Red Blood Cells",
    desc: "Leukoreduced packed red blood cells stored in CPD/SAGM preservative solution with strict +2°C to +6°C thermal regulation.",
    temp: "+2°C – +6°C",
    shelfLife: "42 Days",
    method: "CPD / SAGM Solution",
    indication: "Trauma, Anemia & Surgery",
    protocols: ["Cross-Match Required", "Insulated Cold Box", "Dual-Probe Alarm"],
    accent: "#ef4444",
    bgGradient: "linear-gradient(150deg, #2a0a10 0%, #12090e 55%, #09090f 100%)",
  },
  {
    code: "CH-02",
    label: "Coagulation Vault",
    title: "Fresh Frozen Plasma (FFP)",
    desc: "Separated within 6 hours of collection and blast-frozen to preserve labile clotting factors V and VIII for trauma care.",
    temp: "-30°C – -80°C",
    shelfLife: "12 Months",
    method: "Blast-Freeze Separation",
    indication: "Massive Hemorrhage & DIC",
    protocols: ["37°C Controlled Thaw", "Use Within 24h Thawed", "No Refreezing"],
    accent: "#38bdf8",
    bgGradient: "linear-gradient(150deg, #0b1d2e 0%, #0b111c 55%, #09090f 100%)",
  },
  {
    code: "CH-03",
    label: "Agitator Bay",
    title: "Platelet Concentrates",
    desc: "Maintained in temperature-stabilized flatbed agitators at 60 cycles/min to preserve hemostatic activity.",
    temp: "+20°C – +24°C",
    shelfLife: "5 Days",
    method: "60 rpm Flatbed Agitator",
    indication: "Dengue & Thrombocytopenia",
    protocols: ["Never Refrigerate", "Continuous Agitation", "Bacterial Screened"],
    accent: "#f59e0b",
    bgGradient: "linear-gradient(150deg, #241908 0%, #120f0c 55%, #09090f 100%)",
  },
  {
    code: "CH-04",
    label: "Ultra-Cold LN2",
    title: "Cryoprecipitate Reserve",
    desc: "Concentrated Factor VIII, fibrinogen, and von Willebrand factor stored in liquid-nitrogen-backed deep freezers.",
    temp: "-80°C Vault",
    shelfLife: "12 Months",
    method: "Cryo-LN2 Deep Freeze",
    indication: "Hemophilia A & Fibrinogen Loss",
    protocols: ["LN2 Backup Loop", "RFID Batch Lock", "Rapid Thaw Protocol"],
    accent: "#a855f7",
    bgGradient: "linear-gradient(150deg, #1b0e2a 0%, #100b18 55%, #09090f 100%)",
  },
  {
    code: "CH-05",
    label: "Primary Stabilization",
    title: "Whole Blood (CPDA-1)",
    desc: "Unfractionated whole blood preserved in CPDA-1 anticoagulant for acute hypovolemic shock and emergency obstetric care in rural PHCs.",
    temp: "+2°C – +6°C",
    shelfLife: "35 Days",
    method: "CPDA-1 Whole Unit",
    indication: "Obstetric & Rural Trauma",
    protocols: ["NAT Tested", "ABO & Rh Verified", "PHC Cold-Chain Ready"],
    accent: "#f43f5e",
    bgGradient: "linear-gradient(150deg, #2b0a17 0%, #130910 55%, #09090f 100%)",
  },
  {
    code: "CH-06",
    label: "Apheresis Unit",
    title: "Single Donor Platelets (SDP)",
    desc: "High-yield apheresis platelet units collected from a single screened donor, minimizing alloimmunization risk.",
    temp: "+20°C – +24°C",
    shelfLife: "5 Days",
    method: "Automated Apheresis",
    indication: "Oncology & Critical Care",
    protocols: ["Single-Donor Match", "Gas-Permeable Bag", "60 rpm Agitation"],
    accent: "#10b981",
    bgGradient: "linear-gradient(150deg, #072219 0%, #091412 55%, #09090f 100%)",
  },
];

export default function Home() {
  // Core LifeDrop Agency state (hydrated from localStorage on mount)
  const [donors, setDonors] = useState<Donor[]>(DEFAULT_DONORS);
  const [sosRequests, setSosRequests] = useState<SosRequest[]>(DEFAULT_SOS);
  const [facilities, setFacilities] = useState<Facility[]>(DEFAULT_FACILITIES);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  // Cross-section interaction state
  const [selectedQuickGroup, setSelectedQuickGroup] = useState<BloodGroup>("O+");
  const [donorBloodFilter, setDonorBloodFilter] = useState<BloodGroup | "ALL">("ALL");
  const [includeCompatible, setIncludeCompatible] = useState<boolean>(true);
  const [sosPrefill, setSosPrefill] = useState<{
    bloodGroup: BloodGroup;
    units: number;
    area: string;
    seq: number;
  } | null>(null);

  // Mobile nav
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDonors(loadStorage(STORAGE_KEYS.donors, DEFAULT_DONORS));
    setSosRequests(loadStorage(STORAGE_KEYS.sos, DEFAULT_SOS));
    setFacilities(loadStorage(STORAGE_KEYS.facilities, DEFAULT_FACILITIES));
    setChecklist(loadStorage(STORAGE_KEYS.checklist, {}));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveStorage(STORAGE_KEYS.donors, donors);
  }, [donors, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveStorage(STORAGE_KEYS.sos, sosRequests);
  }, [sosRequests, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveStorage(STORAGE_KEYS.facilities, facilities);
  }, [facilities, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveStorage(STORAGE_KEYS.checklist, checklist);
  }, [checklist, hydrated]);

  function showToast(message: string) {
    setToastMsg(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  }

  function handleViewMatchingDonors(group: BloodGroup) {
    setDonorBloodFilter(group);
    setIncludeCompatible(true);
    document.getElementById("find-donors")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleToggleChecklistStep(step: string, checked: boolean) {
    setChecklist((prev) => ({ ...prev, [step]: checked }));
  }

  function handleStillShortSos(group: BloodGroup, neededUnits: number, area: string) {
    setSosPrefill({ bloodGroup: group, units: neededUnits, area, seq: Date.now() });
    document.getElementById("sos-requests")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleAddSos(req: Omit<SosRequest, "id" | "createdAt" | "status">) {
    const newReq: SosRequest = {
      ...req,
      id: `sos-${Date.now()}`,
      createdAt: Date.now(),
      status: "active",
    };
    setSosRequests((prev) => [newReq, ...prev]);
    showToast("Emergency SOS blood request published.");
  }

  function handleToggleSosStatus(id: string) {
    setSosRequests((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = item.status === "active" ? "fulfilled" : "active";
        showToast(nextStatus === "fulfilled" ? "Request marked as fulfilled." : "Request reopened.");
        return { ...item, status: nextStatus };
      })
    );
  }

  function handleToggleDonorAvailability(id: string) {
    setDonors((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const next = d.availability === "Available Now" ? "Resting" : "Available Now";
        showToast(`${d.name} marked as ${next}.`);
        return { ...d, availability: next };
      })
    );
  }

  function handleRegisterDonor(donor: Omit<Donor, "id">) {
    const created: Donor = { ...donor, id: `donor-${Date.now()}` };
    setDonors((prev) => [created, ...prev]);
    showToast(`${donor.name} added to the volunteer donor network!`);
  }

  function handleUpdateFacilityStock(facilityId: string, stock: Partial<Record<BloodGroup, number>>) {
    let updatedName = "";
    setFacilities((prev) =>
      prev.map((fac) => {
        if (fac.id !== facilityId) return fac;
        updatedName = fac.name;
        return { ...fac, stock, updatedAt: Date.now() };
      })
    );
    if (updatedName) showToast(`Updated daily blood units for ${updatedName}.`);
  }

  function handleAddFacility(fac: Omit<Facility, "id" | "updatedAt">) {
    const created: Facility = {
      ...fac,
      id: `fac-${Date.now()}`,
      updatedAt: Date.now(),
    };
    setFacilities((prev) => [created, ...prev]);
    showToast(`${fac.name} added with today's blood units.`);
  }

  function handleResetDemoData() {
    setDonors(structuredClone(DEFAULT_DONORS));
    setSosRequests(structuredClone(DEFAULT_SOS));
    setFacilities(structuredClone(DEFAULT_FACILITIES));
    setChecklist({});
    showToast("Demo data restored.");
  }

  const urgentCount = sosRequests.filter((r) => r.status === "active").length;
  const availableDonorsCount = donors.filter((d) => d.availability === "Available Now").length;

  const tickerItems = [
    `⬡  ${urgentCount} Active SOS Blood Request(s)`,
    `⬡  ${availableDonorsCount} Volunteer Donors Available`,
    `⬡  ${facilities.length} PHCs & Blood Storage Units Live`,
    "⬡  Primary RBC Vault: +4.1°C Nominal",
    "⬡  Cryo Plasma Vault: -80.2°C Ultra-Cold",
    "⬡  24/7 Agency & Trauma Rapid Dispatch",
  ];

  return (
    <main style={{ background: "var(--color-obsidian)" }}>
      <Preloader />

      {/* Fixed Glass Navbar */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 px-6 md:px-14 py-4"
        style={{
          background: "rgba(9,9,15,0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3" style={{ textDecoration: "none" }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "var(--color-crimson-light)",
                boxShadow: "0 0 12px rgba(239,68,68,0.8)",
              }}
            />
            <div>
              <span style={{ color: "#fff", fontWeight: 800, fontSize: "1rem", letterSpacing: "0.06em" }}>
                LIFEDROP
              </span>
              <span
                style={{
                  color: "var(--color-ice)",
                  fontSize: "9px",
                  letterSpacing: "0.2em",
                  marginLeft: "8px",
                  textTransform: "uppercase",
                  fontWeight: 600,
                }}
              >
                Agency × Hemavault
              </span>
            </div>
          </a>

          <ul className="hidden lg:flex items-center gap-6">
            {[
              { label: "Need Blood?", href: "#need-blood", count: 0 },
              { label: "SOS Requests", href: "#sos-requests", count: urgentCount },
              { label: "Find Donors", href: "#find-donors", count: 0 },
              { label: "PHC & Units", href: "#phc-blood-banks", count: 0 },
              { label: "Inventory", href: "#inventory", count: 0 },
              { label: "Compatibility", href: "#compatibility", count: 0 },
            ].map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] hover:text-white transition-colors"
                  style={{ color: "rgba(248,250,252,0.7)", fontWeight: 500, textDecoration: "none" }}
                >
                  <span>{item.label}</span>
                  {item.count > 0 && (
                    <span
                      style={{
                        background: "rgba(220,38,38,0.9)",
                        color: "#fff",
                        fontSize: "9px",
                        fontWeight: 800,
                        padding: "1px 6px",
                        borderRadius: "999px",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {item.count}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            <a
              href="#register-donor"
              className="hidden sm:inline-block px-4 py-2 text-[10px] uppercase tracking-[0.18em] transition-all hover:brightness-110"
              style={{
                background: "var(--color-crimson)",
                color: "#fff",
                borderRadius: "8px",
                fontWeight: 700,
                border: "1px solid rgba(239,68,68,0.45)",
                textDecoration: "none",
              }}
            >
              Become a Donor
            </a>

            <button
              type="button"
              className="lg:hidden px-3 py-2 rounded-lg text-xs font-bold text-white"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.14)",
                cursor: "pointer",
              }}
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden mt-4 pt-4 flex flex-col gap-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
          >
            {[
              { label: "Need Blood?", href: "#need-blood" },
              { label: "SOS Requests", href: "#sos-requests" },
              { label: "Find Donors", href: "#find-donors" },
              { label: "PHC & Blood Banks", href: "#phc-blood-banks" },
              { label: "Live Inventory", href: "#inventory" },
              { label: "Compatibility", href: "#compatibility" },
              { label: "Become a Donor", href: "#register-donor" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-[0.16em] text-slate-200 py-1"
                style={{ textDecoration: "none", fontWeight: 600 }}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* 3D Scroll Hero */}
      <BloodHeroWrapper />

      {/* Fixed Bottom Telemetry Ticker */}
      <div
        className="overflow-hidden fixed bottom-0 left-0 right-0 z-50"
        style={{
          background: "linear-gradient(90deg, rgba(69,10,10,0.94) 0%, rgba(185,28,28,0.94) 50%, rgba(69,10,10,0.94) 100%)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderTop: "1px solid rgba(56,189,248,0.28)",
          height: "34px",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((text, i) => (
            <span
              key={i}
              style={{
                fontSize: "10px",
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#fff",
                paddingRight: "72px",
              }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* Quick Emergency Match + Live Network Stats */}
      <QuickEmergencyMatch
        selectedGroup={selectedQuickGroup}
        onSelectGroup={setSelectedQuickGroup}
        onViewMatchingDonors={handleViewMatchingDonors}
        donors={donors}
        urgentCount={urgentCount}
        facilityCount={facilities.length}
      />

      {/* Nearest Blood Center Finder & Attender Checklist */}
      <NearestCenterChecklist
        facilities={facilities}
        checklist={checklist}
        onToggleStep={handleToggleChecklistStep}
        onStillShortSos={handleStillShortSos}
        onNotify={showToast}
      />

      {/* Urgent Hospital Blood Requests (SOS Feed + Post Form) */}
      <SosRequestsSection
        sosRequests={sosRequests}
        prefill={sosPrefill}
        onAddSos={handleAddSos}
        onToggleStatus={handleToggleSosStatus}
        onNotify={showToast}
      />

      {/* Blood Component Storage Cards */}
      <section id="components" style={{ background: "#ffffff", padding: "88px 0 80px" }}>
        <div className="max-w-7xl mx-auto px-6 md:px-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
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
                Component Preservation
              </p>
              <h2
                style={{
                  fontWeight: 900,
                  fontSize: "clamp(1.7rem, 3.2vw, 2.5rem)",
                  color: "#09090f",
                  lineHeight: 1.12,
                  letterSpacing: "-0.02em",
                }}
              >
                Precision Storage By
                <br />
                Blood Component
              </h2>
            </div>
            <p
              style={{
                color: "rgba(9,9,15,0.6)",
                fontSize: "0.86rem",
                lineHeight: 1.7,
                maxWidth: "360px",
              }}
            >
              Select or hover any of the 6 preservation chambers to inspect thermal tolerances, handling protocols, and clinical indications.
            </p>
          </div>

          <ComponentCards cards={COMPONENT_CARDS} />
        </div>
      </section>

      {/* Find Local Blood Donors + Volunteer Registration */}
      <DonorNetworkSection
        donors={donors}
        bloodFilter={donorBloodFilter}
        onBloodFilterChange={setDonorBloodFilter}
        includeCompatible={includeCompatible}
        onIncludeCompatibleChange={setIncludeCompatible}
        onToggleDonorAvailability={handleToggleDonorAvailability}
        onRegisterDonor={handleRegisterDonor}
        onNotify={showToast}
      />

      {/* PHCs, Area Hospitals & Blood Storage Units Directory + Stock Modals */}
      <FacilitiesDirectorySection
        facilities={facilities}
        onUpdateFacilityStock={handleUpdateFacilityStock}
        onAddFacility={handleAddFacility}
        onNotify={showToast}
      />

      {/* Live Blood Group Inventory (synced with facilities stock) */}
      <section id="inventory" style={{ background: "var(--color-obsidian)", padding: "88px 0" }}>
        <div className="max-w-7xl mx-auto px-6 md:px-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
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
                Real-Time Blood Bank Stock
              </p>
              <h2
                style={{
                  fontWeight: 900,
                  fontSize: "clamp(1.8rem, 3.4vw, 2.7rem)",
                  color: "#fff",
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                }}
              >
                Live Unit Availability
              </h2>
            </div>
            <p style={{ color: "rgba(148,163,184,0.85)", fontSize: "0.84rem", maxWidth: "340px" }}>
              Aggregated RBC units from all agency PHCs &amp; Blood Storage Units, plus cryo plasma and platelets.
            </p>
          </div>

          <LiveInventoryGrid facilities={facilities} />
        </div>
      </section>

      {/* Second 3D Scroll Vault Section */}
      <ColdChainVaultWrapper />

      {/* Facility Telemetry & Stats */}
      <FacilityStats />

      {/* Blood Compatibility Checker & Agency Emergency Guide */}
      <CompatibilityGuideSection />

      {/* Dark Obsidian Footer */}
      <footer
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(220,38,38,0.12) 0%, transparent 65%), #07070c",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          padding: "68px 0 88px",
        }}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-14">
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
          >
            {/* Col 1: Brand & Mission */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "var(--color-crimson-light)",
                    boxShadow: "0 0 12px rgba(239,68,68,0.8)",
                  }}
                />
                <span style={{ color: "#fff", fontWeight: 800, fontSize: "1.05rem", letterSpacing: "0.06em" }}>
                  LIFEDROP
                </span>
                <span
                  style={{
                    color: "var(--color-ice)",
                    fontSize: "9px",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    fontWeight: 700,
                  }}
                >
                  Agency × Hemavault
                </span>
              </div>
              <p style={{ fontSize: "0.85rem", color: "rgba(148,163,184,0.85)", lineHeight: 1.7, marginBottom: "16px" }}>
                Hospital blood support &amp; cryogenic cold-chain network connecting remote PHCs, CHCs, and volunteer blood donors.
              </p>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "var(--color-ice)",
                  background: "rgba(56,189,248,0.1)",
                  border: "1px solid rgba(56,189,248,0.28)",
                  padding: "5px 12px",
                  borderRadius: "999px",
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--color-ice)",
                    animation: "pulse-dot 1.8s infinite",
                  }}
                />
                24/7 Active Dispatch
              </span>
            </div>

            {/* Col 2: Quick Navigation */}
            <div>
              <p
                style={{
                  fontSize: "9px",
                  fontWeight: 700,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "rgba(148,163,184,0.6)",
                  marginBottom: "14px",
                }}
              >
                Network Sections
              </p>
              <ul className="flex flex-col gap-2.5" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {[
                  { label: "Quick Emergency Match", href: "#quick-match" },
                  { label: "Find Nearest Blood Center", href: "#need-blood" },
                  { label: "Urgent SOS Requests", href: "#sos-requests" },
                  { label: "Volunteer Donor Network", href: "#find-donors" },
                  { label: "PHCs & Blood Storage Units", href: "#phc-blood-banks" },
                  { label: "Compatibility & Guide", href: "#compatibility" },
                ].map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-slate-300 hover:text-white transition-colors"
                      style={{ textDecoration: "none" }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Agency Hubs & Desk */}
            <div>
              <p
                style={{
                  fontSize: "9px",
                  fontWeight: 700,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "rgba(148,163,184,0.6)",
                  marginBottom: "14px",
                }}
              >
                Agency Hubs &amp; Desk
              </p>
              <div className="flex flex-col gap-2.5" style={{ fontSize: "0.86rem", color: "rgba(248,250,252,0.82)", lineHeight: 1.65 }}>
                <div>
                  <strong style={{ color: "#fff" }}>Mandals Covered:</strong>
                  <br />
                  Paderu · Araku Valley · Rampachodavaram · Chintapalli
                </div>
                <div>
                  <strong style={{ color: "#fff" }}>24/7 Dispatch Desk:</strong>
                  <br />
                  <a href="tel:+919000011223" style={{ color: "var(--color-ice)", textDecoration: "none" }}>
                    +91 90000 11223
                  </a>{" "}
                  · dispatch@hemavault.org
                </div>
                <div style={{ fontSize: "0.8rem", color: "rgba(148,163,184,0.8)" }}>
                  18-min avg courier · ISO 15189 &amp; AABB
                </div>
              </div>
            </div>

            {/* Col 4: Offline Data & Controls */}
            <div>
              <p
                style={{
                  fontSize: "9px",
                  fontWeight: 700,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "rgba(148,163,184,0.6)",
                  marginBottom: "14px",
                }}
              >
                Offline Storage &amp; Controls
              </p>
              <p style={{ fontSize: "0.84rem", color: "rgba(148,163,184,0.85)", lineHeight: 1.65, marginBottom: "16px" }}>
                New donors, SOS alerts, checklist ticks, and hospital stock updates save locally in your browser. Always confirm cross-matching with the nearest PHC doctor.
              </p>
              <button
                type="button"
                onClick={handleResetDemoData}
                style={{
                  padding: "10px 16px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Reset Demo Data
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ color: "rgba(148,163,184,0.6)" }}>
            <span>© 2026 LifeDrop Agency × HEMAVAULT · Hospital Blood Support Network</span>
            <span>GPS Cold-Chain Telemetry · Rural &amp; Agency Emergency Edition</span>
          </div>
        </div>
      </footer>

      {/* Toast Banner */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed z-[120] left-1/2 -translate-x-1/2"
          style={{
            bottom: "52px",
            background: "#10111a",
            color: "#fff",
            border: "1px solid rgba(56,189,248,0.45)",
            boxShadow: "0 14px 40px rgba(0,0,0,0.5)",
            borderRadius: "12px",
            padding: "11px 20px",
            fontSize: "0.86rem",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {toastMsg}
        </div>
      )}
    </main>
  );
}
