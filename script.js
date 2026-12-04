/**
 * Delivery Hub: Cartoon Logistics Tycoon
 * Built with Tone.js Audio Loops & Cartoon Visuals
 */

// 1. CARTOON GAME PHASES & CONFIGS
const GAME_PHASES = [
  {
    phase: 1,
    title: "Phase 1: Neighborhood Express",
    targetPackages: 8,
    spawnInterval: 2500,
    conveyorSpeed: 1.0,
    allowedTypes: ["EXP", "STD"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" }
    ],
    vehicles: [
      { id: "v1", name: "⚡ Express Bike", type: "EXP", maxCap: 4, currentCap: 0, status: "Ready", avatar: "🏍️" },
      { id: "v2", name: "🚐 Town Van", type: "STD", maxCap: 4, currentCap: 0, status: "Ready", avatar: "🚐" }
    ]
  },
  {
    phase: 2,
    title: "Phase 2: Toon City Metro",
    targetPackages: 12,
    spawnInterval: 2200,
    conveyorSpeed: 1.2,
    allowedTypes: ["EXP", "STD", "ECO"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" },
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" }
    ],
    vehicles: [
      { id: "v1", name: "⚡ Express Runner", type: "EXP", maxCap: 4, currentCap: 0, status: "Ready", avatar: "🏎️" },
      { id: "v2", name: "📦 Metro Truck", type: "STD", maxCap: 5, currentCap: 0, status: "Ready", avatar: "🚚" },
      { id: "v3", name: "🌱 EV Eco Trike", type: "ECO", maxCap: 4, currentCap: 0, status: "Ready", avatar: "🛺" }
    ]
  },
  {
    phase: 3,
    title: "Phase 3: Fast Overnight Rush",
    targetPackages: 15,
    spawnInterval: 1900,
    conveyorSpeed: 1.4,
    allowedTypes: ["EXP", "FRG", "ECO", "STD"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "FRG", label: "🍷 Fragile Glass", color: "border-purple-400 bg-purple-500/20 text-purple-300" },
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" }
    ],
    vehicles: [
      { id: "v1", name: "🚀 Jet Express", type: "EXP", maxCap: 5, currentCap: 0, status: "Ready", avatar: "✈️" },
      { id: "v2", name: "🍷 Soft Care Bus", type: "FRG", maxCap: 4, currentCap: 0, status: "Ready", avatar: "🚌" }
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
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" }
    ],
    vehicles: [
      { id: "v1", name: "🌱 Solar Truck", type: "ECO", maxCap: 6, currentCap: 0, status: "Ready", avatar: "🛻" },
      { id: "v2", name: "🚀 Turbo Express", type: "EXP", maxCap: 6, currentCap: 0, status: "Ready", avatar: "🏎️" }
    ]
  },
  {
    phase: 5,
    title: "Phase 5: Heavy Freight Toons",
    targetPackages: 20,
    spawnInterval: 1600,
    conveyorSpeed: 1.6,
    allowedTypes: ["HVY", "EXP", "STD", "FRG"],
    bins: [
      { id: "HVY", label: "🏋️ Heavy Crate", color: "border-red-400 bg-red-500/20 text-red-300" },
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" },
      { id: "FRG", label: "🍷 Fragile Glass", color: "border-purple-400 bg-purple-500/20 text-purple-300" }
    ],
    vehicles: [
      { id: "v1", name: "🏋️ Mega Rig", type: "HVY", maxCap: 7, currentCap: 0, status: "Ready", avatar: "🚛" },
      { id: "v2", name: "🚀 Rocket Express", type: "EXP", maxCap: 6, currentCap: 0, status: "Ready", avatar: "🚀" }
    ]
  },
  {
    phase: 6,
    title: "Phase 6: Auto Conveyor Mania",
    targetPackages: 24,
    spawnInterval: 1400,
    conveyorSpeed: 1.8,
    allowedTypes: ["STD", "EXP", "ECO", "HVY"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" },
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" },
      { id: "HVY", label: "🏋️ Heavy Crate", color: "border-red-400 bg-red-500/20 text-red-300" }
    ],
    vehicles: [
      { id: "v1", name: "🚀 Surge Express", type: "EXP", maxCap: 8, currentCap: 0, status: "Ready", avatar: "🏎️" },
      { id: "v2", name: "📦 Speed Hauler", type: "STD", maxCap: 8, currentCap: 0, status: "Ready", avatar: "🚚" }
    ]
  },
  {
    phase: 7,
    title: "Phase 7: Hazardous Toon Zone",
    targetPackages: 28,
    spawnInterval: 1300,
    conveyorSpeed: 1.9,
    allowedTypes: ["HAZ", "EXP", "FRG", "STD"],
    bins: [
      { id: "HAZ", label: "⚠️ Toxic Barrel", color: "border-yellow-400 bg-yellow-500/20 text-yellow-300" },
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "FRG", label: "🍷 Fragile Glass", color: "border-purple-400 bg-purple-500/20 text-purple-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" }
    ],
    vehicles: [
      { id: "v1", name: "⚠️ Safe Haz Van", type: "HAZ", maxCap: 7, currentCap: 0, status: "Ready", avatar: "🚐" },
      { id: "v2", name: "🚀 Sky Express", type: "EXP", maxCap: 7, currentCap: 0, status: "Ready", avatar: "🛩️" }
    ]
  },
  {
    phase: 8,
    title: "Phase 8: Cartoon Drone Skyways",
    targetPackages: 30,
    spawnInterval: 1100,
    conveyorSpeed: 2.1,
    allowedTypes: ["DRN", "EXP", "ECO", "STD"],
    bins: [
      { id: "DRN", label: "🛸 Cartoon Drone", color: "border-cyan-400 bg-cyan-500/20 text-cyan-300" },
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "ECO", label: "🌱 Eco Green Box", color: "border-emerald-400 bg-emerald-500/20 text-emerald-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" }
    ],
    vehicles: [
      { id: "v1", name: "🛸 Drone Squad", type: "DRN", maxCap: 9, currentCap: 0, status: "Ready", avatar: "🛸" },
      { id: "v2", name: "🚀 Air Express", type: "EXP", maxCap: 9, currentCap: 0, status: "Ready", avatar: "🚀" }
    ]
  },
  {
    phase: 9,
    title: "Phase 9: Global Mega-Toon Hub",
    targetPackages: 35,
    spawnInterval: 950,
    conveyorSpeed: 2.3,
    allowedTypes: ["EXP", "STD", "HAZ", "HVY"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" },
      { id: "HAZ", label: "⚠️ Toxic Barrel", color: "border-yellow-400 bg-yellow-500/20 text-yellow-300" },
      { id: "HVY", label: "🏋️ Heavy Crate", color: "border-red-400 bg-red-500/20 text-red-300" }
    ],
    vehicles: [
      { id: "v1", name: "🚀 Express Jet", type: "EXP", maxCap: 10, currentCap: 0, status: "Ready", avatar: "🛩️" },
      { id: "v2", name: "🏋️ Heavy Train", type: "HVY", maxCap: 12, currentCap: 0, status: "Ready", avatar: "🚂" }
    ]
  },
  {
    phase: 10,
    title: "Phase 10: Cartoon Mastermind",
    targetPackages: 40,
    spawnInterval: 800,
    conveyorSpeed: 2.6,
    allowedTypes: ["EXP", "STD", "ECO", "FRG", "HVY", "HAZ", "DRN"],
    bins: [
      { id: "EXP", label: "🚀 Cartoon Express", color: "border-amber-400 bg-amber-500/20 text-amber-300" },
      { id: "STD", label: "📦 Normal Parcel", color: "border-blue-400 bg-blue-500/20 text-blue-300" },
      { id: "FRG", label: "🍷 Fragile Glass", color: "border-purple-400 bg-purple-500/20 text-purple-300" },
      { id: "HAZ", label: "⚠️ Toxic Barrel", color: "border-yellow-400 bg-yellow-500/20 text-yellow-300" }
    ],
    vehicles: [
      { id: "v1", name: "🚀 Hyper Express Pod", type: "EXP", maxCap: 12, currentCap: 0, status: "Ready", avatar: "🚀" },
      { id: "v2", name: "📦 Auto Convoy", type: "STD", maxCap: 12, currentCap: 0, status: "Ready", avatar: "🚛" }
    ]
  }
];

// Cartoon Character Graphics & Details
const PACKAGE_TYPES = {
  EXP: { label: "Cartoon Express", value: 350, icon: "🚀", cartoonFace: "🤖⚡", bg: "bg-amber-400 border-amber-600 text-slate-950" },
  STD: { label: "Standard Box", value: 150, icon: "📦", cartoonFace: "📦🙂", bg: "bg-blue-400 border-blue-600 text-slate-950" },
  ECO: { label: "Eco Green", value: 200, icon: "🌱", cartoonFace: "🌱😃", bg: "bg-emerald-400 border-emerald-600 text-slate-950" },
  FRG: { label: "Fragile Glass", value: 350, icon: "🍷", cartoonFace: "🍷😳", bg: "bg-purple-400 border-purple-600 text-slate-950" },
  HVY: { label: "Heavy Crate", value: 500, icon: "🏋️", cartoonFace: "🏋️😠", bg: "bg-red-400 border-red-600 text-slate-950" },
  HAZ: { label: "Toxic Barrel", value: 450, icon: "⚠️", cartoonFace: "⚠️🤪", bg: "bg-yellow-400 border-yellow-600 text-slate-950" },
  DRN: { label: "Drone Pod", value: 400, icon: "🛸", cartoonFace: "🛸😎", bg: "bg-cyan-400 border-cyan-600 text-slate-950" }
};

// 2. STATE MANAGEMENT
let currentState = {
  dispatcherName: "",
  region: "",
  currentPhaseIdx: 0,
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

// 3. TONE.JS AUDIO & BACKGROUND MUSIC SYNTH
let soundSynth = null;
let bgMusicLoop = null;

function initCartoonAudio() {
  try {
    Tone.start();
    soundSynth = new Tone.Synth().toDestination();

    // Cartoon Upbeat Melody Background Loop
    const synthMusic = new Tone.PolySynth(Tone.Synth).toDestination();
    synthMusic.volume.value = -16;

    const melody = [
      { time: "0:0", note: "C4", duration: "8n" },
      { time: "0:1", note: "E4", duration: "8n" },
      { time: "0:2", note: "G4", duration: "8n" },
      { time: "0:3", note: "C5", duration: "8n" },
      { time: "1:0", note: "A4", duration: "8n" },
      { time: "1:2", note: "F4", duration: "8n" }
    ];

    bgMusicLoop = new Tone.Part((time, value) => {
      if (currentState.musicEnabled && !currentState.isPaused) {
        synthMusic.triggerAttackRelease(value.note, value.duration, time);
      }
    }, melody);

    bgMusicLoop.loop = true;
    bgMusicLoop.loopEnd = "2m";
    Tone.Transport.bpm.value = 120;
    Tone.Transport.start();
    bgMusicLoop.start(0);
  } catch (e) {
    console.log("Audio deferred until interaction.");
  }
}

function playSoundEffect(type) {
  if (!soundSynth) return;
  try {
    if (type === "sort-correct") {
      soundSynth.triggerAttackRelease("E5", "8n");
    } else if (type === "sort-wrong") {
      soundSynth.triggerAttackRelease("F2", "8n");
    } else if (type === "dispatch") {
      soundSynth.triggerAttackRelease("C6", "4n");
    } else if (type === "phase-complete") {
      soundSynth.triggerAttackRelease("G5", "4n");
    }
  } catch(e) {}
}

// 4. DOM ELEMENTS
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
const musicBtn = document.getElementById("music-btn");
const pauseBtn = document.getElementById("pause-btn");

// 5. GAME START
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  currentState.dispatcherName = document.getElementById("dispatcher-name").value || "Hero Dispatcher";
  currentState.region = document.getElementById("hub-region").value;

  loginModal.classList.add("hidden");
  gameUI.classList.remove("hidden");
  gameUI.classList.add("flex");

  dispatcherDisplay.innerText = `Hero: ${currentState.dispatcherName}`;

  initCartoonAudio();
  setupPhaseProgressFooter();
  loadPhase(0);
});

musicBtn.addEventListener("click", () => {
  currentState.musicEnabled = !currentState.musicEnabled;
  musicBtn.innerText = currentState.musicEnabled ? "🎵 Music: ON" : "🔇 Music: OFF";
});

pauseBtn.addEventListener("click", () => {
  currentState.isPaused = !currentState.isPaused;
  pauseBtn.innerText = currentState.isPaused ? "Resume" : "Pause";
});

// 6. ENGINE PHASES
function setupPhaseProgressFooter() {
  phaseProgressBar.innerHTML = "";
  GAME_PHASES.forEach((_, idx) => {
    const dot = document.createElement("div");
    dot.id = `phase-dot-${idx}`;
    dot.className = "w-3.5 h-3.5 rounded-full bg-slate-700 border-2 border-slate-600 transition-all";
    phaseProgressBar.appendChild(dot);
  });
}

function loadPhase(phaseIndex) {
  currentState.currentPhaseIdx = phaseIndex;
  const config = GAME_PHASES[phaseIndex];

  currentState.sortedCount = 0;
  currentState.activePackages = [];
  conveyorTrack.innerHTML = '<div class="conveyor-texture absolute inset-0 opacity-30 pointer-events-none"></div>';

  currentPhaseBadge.innerText = config.title;
  statSorted.innerText = `0 / ${config.targetPackages}`;

  GAME_PHASES.forEach((_, idx) => {
    const dot = document.getElementById(`phase-dot-${idx}`);
    if (idx < phaseIndex) {
      dot.className = "w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-emerald-300";
    } else if (idx === phaseIndex) {
      dot.className = "w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-amber-300 animate-bounce";
    } else {
      dot.className = "w-3.5 h-3.5 rounded-full bg-slate-700 border-2 border-slate-600";
    }
  });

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
      <div class="text-4xl font-black opacity-40 my-1 pointer-events-none">${bin.id}</div>
      <div class="text-[10px] bg-slate-950/80 px-2 py-0.5 rounded-full text-amber-300 font-bold pointer-events-none">Drop ${bin.id}</div>
    `;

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
    vehCard.className = "bg-slate-800 border-2 border-indigo-500/40 rounded-xl p-3 flex flex-col gap-2 cartoon-bounce";
    
    vehCard.innerHTML = `
      <div class="flex justify-between items-center">
        <span class="font-black text-sm text-amber-300">${veh.avatar} ${veh.name}</span>
        <span class="text-[10px] font-black px-2 py-0.5 bg-indigo-500/30 text-indigo-300 border border-indigo-400/50 rounded-full font-mono">${veh.type}</span>
      </div>
      
      <div class="w-full bg-slate-950 h-3 rounded-full overflow-hidden border-2 border-slate-700">
        <div id="veh-bar-${veh.id}" class="bg-amber-400 h-full w-0 transition-all duration-300"></div>
      </div>
      <div class="flex justify-between items-center text-xs text-slate-300 font-bold">
        <span>Capacity: <strong id="veh-count-${veh.id}" class="text-amber-400">0</strong>/${veh.maxCap}</span>
        <button onclick="dispatchVehicle('${veh.id}')" id="veh-btn-${veh.id}" class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black px-2.5 py-1 rounded-lg border-b-2 border-emerald-700 transition opacity-50 cursor-not-allowed" disabled>DISPATCH 🚀</button>
      </div>
    `;

    dispatchBays.appendChild(vehCard);
  });
}

// 7. CARTOON PACKAGE SPAWNER
function spawnPackage() {
  if (currentState.isPaused) return;

  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  if (currentState.sortedCount >= currentConfig.targetPackages) return;

  const allowed = currentConfig.allowedTypes;
  const selectedTypeKey = allowed[Math.floor(Math.random() * allowed.length)];
  const typeInfo = PACKAGE_TYPES[selectedTypeKey];

  const pkgId = "pkg_" + Math.random().toString(36).substr(2, 9);
  const pkgData = {
    id: pkgId,
    type: selectedTypeKey,
    info: typeInfo,
    positionX: 0
  };

  currentState.activePackages.push(pkgData);

  const pkgEl = document.createElement("div");
  pkgEl.id = pkgId;
  pkgEl.draggable = true;
  pkgEl.className = `package-card absolute top-3 w-32 h-28 ${typeInfo.bg} border-4 rounded-2xl flex flex-col justify-between p-2 shadow-xl cursor-grab z-10`;
  pkgEl.style.left = "0%";

  pkgEl.innerHTML = `
    <div class="flex justify-between items-center">
      <span class="text-xl">${typeInfo.icon}</span>
      <span class="font-black text-[10px] bg-slate-950/80 text-amber-300 px-1.5 py-0.5 rounded-md font-mono">${selectedTypeKey}</span>
    </div>
    <div class="text-center font-black text-xs uppercase tracking-wide my-1">${typeInfo.cartoonFace}</div>
    <div class="flex justify-between items-center text-[10px] font-black">
      <span>${typeInfo.label}</span>
      <span class="bg-slate-950/20 px-1 rounded">₹${typeInfo.value}</span>
    </div>
  `;

  pkgEl.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", pkgId);
    pkgEl.classList.add("dragging");
  });

  pkgEl.addEventListener("dragend", () => {
    pkgEl.classList.remove("dragging");
  });

  pkgEl.addEventListener("click", () => {
    processPackageSort(pkgId, selectedTypeKey);
  });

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
    if (pkgEl) {
      pkgEl.style.left = `${pkg.positionX}%`;
    }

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

    playSoundEffect("sort-correct");
    assignPackageToVehicle(pkgData.type);
  } else {
    currentState.stressLevel = Math.min(100, currentState.stressLevel + 15);
    playSoundEffect("sort-wrong");
  }

  removePackageFromConveyor(packageId);
  updateDashboardStats();
  checkPhaseCompletion();
}

function handleMissedPackage() {
  currentState.totalAttempts++;
  currentState.stressLevel = Math.min(100, currentState.stressLevel + 20);
  playSoundEffect("sort-wrong");
  updateDashboardStats();
}

function assignPackageToVehicle(pkgType) {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  const targetVeh = currentConfig.vehicles.find(v => v.type === pkgType || v.type === "STD");

  if (targetVeh && targetVeh.currentCap < targetVeh.maxCap) {
    targetVeh.currentCap++;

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

window.dispatchVehicle = function(vehId) {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];
  const veh = currentConfig.vehicles.find(v => v.id === vehId);
  if (!veh || veh.currentCap < veh.maxCap) return;

  veh.currentCap = 0;
  currentState.revenue += 1000;
  playSoundEffect("dispatch");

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
  if (currentState.stressLevel > 75) {
    stressBar.className = "bg-red-500 h-full w-0 transition-all duration-300";
  } else if (currentState.stressLevel > 40) {
    stressBar.className = "bg-amber-400 h-full w-0 transition-all duration-300";
  } else {
    stressBar.className = "bg-emerald-400 h-full w-0 transition-all duration-300";
  }
}

function checkPhaseCompletion() {
  const currentConfig = GAME_PHASES[currentState.currentPhaseIdx];

  if (currentState.sortedCount >= currentConfig.targetPackages) {
    clearInterval(currentState.spawnTimer);
    clearInterval(currentState.gameLoopTimer);
    playSoundEffect("phase-complete");

    if (currentState.currentPhaseIdx >= GAME_PHASES.length - 1) {
      document.getElementById("modal-title").innerText = "🏆 Cartoon Mastermind Champion!";
      document.getElementById("modal-desc").innerText = `Congrats ${currentState.dispatcherName}! You beat all 10 Cartoon logistics phases! Total Revenue: ₹${currentState.revenue.toLocaleString()}`;
      nextPhaseBtn.innerText = "Replay Game 🔄";
    } else {
      document.getElementById("modal-title").innerText = `${currentConfig.title} Clear!`;
      document.getElementById("modal-desc").innerText = `Level targets crushed with ₹${currentState.revenue.toLocaleString()} coins earned!`;
      nextPhaseBtn.innerText = "Next Cartoon Phase ➔";
    }

    phaseCompleteModal.classList.remove("hidden");
  }
}

nextPhaseBtn.addEventListener("click", () => {
  phaseCompleteModal.classList.add("hidden");

  if (currentState.currentPhaseIdx >= GAME_PHASES.length - 1) {
    currentState.revenue = 0;
    currentState.totalAttempts = 0;
    currentState.correctAttempts = 0;
    currentState.stressLevel = 0;
    loadPhase(0);
  } else {
    loadPhase(currentState.currentPhaseIdx + 1);
  }
});