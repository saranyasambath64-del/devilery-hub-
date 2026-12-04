/**
 * Food Dash Rider - 2D Delivery Bike Game
 * Login -> Level-by-Level Progression -> Bike Controls -> Side Location Mini-Map -> Door Delivery Timer + Music
 */

const LEVELS = [
  { level: 1, name: "Level 1: Corner Cafe", zone: "North Street", timeLimit: 30, ordersNeeded: 1, trafficSpeed: 2.6, spawnDelay: 1500, reward: 150, doorSide: "right" },
  { level: 2, name: "Level 2: Market Lane", zone: "Bazaar Road", timeLimit: 32, ordersNeeded: 2, trafficSpeed: 3.0, spawnDelay: 1350, reward: 220, doorSide: "left" },
  { level: 3, name: "Level 3: School Avenue", zone: "Campus Block", timeLimit: 34, ordersNeeded: 2, trafficSpeed: 3.4, spawnDelay: 1200, reward: 300, doorSide: "right" },
  { level: 4, name: "Level 4: Park Residency", zone: "Green Enclave", timeLimit: 36, ordersNeeded: 3, trafficSpeed: 3.8, spawnDelay: 1100, reward: 380, doorSide: "left" },
  { level: 5, name: "Level 5: City Signal", zone: "Main Junction", timeLimit: 38, ordersNeeded: 3, trafficSpeed: 4.2, spawnDelay: 980, reward: 460, doorSide: "right" }
];

const state = {
  loggedInUser: null,
  unlockedLevel: 1,
  currentLevelIndex: 0,
  ordersDelivered: 0,
  coins: 0,
  timeLeft: 30,
  musicOn: true,
  running: false,
  keys: {},
  traffic: [],
  lastTrafficSpawn: 0,
  lastFrameTime: 0,
  timerAccumulator: 0,
  bike: {
    x: 380,
    y: 420,
    w: 38,
    h: 56,
    speed: 250
  },
  door: {
    x: 560,
    y: 75,
    w: 84,
    h: 44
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
const levelsList = document.getElementById("levels-list");
const logoutBtn = document.getElementById("logout-btn");
const hubMusicBtn = document.getElementById("hub-music-btn");

const gameScreen = document.getElementById("game-screen");
const backLevelsBtn = document.getElementById("back-levels-btn");
const restartLevelBtn = document.getElementById("restart-level-btn");
const gameMusicBtn = document.getElementById("game-music-btn");

const hudLevelTitle = document.getElementById("hud-level-title");
const hudOrderInfo = document.getElementById("hud-order-info");
const hudTimer = document.getElementById("hud-timer");
const hudOrders = document.getElementById("hud-orders");
const hudCoins = document.getElementById("hud-coins");
const mapZoneLabel = document.getElementById("map-zone-label");

const roadCanvas = document.getElementById("road-canvas");
const roadCtx = roadCanvas.getContext("2d");

const minimapCanvas = document.getElementById("minimap-canvas");
const mapCtx = minimapCanvas.getContext("2d");

const resultModal = document.getElementById("result-modal");
const resultIcon = document.getElementById("result-icon");
const resultTitle = document.getElementById("result-title");
const resultMsg = document.getElementById("result-msg");
const resultLevelsBtn = document.getElementById("result-levels-btn");
const resultActionBtn = document.getElementById("result-action-btn");

// Tone.js Music & SFX
let sfxSynth = null;
let bgPart = null;
let audioReady = false;

async function setupAudio() {
  if (audioReady) return;
  try {
    await Tone.start();
    sfxSynth = new Tone.Synth().toDestination();

    const musicSynth = new Tone.PolySynth(Tone.Synth).toDestination();
    musicSynth.volume.value = -16;

    const notes = [
      { time: "0:0", note: "C4", dur: "8n" },
      { time: "0:1", note: "G4", dur: "8n" },
      { time: "0:2", note: "A4", dur: "8n" },
      { time: "0:3", note: "E4", dur: "8n" },
      { time: "1:0", note: "F4", dur: "8n" },
      { time: "1:1", note: "C5", dur: "8n" },
      { time: "1:2", note: "G4", dur: "8n" },
      { time: "1:3", note: "D4", dur: "8n" }
    ];

    bgPart = new Tone.Part((time, item) => {
      if (state.musicOn && state.loggedInUser) {
        musicSynth.triggerAttackRelease(item.note, item.dur, time);
      }
    }, notes);

    bgPart.loop = true;
    bgPart.loopEnd = "2m";
    Tone.Transport.bpm.value = 118;
    Tone.Transport.start();
    bgPart.start(0);
    audioReady = true;
  } catch (err) {
    // Ignore audio start errors before gesture
  }
}

function playSfx(kind) {
  if (!state.musicOn || !sfxSynth) return;
  try {
    if (kind === "deliver") sfxSynth.triggerAttackRelease("E5", "16n");
    if (kind === "crash") sfxSynth.triggerAttackRelease("A2", "8n");
    if (kind === "win") sfxSynth.triggerAttackRelease("G5", "8n");
  } catch (err) {}
}

function updateMusicButtons() {
  const label = state.musicOn ? "🎵 Music: ON" : "🔇 Music: OFF";
  hubMusicBtn.textContent = label;
  gameMusicBtn.textContent = label;
}

function toggleMusic() {
  setupAudio();
  state.musicOn = !state.musicOn;
  updateMusicButtons();
}

hubMusicBtn.addEventListener("click", toggleMusic);
gameMusicBtn.addEventListener("click", toggleMusic);

// Login Flow
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const u = usernameInput.value.trim();
  const p = passwordInput.value.trim();

  if (!u || p.length < 3) {
    loginError.textContent = "Please enter a username and a password (at least 3 characters).";
    loginError.classList.remove("hidden");
    return;
  }

  loginError.classList.add("hidden");
  state.loggedInUser = u;
  await setupAudio();
  showLevelSelect();
});

logoutBtn.addEventListener("click", () => {
  state.running = false;
  state.loggedInUser = null;
  levelScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
  passwordInput.value = "";
});

function showLevelSelect() {
  state.running = false;
  resultModal.classList.add("hidden");
  gameScreen.classList.add("hidden");
  gameScreen.classList.remove("flex");
  loginScreen.classList.add("hidden");
  levelScreen.classList.remove("hidden");

  riderGreeting.textContent = `Rider: ${state.loggedInUser} • Unlocked up to Level ${state.unlockedLevel}`;
  renderLevels();
}

function renderLevels() {
  levelsList.innerHTML = "";

  LEVELS.forEach((lvl, idx) => {
    const unlocked = lvl.level <= state.unlockedLevel;
    const card = document.createElement("div");

    card.className = unlocked
      ? "bg-slate-900 border-2 border-amber-500/50 hover:border-amber-400 rounded-2xl p-4 flex flex-col justify-between gap-3 transition"
      : "bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3 opacity-50";

    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between text-xs font-bold mb-1">
          <span class="text-amber-400">LEVEL ${lvl.level}</span>
          <span>${unlocked ? "🔓" : "🔒"}</span>
        </div>
        <div class="font-black text-sm text-white">${lvl.name}</div>
        <div class="text-xs text-slate-400 mt-1">📍 ${lvl.zone}</div>
      </div>
      <div class="text-xs text-slate-300 border-t border-slate-800 pt-2 flex justify-between">
        <span>⏱ ${lvl.timeLimit}s</span>
        <span>📦 ${lvl.ordersNeeded} Door</span>
        <span class="text-amber-400 font-bold">₹${lvl.reward}</span>
      </div>
    `;

    if (unlocked) {
      card.addEventListener("click", () => startLevel(idx));
    }

    levelsList.appendChild(card);
  });
}

// Start & Reset Level
function startLevel(index) {
  state.currentLevelIndex = index;
  const lvl = LEVELS[index];

  state.ordersDelivered = 0;
  state.timeLeft = lvl.timeLimit;
  state.traffic = [];
  state.lastTrafficSpawn = performance.now();
  state.lastFrameTime = performance.now();
  state.timerAccumulator = 0;
  state.running = true;

  placeDoorForOrder();
  resetBikePosition();

  levelScreen.classList.add("hidden");
  resultModal.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  gameScreen.classList.add("flex");

  updateHud();
  requestAnimationFrame(gameLoop);
}

function resetBikePosition() {
  state.bike.x = roadCanvas.width / 2 - state.bike.w / 2;
  state.bike.y = roadCanvas.height - 95;
}

function placeDoorForOrder() {
  const lvl = LEVELS[state.currentLevelIndex];
  const roadLeft = 210;
  const roadRight = 550;

  if (lvl.doorSide === "right") {
    state.door.x = roadRight + 22;
  } else {
    state.door.x = roadLeft - state.door.w - 22;
  }
  state.door.y = 70 + ((state.ordersDelivered * 95) % 210);
}

function updateHud() {
  const lvl = LEVELS[state.currentLevelIndex];
  hudLevelTitle.textContent = lvl.name;
  hudOrderInfo.textContent = `Zone: ${lvl.zone} • Deliver food before timer hits 0`;
  mapZoneLabel.textContent = lvl.zone;
  hudTimer.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;
  hudOrders.textContent = `${state.ordersDelivered} / ${lvl.ordersNeeded}`;
  hudCoins.textContent = `₹${state.coins}`;
}

backLevelsBtn.addEventListener("click", showLevelSelect);
restartLevelBtn.addEventListener("click", () => startLevel(state.currentLevelIndex));
resultLevelsBtn.addEventListener("click", showLevelSelect);

resultActionBtn.addEventListener("click", () => {
  const won = resultActionBtn.dataset.mode === "next";
  if (won) {
    const nextIdx = Math.min(LEVELS.length - 1, state.currentLevelIndex + 1);
    startLevel(nextIdx);
  } else {
    startLevel(state.currentLevelIndex);
  }
});

// Controls
window.addEventListener("keydown", (e) => {
  state.keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e) => {
  state.keys[e.key.toLowerCase()] = false;
});

function spawnOppositeBike() {
  const lvl = LEVELS[state.currentLevelIndex];
  const lanes = [255, 335, 415, 495];
  const laneX = lanes[Math.floor(Math.random() * lanes.length)];

  state.traffic.push({
    x: laneX - 18,
    y: -65,
    w: 36,
    h: 54,
    speed: lvl.trafficSpeed * 60 + Math.random() * 45
  });
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function openResultModal(won, title, msg) {
  state.running = false;
  resultModal.classList.remove("hidden");
  resultIcon.textContent = won ? "🎉" : "💥";
  resultTitle.textContent = title;
  resultMsg.textContent = msg;

  const hasNext = state.currentLevelIndex < LEVELS.length - 1;
  if (won && hasNext) {
    resultActionBtn.textContent = "Next Level ➔";
    resultActionBtn.dataset.mode = "next";
  } else {
    resultActionBtn.textContent = "Play Again";
    resultActionBtn.dataset.mode = "retry";
  }
}

function gameLoop(now) {
  if (!state.running) return;

  const dt = Math.min(0.05, (now - state.lastFrameTime) / 1000);
  state.lastFrameTime = now;

  const lvl = LEVELS[state.currentLevelIndex];

  // Countdown timer
  state.timeLeft -= dt;
  state.timerAccumulator += dt;
  if (state.timerAccumulator >= 0.2) {
    hudTimer.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;
    state.timerAccumulator = 0;
  }

  if (state.timeLeft <= 0) {
    playSfx("crash");
    openResultModal(false, "Time's Up!", "Delivery time over aagiduchu. Try faster next time!");
    return;
  }

  // Move player bike
  let vx = 0;
  let vy = 0;
  if (state.keys["arrowleft"] || state.keys["a"]) vx -= 1;
  if (state.keys["arrowright"] || state.keys["d"]) vx += 1;
  if (state.keys["arrowup"] || state.keys["w"]) vy -= 1;
  if (state.keys["arrowdown"] || state.keys["s"]) vy += 1;

  if (vx !== 0 && vy !== 0) {
    vx *= 0.7071;
    vy *= 0.7071;
  }

  state.bike.x += vx * state.bike.speed * dt;
  state.bike.y += vy * state.bike.speed * dt;

  // Keep inside play area (including side curb near door)
  state.bike.x = Math.max(95, Math.min(roadCanvas.width - 95 - state.bike.w, state.bike.x));
  state.bike.y = Math.max(24, Math.min(roadCanvas.height - 24 - state.bike.h, state.bike.y));

  // Spawn opposite traffic bikes
  if (now - state.lastTrafficSpawn >= lvl.spawnDelay) {
    spawnOppositeBike();
    state.lastTrafficSpawn = now;
  }

  // Move opposite bikes & check collision
  for (let i = state.traffic.length - 1; i >= 0; i--) {
    const enemy = state.traffic[i];
    enemy.y += enemy.speed * dt;

    if (rectsOverlap(state.bike, enemy)) {
      playSfx("crash");
      openResultModal(false, "Bike Crash!", "Opposite bike-la modhitinga! Careful-ah ride pannunga.");
      return;
    }

    if (enemy.y > roadCanvas.height + 80) {
      state.traffic.splice(i, 1);
    }
  }

  // Check Door Delivery
  const deliveryZone = {
    x: state.door.x - 16,
    y: state.door.y - 12,
    w: state.door.w + 32,
    h: state.door.h + 24
  };

  if (rectsOverlap(state.bike, deliveryZone)) {
    state.ordersDelivered++;
    state.coins += lvl.reward;
    playSfx("deliver");
    updateHud();

    if (state.ordersDelivered >= lvl.ordersNeeded) {
      playSfx("win");
      if (state.currentLevelIndex + 1 >= state.unlockedLevel && state.unlockedLevel < LEVELS.length) {
        state.unlockedLevel = state.currentLevelIndex + 1;
      }
      openResultModal(
        true,
        `${lvl.name} Complete!`,
        `All food orders delivered on time! Earned ₹${lvl.reward} coins.`
      );
      return;
    } else {
      placeDoorForOrder();
      resetBikePosition();
      updateHud();
    }
  }

  drawRoadScene();
  drawMiniMap();
  requestAnimationFrame(gameLoop);
}

function drawRoadScene() {
  const ctx = roadCtx;
  const w = roadCanvas.width;
  const h = roadCanvas.height;

  // Grass / Sidewalk background
  ctx.fillStyle = "#14532d";
  ctx.fillRect(0, 0, w, h);

  // Sidewalks
  ctx.fillStyle = "#334155";
  ctx.fillRect(90, 0, w - 180, h);

  // Main Road
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(210, 0, 340, h);

  // Road borders
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(210, 0, 5, h);
  ctx.fillRect(545, 0, 5, h);

  // Center dashed lane line
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 4;
  ctx.setLineDash([24, 20]);
  ctx.beginPath();
  ctx.moveTo(380, 0);
  ctx.lineTo(380, h);
  ctx.stroke();
  ctx.setLineDash([]);

  // Customer Door Target
  ctx.fillStyle = "#10b981";
  ctx.fillRect(state.door.x, state.door.y, state.door.w, state.door.h);
  ctx.strokeStyle = "#ecfdf5";
  ctx.lineWidth = 2;
  ctx.strokeRect(state.door.x, state.door.y, state.door.w, state.door.h);

  ctx.fillStyle = "#022c22";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DOOR 🍔", state.door.x + state.door.w / 2, state.door.y + state.door.h / 2 + 4);

  // Opposite Bikes (moving downward)
  state.traffic.forEach((enemy) => {
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.roundRect(enemy.x, enemy.y, enemy.w, enemy.h, 8);
    ctx.fill();

    ctx.fillStyle = "#ffe4e6";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("▼", enemy.x + enemy.w / 2, enemy.y + 18);
  });

  // Delivery Boy Bike (Player)
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.roundRect(state.bike.x, state.bike.y, state.bike.w, state.bike.h, 10);
  ctx.fill();

  ctx.strokeStyle = "#fef3c7";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("YOU", state.bike.x + state.bike.w / 2, state.bike.y + 32);
}

function drawMiniMap() {
  const ctx = mapCtx;
  const mw = minimapCanvas.width;
  const mh = minimapCanvas.height;
  const sx = mw / roadCanvas.width;
  const sy = mh / roadCanvas.height;

  ctx.clearRect(0, 0, mw, mh);
  ctx.fillStyle = "#090d16";
  ctx.fillRect(0, 0, mw, mh);

  // Mini road
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(210 * sx, 0, 340 * sx, mh);

  // Mini door
  ctx.fillStyle = "#10b981";
  ctx.fillRect(state.door.x * sx, state.door.y * sy, state.door.w * sx, state.door.h * sy);

  // Mini opposite bikes
  ctx.fillStyle = "#f43f5e";
  state.traffic.forEach((enemy) => {
    ctx.beginPath();
    ctx.arc((enemy.x + enemy.w / 2) * sx, (enemy.y + enemy.h / 2) * sy, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Mini player bike
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc((state.bike.x + state.bike.w / 2) * sx, (state.bike.y + state.bike.h / 2) * sy, 5.5, 0, Math.PI * 2);
  ctx.fill();
}
