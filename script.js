/**
 * Midnight Dash - Bike Cockpit & Delivery Rider Game
 * - Login (Username + Password)
 * - Endless scaling levels
 * - Food Shop pickup starts the delivery countdown timer
 * - Side Cockpit Controls: Handlebar Steer (drag + buttons), Throttle, Brake + Keyboard (WASD/Arrows)
 * - Animated Delivery Boy on Bike, Food Receiver, Opposite Road Bikes, Exhaust & Delivery Popups
 * - Thriller Chase BGM (Tone.js) + Side Realistic City Map
 */

const DISTRICTS = [
  "MG Road Corridor",
  "Industrial Freight Link",
  "Harbor Flyover",
  "Central Metro Ring",
  "Night Market Avenue",
  "Skyline Overpass"
];

function getLevelConfig(levelNum) {
  const idx = levelNum - 1;
  return {
    level: levelNum,
    title: `Level ${levelNum}`,
    district: DISTRICTS[idx % DISTRICTS.length],
    sectorCode: `SEC-${String(levelNum).padStart(2, "0")}`,
    ordersNeeded: 1 + Math.floor((levelNum - 1) / 2),
    timePerOrder: Math.max(12, 24 - Math.floor((levelNum - 1) * 0.85)),
    trafficSpeed: 150 + idx * 22,
    spawnIntervalMs: Math.max(560, 1500 - idx * 80),
    reward: 150 + idx * 50,
    shopSide: levelNum % 2 === 1 ? "left" : "right",
    receiverSide: levelNum % 2 === 1 ? "right" : "left"
  };
}

const state = {
  user: null,
  unlockedLevel: 1,
  currentLevel: 1,
  coins: 0,
  ordersDone: 0,
  hasFood: false,
  timerStarted: false,
  timeLeft: 0,
  bgmOn: true,
  running: false,
  animTime: 0,
  toastTimer: 0,
  keys: {},
  uiControls: {
    steer: 0, // -1 (left) to +1 (right)
    throttle: false,
    brake: false
  },
  traffic: [],
  particles: [],
  lastSpawnMs: 0,
  lastFrameMs: 0,
  hudSyncAccum: 0,
  rider: {
    x: 342,
    y: 430,
    w: 36,
    h: 58,
    vx: 0,
    vy: 0,
    speed: 0,
    maxSpeed: 290,
    steerAngle: 0
  },
  foodShop: {
    x: 68,
    y: 355,
    w: 98,
    h: 82
  },
  receiver: {
    x: 565,
    y: 95,
    w: 32,
    h: 44,
    happyTimer: 0
  }
};

// DOM Elements
const loginScreen = document.getElementById("login-screen");
const loginForm = document.getElementById("login-form");
const usernameInput = document.getElementById("username-input");
const passwordInput = document.getElementById("password-input");
const loginError = document.getElementById("login-error");

const levelScreen = document.getElementById("level-screen");
const riderGreeting = document.getElementById("rider-greeting");
const levelsGrid = document.getElementById("levels-grid");
const hubBgmBtn = document.getElementById("hub-bgm-btn");
const logoutBtn = document.getElementById("logout-btn");

const gameScreen = document.getElementById("game-screen");
const backLevelsBtn = document.getElementById("back-levels-btn");
const restartLevelBtn = document.getElementById("restart-level-btn");
const gameBgmBtn = document.getElementById("game-bgm-btn");

const hudLevelTitle = document.getElementById("hud-level-title");
const hudPhaseStatus = document.getElementById("hud-phase-status");
const hudSpeed = document.getElementById("hud-speed");
const hudTimer = document.getElementById("hud-timer");
const hudDeliveries = document.getElementById("hud-deliveries");
const hudCoins = document.getElementById("hud-coins");
const hudSectorCode = document.getElementById("hud-sector-code");
const bannerToast = document.getElementById("banner-toast");

const handlebarPad = document.getElementById("handlebar-pad");
const handlebarGrip = document.getElementById("handlebar-grip");
const steerReadout = document.getElementById("steer-readout");
const steerLeftBtn = document.getElementById("steer-left-btn");
const steerRightBtn = document.getElementById("steer-right-btn");
const throttleBtn = document.getElementById("throttle-btn");
const brakeBtn = document.getElementById("brake-btn");

const gameCanvas = document.getElementById("game-canvas");
const ctx = gameCanvas.getContext("2d");

const minimapCanvas = document.getElementById("minimap-canvas");
const mapCtx = minimapCanvas.getContext("2d");

const resultModal = document.getElementById("result-modal");
const resultIcon = document.getElementById("result-icon");
const resultTitle = document.getElementById("result-title");
const resultMsg = document.getElementById("result-msg");
const resultLevelsBtn = document.getElementById("result-levels-btn");
const resultPrimaryBtn = document.getElementById("result-primary-btn");

// Thriller Chase BGM & SFX (Tone.js)
let audioReady = false;
let sfxSynth = null;
let bassPart = null;
let leadPart = null;

async function setupThrillerAudio() {
  if (audioReady) return;
  try {
    await Tone.start();
    sfxSynth = new Tone.Synth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.01, decay: 0.12, sustain: 0, release: 0.1 }
    }).toDestination();
    sfxSynth.volume.value = -8;

    const bassSynth = new Tone.MonoSynth({
      oscillator: { type: "sawtooth" },
      filter: { Q: 4, type: "lowpass", rolloff: -24 },
      envelope: { attack: 0.01, decay: 0.16, sustain: 0.25, release: 0.12 },
      filterEnvelope: { attack: 0.01, decay: 0.14, baseFrequency: 115, octaves: 2.5 }
    }).toDestination();
    bassSynth.volume.value = -13;

    const pulseSynth = new Tone.Synth({
      oscillator: { type: "pulse", width: 0.3 },
      envelope: { attack: 0.01, decay: 0.09, sustain: 0.08, release: 0.1 }
    }).toDestination();
    pulseSynth.volume.value = -18;

    const bassSeq = [
      { time: "0:0:0", note: "D2", dur: "8n" },
      { time: "0:0:2", note: "D2", dur: "8n" },
      { time: "0:1:0", note: "F2", dur: "8n" },
      { time: "0:1:2", note: "D2", dur: "8n" },
      { time: "0:2:0", note: "G2", dur: "8n" },
      { time: "0:2:2", note: "F2", dur: "8n" },
      { time: "0:3:0", note: "E2", dur: "8n" },
      { time: "0:3:2", note: "A1", dur: "8n" }
    ];

    const leadSeq = [
      { time: "0:0:0", note: "A4", dur: "16n" },
      { time: "0:1:2", note: "Bb4", dur: "16n" },
      { time: "0:2:2", note: "A4", dur: "16n" },
      { time: "0:3:2", note: "G#4", dur: "16n" }
    ];

    bassPart = new Tone.Part((time, item) => {
      if (state.bgmOn && state.user) {
        bassSynth.triggerAttackRelease(item.note, item.dur, time);
      }
    }, bassSeq);
    bassPart.loop = true;
    bassPart.loopEnd = "1m";

    leadPart = new Tone.Part((time, item) => {
      if (state.bgmOn && state.user && state.running) {
        pulseSynth.triggerAttackRelease(item.note, item.dur, time);
      }
    }, leadSeq);
    leadPart.loop = true;
    leadPart.loopEnd = "1m";

    Tone.Transport.bpm.value = 138;
    Tone.Transport.start();
    bassPart.start(0);
    leadPart.start(0);
    audioReady = true;
  } catch (e) {}
}

function playSfx(kind) {
  if (!state.bgmOn || !sfxSynth) return;
  try {
    if (kind === "pickup") sfxSynth.triggerAttackRelease("A4", "16n");
    if (kind === "deliver") sfxSynth.triggerAttackRelease("D5", "8n");
    if (kind === "crash") sfxSynth.triggerAttackRelease("G1", "8n");
    if (kind === "win") sfxSynth.triggerAttackRelease("F5", "8n");
  } catch (e) {}
}

function syncBgmButtons() {
  const label = state.bgmOn ? "🎧 Thriller BGM: ON" : "🔇 Thriller BGM: OFF";
  hubBgmBtn.textContent = label;
  gameBgmBtn.textContent = label;
}

function toggleBgm() {
  setupThrillerAudio();
  state.bgmOn = !state.bgmOn;
  syncBgmButtons();
}

hubBgmBtn.addEventListener("click", toggleBgm);
gameBgmBtn.addEventListener("click", toggleBgm);

// Login & Level Screens
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const u = usernameInput.value.trim();
  const p = passwordInput.value.trim();

  if (!u || p.length < 3) {
    loginError.textContent = "Please enter a username and password (at least 3 chars).";
    loginError.classList.remove("hidden");
    return;
  }

  loginError.classList.add("hidden");
  state.user = u;
  await setupThrillerAudio();
  showLevels();
});

logoutBtn.addEventListener("click", () => {
  state.running = false;
  state.user = null;
  passwordInput.value = "";
  levelScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  gameScreen.classList.remove("flex");
  loginScreen.classList.remove("hidden");
});

function showLevels() {
  state.running = false;
  resultModal.classList.add("hidden");
  gameScreen.classList.add("hidden");
  gameScreen.classList.remove("flex");
  loginScreen.classList.add("hidden");
  levelScreen.classList.remove("hidden");

  riderGreeting.textContent = `Rider: ${state.user} • Coins: ₹${state.coins} • Unlocked: Level ${state.unlockedLevel}`;
  renderLevels();
}

function renderLevels() {
  levelsGrid.innerHTML = "";
  const totalCards = Math.max(5, state.unlockedLevel + 2);

  for (let n = 1; n <= totalCards; n++) {
    const cfg = getLevelConfig(n);
    const unlocked = n <= state.unlockedLevel;

    const card = document.createElement("div");
    card.className = unlocked
      ? "bg-zinc-900 border border-amber-500/50 hover:border-amber-400 rounded-2xl p-4 flex flex-col justify-between gap-3 transition"
      : "bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between gap-3 opacity-45";

    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between text-xs font-bold mb-1">
          <span class="text-amber-400">LEVEL ${cfg.level}</span>
          <span>${unlocked ? "🔓" : "🔒"}</span>
        </div>
        <div class="font-black text-sm text-white">${cfg.district}</div>
        <div class="text-[11px] font-mono text-zinc-400 mt-0.5">${cfg.sectorCode}</div>
      </div>
      <div class="text-xs text-zinc-300 border-t border-zinc-800 pt-2 flex justify-between">
        <span>⏱ ${cfg.timePerOrder}s</span>
        <span>📦 ${cfg.ordersNeeded}</span>
        <span class="text-amber-400 font-bold">₹${cfg.reward}</span>
      </div>
    `;

    if (unlocked) {
      card.addEventListener("click", () => startLevel(n));
    }

    levelsGrid.appendChild(card);
  }
}

function startLevel(levelNum) {
  state.currentLevel = levelNum;
  const cfg = getLevelConfig(levelNum);

  state.ordersDone = 0;
  state.hasFood = false;
  state.timerStarted = false;
  state.timeLeft = cfg.timePerOrder;
  state.traffic = [];
  state.particles = [];
  state.toastTimer = 0;
  bannerToast.classList.add("hidden");

  state.lastSpawnMs = performance.now();
  state.lastFrameMs = performance.now();
  state.hudSyncAccum = 0;
  state.running = true;

  setupLocations(cfg);
  resetRider();

  levelScreen.classList.add("hidden");
  resultModal.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  gameScreen.classList.add("flex");

  updateHud(cfg);
  requestAnimationFrame(gameLoop);
}

function setupLocations(cfg) {
  const roadLeft = 205;
  const roadRight = 515;

  if (cfg.shopSide === "left") {
    state.foodShop.x = roadLeft - state.foodShop.w - 16;
  } else {
    state.foodShop.x = roadRight + 16;
  }
  state.foodShop.y = 355;

  if (cfg.receiverSide === "right") {
    state.receiver.x = roadRight + 44;
  } else {
    state.receiver.x = roadLeft - state.receiver.w - 44;
  }
  state.receiver.y = 95 + ((state.ordersDone * 85) % 165);
  state.receiver.happyTimer = 0;
}

function resetRider() {
  state.rider.x = gameCanvas.width / 2 - state.rider.w / 2;
  state.rider.y = gameCanvas.height - 86;
  state.rider.vx = 0;
  state.rider.vy = 0;
  state.rider.speed = 90;
  state.rider.steerAngle = 0;
}

function showToast(msg) {
  bannerToast.textContent = msg;
  bannerToast.classList.remove("hidden");
  state.toastTimer = 1.6;
}

function updateHud(cfg) {
  hudLevelTitle.textContent = `${cfg.title} • ${cfg.district}`;
  hudSectorCode.textContent = cfg.sectorCode;
  hudDeliveries.textContent = `${state.ordersDone} / ${cfg.ordersNeeded}`;
  hudCoins.textContent = `₹${state.coins}`;

  if (!state.hasFood) {
    hudPhaseStatus.textContent = "1. Ride to Food Shop to pick up food (Timer starts on pickup)";
    hudPhaseStatus.className = "text-xs text-cyan-400 font-semibold";
    hudTimer.textContent = "WAIT";
  } else {
    hudPhaseStatus.textContent = "2. Deliver food to Receiver before time runs out!";
    hudPhaseStatus.className = "text-xs text-emerald-400 font-semibold";
    hudTimer.textContent = `${Math.max(0, state.timeLeft).toFixed(1)}s`;
  }
}

backLevelsBtn.addEventListener("click", showLevels);
restartLevelBtn.addEventListener("click", () => startLevel(state.currentLevel));
resultLevelsBtn.addEventListener("click", showLevels);

resultPrimaryBtn.addEventListener("click", () => {
  if (resultPrimaryBtn.dataset.mode === "next") {
    startLevel(state.currentLevel + 1);
  } else {
    startLevel(state.currentLevel);
  }
});

// Keyboard Controls
window.addEventListener("keydown", (e) => {
  state.keys[e.key.toLowerCase()] = true;
});
window.addEventListener("keyup", (e) => {
  state.keys[e.key.toLowerCase()] = false;
});

// Side Cockpit Controls (Handlebar Steer, Throttle, Brake)
function setSteerValue(val) {
  const clamped = Math.max(-1, Math.min(1, val));
  state.uiControls.steer = clamped;

  const maxOffset = (handlebarPad.clientWidth - handlebarGrip.offsetWidth) * 0.26;
  const px = clamped * maxOffset;
  handlebarGrip.style.transform = `translateX(${px}px) rotate(${clamped * 16}deg)`;

  if (clamped < -0.25) steerReadout.textContent = "LEFT";
  else if (clamped > 0.25) steerReadout.textContent = "RIGHT";
  else steerReadout.textContent = "CENTER";
}

let draggingBar = false;
function steerFromPointer(clientX) {
  const rect = handlebarPad.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const norm = (clientX - centerX) / (rect.width * 0.34);
  setSteerValue(norm);
}

handlebarPad.addEventListener("pointerdown", (e) => {
  if (e.target === steerLeftBtn || e.target === steerRightBtn) return;
  draggingBar = true;
  handlebarPad.setPointerCapture(e.pointerId);
  steerFromPointer(e.clientX);
});

handlebarPad.addEventListener("pointermove", (e) => {
  if (!draggingBar) return;
  steerFromPointer(e.clientX);
});

function releaseHandlebar() {
  if (!draggingBar) return;
  draggingBar = false;
  setSteerValue(0);
}
handlebarPad.addEventListener("pointerup", releaseHandlebar);
handlebarPad.addEventListener("pointercancel", releaseHandlebar);

function bindHoldButton(btn, onDown, onUp) {
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    btn.classList.add("active-input");
    onDown();
  });
  const end = () => {
    btn.classList.remove("active-input");
    onUp();
  };
  btn.addEventListener("pointerup", end);
  btn.addEventListener("pointerleave", end);
  btn.addEventListener("pointercancel", end);
}

bindHoldButton(steerLeftBtn, () => setSteerValue(-1), () => setSteerValue(0));
bindHoldButton(steerRightBtn, () => setSteerValue(1), () => setSteerValue(0));
bindHoldButton(throttleBtn, () => { state.uiControls.throttle = true; }, () => { state.uiControls.throttle = false; });
bindHoldButton(brakeBtn, () => { state.uiControls.brake = true; }, () => { state.uiControls.brake = false; });

function spawnTrafficBike(cfg) {
  const lanes = [245, 315, 385, 455];
  const laneX = lanes[Math.floor(Math.random() * lanes.length)];
  state.traffic.push({
    x: laneX - 18,
    y: -65,
    w: 36,
    h: 56,
    speed: cfg.trafficSpeed + Math.random() * 45
  });
}

function spawnExhaustPuff(x, y) {
  state.particles.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 20,
    vy: 35 + Math.random() * 25,
    life: 0.35,
    maxLife: 0.35,
    r: 3 + Math.random() * 2.5
  });
}

function overlaps(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function openResult(won, title, msg) {
  state.running = false;
  resultModal.classList.remove("hidden");
  resultIcon.textContent = won ? "🏆" : "💥";
  resultTitle.textContent = title;
  resultMsg.textContent = msg;

  if (won) {
    resultPrimaryBtn.textContent = `Next: Level ${state.currentLevel + 1} ➔`;
    resultPrimaryBtn.dataset.mode = "next";
  } else {
    resultPrimaryBtn.textContent = "Retry Level";
    resultPrimaryBtn.dataset.mode = "retry";
  }
}

function gameLoop(now) {
  if (!state.running) return;

  const dt = Math.min(0.05, (now - state.lastFrameMs) / 1000);
  state.lastFrameMs = now;
  state.animTime += dt;

  if (state.toastTimer > 0) {
    state.toastTimer = Math.max(0, state.toastTimer - dt);
    if (state.toastTimer === 0) bannerToast.classList.add("hidden");
  }
  if (state.receiver.happyTimer > 0) {
    state.receiver.happyTimer = Math.max(0, state.receiver.happyTimer - dt);
  }

  const cfg = getLevelConfig(state.currentLevel);

  // Delivery timer starts ONLY after food pickup at Food Shop
  if (state.hasFood && state.timerStarted) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      playSfx("crash");
      openResult(false, "Time's Up!", "Food shop-la vangina order time-kulla deliver panna mudiyala.");
      return;
    }
  }

  // Combine Side Cockpit + Keyboard inputs
  let steerInput = state.uiControls.steer;
  if (state.keys["arrowleft"] || state.keys["a"]) steerInput -= 1;
  if (state.keys["arrowright"] || state.keys["d"]) steerInput += 1;
  steerInput = Math.max(-1, Math.min(1, steerInput));

  const throttleOn = state.uiControls.throttle || state.keys["arrowup"] || state.keys["w"];
  const brakeOn = state.uiControls.brake || state.keys["arrowdown"] || state.keys["s"] || state.keys[" "];

  // Bike forward/backward speed & braking physics
  if (brakeOn) {
    state.rider.speed = Math.max(0, state.rider.speed - 460 * dt);
  } else if (throttleOn) {
    state.rider.speed = Math.min(state.rider.maxSpeed, state.rider.speed + 360 * dt);
  } else {
    // Gentle cruise when neither throttle nor brake is pressed
    const cruise = 135;
    if (state.rider.speed > cruise) state.rider.speed = Math.max(cruise, state.rider.speed - 160 * dt);
    else state.rider.speed = Math.min(cruise, state.rider.speed + 120 * dt);
  }

  const lateralSpeed = steerInput * 265;
  const forwardMove = (state.rider.speed - 120) * 0.55;

  state.rider.vx = lateralSpeed;
  state.rider.vy = -forwardMove;

  state.rider.x += state.rider.vx * dt;
  state.rider.y += state.rider.vy * dt;

  // Smooth handlebar lean angle
  const targetLean = steerInput * 0.25;
  state.rider.steerAngle += (targetLean - state.rider.steerAngle) * Math.min(1, dt * 14);

  // Keep rider within street & side shop/receiver zones
  state.rider.x = Math.max(40, Math.min(gameCanvas.width - 40 - state.rider.w, state.rider.x));
  state.rider.y = Math.max(18, Math.min(gameCanvas.height - 18 - state.rider.h, state.rider.y));

  // Exhaust smoke animation when throttling
  if (throttleOn && Math.random() < 0.55) {
    spawnExhaustPuff(state.rider.x + state.rider.w / 2, state.rider.y + state.rider.h - 4);
  }

  // Update exhaust particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  // Spawn & move opposite bikes
  if (now - state.lastSpawnMs >= cfg.spawnIntervalMs) {
    spawnTrafficBike(cfg);
    state.lastSpawnMs = now;
  }

  for (let i = state.traffic.length - 1; i >= 0; i--) {
    const tb = state.traffic[i];
    tb.y += tb.speed * dt;

    if (overlaps(state.rider, tb)) {
      playSfx("crash");
      openResult(false, "Crash!", "Opposite bike-la modhitinga! Brake & handlebar use panni turn pannunga.");
      return;
    }

    if (tb.y > gameCanvas.height + 80) {
      state.traffic.splice(i, 1);
    }
  }

  // Step 1: Pick up food at Food Shop -> Starts timer
  if (!state.hasFood) {
    const shopZone = {
      x: state.foodShop.x - 12,
      y: state.foodShop.y - 12,
      w: state.foodShop.w + 24,
      h: state.foodShop.h + 24
    };
    if (overlaps(state.rider, shopZone)) {
      state.hasFood = true;
      state.timerStarted = true;
      state.timeLeft = cfg.timePerOrder;
      playSfx("pickup");
      showToast("🍔 FOOD PICKED! TIMER STARTED!");
      updateHud(cfg);
    }
  } else {
    // Step 2: Deliver to Receiver
    const recZone = {
      x: state.receiver.x - 24,
      y: state.receiver.y - 18,
      w: state.receiver.w + 48,
      h: state.receiver.h + 36
    };
    if (overlaps(state.rider, recZone)) {
      state.ordersDone++;
      state.coins += cfg.reward;
      state.hasFood = false;
      state.timerStarted = false;
      state.receiver.happyTimer = 1.1;
      playSfx("deliver");

      if (state.ordersDone >= cfg.ordersNeeded) {
        playSfx("win");
        if (state.currentLevel >= state.unlockedLevel) {
          state.unlockedLevel = state.currentLevel + 1;
        }
        openResult(
          true,
          `${cfg.title} Complete!`,
          `${cfg.district} deliveries finished! Earned ₹${cfg.reward}. Next level unlocked!`
        );
        return;
      } else {
        showToast("✅ DELIVERED! GET NEXT ORDER AT FOOD SHOP");
        setupLocations(cfg);
        updateHud(cfg);
      }
    }
  }

  // Sync HUD numbers smoothly
  state.hudSyncAccum += dt;
  if (state.hudSyncAccum >= 0.08) {
    hudSpeed.textContent = `${Math.round(state.rider.speed * 0.35)} km/h`;
    if (state.hasFood && state.timerStarted) {
      hudTimer.textContent = `${Math.max(0, state.timeLeft).toFixed(1)}s`;
    }
    state.hudSyncAccum = 0;
  }

  drawRoadScene(cfg, brakeOn);
  drawMiniMap(cfg);
  requestAnimationFrame(gameLoop);
}

function drawRoadScene(cfg, brakeOn) {
  const w = gameCanvas.width;
  const h = gameCanvas.height;

  // Ground & Sidewalks
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#27272a";
  ctx.fillRect(36, 0, w - 72, h);

  // Main Road
  ctx.fillStyle = "#111827";
  ctx.fillRect(205, 0, 310, h);

  ctx.fillStyle = "#e5e7eb";
  ctx.fillRect(205, 0, 4, h);
  ctx.fillRect(511, 0, 4, h);

  // Moving road center line tied to rider speed
  const scrollRate = Math.max(40, state.rider.speed * 0.9);
  const dashOffset = (state.animTime * scrollRate) % 44;
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 3;
  ctx.setLineDash([22, 22]);
  ctx.lineDashOffset = -dashOffset;
  ctx.beginPath();
  ctx.moveTo(360, 0);
  ctx.lineTo(360, h);
  ctx.stroke();
  ctx.setLineDash([]);

  // 1. FOOD SHOP
  const shop = state.foodShop;
  const shopPulse = !state.hasFood ? 1 + Math.sin(state.animTime * 6) * 0.03 : 1;
  ctx.save();
  ctx.translate(shop.x + shop.w / 2, shop.y + shop.h / 2);
  ctx.scale(shopPulse, shopPulse);
  ctx.fillStyle = !state.hasFood ? "#0e7490" : "#1f2937";
  ctx.strokeStyle = !state.hasFood ? "#22d3ee" : "#4b5563";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-shop.w / 2, -shop.h / 2, shop.w, shop.h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FOOD SHOP", 0, -16);
  ctx.font = "20px sans-serif";
  ctx.fillText("🍔", 0, 8);
  ctx.font = "bold 10px sans-serif";
  ctx.fillStyle = !state.hasFood ? "#a5f3fc" : "#9ca3af";
  ctx.fillText(!state.hasFood ? "PICK FOOD" : "HAS FOOD", 0, 28);
  ctx.restore();

  // 2. FOOD RECEIVER (Animated customer waiting to receive food)
  const rec = state.receiver;
  const jumpOffset = rec.happyTimer > 0
    ? -Math.abs(Math.sin(state.animTime * 16)) * 10
    : Math.sin(state.animTime * 5) * 2.5;
  const waveAngle = state.hasFood ? Math.sin(state.animTime * 10) * 0.5 : 0.1;

  ctx.save();
  ctx.translate(rec.x + rec.w / 2, rec.y + rec.h / 2 + jumpOffset);

  if (state.hasFood) {
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 25 + Math.sin(state.animTime * 7) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Walking legs
  const legSwing = Math.sin(state.animTime * 6) * 4;
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-5 - legSwing * 0.4, 18);
  ctx.moveTo(4, 6);
  ctx.lineTo(5 + legSwing * 0.4, 18);
  ctx.stroke();

  // Shirt
  ctx.fillStyle = rec.happyTimer > 0 ? "#10b981" : "#3b82f6";
  ctx.beginPath();
  ctx.roundRect(-9, -6, 18, 14, 4);
  ctx.fill();

  // Waving arms
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 3.5;
  ctx.save();
  ctx.translate(-9, -3);
  ctx.rotate(-waveAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-8, -6);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(9, -3);
  ctx.rotate(waveAngle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(8, -6);
  ctx.stroke();
  ctx.restore();

  // Head
  ctx.fillStyle = "#fcd34d";
  ctx.beginPath();
  ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(rec.happyTimer > 0 ? "YUM! 🍔" : "RECEIVER", 0, -26);
  ctx.restore();

  // 3. OPPOSITE ROAD BIKES
  state.traffic.forEach((b) => {
    const sway = Math.sin(state.animTime * 14 + b.y * 0.05) * 1.5;
    ctx.save();
    ctx.translate(b.x + b.w / 2 + sway, b.y + b.h / 2);

    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.roundRect(-11, -22, 22, 44, 7);
    ctx.fill();

    ctx.fillStyle = "rgba(254, 240, 138, 0.16)";
    ctx.beginPath();
    ctx.moveTo(-8, 22);
    ctx.lineTo(8, 22);
    ctx.lineTo(15, 46);
    ctx.lineTo(-15, 46);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.arc(0, -3, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  // Exhaust puffs
  state.particles.forEach((p) => {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = `rgba(212, 212, 216, ${alpha * 0.45})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. DELIVERY BOY ON BIKE (Controlled by player)
  const r = state.rider;
  const engineVib = state.rider.speed > 10 ? Math.sin(state.animTime * 50) * 1.1 : 0;

  ctx.save();
  ctx.translate(r.x + r.w / 2 + engineVib, r.y + r.h / 2);
  ctx.rotate(r.steerAngle);

  // Headlight beam
  ctx.fillStyle = "rgba(253, 224, 71, 0.18)";
  ctx.beginPath();
  ctx.moveTo(-7, -26);
  ctx.lineTo(7, -26);
  ctx.lineTo(18, -66);
  ctx.lineTo(-18, -66);
  ctx.closePath();
  ctx.fill();

  // Bike body
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.roundRect(-11, -24, 22, 48, 8);
  ctx.fill();

  // Brake light glow when braking
  if (brakeOn) {
    ctx.fillStyle = "#ef4444";
    ctx.shadowColor = "#ef4444";
    ctx.shadowBlur = 12;
    ctx.fillRect(-8, 21, 16, 4);
    ctx.shadowBlur = 0;
  }

  // Delivery bag when holding food
  if (state.hasFood) {
    ctx.fillStyle = "#10b981";
    ctx.strokeStyle = "#ecfdf5";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-10, 6, 20, 13, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Rider shoulders & helmet
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.roundRect(-9, -11, 18, 12, 4);
  ctx.fill();

  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(0, -6, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#09090b";
  ctx.font = "bold 7.5px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RIDER", 0, -3.5);

  ctx.restore();
}

function drawMiniMap(cfg) {
  const mw = minimapCanvas.width;
  const mh = minimapCanvas.height;
  const sx = mw / gameCanvas.width;
  const sy = mh / gameCanvas.height;

  mapCtx.clearRect(0, 0, mw, mh);
  mapCtx.fillStyle = "#18181b";
  mapCtx.fillRect(0, 0, mw, mh);

  // City blocks
  mapCtx.fillStyle = "#27272a";
  mapCtx.fillRect(8, 8, 72, 72);
  mapCtx.fillRect(8, 94, 72, 74);
  mapCtx.fillRect(mw - 80, 8, 72, 72);
  mapCtx.fillRect(mw - 80, 94, 72, 74);

  // Cross street & main road
  mapCtx.fillStyle = "#3f3f46";
  mapCtx.fillRect(0, mh * 0.48, mw, 10);

  mapCtx.fillStyle = "#52525b";
  mapCtx.fillRect(205 * sx, 0, 310 * sx, mh);

  // Food Shop pin
  mapCtx.fillStyle = "#22d3ee";
  mapCtx.beginPath();
  mapCtx.arc(
    (state.foodShop.x + state.foodShop.w / 2) * sx,
    (state.foodShop.y + state.foodShop.h / 2) * sy,
    4.5,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  // Receiver pin
  mapCtx.fillStyle = "#34d399";
  mapCtx.beginPath();
  mapCtx.arc(
    (state.receiver.x + state.receiver.w / 2) * sx,
    (state.receiver.y + state.receiver.h / 2) * sy,
    5,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  // Opposite traffic
  mapCtx.fillStyle = "#f43f5e";
  state.traffic.forEach((b) => {
    mapCtx.beginPath();
    mapCtx.arc((b.x + b.w / 2) * sx, (b.y + b.h / 2) * sy, 3, 0, Math.PI * 2);
    mapCtx.fill();
  });

  // Rider bike
  mapCtx.fillStyle = "#fbbf24";
  mapCtx.beginPath();
  mapCtx.arc(
    (state.rider.x + state.rider.w / 2) * sx,
    (state.rider.y + state.rider.h / 2) * sy,
    5,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  mapCtx.fillStyle = "#a1a1aa";
  mapCtx.font = "bold 9px monospace";
  mapCtx.fillText(cfg.sectorCode, 12, mh - 8);
}