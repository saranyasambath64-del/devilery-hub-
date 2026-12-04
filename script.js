/**
 * Delivery Hub: Cartoon Tycoon G0290 Core
 * Features Login, Level Selection Navigation, Interactive Conveyor Physics & Tone Audio
 */

// 1. CARTOON PHASES CONFIGURATION (10 LEVELS)
const GAME_PHASES = [
  {
    phase: 1,
    title: "Phase 1: Local Neighborhood",
    targetPackages: 8,
    spawnInterval: 2500,
    conveyorSpeed: 1.0,
    allowedTypes: ["EXP", "STD"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" }
    ],
    vehicles: [
      { id: "v1", name: "⚡ Express Bike", type: "EXP", maxCap: 4, currentCap: 0, avatar: "🏍️" },
      { id: "v2", name: "🚐 Local Van", type: "STD", maxCap: 4, currentCap: 0, avatar: "🚐" }
    ]
  },
  {
    phase: 2,
    title: "Phase 2: Metro Dispatch",
    targetPackages: 12,
    spawnInterval: 2200,
    conveyorSpeed: 1.2,
    allowedTypes: ["EXP", "STD", "ECO"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" },
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" }
    ],
    vehicles: [
      { id: "v1", name: "⚡ Runner Van", type: "EXP", maxCap: 4, currentCap: 0, avatar: "🏎️" },
      { id: "v2", name: "📦 Metro Truck", type: "STD", maxCap: 5, currentCap: 0, avatar: "🚚" },
      { id: "v3", name: "🌱 EV Eco Trike", type: "ECO", maxCap: 4, currentCap: 0, avatar: "🛺" }
    ]
  },
  {
    phase: 3,
    title: "Phase 3: Overnight Rush",
    targetPackages: 15,
    spawnInterval: 1900,
    conveyorSpeed: 1.4,
    allowedTypes: ["EXP", "STD", "ECO", "HVY"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" },
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" },
      { id: "HVY", label: "🏋️ Heavy Crate", color: "border-red-400 bg-red-500/20 text-red-300" }
    ],
    vehicles: [
      { id: "v1", name: "🚀 Jet Shuttle", type: "EXP", maxCap: 5, currentCap: 0, avatar: "✈️" },
      { id: "v2", name: "🏋️ Heavy Truck", type: "HVY", maxCap: 5, currentCap: 0, avatar: "🚛" }
    ]
  },
  {
    phase: 4,
    title: "Phase 4: Eco Green Sprint",
    targetPackages: 18,
    spawnInterval: 1700,
    conveyorSpeed: 1.5,
    allowedTypes: ["ECO", "EXP", "STD"],
    bins: [
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" },
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" }
    ],
    vehicles: [
      { id: "v1", name: "🌱 Solar Truck", type: "ECO", maxCap: 6, currentCap: 0, avatar: "🛻" },
      { id: "v2", name: "🚀 Turbo Runner", type: "EXP", maxCap: 6, currentCap: 0, avatar: "🏎️" }
    ]
  },
  {
    phase: 5,
    title: "Phase 5: Heavy Logistics",
    targetPackages: 20,
    spawnInterval: 1600,
    conveyorSpeed: 1.6,
    allowedTypes: ["HVY", "EXP", "STD", "ECO"],
    bins: [
      { id: "HVY", label: "🏋️ Heavy Crate", color: "border-red-400 bg-red-500/20 text-red-300" },
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" },
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" }
    ],
    vehicles: [
      { id: "v1", name: "🏋️ 18-Wheeler Rig", type: "HVY", maxCap: 7, currentCap: 0, avatar: "🚛" },
      { id: "v2", name: "🚀 Fast Express", type: "EXP", maxCap: 6, currentCap: 0, avatar: "🚀" }
    ]
  },
  { phase: 6, title: "Phase 6: Auto Conveyor Surge", targetPackages: 24, spawnInterval: 1400, conveyorSpeed: 1.8, allowedTypes: ["STD", "EXP", "ECO"], bins: [{ id: "EXP", label: "🚀 Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" }, { id: "STD", label: "📦 Normal", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" }, { id: "ECO", label: "🌱 Eco Green", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" }], vehicles: [{ id: "v1", name: "🚀 Surge Express", type: "EXP", maxCap: 8, currentCap: 0, avatar: "🏎️" }] },
  { phase: 7, title: "Phase 7: Hazardous Toon Protocol", targetPackages: 28, spawnInterval: 1300, conveyorSpeed: 1.9, allowedTypes: ["EXP", "STD", "HVY"], bins: [{ id: "EXP", label: "🚀 Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" }, { id: "STD", label: "📦 Normal", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" }, { id: "HVY", label: "🏋️ Heavy Crate", color: "border-red-400 bg-red-500/20 text-red-300" }], vehicles: [{ id: "v1", name: "🚀 Sky Express", type: "EXP", maxCap: 8, currentCap: 0, avatar: "🛩️" }] },
  { phase: 8, title: "Phase 8: Drone Skyways", targetPackages: 30, spawnInterval: 1100, conveyorSpeed: 2.1, allowedTypes: ["EXP", "ECO", "STD"], bins: [{ id: "EXP", label: "🚀 Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" }, { id: "ECO", label: "🌱 Eco Green", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" }, { id: "STD", label: "📦 Normal", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" }], vehicles: [{ id: "v1", name: "🛸 Drone Squad", type: "EXP", maxCap: 10, currentCap: 0, avatar: "🛸" }] },
  { phase: 9, title: "Phase 9: Global Mega Hub", targetPackages: 35, spawnInterval: 950, conveyorSpeed: 2.3, allowedTypes: ["EXP", "STD", "HVY"], bins: [{ id: "EXP", label: "🚀 Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" }, { id: "STD", label: "📦 Normal", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" }, { id: "HVY", label: "🏋️ Heavy Crate", color: "border-red-400 bg-red-500/20 text-red-300" }], vehicles: [{ id: "v1", name: "🚀 Express Jet", type: "EXP", maxCap: 12, currentCap: 0, avatar: "🛩️" }] },
  { phase: 10, title: "Phase 10: Logistics Mastermind", targetPackages: 40, spawnInterval: 800, conveyorSpeed: 2.6, allowedTypes: ["EXP", "STD", "ECO", "HVY"], bins: [{ id: "EXP", label: "🚀 Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" }, { id: "STD", label: "📦 Normal", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" }, { id: "ECO", label: "🌱 Eco Green", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" }, { id: "HVY", label: "🏋️ Heavy", color: "border-red-400 bg-red-500/20 text-red-300" }], vehicles: [{ id: "v1", name: "🚀 Hyper Pod", type: "EXP", maxCap: 14, currentCap: 0, avatar: "🚀" }] }
];

// 2. PACKAGE STYLING & CARTOON ANIMATION CLASSES
const PACKAGE_TYPES = {
  EXP: { label: "Cartoon Express", value: 350, icon: "🚀", face: "🤖⚡", animClass: "pkg-express-fx" },
  ECO: { label: "Eco Green Box", value: 200, icon: "🌱", face: "🌱😃", animClass: "pkg-eco-fx" },
  STD: { label: "Standard Box", value: 150, icon: "📦", face: "📦💙", animClass: "pkg-std-fx" },
  HVY: { label: "Heavy Crate", value: 500, icon: "🏋️", face: "🏋️💥", animClass: "pkg-hvy-fx" }
};

// 3. GAME STATE
let currentState = {
  dispatcherName: "",
  region: "",
  currentPhaseIdx: 0,
  unlockedPhase: 0, // Track unlocked levels
  revenue: 0,
  sortedCount: 0,
  totalAttempts: 0,
  correctAttempts: 0,
  stressLevel: 0,
  isPaused: false,
  musicEnabled: true,
  activePackages: [],
  spawnTimer: null,
  gameLoopTimer: null
};

// 4. AUDIO SYNTH
let soundSynth = null;
function initAudio() {
  try {
    Tone.start();
    soundSynth = new Tone.Synth().toDestination();
  } catch(e) {}
}

function playSound(type) {
  if (!soundSynth) return;
  try {
    if (type === "sort-correct") soundSynth.triggerAttackRelease("E5", "8n");
    else if (type === "sort-wrong") soundSynth.triggerAttackRelease("F2", "8n");
    else if (type === "dispatch") soundSynth.triggerAttackRelease("C6", "4n");
    else if (type === "phase-complete") soundSynth.triggerAttackRelease("G5", "4n");
  } catch(e) {}
}

// 5. DOM ELEMENTS
const loginModal = document.getElementById("login-modal");
const loginForm = document.getElementById("login-form");
const levelSelectScreen = document.getElementById("level-select-screen");
const levelsGrid = document.getElementById("levels-grid");
const hubWelcomeTitle = document.getElementById("hub-welcome-title");
const logoutBtn = document.getElementById("logout-btn");

const gameUI = document.getElementById("game-ui");
const exitGameBtn = document.getElementById("exit-game-btn");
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
const modalHubBtn = document.getElementById("modal-hub-btn");
const pauseBtn = document.getElementById("pause-btn");

// 6. LOGIN & NAVIGATION FLOW
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  currentState.dispatcherName = document.getElementById("dispatcher-name").value || "Dispatcher";
  currentState.region = document.getElementById("hub-region").value;

  loginModal.classList.add("hidden");
  showLevelHub();
  initAudio();
});

logoutBtn.addEventListener("click", () => {
  levelSelectScreen.classList.add("hidden");
  loginModal.classList.remove("hidden");
});

function showLevelHub() {
  gameUI.classList.add("hidden");
  gameUI.classList.remove("flex");
  phaseCompleteModal.classList.add("hidden");
  levelSelectScreen.classList.remove("hidden");

  clearInterval(currentState.spawnTimer);
  clearInterval(currentState.gameLoopTimer);

  hubWelcomeTitle.innerText = `Welcome, Dispatcher ${currentState.dispatcherName} • ${currentState.region} Hub`;
  renderLevelGridCards();
}

// Render Level Selection Cards (Phase 1 to 10)
function renderLevelGridCards() {
  levelsGrid.innerHTML = "";
  GAME_PHASES.forEach((lvl, idx) => {
    const isUnlocked = idx <= currentState.unlockedPhase;
    const card = document.createElement("div");

    card.className = `p-4 rounded-2xl border-4 flex flex-col justify-between items-center text-center transition cursor-pointer ${
      isUnlocked 
        ? "bg-slate-900 border-indigo-500/80 hover:border-yellow-400 hover:scale-105 shadow-lg" 
        : "bg-slate-950/60 border-slate-800 opacity-50 cursor-not-allowed"
    }`;

    card.innerHTML = `
      <div class="text-xs font-black px-2 py-0.5 rounded-full ${isUnlocked ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-500'}">LEVEL ${lvl.phase}</div>
      <div class="text-3xl my-2">${isUnlocked ? '🎮' : '🔒'}</div>
      <div class="font-black text-sm text-slate-200">${lvl.title}</div>
      <div class="text-[10px] text-slate-400 mt-1 font-bold">Goal: ${lvl.targetPackages} Packages</div>
    `;

    if (isUnlocked) {
      card.addEventListener("click", () => launchPhaseGame(idx));
    }

    levelsGrid.appendChild(card);
  });
}

// Exit Button from Gameplay to Hub
exitGameBtn.addEventListener("click", () => {
  showLevelHub();
});

modalHubBtn.addEventListener("click", () => {
  showLevelHub();
});

// 7. GAME LAUNCHER & PHYSICS
function launchPhaseGame(phaseIdx) {
  currentState.currentPhaseIdx = phaseIdx;
  levelSelectScreen.classList.add("hidden");
  gameUI.classList.remove("hidden");
  gameUI.classList.add("flex");

  dispatcherDisplay.innerText = `${currentState.dispatcherName} (${currentState.region})`;
  setupPhaseProgressFooter();
  loadPhase(phaseIdx);
}

function setupPhaseProgressFooter() {
  phaseProgressBar.innerHTML = "";
  GAME_PHASES.forEach((_, idx) => {
    const dot = document.createElement("div");
    dot.id = `phase-dot-${idx}`;
    dot.className = "w-3 h-3 rounded-full bg-slate-800 border border-slate-700 transition-all";
    phaseProgressBar.appendChild(dot);
  });
}

function loadPhase(phaseIndex) {
  const config = GAME_PHASES[phaseIndex];

  currentState.sortedCount = 0;
  currentState.activePackages = [];
  conveyorTrack.innerHTML = '<div class="conveyor-texture absolute inset-0 opacity-30 pointer-events-none"></div>';

  currentPhaseBadge.innerText = config.title;
  statSorted.innerText = `0 / ${config.targetPackages}`;

  renderSortingBins(config.bins);
  renderDispatchVehicles(config.vehicles);

  clearInterval(currentState.spawnTimer);
  clearInterval(currentState.gameLoopTimer);

  currentState.spawnTimer = setInterval(spawnPackage, config.spawnInterval);
  currentState.gameLoopTimer = setInterval(updateConveyorPhysics, 50);
}

function renderSortingBins(binsConfig) {
  sortingBinsContainer.innerHTML = "";
  binsConfig.forEach(bin => {
    const binEl = document.createElement("div");
    binEl.dataset.type = bin.id;
    binEl.className = `bin-dropzone border-4 border-dashed rounded-2xl p-3 flex flex-col justify-between items-center transition-all ${bin.color} relative overflow-hidden`;

    binEl.innerHTML = `
      <div class="text-xs font-black uppercase text-center pointer-events-none">${bin.label}</div>
      <div class="text-3xl font-black opacity-30 my-1 pointer-events-none">${bin.id}</div>
      <div class="text-[10px] bg-slate-950/80 px-2 py-0.5 rounded-full text-amber-300 font-bold pointer-events-none">Drop ${bin.id}</div>
    `;

    binEl.addEventListener("dragover", (e) => { e.preventDefault(); binEl.classList.add("drag-over"); });
    binEl.addEventListener("dragleave", () => binEl.classList.remove("drag-over"));
    binEl.addEventListener("drop", (e) => {
      e.preventDefault();
      binEl.classList.remove("drag-over");
      const packageId = e.dataTransfer.getData("text/plain");
      if (packageId) processPackageSort(packageId, bin.id);
    });

    sortingBinsContainer.appendChild(binEl);
  });
}

function renderDispatchVehicles(vehiclesConfig) {
  dispatchBays.innerHTML = "";
  vehiclesConfig.forEach(veh => {
    const vehCard = document.createElement("div");
    vehCard.id = `vehicle-${veh.id}`;
    vehCard.className = "bg-slate-800 border-2 border-indigo-500/40 rounded-xl p-3 flex flex-col gap-2";
    
    vehCard.innerHTML = `
      <div class="flex justify-between items-center">
        <span class="font-black text-sm text-amber-300">${veh.avatar} ${veh.name}</span>
        <span class="text-[10px] font-black px-2 py-0.5 bg-indigo-500/30 text-indigo-300 rounded-full font-mono">${veh.type}</span>
      </div>
      <div class="w-full bg-slate-950 h-3 rounded-full overflow-hidden border-2 border-slate-700">
        <div id="veh-bar-${veh.id}" class="bg-amber-400 h-full w-0 transition-all duration-300"></div>
      </div>
      <div class="flex justify-between items-center text-xs text-slate-300 font-bold">
        <span>Capacity: <strong id="veh-count-${veh.id}" class="text-amber-400">0</strong>/${veh.maxCap}</span>
        <button onclick="dispatchVehicle('${veh.id}')" id="veh-btn-${veh.id}" class="bg-emerald-500 text-slate-950 text-xs font-black px-2.5 py-1 rounded-lg border-b-2 border-emerald-700 opacity-50 cursor-not-allowed" disabled>DISPATCH 🚀</button>
      </div>
    `;

    dispatchBays.appendChild(vehCard);
  });
}

// Spawner with Animated Package Colors (Express, Eco, Standard, Heavy)
function spawnPackage() {
  if (currentState.isPaused) return;

  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  if (currentState.sortedCount >= currentConfig.targetPackages) return;

  const allowed = currentConfig.allowedTypes;
  const selectedTypeKey = allowed[Math.floor(Math.random() * allowed.length)];
  const typeInfo = PACKAGE_TYPES[selectedTypeKey];

  const pkgId = "pkg_" + Math.random().toString(36).substr(2, 9);
  const pkgData = { id: pkgId, type: selectedTypeKey, info: typeInfo, positionX: 0 };

  currentState.activePackages.push(pkgData);

  const pkgEl = document.createElement("div");
  pkgEl.id = pkgId;
  pkgEl.draggable = true;
  pkgEl.className = `package-card absolute top-3 w-32 h-28 ${typeInfo.animClass} border-4 rounded-2xl flex flex-col justify-between p-2 shadow-xl z-10`;
  pkgEl.style.left = "0%";

  pkgEl.innerHTML = `
    <div class="flex justify-between items-center">
      <span class="text-xl">${typeInfo.icon}</span>
      <span class="font-black text-[10px] bg-slate-950/80 text-amber-300 px-1.5 py-0.5 rounded-md font-mono">${selectedTypeKey}</span>
    </div>
    <div class="text-center font-black text-xs uppercase tracking-wide my-1">${typeInfo.face}</div>
    <div class="flex justify-between items-center text-[10px] font-black">
      <span>${typeInfo.label}</span>
      <span class="bg-slate-950/20 px-1 rounded">₹${typeInfo.value}</span>
    </div>
  `;

  pkgEl.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", pkgId); pkgEl.classList.add("dragging"); });
  pkgEl.addEventListener("dragend", () => pkgEl.classList.remove("dragging"));
  pkgEl.addEventListener("click", () => processPackageSort(pkgId, selectedTypeKey));

  conveyorTrack.appendChild(pkgEl);
}

function updateConveyorPhysics() {
  if (currentState.isPaused) return;

  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  const moveStep = 0.5 * currentConfig.conveyorSpeed;

  for (let i = currentState.activePackages.length - 1; i >= 0; i--) {
    const pkg = currentState.activePackages[i];
    pkg.positionX += moveStep;

    const pkgEl = document.getElementById(pkg.id);
    if (pkgEl) pkgEl.style.left = `${pkg.positionX}%`;

    if (pkg.positionX >= 88) {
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

function processPackageSort(packageId, targetedBinType) {
  const pkgData = currentState.activePackages.find(p => p.id === packageId);
  if (!pkgData) return;

  currentState.totalAttempts++;

  if (pkgData.type === targetedBinType) {
    currentState.correctAttempts++;
    currentState.revenue += pkgData.info.value;
    currentState.sortedCount++;
    currentState.stressLevel = Math.max(0, currentState.stressLevel - 5);
    playSound("sort-correct");
    assignPackageToVehicle(pkgData.type);
  } else {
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
  const targetVeh = currentConfig.vehicles.find(v => v.type === pkgType || v.type === "EXP" || v.type === "STD");

  if (targetVeh && targetVeh.currentCap < targetVeh.maxCap) {
    targetVeh.currentCap++;
    const bar = document.getElementById(`veh-bar-${targetVeh.id}`);
    const countText = document.getElementById(`veh-count-${targetVeh.id}`);
    const btn = document.getElementById(`veh-btn-${targetVeh.id}`);

    if (bar && countText) {
      bar.style.width = `${(targetVeh.currentCap / targetVeh.maxCap) * 100}%`;
      countText.innerText = targetVeh.currentCap;
      if (targetVeh.currentCap >= targetVeh.maxCap) {
        btn.disabled = false;
        btn.classList.remove("opacity-50", "cursor-not-allowed");
        btn.classList.add("animate-bounce");
      }
    }
  }
}

window.dispatchVehicle = function(vehId) {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  const veh = currentConfig.vehicles.find(v => v.id === vehId);
  if (!veh || veh.currentCap < veh.maxCap) return;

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

function updateDashboardStats() {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  statRevenue.innerText = `₹${currentState.revenue.toLocaleString()}`;
  statSorted.innerText = `${currentState.sortedCount} / ${currentConfig.targetPackages}`;

  const accuracy = currentState.totalAttempts > 0 
    ? Math.round((currentState.correctAttempts / currentState.totalAttempts) * 100) 
    : 100;
  statAccuracy.innerText = `${accuracy}%`;

  stressBar.style.width = `${currentState.stressLevel}%`;
}

function checkPhaseCompletion() {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];

  if (currentState.sortedCount >= currentConfig.targetPackages) {
    clearInterval(currentState.spawnTimer);
    clearInterval(currentState.gameLoopTimer);
    playSound("phase-complete");

    // Unlock next level in Hub
    if (currentState.currentPhaseIdx + 1 > currentState.unlockedPhase && currentState.unlockedPhase < GAME_PHASES.length - 1) {
      currentState.unlockedPhase = currentState.currentPhaseIdx + 1;
    }

    if (currentState.currentPhaseIdx >= GAME_PHASES.length - 1) {
      document.getElementById("modal-title").innerText = "🏆 Mastermind Champion!";
      document.getElementById("modal-desc").innerText = `All 10 Cartoon levels completed! Total Revenue: ₹${currentState.revenue.toLocaleString()}`;
      nextPhaseBtn.innerText = "Replay Level 🔄";
    } else {
      document.getElementById("modal-title").innerText = `${currentConfig.title} Clear!`;
      document.getElementById("modal-desc").innerText = `Shift complete with ₹${currentState.revenue.toLocaleString()} coins! Next Level Unlocked!`;
      nextPhaseBtn.innerText = "Next Phase ➔";
    }

    phaseCompleteModal.classList.remove("hidden");
  }
}

nextPhaseBtn.addEventListener("click", () => {
  phaseCompleteModal.classList.add("hidden");
  if (currentState.currentPhaseIdx >= GAME_PHASES.length - 1) {
    launchPhaseGame(0);
  } else {
    launchPhaseGame(currentState.currentPhaseIdx + 1);
  }
});