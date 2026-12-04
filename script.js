/**
 * Delivery Hub: Logistics Tycoon (Simulation G0290 Core)
 * Single-file Vanilla JS Engine
 */

// ----------------------------------------------------
// 1. GAME DATA & 10 COMPLETE PHASES CONFIG
// ----------------------------------------------------
const GAME_PHASES = [
  {
    phase: 1,
    title: "Phase 1: Local Neighborhood Delivery",
    targetPackages: 8,
    spawnInterval: 2500,
    conveyorSpeed: 1.0,
    allowedTypes: ["STD", "EXP"],
    bins: [
      { id: "STD", label: "Standard Ground", color: "border-blue-500 bg-blue-500/10 text-blue-400" },
      { id: "EXP", label: "Express Rush", color: "border-amber-500 bg-amber-500/10 text-amber-400" }
    ],
    vehicles: [
      { id: "v1", name: "Delivery Bike", type: "STD", maxCap: 4, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Local Van", type: "EXP", maxCap: 4, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 2,
    title: "Phase 2: Metro Sorting Dispatch",
    targetPackages: 12,
    spawnInterval: 2200,
    conveyorSpeed: 1.2,
    allowedTypes: ["STD", "EXP", "ECO"],
    bins: [
      { id: "STD", label: "Standard Ground", color: "border-blue-500 bg-blue-500/10 text-blue-400" },
      { id: "EXP", label: "Express Rush", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "ECO", label: "Eco Green Transit", color: "border-emerald-500 bg-emerald-500/10 text-emerald-400" }
    ],
    vehicles: [
      { id: "v1", name: "Courier Bike", type: "STD", maxCap: 4, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Metro Van A", type: "EXP", maxCap: 4, currentCap: 0, status: "Ready" },
      { id: "v3", name: "EV Cargo Trike", type: "ECO", maxCap: 4, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 3,
    title: "Phase 3: Express Overnight Rush",
    targetPackages: 15,
    spawnInterval: 1900,
    conveyorSpeed: 1.4,
    allowedTypes: ["STD", "EXP", "ECO", "FRG"],
    bins: [
      { id: "STD", label: "Standard", color: "border-blue-500 bg-blue-500/10 text-blue-400" },
      { id: "EXP", label: "Overnight Air", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "ECO", label: "Eco Fleet", color: "border-emerald-500 bg-emerald-500/10 text-emerald-400" },
      { id: "FRG", label: "Fragile Glass", color: "border-purple-500 bg-purple-500/10 text-purple-400" }
    ],
    vehicles: [
      { id: "v1", name: "Express Air Van", type: "EXP", maxCap: 5, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Glass Care Shuttle", type: "FRG", maxCap: 3, currentCap: 0, status: "Ready" },
      { id: "v3", name: "EV Truck", type: "ECO", maxCap: 7, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 4,
    title: "Phase 4: Eco-Green Fleet Initiative",
    targetPackages: 18,
    spawnInterval: 1700,
    conveyorSpeed: 1.5,
    allowedTypes: ["ECO", "EXP", "STD"],
    bins: [
      { id: "ECO", label: "Solar Bike Line", color: "border-emerald-500 bg-emerald-500/10 text-emerald-400" },
      { id: "EXP", label: "Priority Hub", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "STD", label: "Ground Route", color: "border-blue-500 bg-blue-500/10 text-blue-400" }
    ],
    vehicles: [
      { id: "v1", name: "Solar EV Bike", type: "ECO", maxCap: 6, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Bio-Diesel Truck", type: "STD", maxCap: 6, currentCap: 0, status: "Ready" },
      { id: "v3", name: "Fast EV Van", type: "EXP", maxCap: 6, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 5,
    title: "Phase 5: Heavy Logistics & Freight",
    targetPackages: 20,
    spawnInterval: 1600,
    conveyorSpeed: 1.6,
    allowedTypes: ["HVY", "STD", "EXP", "FRG"],
    bins: [
      { id: "HVY", label: "Heavy Freight", color: "border-red-500 bg-red-500/10 text-red-400" },
      { id: "STD", label: "Standard", color: "border-blue-500 bg-blue-500/10 text-blue-400" },
      { id: "EXP", label: "Express", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "FRG", label: "Fragile", color: "border-purple-500 bg-purple-500/10 text-purple-400" }
    ],
    vehicles: [
      { id: "v1", name: "18-Wheeler Heavy Rig", type: "HVY", maxCap: 8, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Cargo Truck B", type: "STD", maxCap: 6, currentCap: 0, status: "Ready" },
      { id: "v3", name: "Fragile Van", type: "FRG", maxCap: 6, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 6,
    title: "Phase 6: Automated Conveyor Surge",
    targetPackages: 25,
    spawnInterval: 1400,
    conveyorSpeed: 1.8,
    allowedTypes: ["STD", "EXP", "ECO", "HVY"],
    bins: [
      { id: "STD", label: "Auto-Sort A", color: "border-blue-500 bg-blue-500/10 text-blue-400" },
      { id: "EXP", label: "Auto-Sort B", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "ECO", label: "Auto Eco C", color: "border-emerald-500 bg-emerald-500/10 text-emerald-400" },
      { id: "HVY", label: "Heavy Pallet", color: "border-red-500 bg-red-500/10 text-red-400" }
    ],
    vehicles: [
      { id: "v1", name: "Auto Hauler 1", type: "STD", maxCap: 8, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Surge Express Van", type: "EXP", maxCap: 8, currentCap: 0, status: "Ready" },
      { id: "v3", name: "Heavy Cargo Flatbed", type: "HVY", maxCap: 9, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 7,
    title: "Phase 7: Hazardous & Fragile Protocol",
    targetPackages: 28,
    spawnInterval: 1300,
    conveyorSpeed: 1.9,
    allowedTypes: ["HAZ", "FRG", "EXP", "STD"],
    bins: [
      { id: "HAZ", label: "Hazmat Bunker", color: "border-yellow-500 bg-yellow-500/10 text-yellow-400" },
      { id: "FRG", label: "Glass & Delicate", color: "border-purple-500 bg-purple-500/10 text-purple-400" },
      { id: "EXP", label: "Priority Route", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "STD", label: "Standard", color: "border-blue-500 bg-blue-500/10 text-blue-400" }
    ],
    vehicles: [
      { id: "v1", name: "Hazmat Containment Unit", type: "HAZ", maxCap: 7, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Padded Suspended Truck", type: "FRG", maxCap: 7, currentCap: 0, status: "Ready" },
      { id: "v3", name: "Express Courier", type: "EXP", maxCap: 7, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 8,
    title: "Phase 8: Drone Skyways Expansion",
    targetPackages: 30,
    spawnInterval: 1100,
    conveyorSpeed: 2.1,
    allowedTypes: ["DRN", "EXP", "ECO", "STD"],
    bins: [
      { id: "DRN", label: "Drone Pad Skyway", color: "border-cyan-500 bg-cyan-500/10 text-cyan-400" },
      { id: "EXP", label: "Express Ground", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "ECO", label: "Eco Line", color: "border-emerald-500 bg-emerald-500/10 text-emerald-400" },
      { id: "STD", label: "Standard Freight", color: "border-blue-500 bg-blue-500/10 text-blue-400" }
    ],
    vehicles: [
      { id: "v1", name: "Octocopter Drone Squad", type: "DRN", maxCap: 10, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Skyway Transport Shuttle", type: "EXP", maxCap: 10, currentCap: 0, status: "Ready" },
      { id: "v3", name: "Ground EV Pod", type: "ECO", maxCap: 10, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 9,
    title: "Phase 9: Global Mega-Hub Surge",
    targetPackages: 35,
    spawnInterval: 950,
    conveyorSpeed: 2.3,
    allowedTypes: ["STD", "EXP", "HAZ", "HVY"],
    bins: [
      { id: "STD", label: "Global Ground", color: "border-blue-500 bg-blue-500/10 text-blue-400" },
      { id: "EXP", label: "Interstate Air", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "HAZ", label: "Chem Storage", color: "border-yellow-500 bg-yellow-500/10 text-yellow-400" },
      { id: "HVY", label: "Industrial Freight", color: "border-red-500 bg-red-500/10 text-red-400" }
    ],
    vehicles: [
      { id: "v1", name: "Intermodal Container Rig", type: "HVY", maxCap: 12, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Air Jet Transport", type: "EXP", maxCap: 12, currentCap: 0, status: "Ready" },
      { id: "v3", name: "Hazmat Freight Car", type: "HAZ", maxCap: 11, currentCap: 0, status: "Ready" }
    ]
  },
  {
    phase: 10,
    title: "Phase 10: Logistics Mastermind (Ultimate Shift)",
    targetPackages: 40,
    spawnInterval: 800,
    conveyorSpeed: 2.6,
    allowedTypes: ["STD", "EXP", "ECO", "FRG", "HVY", "HAZ", "DRN"],
    bins: [
      { id: "STD", label: "Master Bin A (Standard)", color: "border-blue-500 bg-blue-500/10 text-blue-400" },
      { id: "EXP", label: "Master Bin B (Express)", color: "border-amber-500 bg-amber-500/10 text-amber-400" },
      { id: "FRG", label: "Master Bin C (Fragile)", color: "border-purple-500 bg-purple-500/10 text-purple-400" },
      { id: "HAZ", label: "Master Bin D (Hazmat)", color: "border-yellow-500 bg-yellow-500/10 text-yellow-400" }
    ],
    vehicles: [
      { id: "v1", name: "Hyperloop Pod Dispatcher", type: "EXP", maxCap: 14, currentCap: 0, status: "Ready" },
      { id: "v2", name: "Autonomous Convoy", type: "STD", maxCap: 14, currentCap: 0, status: "Ready" },
      { id: "v3", name: "Heavy Cargo Cargo Aircraft", type: "HVY", maxCap: 12, currentCap: 0, status: "Ready" }
    ]
  }
];

// Package Types Visual Metaphor
const PACKAGE_TYPES = {
  STD: { label: "Standard", value: 150, icon: "📦" },
  EXP: { label: "Express", value: 300, icon: "⚡" },
  ECO: { label: "Eco-Parcel", value: 200, icon: "🌱" },
  FRG: { label: "Fragile Glass", value: 350, icon: "🍷" },
  HVY: { label: "Heavy Crate", value: 500, icon: "🏋️" },
  HAZ: { label: "Hazmat Barrel", value: 450, icon: "⚠️" },
  DRN: { label: "Drone Pod", value: 400, icon: "🛸" }
};

// ----------------------------------------------------
// 2. STATE MANAGEMENT
// ----------------------------------------------------
let currentState = {
  dispatcherName: "",
  region: "",
  currentPhaseIdx: 0,
  revenue: 0,
  sortedCount: 0,
  totalAttempts: 0,
  correctAttempts: 0,
  stressLevel: 0, // 0 to 100
  isPaused: false,
  soundEnabled: true,
  activePackages: [],
  spawnTimer: null,
  gameLoopTimer: null
};

// Audio Synth Initialization using Tone.js
let synth = null;

function initAudio() {
  try {
    synth = new Tone.Synth().toDestination();
  } catch (e) {
    console.log("Audio synth initialization deferred.");
  }
}

function playSound(type) {
  if (!currentState.soundEnabled || !synth) return;
  try {
    Tone.start();
    if (type === "sort-correct") {
      synth.triggerAttackRelease("C5", "8n");
    } else if (type === "sort-wrong") {
      synth.triggerAttackRelease("G2", "8n");
    } else if (type === "dispatch") {
      synth.triggerAttackRelease("G4", "4n");
    } else if (type === "phase-complete") {
      synth.triggerAttackRelease("E5", "4n");
    }
  } catch(e) {}
}

// ----------------------------------------------------
// 3. CORE DOM ELEMENTS
// ----------------------------------------------------
const loginModal = document.getElementById("login-modal");
const loginForm = document.getElementById("login-form");
const gameUI = document.getElementById("game-ui");

const dispatcherDisplay = document.getElementById("dispatcher-display");
const currentPhaseBadge = document.getElementById("current-phase-badge");
const statRevenue = document.getElementById("stat-revenue");
const statSorted = document.getElementById("stat-sorted");
const statAccuracy = document.getElementById("stat-accuracy");
const stressBar = document.getElementById("stress-bar");

const conveyorTrack = document.getElementById("conveyor-track");
const sortingBinsContainer = document.getElementById("sorting-bins-container");
const dispatchBays = document.getElementById("dispatch-bays");
const phaseProgressBar = document.getElementById("phase-progress-bar");

const phaseCompleteModal = document.getElementById("phase-complete-modal");
const nextPhaseBtn = document.getElementById("next-phase-btn");
const soundBtn = document.getElementById("sound-btn");
const pauseBtn = document.getElementById("pause-btn");

// ----------------------------------------------------
// 4. GAME INITIALIZATION & LOGIN
// ----------------------------------------------------
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  currentState.dispatcherName = document.getElementById("dispatcher-name").value || "Dispatcher";
  currentState.region = document.getElementById("hub-region").value;

  loginModal.classList.add("hidden");
  gameUI.classList.remove("hidden");
  gameUI.classList.add("flex");

  dispatcherDisplay.innerText = `${currentState.dispatcherName} (${currentState.region})`;

  initAudio();
  setupPhaseProgressFooter();
  loadPhase(0);
});

// Sound Toggle Button
soundBtn.addEventListener("click", () => {
  currentState.soundEnabled = !currentState.soundEnabled;
  soundBtn.innerText = currentState.soundEnabled ? "🔊 Audio" : "🔇 Muted";
});

// Pause Button Toggle
pauseBtn.addEventListener("click", () => {
  currentState.isPaused = !currentState.isPaused;
  pauseBtn.innerText = currentState.isPaused ? "Resume" : "Pause";
});

// ----------------------------------------------------
// 5. PHASE & LEVEL ENGINE
// ----------------------------------------------------
function setupPhaseProgressFooter() {
  phaseProgressBar.innerHTML = "";
  GAME_PHASES.forEach((_, idx) => {
    const dot = document.createElement("div");
    dot.id = `phase-dot-${idx}`;
    dot.className = "w-3 h-3 rounded-full bg-slate-700 border border-slate-600 transition-all";
    phaseProgressBar.appendChild(dot);
  });
}

function loadPhase(phaseIndex) {
  currentState.currentPhaseIdx = phaseIndex;
  const config = GAME_PHASES[phaseIndex];

  currentState.sortedCount = 0;
  currentState.activePackages = [];
  conveyorTrack.innerHTML = '<div class="conveyor-texture absolute inset-0 opacity-20 pointer-events-none"></div>';

  // Update Navigation UI
  currentPhaseBadge.innerText = config.title;
  statSorted.innerText = `0 / ${config.targetPackages}`;

  // Highlight Current Footer Dot
  GAME_PHASES.forEach((_, idx) => {
    const dot = document.getElementById(`phase-dot-${idx}`);
    if (idx < phaseIndex) {
      dot.className = "w-3 h-3 rounded-full bg-emerald-500 border border-emerald-400";
    } else if (idx === phaseIndex) {
      dot.className = "w-3 h-3 rounded-full bg-indigo-500 border border-indigo-400 animate-pulse";
    } else {
      dot.className = "w-3 h-3 rounded-full bg-slate-700 border border-slate-600";
    }
  });

  renderSortingBins(config.bins);
  renderDispatchVehicles(config.vehicles);

  // Clear timers & restart loop
  clearInterval(currentState.spawnTimer);
  clearInterval(currentState.gameLoopTimer);

  currentState.spawnTimer = setInterval(spawnPackage, config.spawnInterval);
  currentState.gameLoopTimer = setInterval(updateConveyorPhysics, 50);
}

// Render Interactive Sorting Bins Dropzones
function renderSortingBins(binsConfig) {
  sortingBinsContainer.innerHTML = "";
  binsConfig.forEach(bin => {
    const binEl = document.createElement("div");
    binEl.dataset.type = bin.id;
    binEl.className = `bin-dropzone border-2 border-dashed rounded-xl p-3 flex flex-col justify-between items-center transition-all ${bin.color} relative overflow-hidden`;

    binEl.innerHTML = `
      <div class="text-xs font-bold uppercase tracking-wider text-center pointer-events-none">${bin.label}</div>
      <div class="text-3xl font-black opacity-30 my-2 pointer-events-none">${bin.id}</div>
      <div class="text-[10px] bg-slate-900/60 px-2 py-0.5 rounded text-slate-300 pointer-events-none">Drop ${bin.id} Here</div>
    `;

    // HTML5 Drag & Drop Listeners
    binEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      binEl.classList.add("drag-over");
    });

    binEl.addEventListener("dragleave", () => {
      binEl.classList.remove("drag-over");
    });

    binEl.addEventListener("drop", (e) => {
      e.preventDefault();
      binEl.classList.remove("drag-over");
      const packageId = e.dataTransfer.getData("text/plain");
      if (packageId) {
        processPackageSort(packageId, bin.id);
      }
    });

    sortingBinsContainer.appendChild(binEl);
  });
}

// Render Vehicle Fleet Bays
function renderDispatchVehicles(vehiclesConfig) {
  dispatchBays.innerHTML = "";
  vehiclesConfig.forEach(veh => {
    const vehCard = document.createElement("div");
    vehCard.id = `vehicle-${veh.id}`;
    vehCard.className = "bg-slate-800/80 border border-slate-700 rounded-lg p-3 flex flex-col gap-2 transition";
    
    vehCard.innerHTML = `
      <div class="flex justify-between items-center">
        <span class="font-bold text-sm text-slate-200">${veh.name}</span>
        <span class="text-xs px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full font-mono">${veh.type}</span>
      </div>
      
      <!-- Capacity Meter Bar -->
      <div class="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-700">
        <div id="veh-bar-${veh.id}" class="bg-indigo-500 h-full w-0 transition-all duration-300"></div>
      </div>
      <div class="flex justify-between text-xs text-slate-400">
        <span>Capacity: <strong id="veh-count-${veh.id}" class="text-slate-200">0</strong>/${veh.maxCap}</span>
        <button onclick="dispatchVehicle('${veh.id}')" id="veh-btn-${veh.id}" class="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded transition opacity-50 cursor-not-allowed" disabled>Dispatch</button>
      </div>
    `;

    dispatchBays.appendChild(vehCard);
  });
}

// ----------------------------------------------------
// 6. PACKAGE SPAWN & CONVEYOR MECHANICS
// ----------------------------------------------------
function spawnPackage() {
  if (currentState.isPaused) return;

  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  if (currentState.sortedCount >= currentConfig.targetPackages) return;

  // Pick random package type allowed for current level
  const allowed = currentConfig.allowedTypes;
  const selectedTypeKey = allowed[Math.floor(Math.random() * allowed.length)];
  const typeInfo = PACKAGE_TYPES[selectedTypeKey];

  const pkgId = "pkg_" + Math.random().toString(36).substr(2, 9);
  const pkgData = {
    id: pkgId,
    type: selectedTypeKey,
    info: typeInfo,
    positionX: 0 // Left edge start percentage (0 to 100)
  };

  currentState.activePackages.push(pkgData);

  // Render DOM element for package
  const pkgEl = document.createElement("div");
  pkgEl.id = pkgId;
  pkgEl.draggable = true;
  pkgEl.className = "package-card absolute top-4 w-28 h-24 bg-slate-800 border-2 border-indigo-500/60 rounded-xl flex flex-col justify-between p-2 shadow-lg cursor-grab z-10 hover:border-indigo-400";
  pkgEl.style.left = "0%";

  pkgEl.innerHTML = `
    <div class="flex justify-between items-center text-xs">
      <span class="text-base">${typeInfo.icon}</span>
      <span class="font-mono font-bold text-indigo-400 text-[10px]">${selectedTypeKey}</span>
    </div>
    <div class="text-center font-bold text-xs text-slate-200 tracking-wider">${typeInfo.label}</div>
    <div class="text-[9px] text-slate-400 text-end">₹${typeInfo.value}</div>
  `;

  // HTML5 Drag Events setup
  pkgEl.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", pkgId);
    pkgEl.classList.add("dragging");
  });

  pkgEl.addEventListener("dragend", () => {
    pkgEl.classList.remove("dragging");
  });

  // Quick-click Auto-Sort helper
  pkgEl.addEventListener("click", () => {
    processPackageSort(pkgId, selectedTypeKey);
  });

  conveyorTrack.appendChild(pkgEl);
}

// Move packages along conveyor belt
function updateConveyorPhysics() {
  if (currentState.isPaused) return;

  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  const moveStep = 0.5 * currentConfig.conveyorSpeed;

  for (let i = currentState.activePackages.length - 1; i >= 0; i--) {
    const pkg = currentState.activePackages[i];
    pkg.positionX += moveStep;

    const pkgEl = document.getElementById(pkg.id);
    if (pkgEl) {
      pkgEl.style.left = `${pkg.positionX}%`;
    }

    // Package reached right edge without being sorted (Missed package)
    if (pkg.positionX >= 90) {
      removePackageFromConveyor(pkg.id);
      handleMissedPackage();
    }
  }
}

function removePackageFromConveyor(pkgId) {
  currentState.activePackages = currentState.activePackages.filter(p => p.id !== pkgId);
  const el = document.getElementById(pkgId);
  if (el) el.remove();
}

// ----------------------------------------------------
// 7. SORTING LOGIC & FLEET MANAGEMENT
// ----------------------------------------------------
function processPackageSort(packageId, targetedBinType) {
  const pkgData = currentState.activePackages.find(p => p.id === packageId);
  if (!pkgData) return;

  currentState.totalAttempts++;

  if (pkgData.type === targetedBinType) {
    // CORRECT SORT
    currentState.correctAttempts++;
    currentState.revenue += pkgData.info.value;
    currentState.sortedCount++;

    // Reduce Stress on correct sort
    currentState.stressLevel = Math.max(0, currentState.stressLevel - 4);
    playSound("sort-correct");

    // Load to corresponding vehicle
    assignPackageToVehicle(pkgData.type);

  } else {
    // WRONG SORT
    currentState.stressLevel = Math.min(100, currentState.stressLevel + 15);
    playSound("sort-wrong");
  }

  removePackageFromConveyor(packageId);
  updateDashboardStats();
  checkPhaseCompletion();
}

function handleMissedPackage() {
  currentState.totalAttempts++;
  currentState.stressLevel = Math.min(100, currentState.stressLevel + 20);
  playSound("sort-wrong");
  updateDashboardStats();
}

function assignPackageToVehicle(pkgType) {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  const targetVeh = currentConfig.vehicles.find(v => v.type === pkgType || v.type === "STD");

  if (targetVeh && targetVeh.currentCap < targetVeh.maxCap) {
    targetVeh.currentCap++;

    // Update Vehicle DOM UI
    const bar = document.getElementById(`veh-bar-${targetVeh.id}`);
    const countText = document.getElementById(`veh-count-${targetVeh.id}`);
    const btn = document.getElementById(`veh-btn-${targetVeh.id}`);

    if (bar && countText) {
      const pct = (targetVeh.currentCap / targetVeh.maxCap) * 100;
      bar.style.width = `${pct}%`;
      countText.innerText = targetVeh.currentCap;

      if (targetVeh.currentCap >= targetVeh.maxCap) {
        btn.disabled = false;
        btn.classList.remove("opacity-50", "cursor-not-allowed");
        btn.classList.add("animate-bounce");
      }
    }
  }
}

// Dispatch Vehicle Button Handler
window.dispatchVehicle = function(vehId) {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  const veh = currentConfig.vehicles.find(v => v.id === vehId);
  if (!veh || veh.currentCap < veh.maxCap) return;

  // Reset capacity and reward bonus
  veh.currentCap = 0;
  currentState.revenue += 1000;
  playSound("dispatch");

  const bar = document.getElementById(`veh-bar-${veh.id}`);
  const countText = document.getElementById(`veh-count-${veh.id}`);
  const btn = document.getElementById(`veh-btn-${veh.id}`);

  if (bar && countText && btn) {
    bar.style.width = "0%";
    countText.innerText = "0";
    btn.disabled = true;
    btn.classList.add("opacity-50", "cursor-not-allowed");
    btn.classList.remove("animate-bounce");
  }

  updateDashboardStats();
};

// ----------------------------------------------------
// 8. DASHBOARD & PHASE ADVANCEMENT
// ----------------------------------------------------
function updateDashboardStats() {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];

  statRevenue.innerText = `₹${currentState.revenue.toLocaleString()}`;
  statSorted.innerText = `${currentState.sortedCount} / ${currentConfig.targetPackages}`;

  const accuracy = currentState.totalAttempts > 0 
    ? Math.round((currentState.correctAttempts / currentState.totalAttempts) * 100) 
    : 100;
  statAccuracy.innerText = `${accuracy}%`;

  // Update Stress Bar Color Dynamic Indicator
  stressBar.style.width = `${currentState.stressLevel}%`;
  if (currentState.stressLevel > 75) {
    stressBar.className = "bg-red-500 h-full w-0 transition-all duration-300";
  } else if (currentState.stressLevel > 40) {
    stressBar.className = "bg-amber-500 h-full w-0 transition-all duration-300";
  } else {
    stressBar.className = "bg-emerald-500 h-full w-0 transition-all duration-300";
  }
}

function checkPhaseCompletion() {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];

  if (currentState.sortedCount >= currentConfig.targetPackages) {
    clearInterval(currentState.spawnTimer);
    clearInterval(currentState.gameLoopTimer);
    playSound("phase-complete");

    // Check if Last Level Completed
    if (currentState.currentPhaseIdx >= GAME_PHASES.length - 1) {
      document.getElementById("modal-title").innerText = "🏆 Logistics Mastermind Achieved!";
      document.getElementById("modal-desc").innerText = `Congratulations ${currentState.dispatcherName}! You have successfully completed all 10 simulation phases for ${currentState.region} Hub! Total Revenue: ₹${currentState.revenue.toLocaleString()}`;
      nextPhaseBtn.innerText = "Restart Full Simulation";
    } else {
      document.getElementById("modal-title").innerText = `${currentConfig.title} Complete!`;
      document.getElementById("modal-desc").innerText = `Shift targets reached successfully with ₹${currentState.revenue.toLocaleString()} revenue!`;
      nextPhaseBtn.innerText = "Advance to Next Phase";
    }

    phaseCompleteModal.classList.remove("hidden");
  }
}

nextPhaseBtn.addEventListener("click", () => {
  phaseCompleteModal.classList.add("hidden");

  if (currentState.currentPhaseIdx >= GAME_PHASES.length - 1) {
    // Reset to level 1
    currentState.revenue = 0;
    currentState.totalAttempts = 0;
    currentState.correctAttempts = 0;
    currentState.stressLevel = 0;
    loadPhase(0);
  } else {
    // Advance to next level
    loadPhase(currentState.currentPhaseIdx + 1);
  }
});