"use client";

import { useMemo, useState } from "react";
import { BLOOD_GROUPS, BloodGroup, Facility } from "@/lib/bloodNetwork";

type FilterType = "All" | "RBC" | "Plasma" | "Platelets";

interface BloodStock {
  group: BloodGroup;
  rbcUnits: number;
  plasmaUnits: number;
  plateletUnits: number;
  temp: string;
  status: "Optimal" | "Low Stock" | "Critical";
  compatibility: string;
}

const COMPAT_NOTE: Record<BloodGroup, string> = {
  "O-": "Universal RBC Donor",
  "O+": "High Hospital Demand",
  "A+": "A+ / AB+ Recipients",
  "A-": "A± / AB± Recipients",
  "B+": "B+ / AB+ Recipients",
  "B-": "Rare · Reserve Priority",
  "AB+": "Universal Plasma Donor",
  "AB-": "Rare · Universal Plasma",
};

const BASE_PLASMA: Record<BloodGroup, number> = {
  "O-": 32,
  "O+": 54,
  "A+": 41,
  "A-": 18,
  "B+": 36,
  "B-": 14,
  "AB+": 48,
  "AB-": 27,
};

const BASE_PLATELETS: Record<BloodGroup, number> = {
  "O-": 9,
  "O+": 26,
  "A+": 19,
  "A-": 6,
  "B+": 15,
  "B-": 4,
  "AB+": 14,
  "AB-": 5,
};

const STATUS_STYLE: Record<BloodStock["status"], { color: string; bg: string }> = {
  Optimal: { color: "#38bdf8", bg: "rgba(56,189,248,0.12)" },
  "Low Stock": { color: "#f59e0b", bg: "rgba(245,158,11,0.14)" },
  Critical: { color: "#ef4444", bg: "rgba(239,68,68,0.16)" },
};

export default function LiveInventoryGrid({ facilities }: { facilities?: Facility[] }) {
  const [filter, setFilter] = useState<FilterType>("All");

  const inventory = useMemo<BloodStock[]>(() => {
    return BLOOD_GROUPS.map((group) => {
      const facilityRbc = facilities
        ? facilities.reduce((sum, f) => sum + (f.stock[group] || 0), 0)
        : 0;
      const rbcUnits = facilities ? facilityRbc : 20;
      const status: BloodStock["status"] =
        rbcUnits <= 1 ? "Critical" : rbcUnits <= 5 ? "Low Stock" : "Optimal";

      return {
        group,
        rbcUnits,
        plasmaUnits: BASE_PLASMA[group],
        plateletUnits: BASE_PLATELETS[group],
        temp: group === "A-" ? "+3.9°C" : "+4.1°C",
        status,
        compatibility: COMPAT_NOTE[group],
      };
    });
  }, [facilities]);

  function getCount(item: BloodStock): number {
    if (filter === "RBC") return item.rbcUnits;
    if (filter === "Plasma") return item.plasmaUnits;
    if (filter === "Platelets") return item.plateletUnits;
    return item.rbcUnits + item.plasmaUnits + item.plateletUnits;
  }

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {(["All", "RBC", "Plasma", "Platelets"] as FilterType[]).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              style={{
                padding: "9px 18px",
                borderRadius: "999px",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                cursor: "pointer",
                background: active ? "var(--color-crimson)" : "rgba(255,255,255,0.05)",
                color: active ? "#fff" : "rgba(248,250,252,0.65)",
                border: active
                  ? "1px solid var(--color-crimson-light)"
                  : "1px solid rgba(255,255,255,0.1)",
                transition: "all 0.25s ease",
              }}
            >
              {tab === "All" ? "All Components" : tab}
            </button>
          );
        })}
      </div>

      {/* 8 blood group cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {inventory.map((item) => {
          const st = STATUS_STYLE[item.status];
          const count = getCount(item);
          return (
            <div
              key={item.group}
              className="group transition-transform duration-300 hover:-translate-y-1"
              style={{
                background: "var(--color-obsidian-800)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "18px",
                padding: "22px",
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "14px",
                    background: "rgba(220,38,38,0.14)",
                    border: "1px solid rgba(220,38,38,0.35)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.15rem",
                    fontWeight: 900,
                    color: "#fff",
                  }}
                >
                  {item.group}
                </div>
                <span
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: st.color,
                    background: st.bg,
                    padding: "4px 10px",
                    borderRadius: "999px",
                  }}
                >
                  {item.status}
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-1">
                <span style={{ fontSize: "2rem", fontWeight: 900, color: "#fff", lineHeight: 1 }}>
                  {count}
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "rgba(148,163,184,0.8)",
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                  }}
                >
                  Units Ready
                </span>
              </div>

              <p style={{ fontSize: "0.78rem", color: "rgba(248,250,252,0.55)", marginBottom: "14px" }}>
                {item.compatibility}
              </p>

              <div
                className="flex items-center justify-between pt-3"
                style={{ borderTop: "1px solid rgba(255,255,255,0.07)", fontSize: "11px" }}
              >
                <span style={{ color: "var(--color-ice)", fontWeight: 600 }}>{item.temp}</span>
                <span style={{ color: "rgba(148,163,184,0.75)" }}>
                  RBC {item.rbcUnits} · FFP {item.plasmaUnits}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
