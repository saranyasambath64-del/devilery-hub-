/**
 * Midnight Dash - Delivery Rider Chase Game
 * - Username + Password login
 * - Endless scaling levels (Level 1, 2, 3... keeps going)
 * - Food Shop pickup starts the countdown timer
 * - 3 animated characters: Delivery Boy on Bike, Food Receiver (Customer), Opposite Road Bikes
 * - Chase Thriller BGM (Tone.js)
 * - Realistic City Sector Side Map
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
    timePerOrder: Math.max(11, 22 - Math.floor((levelNum - 1) * 0.9)),
    trafficSpeed: 165 + idx * 24,
    spawnIntervalMs: Math.max(520, 1450 - idx * 85),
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
  deliveryFlash: 0,
  keys: {},
  traffic: [],
  lastSpawnMs: 0,
  lastFrameMs: 0,
  hudSyncAccum: 0,
  rider: {
    x: 380,
    y: 430,
    w: 36,
    h: 58,
    vx: 0,
    vy: 0,
    angle: 0,
    speed: 265
  },
  foodShop: {
    x: 82,
    y: 350,
    w: 96,
    h: 82
  },
  receiver: {
    x: 600,
    y: 110,
    w: 32,
    h: 42,
    receivedAnim: 0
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
const hudTimer = document.getElementById("hud-timer");
const hudDeliveries = document.getElementById("hud-deliveries");
const hudCoins = document.getElementById("hud-coins");
const hudSectorCode = document.getElementById("hud-sector-code");
const missionHint = document.getElementById("mission-hint");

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

// Chase Thriller BGM & SFX (Tone.js)
let audioInitialized = false;
let sfxSynth = null;
let thrillerBassPart = null;
let thrillerLeadPart = null;

async function initThrillerAudio() {
  if (audioInitialized) return;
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
      envelope: { attack: 0.01, decay: 0.18, sustain: 0.2, release: 0.15 },
      filterEnvelope: { attack: 0.01, decay: 0.15, baseFrequency: 110, octaves: 2.5 }
    }).toDestination();
    bassSynth.volume.value = -13;

    const leadSynth = new Tone.Synth({
      oscillator: { type: "pulse", width: 0.35 },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.12 }
    }).toDestination();
    leadSynth.volume.value = -19;

    // Tense chase bassline
    const bassPattern = [
      { time: "0:0:0", note: "D2", dur: "8n" },
      { time: "0:0:2", note: "D2", dur: "8n" },
      { time: "0:1:0", note: "F2", dur: "8n" },
      { time: "0:1:2", note: "D2", dur: "8n" },
      { time: "0:2:0", note: "G2", dur: "8n" },
      { time: "0:2:2", note: "F2", dur: "8n" },
      { time: "0:3:0", note: "E2", dur: "8n" },
      { time: "0:3:2", note: "A1", dur: "8n" }
    ];

    // Suspenseful thriller stabs
    const leadPattern = [
      { time: "0:0:0", note: "A4", dur: "16n" },
      { time: "0:1:2", note: "Bb4", dur: "16n" },
      { time: "0:2:2", note: "A4", dur: "16n" },
      { time: "0:3:2", note: "G#4", dur: "16n" }
    ];

    thrillerBassPart = new Tone.Part((time, item) => {
      if (state.bgmOn && state.user) {
        bassSynth.triggerAttackRelease(item.note, item.dur, time);
      }
    }, bassPattern);
    thrillerBassPart.loop = true;
    thrillerBassPart.loopEnd = "1m";

    thrillerLeadPart = new Tone.Part((time, item) => {
      if (state.bgmOn && state.user && state.running) {
        leadSynth.triggerAttackRelease(item.note, item.dur, time);
      }
    }, leadPattern);
    thrillerLeadPart.loop = true;
    thrillerLeadPart.loopEnd = "1m";

    Tone.Transport.bpm.value = 138;
    Tone.Transport.start();
    thrillerBassPart.start(0);
    thrillerLeadPart.start(0);
    audioInitialized = true;
  } catch (e) {
    // Wait for next gesture
  }
}

function playSfx(type) {
  if (!state.bgmOn || !sfxSynth) return;
  try {
    if (type === "pickup") sfxSynth.triggerAttackRelease("A4", "16n");
    if (type === "deliver") sfxSynth.triggerAttackRelease("D5", "8n");
    if (type === "crash") sfxSynth.triggerAttackRelease("G1", "8n");
    if (type === "win") sfxSynth.triggerAttackRelease("F5", "8n");
  } catch (e) {}
}

function syncBgmButtons() {
  const text = state.bgmOn ? "🎧 Thriller BGM: ON" : "🔇 Thriller BGM: OFF";
  hubBgmBtn.textContent = text;
  gameBgmBtn.textContent = text;
}

function toggleBgm() {
  initThrillerAudio();
  state.bgmOn = !state.bgmOn;
  syncBgmButtons();
}

hubBgmBtn.addEventListener("click", toggleBgm);
gameBgmBtn.addEventListener("click", toggleBgm);

// Login & Level Navigation
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const u = usernameInput.value.trim();
  const p = passwordInput.value.trim();

  if (!u || p.length < 3) {
    loginError.textContent = "Enter a valid username and password (min 3 characters).";
    loginError.classList.remove("hidden");
    return;
  }

  loginError.classList.add("hidden");
  state.user = u;
  await initThrillerAudio();
  showLevelsScreen();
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

function showLevelsScreen() {
  state.running = false;
  resultModal.classList.add("hidden");
  gameScreen.classList.add("hidden");
  gameScreen.classList.remove("flex");
  loginScreen.classList.add("hidden");
  levelScreen.classList.remove("hidden");

  riderGreeting.textContent = `Rider: ${state.user} • Coins: ₹${state.coins} • Unlocked: Level ${state.unlockedLevel}`;
  renderLevelsGrid();
}

function renderLevelsGrid() {
  levelsGrid.innerHTML = "";
  // Show unlocked levels + 2 upcoming preview levels so progression continues endlessly
  const maxCardLevel = Math.max(5, state.unlockedLevel + 2);

  for (let lvlNum = 1; lvlNum <= maxCardLevel; lvlNum++) {
    const cfg = getLevelConfig(lvlNum);
    const isUnlocked = lvlNum <= state.unlockedLevel;

    const card = document.createElement("div");
    card.className = isUnlocked
      ? "bg-zinc-900 border border-amber-500/50 hover:border-amber-400 rounded-2xl p-4 flex flex-col justify-between gap-3 transition"
      : "bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between gap-3 opacity-45";

    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between text-xs font-bold mb-1">
          <span class="text-amber-400">LEVEL ${cfg.level}</span>
          <span>${isUnlocked ? "🔓" : "🔒"}</span>
        </div>
        <div class="font-black text-sm text-white">${cfg.district}</div>
        <div class="text-[11px] font-mono text-zinc-400 mt-0.5">${cfg.sectorCode}</div>
      </div>
      <div class="text-xs text-zinc-300 border-t border-zinc-800 pt-2 flex justify-between">
        <span>⏱ ${cfg.timePerOrder}s/order</span>
        <span>📦 ${cfg.ordersNeeded}</span>
        <span class="text-amber-400 font-bold">₹${cfg.reward}</span>
      </div>
    `;

    if (isUnlocked) {
      card.addEventListener("click", () => startLevel(lvlNum));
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
  state.deliveryFlash = 0;
  state.lastSpawnMs = performance.now();
  state.lastFrameMs = performance.now();
  state.hudSyncAccum = 0;
  state.running = true;

  setupOrderLocations(cfg);
  resetRider();

  levelScreen.classList.add("hidden");
  resultModal.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  gameScreen.classList.add("flex");

  updateHud(cfg);
  requestAnimationFrame(gameLoop);
}

function setupOrderLocations(cfg) {
  const roadLeft = 220;
  const roadRight = 540;

  if (cfg.shopSide === "left") {
    state.foodShop.x = roadLeft - state.foodShop.w - 18;
  } else {
    state.foodShop.x = roadRight + 18;
  }
  state.foodShop.y = 355;

  if (cfg.receiverSide === "right") {
    state.receiver.x = roadRight + 46;
  } else {
    state.receiver.x = roadLeft - state.receiver.w - 46;
  }
  state.receiver.y = 95 + ((state.ordersDone * 85) % 170);
  state.receiver.receivedAnim = 0;
}

function resetRider() {
  state.rider.x = gameCanvas.width / 2 - state.rider.w / 2;
  state.rider.y = gameCanvas.height - 84;
  state.rider.vx = 0;
  state.rider.vy = 0;
  state.rider.angle = 0;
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
    missionHint.textContent = "Food shop-kitta poyi parcel edunga. Food vanginadhum countdown start aagum!";
  } else {
    hudPhaseStatus.textContent = "2. Rush to Food Receiver before timer ends!";
    hudPhaseStatus.className = "text-xs text-emerald-400 font-semibold";
    hudTimer.textContent = `${Math.max(0, state.timeLeft).toFixed(1)}s`;
    missionHint.textContent = "Opposite bikes-ah thavirthu receiver kitta food deliver pannunga!";
  }
}

backLevelsBtn.addEventListener("click", showLevelsScreen);
restartLevelBtn.addEventListener("click", () => startLevel(state.currentLevel));
resultLevelsBtn.addEventListener("click", showLevelsScreen);

resultPrimaryBtn.addEventListener("click", () => {
  const action = resultPrimaryBtn.dataset.action;
  if (action === "next") {
    startLevel(state.currentLevel + 1);
  } else {
    startLevel(state.currentLevel);
  }
});

// Controls
window.addEventListener("keydown", (e) => {
  state.keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e) => {
  state.keys[e.key.toLowerCase()] = false;
});

function spawnOppositeBike(cfg) {
  const lanes = [265, 340, 415, 490];
  const laneX = lanes[Math.floor(Math.random() * lanes.length)];
  state.traffic.push({
    x: laneX - 18,
    y: -65,
    w: 36,
    h: 56,
    speed: cfg.trafficSpeed + Math.random() * 50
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

function showResult(won, title, msg) {
  state.running = false;
  resultModal.classList.remove("hidden");
  resultIcon.textContent = won ? "🏆" : "💥";
  resultTitle.textContent = title;
  resultMsg.textContent = msg;

  if (won) {
    resultPrimaryBtn.textContent = `Next: Level ${state.currentLevel + 1} ➔`;
    resultPrimaryBtn.dataset.action = "next";
  } else {
    resultPrimaryBtn.textContent = "Retry Level";
    resultPrimaryBtn.dataset.action = "retry";
  }
}

function gameLoop(now) {
  if (!state.running) return;

  const dt = Math.min(0.05, (now - state.lastFrameMs) / 1000);
  state.lastFrameMs = now;
  state.animTime += dt;

  if (state.deliveryFlash > 0) state.deliveryFlash = Math.max(0, state.deliveryFlash - dt);
  if (state.receiver.receivedAnim > 0) state.receiver.receivedAnim = Math.max(0, state.receiver.receivedAnim - dt);

  const cfg = getLevelConfig(state.currentLevel);

  // Timer runs only AFTER picking up food from Food Shop
  if (state.hasFood && state.timerStarted) {
    state.timeLeft -= dt;
    state.hudSyncAccum += dt;
    if (state.hudSyncAccum >= 0.1) {
      hudTimer.textContent = `${Math.max(0, state.timeLeft).toFixed(1)}s`;
      state.hudSyncAccum = 0;
    }

    if (state.timeLeft <= 0) {
      playSfx("crash");
      showResult(false, "Time Expired!", "Food shop-la vangina order time-kulla deliver panna mudiyala.");
      return;
    }
  }

  // Player controls bike + rider
  let ix = 0;
  let iy = 0;
  if (state.keys["arrowleft"] || state.keys["a"]) ix -= 1;
  if (state.keys["arrowright"] || state.keys["d"]) ix += 1;
  if (state.keys["arrowup"] || state.keys["w"]) iy -= 1;
  if (state.keys["arrowdown"] || state.keys["s"]) iy += 1;

  if (ix !== 0 && iy !== 0) {
    ix *= 0.7071;
    iy *= 0.7071;
  }

  state.rider.vx = ix * state.rider.speed;
  state.rider.vy = iy * state.rider.speed;

  state.rider.x += state.rider.vx * dt;
  state.rider.y += state.rider.vy * dt;

  // Smooth steering tilt angle
  const targetAngle = ix * 0.22;
  state.rider.angle += (targetAngle - state.rider.angle) * Math.min(1, dt * 12);

  // Bounds across road & side sidewalks/shops
  state.rider.x = Math.max(48, Math.min(gameCanvas.width - 48 - state.rider.w, state.rider.x));
  state.rider.y = Math.max(20, Math.min(gameCanvas.height - 20 - state.rider.h, state.rider.y));

  // Spawn opposite traffic bikes
  if (now - state.lastSpawnMs >= cfg.spawnIntervalMs) {
    spawnOppositeBike(cfg);
    state.lastSpawnMs = now;
  }

  // Move opposite bikes & check collision with player bike
  for (let i = state.traffic.length - 1; i >= 0; i--) {
    const tBike = state.traffic[i];
    tBike.y += tBike.speed * dt;

    if (overlaps(state.rider, tBike)) {
      playSfx("crash");
      showResult(false, "Collision!", "Opposite bike-la modhitinga! Careful-ah cut panni ponga.");
      return;
    }

    if (tBike.y > gameCanvas.height + 80) {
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
      updateHud(cfg);
    }
  } else {
    // Step 2: Deliver food to Receiver
    const recZone = {
      x: state.receiver.x - 22,
      y: state.receiver.y - 18,
      w: state.receiver.w + 44,
      h: state.receiver.h + 36
    };

    if (overlaps(state.rider, recZone)) {
      state.ordersDone++;
      state.coins += cfg.reward;
      state.hasFood = false;
      state.timerStarted = false;
      state.deliveryFlash = 0.6;
      state.receiver.receivedAnim = 1.0;
      playSfx("deliver");

      if (state.ordersDone >= cfg.ordersNeeded) {
        playSfx("win");
        if (state.currentLevel >= state.unlockedLevel) {
          state.unlockedLevel = state.currentLevel + 1;
        }
        showResult(
          true,
          `${cfg.title} Complete!`,
          `${cfg.district} deliveries done! Earned ₹${cfg.reward}. Next level unlocked!`
        );
        return;
      } else {
        setupOrderLocations(cfg);
        updateHud(cfg);
      }
    }
  }

  drawScene(cfg);
  drawMiniMap(cfg);
  requestAnimationFrame(gameLoop);
}

function drawScene(cfg) {
  const w = gameCanvas.width;
  const h = gameCanvas.height;

  // Urban ground
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, w, h);

  // Side pavements
  ctx.fillStyle = "#27272a";
  ctx.fillRect(42, 0, w - 84, h);

  // Main asphalt road
  ctx.fillStyle = "#111827";
  ctx.fillRect(220, 0, 320, h);

  // Road edge lines
  ctx.fillStyle = "#e5e7eb";
  ctx.fillRect(220, 0, 4, h);
  ctx.fillRect(536, 0, 4, h);

  // Scrolling road markings for chase motion feel
  const dashOffset = (state.animTime * (cfg.trafficSpeed * 0.9)) % 44;
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 3;
  ctx.setLineDash([22, 22]);
  ctx.lineDashOffset = -dashOffset;
  ctx.beginPath();
  ctx.moveTo(380, 0);
  ctx.lineTo(380, h);
  ctx.stroke();
  ctx.setLineDash([]);

  // 1. FOOD SHOP (Pickup point - active when !state.hasFood)
  const shop = state.foodShop;
  ctx.fillStyle = !state.hasFood ? "#0e7490" : "#1f2937";
  ctx.strokeStyle = !state.hasFood ? "#22d3ee" : "#4b5563";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(shop.x, shop.y, shop.w, shop.h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FOOD SHOP", shop.x + shop.w / 2, shop.y + 22);
  ctx.font = "20px sans-serif";
  ctx.fillText("🍔", shop.x + shop.w / 2, shop.y + 50);
  ctx.font = "10px sans-serif";
  ctx.fillStyle = !state.hasFood ? "#a5f3fc" : "#9ca3af";
  ctx.fillText(!state.hasFood ? "PICK FOOD" : "LOADED", shop.x + shop.w / 2, shop.y + 70);

  // 2. FOOD RECEIVER CHARACTER (Animated customer waiting to receive food)
  const rec = state.receiver;
  const bob = Math.sin(state.animTime * 6) * 2.5;
  const armWave = state.hasFood ? Math.sin(state.animTime * 12) * 5 : 0;

  ctx.save();
  ctx.translate(rec.x + rec.w / 2, rec.y + rec.h / 2 + bob);

  // Highlight ring when rider has food
  if (state.hasFood) {
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + Math.sin(state.animTime * 8) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Legs
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-5, 6);
  ctx.lineTo(-6, 18);
  ctx.moveTo(5, 6);
  ctx.lineTo(6, 18);
  ctx.stroke();

  // Torso
  ctx.fillStyle = state.receiver.receivedAnim > 0 ? "#10b981" : "#3b82f6";
  ctx.beginPath();
  ctx.roundRect(-9, -6, 18, 14, 4);
  ctx.fill();

  // Arms (waving when waiting for food)
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-9, -3);
  ctx.lineTo(-16, -6 - armWave * 0.4);
  ctx.moveTo(9, -3);
  ctx.lineTo(16, -6 + armWave * 0.4);
  ctx.stroke();

  // Head
  ctx.fillStyle = "#fcd34d";
  ctx.beginPath();
  ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 10px sans-serif";
  ctx.fillText(state.receiver.receivedAnim > 0 ? "THANKS!" : "RECEIVER", 0, -26);
  ctx.restore();

  // 3. OPPOSITE ROAD BIKES (Characters riding oncoming bikes)
  state.traffic.forEach((b) => {
    const wheelSpin = Math.sin(state.animTime * 25 + b.y) * 2;
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);

    // Bike body
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.roundRect(-11, -22, 22, 44, 7);
    ctx.fill();

    // Headlight beam
    ctx.fillStyle = "rgba(254, 240, 138, 0.16)";
    ctx.beginPath();
    ctx.moveTo(-8, 22);
    ctx.lineTo(8, 22);
    ctx.lineTo(16, 48);
    ctx.lineTo(-16, 48);
    ctx.closePath();
    ctx.fill();

    // Oncoming rider helmet
    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.arc(0, -4 + wheelSpin * 0.3, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  // 4. PLAYER DELIVERY BOY ON BIKE (Controlled by gamer)
  const r = state.rider;
  const speedMag = Math.hypot(r.vx, r.vy);
  const engineVib = speedMag > 5 ? Math.sin(state.animTime * 45) * 1.2 : 0;

  ctx.save();
  ctx.translate(r.x + r.w / 2 + engineVib, r.y + r.h / 2);
  ctx.rotate(r.angle);

  // Front headlight cone
  ctx.fillStyle = "rgba(253, 224, 71, 0.18)";
  ctx.beginPath();
  ctx.moveTo(-7, -26);
  ctx.lineTo(7, -26);
  ctx.lineTo(18, -68);
  ctx.lineTo(-18, -68);
  ctx.closePath();
  ctx.fill();

  // Bike frame
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.roundRect(-11, -24, 22, 48, 8);
  ctx.fill();

  // Delivery bag on back when holding food
  if (state.hasFood) {
    ctx.fillStyle = "#10b981";
    ctx.strokeStyle = "#ecfdf5";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-10, 6, 20, 14, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Delivery boy shoulders & helmet
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.roundRect(-9, -11, 18, 12, 4);
  ctx.fill();

  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(0, -6, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#09090b";
  ctx.font = "bold 8px sans-serif";
  ctx.fillText("YOU", 0, -3.5);

  ctx.restore();

  if (state.deliveryFlash > 0) {
    ctx.fillStyle = `rgba(16, 185, 129, ${state.deliveryFlash * 0.25})`;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawMiniMap(cfg) {
  const mw = minimapCanvas.width;
  const mh = minimapCanvas.height;
  const sx = mw / gameCanvas.width;
  const sy = mh / gameCanvas.height;

  mapCtx.clearRect(0, 0, mw, mh);

  // Realistic city blocks
  mapCtx.fillStyle = "#18181b";
  mapCtx.fillRect(0, 0, mw, mh);

  mapCtx.fillStyle = "#27272a";
  mapCtx.fillRect(8, 10, 76, 110);
  mapCtx.fillRect(8, 142, 76, 118);
  mapCtx.fillRect(mw - 84, 10, 76, 110);
  mapCtx.fillRect(mw - 84, 142, 76, 118);

  // Cross street
  mapCtx.fillStyle = "#3f3f46";
  mapCtx.fillRect(0, mh * 0.48, mw, 14);

  // Main corridor road
  mapCtx.fillStyle = "#52525b";
  mapCtx.fillRect(220 * sx, 0, 320 * sx, mh);

  // Food Shop marker
  mapCtx.fillStyle = "#22d3ee";
  mapCtx.beginPath();
  mapCtx.arc(
    (state.foodShop.x + state.foodShop.w / 2) * sx,
    (state.foodShop.y + state.foodShop.h / 2) * sy,
    5,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  // Food Receiver marker
  mapCtx.fillStyle = "#34d399";
  mapCtx.beginPath();
  mapCtx.arc(
    (state.receiver.x + state.receiver.w / 2) * sx,
    (state.receiver.y + state.receiver.h / 2) * sy,
    5.5,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  // Opposite traffic bikes
  mapCtx.fillStyle = "#f43f5e";
  state.traffic.forEach((b) => {
    mapCtx.beginPath();
    mapCtx.arc((b.x + b.w / 2) * sx, (b.y + b.h / 2) * sy, 3.2, 0, Math.PI * 2);
    mapCtx.fill();
  });

  // Delivery boy + bike
  mapCtx.fillStyle = "#fbbf24";
  mapCtx.beginPath();
  mapCtx.arc(
    (state.rider.x + state.rider.w / 2) * sx,
    (state.rider.y + state.rider.h / 2) * sy,
    5.5,
    0,
    Math.PI * 2
  );
  mapCtx.fill();

  // Sector label
  mapCtx.fillStyle = "#a1a1aa";
  mapCtx.font = "bold 9px monospace";
  mapCtx.fillText(cfg.sectorCode, 14, mh - 10);
}