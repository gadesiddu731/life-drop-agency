(() => {
  "use strict";

  const STORAGE_KEYS = {
    donors: "lifedrop_agency_donors_v1",
    sos: "lifedrop_agency_sos_v1",
    checklist: "lifedrop_agency_checklist_v1",
    facilities: "lifedrop_agency_facilities_v1"
  };

  const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];

  // Blood group compatibility mapping (who a patient of `group` can receive from / donate to)
  const COMPATIBILITY = {
    "O-": {
      receive: ["O-"],
      donate: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"]
    },
    "O+": {
      receive: ["O+", "O-"],
      donate: ["O+", "A+", "B+", "AB+"]
    },
    "A-": {
      receive: ["A-", "O-"],
      donate: ["A-", "A+", "AB-", "AB+"]
    },
    "A+": {
      receive: ["A+", "A-", "O+", "O-"],
      donate: ["A+", "AB+"]
    },
    "B-": {
      receive: ["B-", "O-"],
      donate: ["B-", "B+", "AB-", "AB+"]
    },
    "B+": {
      receive: ["B+", "B-", "O+", "O-"],
      donate: ["B+", "AB+"]
    },
    "AB-": {
      receive: ["AB-", "A-", "B-", "O-"],
      donate: ["AB-", "AB+"]
    },
    "AB+": {
      receive: ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"],
      donate: ["AB+"]
    }
  };

  const MANDAL_COORDS = {
    Paderu: { lat: 18.0819, lng: 82.6606 },
    Araku: { lat: 18.3273, lng: 82.8775 },
    Chintapalli: { lat: 17.8712, lng: 82.3547 },
    Rampachodavaram: { lat: 17.4417, lng: 81.7782 }
  };

  const DEFAULT_FACILITIES = [
    {
      id: "fac-paderu",
      name: "Area Hospital Blood Bank — Paderu",
      type: "24x7 Blood Bank",
      mandal: "Paderu",
      zone: "Paderu • Central Agency Hub",
      phone: "08935250108",
      coords: MANDAL_COORDS.Paderu,
      stock: { "O+": 6, "O-": 1, "A+": 4, "B+": 5, "AB+": 2 },
      updatedAt: Date.now() - 2 * 60 * 60 * 1000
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
      updatedAt: Date.now() - 3 * 60 * 60 * 1000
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
      updatedAt: Date.now() - 4 * 60 * 60 * 1000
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
      updatedAt: Date.now() - 5 * 60 * 60 * 1000
    }
  ];

  const DEFAULT_DONORS = [
    {
      id: "donor-1",
      name: "Raju Korra",
      bloodGroup: "A+",
      area: "Paderu",
      age: 29,
      phone: "9512368547",
      availability: "Available Now"
    },
    {
      id: "donor-2",
      name: "Babu Rao",
      bloodGroup: "A+",
      area: "Chintapalli",
      age: 25,
      phone: "9848223344",
      availability: "Available Now"
    },
    {
      id: "donor-3",
      name: "Sita Ramulu",
      bloodGroup: "O-",
      area: "Paderu",
      age: 25,
      phone: "9848334455",
      availability: "Available Now"
    },
    {
      id: "donor-4",
      name: "Rangarao V",
      bloodGroup: "O+",
      area: "Paderu Mandal, Vallapuram",
      age: 25,
      phone: "9848445566",
      availability: "Available Now"
    },
    {
      id: "donor-5",
      name: "Kiran Babu",
      bloodGroup: "O-",
      area: "Paderu",
      age: 26,
      phone: "9848110011",
      availability: "Available Now"
    },
    {
      id: "donor-6",
      name: "Divya Sree",
      bloodGroup: "AB+",
      area: "Paderu",
      age: 22,
      phone: "9848550055",
      availability: "Available Now"
    },
    {
      id: "donor-7",
      name: "Lakshmi Devi",
      bloodGroup: "B+",
      area: "Araku",
      age: 27,
      phone: "9848667788",
      availability: "Available Now"
    }
  ];

  const DEFAULT_SOS = [
    {
      id: "sos-1",
      patientName: "Lakshmi Narayana",
      bloodGroup: "O-",
      units: 2,
      urgency: "Critical",
      hospital: "Area Hospital Paderu",
      area: "Paderu",
      phone: "9848001122",
      notes: "Emergency C-section hemoglobin drop",
      createdAt: Date.now() - 25 * 60 * 1000,
      status: "active"
    },
    {
      id: "sos-2",
      patientName: "Surya Prakash",
      bloodGroup: "B+",
      units: 1,
      urgency: "Urgent",
      hospital: "CHC Araku Valley",
      area: "Araku",
      phone: "9848003344",
      notes: "Sickle cell anemia transfusion needed today",
      createdAt: Date.now() - 60 * 60 * 1000,
      status: "active"
    }
  ];

  const state = {
    selectedQuickGroup: "O+",
    userCoords: null,
    donors: [],
    sosRequests: [],
    facilities: [],
    checklist: {}
  };

  // Helpers
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return JSON.parse(raw);
    } catch {
      return structuredClone(fallback);
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  function haversineKm(a, b) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const sinLat = Math.sin(dLat / 2);
    const sinLng = Math.sin(dLng / 2);
    const h =
      sinLat * sinLat +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }

  function formatRelativeTime(timestamp) {
    const diffMins = Math.max(1, Math.round((Date.now() - timestamp) / 60000));
    if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"} ago`;
    const hours = Math.round(diffMins / 60);
    if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 12;
  }

  function formatStockTimestamp(timestamp) {
    if (!timestamp) return "Demo stock";
    const date = new Date(timestamp);
    return date.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function resolveFacilityCoords(fac) {
    if (fac.coords && typeof fac.coords.lat === "number") return fac.coords;
    const key = Object.keys(MANDAL_COORDS).find(
      (m) => m.toLowerCase() === String(fac.mandal || "").trim().toLowerCase()
    );
    return key ? MANDAL_COORDS[key] : null;
  }

  // Hero stats & Quick Match
  function updateHeroStats() {
    const activeSosCount = state.sosRequests.filter((r) => r.status === "active").length;
    const availableDonorsCount = state.donors.filter((d) => d.availability === "Available Now").length;

    document.getElementById("statUrgentCount").textContent = String(activeSosCount);
    document.getElementById("statDonorCount").textContent = String(availableDonorsCount);
    document.getElementById("statFacilityCount").textContent = String(state.facilities.length);
  }

  function updateQuickMatch() {
    const group = state.selectedQuickGroup;
    const compatible = COMPATIBILITY[group]?.receive || [group];
    const matchingCount = state.donors.filter(
      (d) => d.availability === "Available Now" && compatible.includes(d.bloodGroup)
    ).length;

    document.querySelectorAll("#quickMatchGrid .blood-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.group === group);
    });

    document.getElementById("quickCompatibleGroups").textContent = compatible.join(", ");
    document.getElementById("quickMatchingCount").textContent = `${matchingCount} available`;
  }

  // Nearest Blood Center Finder
  function getReferenceCoords() {
    if (state.userCoords) return state.userCoords;
    const selectedMandal = document.getElementById("finderLocation").value;
    return MANDAL_COORDS[selectedMandal] || MANDAL_COORDS.Paderu;
  }

  function renderNearestCenters() {
    const bloodGroup = document.getElementById("finderBloodGroup").value;
    const unitsNeeded = Math.max(1, Number.parseInt(document.getElementById("finderUnits").value, 10) || 1);
    const refCoords = getReferenceCoords();

    document.getElementById("heroUnitsText").textContent = String(unitsNeeded);
    document.getElementById("checklistUnitsLabel").textContent = `${unitsNeeded} unit${unitsNeeded === 1 ? "" : "s"}`;

    const ranked = state.facilities.map((fac) => {
      const availableUnits = fac.stock[bloodGroup] || 0;
      const coords = resolveFacilityCoords(fac);
      const distanceKm = coords ? haversineKm(refCoords, coords) : null;
      return {
        ...fac,
        coords,
        availableUnits,
        hasEnough: availableUnits >= unitsNeeded,
        distanceKm
      };
    }).sort((a, b) => {
      if (a.hasEnough !== b.hasEnough) return a.hasEnough ? -1 : 1;
      if (a.availableUnits > 0 !== b.availableUnits > 0) return a.availableUnits > 0 ? -1 : 1;
      const distA = a.distanceKm ?? Number.MAX_SAFE_INTEGER;
      const distB = b.distanceKm ?? Number.MAX_SAFE_INTEGER;
      return distA - distB;
    });

    const container = document.getElementById("nearestCentersList");
    container.innerHTML = ranked
      .map((fac) => {
        const stockText = fac.hasEnough
          ? `${fac.availableUnits} unit${fac.availableUnits === 1 ? "" : "s"} of ${bloodGroup} available (Enough for ${unitsNeeded} unit${unitsNeeded === 1 ? "" : "s"})`
          : fac.availableUnits > 0
            ? `${fac.availableUnits} unit${fac.availableUnits === 1 ? "" : "s"} of ${bloodGroup} available (Short by ${unitsNeeded - fac.availableUnits})`
            : `0 units of ${bloodGroup} reported — call desk or check compatible group`;

        const distLabel = fac.distanceKm !== null ? `~${fac.distanceKm} km away` : `${escapeHtml(fac.mandal)} zone`;
        const mapsQuery = fac.coords
          ? `${fac.coords.lat},${fac.coords.lng}`
          : encodeURIComponent(`${fac.name} ${fac.mandal}`);
        const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;

        return `
          <div class="nearest-item">
            <div class="nearest-item-header">
              <div class="nearest-item-title">${escapeHtml(fac.name)}</div>
              <div class="nearest-distance">${distLabel}</div>
            </div>
            <div class="stock-badge ${fac.hasEnough ? "stock-ok" : "stock-low"}">${escapeHtml(stockText)}</div>
            <div class="nearest-actions">
              <a href="tel:${escapeHtml(fac.phone)}" class="btn btn-primary btn-sm">Call: ${escapeHtml(fac.phone)}</a>
              <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Get Directions</a>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Checklist
  function renderChecklist() {
    const checkboxes = document.querySelectorAll(".step-checkbox");
    let checkedCount = 0;

    checkboxes.forEach((cb) => {
      const step = cb.dataset.step;
      const isChecked = Boolean(state.checklist[step]);
      cb.checked = isChecked;
      cb.closest(".checklist-item").classList.toggle("checked", isChecked);
      if (isChecked) checkedCount += 1;
    });

    document.getElementById("checklistProgress").textContent = `${checkedCount} of ${checkboxes.length} steps ready`;
  }

  // SOS Requests
  function buildSosShareText(req) {
    const notePart = req.notes ? ` | Note: ${req.notes}` : "";
    return `URGENT BLOOD NEEDED (${req.urgency}): ${req.units} unit(s) of ${req.bloodGroup} for ${req.patientName} at ${req.hospital} (${req.area}). Call attender: ${req.phone}${notePart}`;
  }

  function renderSosRequests() {
    const filter = document.getElementById("sosStatusFilter").value;
    const filtered = state.sosRequests.filter((req) => {
      if (filter === "active") return req.status === "active";
      if (filter === "fulfilled") return req.status === "fulfilled";
      return true;
    });

    const container = document.getElementById("sosList");
    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No ${filter === "all" ? "" : filter} blood requests found right now.</div>`;
      return;
    }

    container.innerHTML = filtered
      .map((req) => {
        const isFulfilled = req.status === "fulfilled";
        const badgeClass = isFulfilled ? "urgency-Fulfilled" : `urgency-${req.urgency}`;
        const badgeLabel = isFulfilled ? "Fulfilled" : req.urgency;
        const shareText = encodeURIComponent(buildSosShareText(req));

        return `
          <article class="sos-card ${isFulfilled ? "fulfilled" : ""}">
            <div class="sos-card-top">
              <span class="urgency-badge ${escapeHtml(badgeClass)}">${escapeHtml(badgeLabel)}</span>
              <span class="blood-pill">${escapeHtml(req.bloodGroup)}</span>
            </div>
            <h3 class="sos-patient">${escapeHtml(req.patientName)}</h3>
            <div class="sos-meta">
              <div><strong>Hospital:</strong> ${escapeHtml(req.hospital)}</div>
              <div><strong>Agency Area:</strong> ${escapeHtml(req.area)}</div>
              <div><strong>Units Needed:</strong> ${escapeHtml(req.units)} unit(s)</div>
              <div><strong>Posted:</strong> ${escapeHtml(formatRelativeTime(req.createdAt))}</div>
            </div>
            ${req.notes ? `<p class="sos-note"><strong>Note:</strong> ${escapeHtml(req.notes)}</p>` : ""}
            <div class="sos-actions">
              <a href="tel:${escapeHtml(req.phone)}" class="btn btn-primary btn-sm">Call Attender</a>
              <a href="https://wa.me/?text=${shareText}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Share WhatsApp</a>
              <a href="sms:?body=${shareText}" class="btn btn-outline btn-sm">Send SMS Alert</a>
              <button type="button" class="btn ${isFulfilled ? "btn-outline" : "btn-teal"} btn-sm js-toggle-sos" data-id="${escapeHtml(req.id)}">
                ${isFulfilled ? "Reopen Request" : "Mark Fulfilled"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Volunteer Donors
  function renderDonors() {
    const neededGroup = document.getElementById("donorBloodFilter").value;
    const areaQuery = document.getElementById("donorAreaFilter").value.trim().toLowerCase();
    const includeCompatible = document.getElementById("includeCompatibleCheck").checked;
    const availableOnly = document.getElementById("availableOnlyCheck").checked;

    const allowedGroups =
      neededGroup === "ALL"
        ? null
        : includeCompatible
          ? COMPATIBILITY[neededGroup]?.receive || [neededGroup]
          : [neededGroup];

    const filtered = state.donors.filter((donor) => {
      if (allowedGroups && !allowedGroups.includes(donor.bloodGroup)) return false;
      if (availableOnly && donor.availability !== "Available Now") return false;
      if (areaQuery && !donor.area.toLowerCase().includes(areaQuery)) return false;
      return true;
    });

    const groupSummary =
      neededGroup === "ALL"
        ? "across all blood groups"
        : includeCompatible
          ? `compatible with ${neededGroup} (${allowedGroups.join(", ")})`
          : `with exact group ${neededGroup}`;

    document.getElementById("donorResultsCount").textContent =
      `Showing ${filtered.length} volunteer donor(s) ${groupSummary}.`;

    const grid = document.getElementById("donorsGrid");
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">No matching volunteer donors found. Try clearing the area filter or enabling compatible donors.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((donor) => {
        const isAvailable = donor.availability === "Available Now";
        return `
          <article class="donor-card">
            <div class="donor-card-top">
              <div>
                <h3 class="donor-name">${escapeHtml(donor.name)}</h3>
                <span class="status-pill ${isAvailable ? "status-available" : "status-resting"}">
                  ${escapeHtml(donor.availability)}
                </span>
              </div>
              <span class="blood-pill">${escapeHtml(donor.bloodGroup)}</span>
            </div>
            <div class="donor-meta">
              <div><strong>Area:</strong> ${escapeHtml(donor.area)}</div>
              <div><strong>Age:</strong> ${escapeHtml(donor.age)} yrs</div>
            </div>
            <div class="donor-actions">
              <a href="tel:${escapeHtml(donor.phone)}" class="btn btn-primary btn-sm">Call ${escapeHtml(donor.phone)}</a>
              <button type="button" class="btn btn-outline btn-sm js-toggle-donor" data-id="${escapeHtml(donor.id)}">
                ${isAvailable ? "Mark Resting" : "Mark Available"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Facilities Directory
  function renderFacilities() {
    const query = document.getElementById("facilitySearchInput").value.trim().toLowerCase();
    const filtered = state.facilities.filter((fac) => {
      if (!query) return true;
      return (
        fac.name.toLowerCase().includes(query) ||
        fac.mandal.toLowerCase().includes(query) ||
        fac.zone.toLowerCase().includes(query)
      );
    });

    const grid = document.getElementById("facilitiesGrid");
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">No PHC or Blood Bank matched "${escapeHtml(query)}".</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((fac) => {
        const chips = Object.entries(fac.stock)
          .map(([group, units]) => {
            const lowClass = units <= 1 ? "low" : "";
            return `<span class="stock-chip ${lowClass}">${escapeHtml(group)}: ${units}u</span>`;
          })
          .join("");

        return `
          <article class="facility-card">
            <div>
              <span class="facility-type-pill">${escapeHtml(fac.type)}</span>
              <h3 class="facility-title">${escapeHtml(fac.name)}</h3>
              <p class="facility-zone"><strong>Zone:</strong> ${escapeHtml(fac.zone)}</p>
              <div class="facility-stock-label">Available Blood Units:</div>
              <div class="stock-chips">${chips || `<span class="stock-chip low">No units entered</span>`}</div>
              <p class="facility-updated">Updated: ${escapeHtml(formatStockTimestamp(fac.updatedAt))}</p>
            </div>
            <div class="facility-actions">
              <a href="tel:${escapeHtml(fac.phone)}" class="btn btn-teal btn-sm">Call Desk: ${escapeHtml(fac.phone)}</a>
              <button type="button" class="btn btn-outline btn-sm js-open-stock-modal" data-id="${escapeHtml(fac.id)}">
                Update Units
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Daily Blood Units & Facility Modals
  function renderStockEditorGrid(containerId, stockMap = {}) {
    const container = document.getElementById(containerId);
    container.innerHTML = BLOOD_GROUPS.map((group) => {
      const value = Math.max(0, Number.parseInt(stockMap[group], 10) || 0);
      return `
        <div class="stock-stepper-card">
          <div class="stock-stepper-group">${escapeHtml(group)}</div>
          <div class="stock-stepper">
            <button type="button" class="stepper-btn js-step-down" data-group="${escapeHtml(group)}" aria-label="Decrease ${escapeHtml(group)}">-</button>
            <input type="number" class="stepper-input" data-group="${escapeHtml(group)}" min="0" max="999" value="${value}" aria-label="${escapeHtml(group)} units" />
            <button type="button" class="stepper-btn js-step-up" data-group="${escapeHtml(group)}" aria-label="Increase ${escapeHtml(group)}">+</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function readStockFromGrid(containerId, includeZeroes = false) {
    const stock = {};
    document.querySelectorAll(`#${containerId} .stepper-input`).forEach((input) => {
      const group = input.dataset.group;
      const val = Math.max(0, Number.parseInt(input.value, 10) || 0);
      if (includeZeroes || val > 0) {
        stock[group] = val;
      }
    });
    return stock;
  }

  function populateFacilitySelect(selectedId) {
    const select = document.getElementById("stockFacilitySelect");
    select.innerHTML = state.facilities
      .map((fac) => `<option value="${escapeHtml(fac.id)}">${escapeHtml(fac.name)}</option>`)
      .join("");

    if (selectedId && state.facilities.some((f) => f.id === selectedId)) {
      select.value = selectedId;
    }
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openStockModal(facilityId) {
    if (state.facilities.length === 0) return;
    const targetId = facilityId || state.facilities[0].id;
    populateFacilitySelect(targetId);
    const facility = state.facilities.find((f) => f.id === targetId) || state.facilities[0];
    renderStockEditorGrid("stockEditorGrid", facility.stock);
    openModal("stockModal");
  }

  function openAddFacilityModal() {
    document.getElementById("addFacilityForm").reset();
    renderStockEditorGrid("newFacilityStockGrid", {});
    openModal("addFacilityModal");
  }

  function handleStepperClick(e) {
    const btn = e.target.closest(".stepper-btn");
    if (!btn) return;
    const stepper = btn.closest(".stock-stepper");
    const input = stepper.querySelector(".stepper-input");
    const current = Math.max(0, Number.parseInt(input.value, 10) || 0);
    if (btn.classList.contains("js-step-up")) {
      input.value = String(current + 1);
    } else if (btn.classList.contains("js-step-down")) {
      input.value = String(Math.max(0, current - 1));
    }
  }

  // Compatibility Checker
  function renderCompatibility() {
    const group = document.getElementById("compatBloodSelect").value;
    const info = COMPATIBILITY[group];
    if (!info) return;

    document.getElementById("canReceivePills").innerHTML = info.receive
      .map((g) => `<span class="compat-pill-receive">${escapeHtml(g)}</span>`)
      .join("");

    document.getElementById("canDonatePills").innerHTML = info.donate
      .map((g) => `<span class="compat-pill-donate">${escapeHtml(g)}</span>`)
      .join("");
  }

  // Event Wiring
  function bindEvents() {
    // Mobile nav toggle
    const menuBtn = document.getElementById("mobileMenuBtn");
    const mainNav = document.getElementById("mainNav");
    menuBtn.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Quick Emergency Match buttons
    document.getElementById("quickMatchGrid").addEventListener("click", (e) => {
      const btn = e.target.closest(".blood-btn");
      if (!btn) return;
      state.selectedQuickGroup = btn.dataset.group;
      updateQuickMatch();
    });

    document.getElementById("viewMatchingDonorsBtn").addEventListener("click", () => {
      document.getElementById("donorBloodFilter").value = state.selectedQuickGroup;
      document.getElementById("includeCompatibleCheck").checked = true;
      renderDonors();
      document.getElementById("find-donors").scrollIntoView({ behavior: "smooth" });
    });

    // Nearest blood center finder
    document.getElementById("finderBloodGroup").addEventListener("change", renderNearestCenters);
    document.getElementById("finderUnits").addEventListener("input", renderNearestCenters);
    document.getElementById("finderLocation").addEventListener("change", () => {
      state.userCoords = null;
      document.getElementById("gpsStatus").textContent = "";
      renderNearestCenters();
    });

    document.getElementById("useGpsBtn").addEventListener("click", () => {
      const statusEl = document.getElementById("gpsStatus");
      if (!navigator.geolocation) {
        statusEl.textContent = "GPS is not supported in this browser. Please choose your mandal above.";
        return;
      }

      statusEl.textContent = "Detecting your coordinates...";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          state.userCoords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          };

          // Highlight nearest mandal in dropdown for clarity
          let nearestMandal = "Paderu";
          let minKm = Infinity;
          Object.entries(MANDAL_COORDS).forEach(([name, coords]) => {
            const dist = haversineKm(state.userCoords, coords);
            if (dist < minKm) {
              minKm = dist;
              nearestMandal = name;
            }
          });
          document.getElementById("finderLocation").value = nearestMandal;
          statusEl.textContent = `GPS active (~${minKm} km from ${nearestMandal}). Distances updated.`;
          renderNearestCenters();
        },
        () => {
          statusEl.textContent = "Could not access GPS permission. Using selected mandal distance.";
        },
        { timeout: 8000 }
      );
    });

    // Checklist
    document.getElementById("bloodChecklist").addEventListener("change", (e) => {
      const cb = e.target.closest(".step-checkbox");
      if (!cb) return;
      state.checklist[cb.dataset.step] = cb.checked;
      saveStorage(STORAGE_KEYS.checklist, state.checklist);
      renderChecklist();
    });

    document.getElementById("copyAttenderDetailsBtn").addEventListener("click", async () => {
      const bloodGroup = document.getElementById("finderBloodGroup").value;
      const units = Math.max(1, Number.parseInt(document.getElementById("finderUnits").value, 10) || 1);
      const mandal = document.getElementById("finderLocation").value;
      const refCoords = getReferenceCoords();

      const bestCenter = state.facilities.map((fac) => {
        const coords = resolveFacilityCoords(fac);
        return {
          ...fac,
          availableUnits: fac.stock[bloodGroup] || 0,
          distanceKm: coords ? haversineKm(refCoords, coords) : null
        };
      }).sort((a, b) => {
        const aOk = a.availableUnits >= units;
        const bOk = b.availableUnits >= units;
        if (aOk !== bOk) return aOk ? -1 : 1;
        return (a.distanceKm ?? Number.MAX_SAFE_INTEGER) - (b.distanceKm ?? Number.MAX_SAFE_INTEGER);
      })[0];

      const distText = bestCenter.distanceKm !== null ? `~${bestCenter.distanceKm} km` : bestCenter.mandal;

      const summary = [
        `LifeDrop Agency — Blood Collection Details`,
        `Needed: ${units} unit(s) of ${bloodGroup} (from ${mandal})`,
        `Nearest Center: ${bestCenter.name} (${distText})`,
        `Desk Phone: ${bestCenter.phone}`,
        `Carry: 1) Doctor Blood Requisition Slip, 2) Patient Cross-Match Sample Tube, 3) Govt/Aarogyasri/Tribal ID + Family Donor, 4) Cold Box.`
      ].join("\n");

      try {
        await navigator.clipboard.writeText(summary);
        showToast("Attender details copied to clipboard.");
      } catch {
        const temp = document.createElement("textarea");
        temp.value = summary;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast("Attender details copied.");
      }
    });

    document.getElementById("stillShortSosBtn").addEventListener("click", () => {
      document.getElementById("sosBloodGroup").value = document.getElementById("finderBloodGroup").value;
      document.getElementById("sosUnits").value = document.getElementById("finderUnits").value || "1";
      document.getElementById("sosArea").value = document.getElementById("finderLocation").value;
      document.getElementById("sos-requests").scrollIntoView({ behavior: "smooth" });
      document.getElementById("sosPatientName").focus();
    });

    // SOS filter & actions
    document.getElementById("sosStatusFilter").addEventListener("change", renderSosRequests);

    document.getElementById("sosList").addEventListener("click", (e) => {
      const btn = e.target.closest(".js-toggle-sos");
      if (!btn) return;
      const req = state.sosRequests.find((item) => item.id === btn.dataset.id);
      if (!req) return;
      req.status = req.status === "active" ? "fulfilled" : "active";
      saveStorage(STORAGE_KEYS.sos, state.sosRequests);
      renderSosRequests();
      updateHeroStats();
      showToast(req.status === "fulfilled" ? "Request marked as fulfilled." : "Request reopened.");
    });

    document.getElementById("sosForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const patientName = document.getElementById("sosPatientName").value.trim();
      const bloodGroup = document.getElementById("sosBloodGroup").value;
      const units = Number.parseInt(document.getElementById("sosUnits").value, 10);
      const urgency = document.getElementById("sosUrgency").value;
      const hospital = document.getElementById("sosHospital").value.trim();
      const area = document.getElementById("sosArea").value.trim();
      const phone = document.getElementById("sosPhone").value.trim();
      const notes = document.getElementById("sosNotes").value.trim();

      if (!patientName || !bloodGroup || !hospital || !area || !phone || Number.isNaN(units) || units < 1) {
        showToast("Please fill in all required SOS request fields.");
        return;
      }
      if (!isValidPhone(phone)) {
        showToast("Please enter a valid 10-digit mobile number.");
        return;
      }

      const newReq = {
        id: `sos-${Date.now()}`,
        patientName,
        bloodGroup,
        units,
        urgency,
        hospital,
        area,
        phone: phone.replace(/\s+/g, ""),
        notes,
        createdAt: Date.now(),
        status: "active"
      };

      state.sosRequests.unshift(newReq);
      saveStorage(STORAGE_KEYS.sos, state.sosRequests);
      document.getElementById("sosForm").reset();
      document.getElementById("sosUnits").value = "1";
      document.getElementById("sosStatusFilter").value = "active";
      renderSosRequests();
      updateHeroStats();
      showToast("Emergency SOS blood request published.");
    });

    // Donor filters & actions
    document.getElementById("donorBloodFilter").addEventListener("change", renderDonors);
    document.getElementById("donorAreaFilter").addEventListener("input", renderDonors);
    document.getElementById("includeCompatibleCheck").addEventListener("change", renderDonors);
    document.getElementById("availableOnlyCheck").addEventListener("change", renderDonors);

    document.getElementById("donorsGrid").addEventListener("click", (e) => {
      const btn = e.target.closest(".js-toggle-donor");
      if (!btn) return;
      const donor = state.donors.find((item) => item.id === btn.dataset.id);
      if (!donor) return;
      donor.availability = donor.availability === "Available Now" ? "Resting" : "Available Now";
      saveStorage(STORAGE_KEYS.donors, state.donors);
      renderDonors();
      updateQuickMatch();
      updateHeroStats();
      showToast(`${donor.name} marked as ${donor.availability}.`);
    });

    // Donor registration
    document.getElementById("donorRegisterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("regFullName").value.trim();
      const bloodGroup = document.getElementById("regBloodGroup").value;
      const area = document.getElementById("regArea").value.trim();
      const phone = document.getElementById("regPhone").value.trim();
      const age = Number.parseInt(document.getElementById("regAge").value, 10);
      const availability = document.getElementById("regAvailability").value;

      if (!name || !bloodGroup || !area || !phone) {
        showToast("Please complete all required donor registration fields.");
        return;
      }
      if (!isValidPhone(phone)) {
        showToast("Please enter a valid 10-digit mobile number.");
        return;
      }
      if (Number.isNaN(age) || age < 18 || age > 65) {
        showToast("Donor age must be between 18 and 65 years.");
        return;
      }

      const newDonor = {
        id: `donor-${Date.now()}`,
        name,
        bloodGroup,
        area,
        age,
        phone: phone.replace(/\s+/g, ""),
        availability
      };

      state.donors.unshift(newDonor);
      saveStorage(STORAGE_KEYS.donors, state.donors);
      document.getElementById("donorRegisterForm").reset();
      document.getElementById("regAge").value = "25";

      renderDonors();
      updateQuickMatch();
      updateHeroStats();
      showToast(`${name} added to the volunteer donor network!`);
      document.getElementById("find-donors").scrollIntoView({ behavior: "smooth" });
    });

    // Facilities filter & daily blood unit management
    document.getElementById("facilitySearchInput").addEventListener("input", renderFacilities);
    document.getElementById("openDailyStockBtn").addEventListener("click", () => openStockModal());
    document.getElementById("openAddFacilityBtn").addEventListener("click", openAddFacilityModal);

    document.getElementById("facilitiesGrid").addEventListener("click", (e) => {
      const btn = e.target.closest(".js-open-stock-modal");
      if (!btn) return;
      openStockModal(btn.dataset.id);
    });

    document.getElementById("stockFacilitySelect").addEventListener("change", (e) => {
      const facility = state.facilities.find((f) => f.id === e.target.value);
      if (facility) renderStockEditorGrid("stockEditorGrid", facility.stock);
    });

    document.getElementById("stockEditorGrid").addEventListener("click", handleStepperClick);
    document.getElementById("newFacilityStockGrid").addEventListener("click", handleStepperClick);

    document.getElementById("stockUpdateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const facId = document.getElementById("stockFacilitySelect").value;
      const facility = state.facilities.find((f) => f.id === facId);
      if (!facility) return;

      facility.stock = readStockFromGrid("stockEditorGrid", false);
      facility.updatedAt = Date.now();
      saveStorage(STORAGE_KEYS.facilities, state.facilities);
      renderFacilities();
      renderNearestCenters();
      closeModal("stockModal");
      showToast(`Updated daily blood units for ${facility.name}.`);
    });

    document.getElementById("addFacilityForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("newFacName").value.trim();
      const type = document.getElementById("newFacType").value;
      const mandal = document.getElementById("newFacMandal").value.trim();
      const phone = document.getElementById("newFacPhone").value.trim();
      const zoneInput = document.getElementById("newFacZone").value.trim();

      if (!name || !mandal || !phone) {
        showToast("Please fill in Hospital Name, Mandal, and Desk Phone.");
        return;
      }
      if (!isValidPhone(phone)) {
        showToast("Please enter a valid 10-12 digit desk phone number.");
        return;
      }

      const matchedCoordsKey = Object.keys(MANDAL_COORDS).find(
        (m) => m.toLowerCase() === mandal.toLowerCase()
      );

      const newFacility = {
        id: `fac-${Date.now()}`,
        name,
        type,
        mandal,
        zone: zoneInput || `${mandal} • Agency Blood Support Point`,
        phone: phone.replace(/\s+/g, ""),
        coords: matchedCoordsKey ? MANDAL_COORDS[matchedCoordsKey] : null,
        stock: readStockFromGrid("newFacilityStockGrid", false),
        updatedAt: Date.now()
      };

      state.facilities.unshift(newFacility);
      saveStorage(STORAGE_KEYS.facilities, state.facilities);
      renderFacilities();
      renderNearestCenters();
      updateHeroStats();
      closeModal("addFacilityModal");
      showToast(`${name} added with today's blood units.`);
    });

    // Modal close handlers
    document.getElementById("closeStockModalBtn").addEventListener("click", () => closeModal("stockModal"));
    document.getElementById("cancelStockModalBtn").addEventListener("click", () => closeModal("stockModal"));
    document.getElementById("closeAddFacilityModalBtn").addEventListener("click", () => closeModal("addFacilityModal"));
    document.getElementById("cancelAddFacilityModalBtn").addEventListener("click", () => closeModal("addFacilityModal"));

    ["stockModal", "addFacilityModal"].forEach((modalId) => {
      document.getElementById(modalId).addEventListener("click", (e) => {
        if (e.target.id === modalId) closeModal(modalId);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!document.getElementById("stockModal").hidden) closeModal("stockModal");
        if (!document.getElementById("addFacilityModal").hidden) closeModal("addFacilityModal");
      }
    });

    // Compatibility checker
    document.getElementById("compatBloodSelect").addEventListener("change", renderCompatibility);

    // Reset demo data
    document.getElementById("resetDemoDataBtn").addEventListener("click", () => {
      state.donors = structuredClone(DEFAULT_DONORS);
      state.sosRequests = structuredClone(DEFAULT_SOS);
      state.facilities = structuredClone(DEFAULT_FACILITIES);
      state.checklist = {};
      saveStorage(STORAGE_KEYS.donors, state.donors);
      saveStorage(STORAGE_KEYS.sos, state.sosRequests);
      saveStorage(STORAGE_KEYS.facilities, state.facilities);
      saveStorage(STORAGE_KEYS.checklist, state.checklist);
      renderAll();
      showToast("Demo data restored.");
    });
  }

  function renderAll() {
    updateHeroStats();
    updateQuickMatch();
    renderNearestCenters();
    renderChecklist();
    renderSosRequests();
    renderDonors();
    renderFacilities();
    renderCompatibility();
  }

  function init() {
    state.donors = loadStorage(STORAGE_KEYS.donors, DEFAULT_DONORS);
    state.sosRequests = loadStorage(STORAGE_KEYS.sos, DEFAULT_SOS);
    state.facilities = loadStorage(STORAGE_KEYS.facilities, DEFAULT_FACILITIES);
    state.checklist = loadStorage(STORAGE_KEYS.checklist, {});

    bindEvents();
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
