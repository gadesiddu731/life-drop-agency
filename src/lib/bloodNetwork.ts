export const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export interface Coords {
  lat: number;
  lng: number;
}

export interface Facility {
  id: string;
  name: string;
  type: "24x7 Blood Bank" | "Blood Storage Unit" | "PHC Referral Point" | string;
  mandal: string;
  zone: string;
  phone: string;
  coords: Coords | null;
  stock: Partial<Record<BloodGroup, number>>;
  updatedAt: number;
}

export interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  area: string;
  age: number;
  phone: string;
  availability: "Available Now" | "Resting";
}

export type UrgencyLevel = "Critical" | "Urgent" | "Scheduled";

export interface SosRequest {
  id: string;
  patientName: string;
  bloodGroup: BloodGroup;
  units: number;
  urgency: UrgencyLevel;
  hospital: string;
  area: string;
  phone: string;
  notes?: string;
  createdAt: number;
  status: "active" | "fulfilled";
}

export const STORAGE_KEYS = {
  donors: "lifedrop_agency_donors_v1",
  sos: "lifedrop_agency_sos_v2",
  checklist: "lifedrop_agency_checklist_v1",
  facilities: "lifedrop_agency_facilities_v1",
} as const;

export const COMPATIBILITY: Record<BloodGroup, { receive: BloodGroup[]; donate: BloodGroup[] }> = {
  "O-": {
    receive: ["O-"],
    donate: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  },
  "O+": {
    receive: ["O+", "O-"],
    donate: ["O+", "A+", "B+", "AB+"],
  },
  "A-": {
    receive: ["A-", "O-"],
    donate: ["A-", "A+", "AB-", "AB+"],
  },
  "A+": {
    receive: ["A+", "A-", "O+", "O-"],
    donate: ["A+", "AB+"],
  },
  "B-": {
    receive: ["B-", "O-"],
    donate: ["B-", "B+", "AB-", "AB+"],
  },
  "B+": {
    receive: ["B+", "B-", "O+", "O-"],
    donate: ["B+", "AB+"],
  },
  "AB-": {
    receive: ["AB-", "A-", "B-", "O-"],
    donate: ["AB-", "AB+"],
  },
  "AB+": {
    receive: ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"],
    donate: ["AB+"],
  },
};

export const MANDAL_COORDS: Record<string, Coords> = {
  Paderu: { lat: 18.0819, lng: 82.6606 },
  Araku: { lat: 18.3273, lng: 82.8775 },
  Chintapalli: { lat: 17.8712, lng: 82.3547 },
  Rampachodavaram: { lat: 17.4417, lng: 81.7782 },
};

const DEMO_BASE_TIMESTAMP = 1796853600000;

export const DEFAULT_FACILITIES: Facility[] = [
  {
    id: "fac-paderu",
    name: "Area Hospital Blood Bank — Paderu",
    type: "24x7 Blood Bank",
    mandal: "Paderu",
    zone: "Paderu • Central Agency Hub",
    phone: "08935250108",
    coords: MANDAL_COORDS.Paderu,
    stock: { "O+": 6, "O-": 1, "A+": 4, "B+": 5, "AB+": 2 },
    updatedAt: DEMO_BASE_TIMESTAMP - 2 * 60 * 60 * 1000,
  },
  {
    id: "fac-araku",
    name: "CHC Blood Storage Unit — Araku Valley",
    type: "Blood Storage Unit",
    mandal: "Araku",
    zone: "Araku • Hill Valley Route (42 km from hub)",
    phone: "08936249104",
    coords: MANDAL_COORDS.Araku,
    stock: { "O+": 3, "A+": 2, "B+": 2, "O-": 0 },
    updatedAt: DEMO_BASE_TIMESTAMP - 3 * 60 * 60 * 1000,
  },
  {
    id: "fac-rampa",
    name: "Area Hospital Blood Center — Rampachodavaram",
    type: "24x7 Blood Bank",
    mandal: "Rampachodavaram",
    zone: "Rampachodavaram • Agency Nodal Center",
    phone: "08864242108",
    coords: MANDAL_COORDS.Rampachodavaram,
    stock: { "O+": 5, "O-": 2, "A+": 3, "B+": 4, "AB-": 1 },
    updatedAt: DEMO_BASE_TIMESTAMP - 4 * 60 * 60 * 1000,
  },
  {
    id: "fac-chintapalli",
    name: "PHC Emergency Stabilization — Chintapalli",
    type: "PHC Referral Point",
    mandal: "Chintapalli",
    zone: "Chintapalli • Donor Coordination Desk",
    phone: "08937231100",
    coords: MANDAL_COORDS.Chintapalli,
    stock: { "O+": 1, "B+": 1 },
    updatedAt: DEMO_BASE_TIMESTAMP - 5 * 60 * 60 * 1000,
  },
];

export const DEFAULT_DONORS: Donor[] = [
  {
    id: "donor-1",
    name: "Raju Korra",
    bloodGroup: "A+",
    area: "Paderu",
    age: 29,
    phone: "9512368547",
    availability: "Available Now",
  },
  {
    id: "donor-2",
    name: "Babu Rao",
    bloodGroup: "A+",
    area: "Chintapalli",
    age: 25,
    phone: "9848223344",
    availability: "Available Now",
  },
  {
    id: "donor-3",
    name: "Sita Ramulu",
    bloodGroup: "O-",
    area: "Paderu",
    age: 25,
    phone: "9848334455",
    availability: "Available Now",
  },
  {
    id: "donor-4",
    name: "Rangarao V",
    bloodGroup: "O+",
    area: "Paderu Mandal, Vallapuram",
    age: 25,
    phone: "9848445566",
    availability: "Available Now",
  },
  {
    id: "donor-5",
    name: "Kiran Babu",
    bloodGroup: "O-",
    area: "Paderu",
    age: 26,
    phone: "9848110011",
    availability: "Available Now",
  },
  {
    id: "donor-6",
    name: "Divya Sree",
    bloodGroup: "AB+",
    area: "Paderu",
    age: 22,
    phone: "9848550055",
    availability: "Available Now",
  },
  {
    id: "donor-7",
    name: "Lakshmi Devi",
    bloodGroup: "B+",
    area: "Araku",
    age: 27,
    phone: "9848667788",
    availability: "Available Now",
  },
];

export const DEFAULT_SOS: SosRequest[] = [
  {
    id: "sos-1",
    patientName: "Aarav Sharma (Demo)",
    bloodGroup: "O-",
    units: 2,
    urgency: "Critical",
    hospital: "Area Hospital Paderu",
    area: "Paderu",
    phone: "9000011201",
    notes: "Emergency trauma hemoglobin drop — immediate cross-match",
    createdAt: DEMO_BASE_TIMESTAMP - 18 * 60 * 1000,
    status: "active",
  },
  {
    id: "sos-2",
    patientName: "Priya Nair (Demo)",
    bloodGroup: "B+",
    units: 1,
    urgency: "Urgent",
    hospital: "CHC Araku Valley",
    area: "Araku",
    phone: "9000011202",
    notes: "Sickle cell anemia transfusion needed today",
    createdAt: DEMO_BASE_TIMESTAMP - 45 * 60 * 1000,
    status: "active",
  },
  {
    id: "sos-3",
    patientName: "Rohan Verma (Demo)",
    bloodGroup: "A+",
    units: 2,
    urgency: "Critical",
    hospital: "Area Hospital Rampachodavaram",
    area: "Rampachodavaram",
    phone: "9000011203",
    notes: "Maternal care surgical support — 2 packed RBC units",
    createdAt: DEMO_BASE_TIMESTAMP - 95 * 60 * 1000,
    status: "active",
  },
  {
    id: "sos-4",
    patientName: "Kavya Menon (Demo)",
    bloodGroup: "AB-",
    units: 1,
    urgency: "Scheduled",
    hospital: "PHC Chintapalli",
    area: "Chintapalli",
    phone: "9000011204",
    notes: "Scheduled orthopedic stabilization within 48 hrs",
    createdAt: DEMO_BASE_TIMESTAMP - 3 * 60 * 60 * 1000,
    status: "active",
  },
  {
    id: "sos-5",
    patientName: "Vikram Patel (Demo)",
    bloodGroup: "O+",
    units: 2,
    urgency: "Urgent",
    hospital: "Area Hospital Paderu",
    area: "Paderu",
    phone: "9000011205",
    notes: "Units dispatched and cross-match verified",
    createdAt: DEMO_BASE_TIMESTAMP - 6 * 60 * 60 * 1000,
    status: "fulfilled",
  },
];

export function loadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return structuredClone(fallback);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw) as T;
  } catch {
    return structuredClone(fallback);
  }
}

export function saveStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function haversineKm(a: Coords, b: Coords): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

export function resolveFacilityCoords(fac: Facility): Coords | null {
  if (fac.coords && typeof fac.coords.lat === "number") return fac.coords;
  const key = Object.keys(MANDAL_COORDS).find(
    (m) => m.toLowerCase() === String(fac.mandal || "").trim().toLowerCase()
  );
  return key ? MANDAL_COORDS[key] : null;
}

export function formatRelativeTime(timestamp: number): string {
  const diffMins = Math.max(1, Math.round((Date.now() - timestamp) / 60000));
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"} ago`;
  const hours = Math.round(diffMins / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function formatStockTimestamp(timestamp?: number): string {
  if (!timestamp) return "Demo stock";
  return new Date(timestamp).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 12;
}

export function buildSosShareText(req: SosRequest): string {
  const notePart = req.notes ? ` | Note: ${req.notes}` : "";
  return `URGENT BLOOD NEEDED (${req.urgency}): ${req.units} unit(s) of ${req.bloodGroup} for ${req.patientName} at ${req.hospital} (${req.area}). Call attender: ${req.phone}${notePart}`;
}
