"use strict";
/* Straßenimperium – fiktives Straßen-Handelsspiel (PWA, offline-fähig) */

// ---------- Daten ----------
const PRODUCTS = [
  { id: "hash",    name: "Hash",         base: 9,   color: "#8a5a2b", heat: 1, desc: "Klassiker, geht immer." },
  { id: "gruen",   name: "Grün",         base: 7,   color: "#4caf50", heat: 1, desc: "Günstig, schnell weg." },
  { id: "amnesia", name: "Amnesia Haze", base: 11,  color: "#9ccc65", heat: 1, desc: "Starkes Haze, beliebt." },
  { id: "kush",    name: "Kush",         base: 12,  color: "#2e7d32", heat: 1, desc: "Schwer und entspannt." },
  { id: "cali",    name: "Cali",         base: 24,  color: "#ab7be8", heat: 2, desc: "Import-Ware, teurer Name." },
  { id: "static",  name: "Static",       base: 38,  color: "#ffd54f", heat: 3, desc: "Static Room Qualität. Top-Preis!", hot: true },
  { id: "frozen",  name: "Fresh Frozen", base: 35,  color: "#81d4fa", heat: 3, desc: "Fresh Frozen, eiskalt und teuer.", hot: true },
  { id: "rosin",   name: "Rosin",        base: 42,  color: "#ffb74d", heat: 3, desc: "Für Kenner mit Budget." },
  { id: "speed",   name: "Speed",        base: 14,  color: "#e0e0e0", heat: 2, desc: "Party-Nächte zahlen gut." },
  { id: "mdma",    name: "MDMA",         base: 28,  color: "#f48fb1", heat: 3, desc: "Club-Ware, hohes Risiko." },
  { id: "koks",    name: "Kokain",       base: 82,  color: "#ffffff", heat: 5, desc: "Größtes Geld, größtes Risiko." }
];
const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

const SUPPLIERS = [
  { id: "gaertner", name: "Der Gärtner",   hood: "Hinterhof, Ostseite", rep: 0,  factor: 0.62, stock: ["gruen", "amnesia", "kush", "hash"], note: "Zuverlässig, faire Preise für Grünzeug." },
  { id: "marok",    name: "Marok",         hood: "Bahnhofsnähe",        rep: 0,  factor: 0.58, stock: ["hash", "gruen", "kush"], note: "Hash-Spezialist, manchmal schwankende Qualität." },
  { id: "caliplug", name: "Cali Plug",     hood: "Parkhaus, Ebene 3",   rep: 40, factor: 0.60, stock: ["cali", "amnesia", "kush"], note: "Import-Packs, nur für Leute mit Ruf." },
  { id: "staticlab",name: "Static Room",   hood: "Verstecktes Labor",   rep: 90, factor: 0.58, stock: ["static", "frozen", "rosin"], note: "Static, Fresh Frozen und Rosin aus erster Hand.", hot: true },
  { id: "party",    name: "Party-Lieferant", hood: "Club-Keller",       rep: 60, factor: 0.60, stock: ["speed", "mdma"], note: "Versorgt die Nacht. Diskret bleiben." },
  { id: "blanco",   name: "Blanco",        hood: "Treffpunkt wechselt", rep: 160, factor: 0.55, stock: ["koks", "mdma"], note: "Nur mit großem Ruf. Kein Smalltalk." },
  { id: "gross",    name: "Der Großhändler", hood: "Gewerbegebiet",     rep: 260, factor: 0.48, stock: PRODUCTS.map(p => p.id), note: "Alles, beste Kurse – für echte Player." }
];

const NPC_NAMES = ["Murat", "Kevin", "Deniz", "Lukas", "Emre", "Jonas", "Yusuf", "Marco", "Finn", "Omar",
  "Leon", "Serkan", "Tim", "Ali", "Niklas", "Baran", "David", "Can", "Paul", "Rami",
  "Lea", "Mia", "Sara", "Lena", "Aylin", "Emma", "Zeynep", "Julia", "Meryem", "Nina"];
const MOODS = [
  { id: "entspannt", label: "entspannt", pay: 1.0, quote: "Ey, hast du was Gutes für mich?" },
  { id: "gestresst", label: "gestresst", pay: 1.15, quote: "Bruder, ich brauch schnell was. Was hast du da?" },
  { id: "party", label: "auf Party", pay: 1.25, quote: "Heute Nacht wird groß! Zeig mal, was du hast." },
  { id: "vorsichtig", label: "vorsichtig", pay: 0.92, quote: "Psst… nicht so laut. Was kostet dein Zeug?" },
  { id: "kenner", label: "Kenner", pay: 1.3, quote: "Ich zahl gut, aber nur für Qualität. Static oder Frozen da?" },
  { id: "knapp", label: "knapp bei Kasse", pay: 0.85, quote: "Hab nicht viel Cash, aber irgendwas geht doch, oder?" }
];
const SKIN = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac", "#a0663a"];
const CLOTHES = ["#22252f", "#5b2333", "#1d3557", "#2d6a4f", "#6d597a", "#9c6644", "#343a40", "#7f1d1d", "#155e75", "#3f3d56", "#854d0e", "#581c87"];
const PANTS = ["#1f2430", "#2b3a55", "#3a3a3a", "#4a3728", "#22223b", "#5c6770"];
const HAIR = ["#14100c", "#2b1d12", "#4a2f18", "#7a5230", "#b08954", "#d9c39a", "#3a3a3a"];

// ---------- Spielstand ----------
const SAVE_KEY = "strassenimperium-save-v1";
function freshState() {
  const prices = {}, trend = {};
  for (const p of PRODUCTS) { prices[p.id] = p.base; trend[p.id] = 0; }
  return {
    cash: 600, day: 1, rep: 0, heat: 0, debt: 0,
    inventory: {}, prices, trend,
    capacity: 100, upgrades: { lookout: false, runner: false, car: false },
    sales: 0, earned: 0, log: ["Tag 1: Du startest mit 600 €. Kauf was ein und verkauf es auf der Straße."]
  };
}
let S = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    const base = freshState();
    return Object.assign(base, parsed, {
      prices: Object.assign(base.prices, parsed.prices || {}),
      trend: Object.assign(base.trend, parsed.trend || {}),
      upgrades: Object.assign(base.upgrades, parsed.upgrades || {}),
      inventory: parsed.inventory || {}
    });
  } catch (e) { return freshState(); }
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }

// ---------- Helfer ----------
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString("de-DE") + " €";
const fmtG = n => (Math.round(n * 10) / 10).toLocaleString("de-DE") + " g";
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function bagUsed() { return Object.values(S.inventory).reduce((a, b) => a + b, 0); }
function rankName() {
  if (S.rep >= 400) return "Pate";
  if (S.rep >= 260) return "Großdealer";
  if (S.rep >= 160) return "Straßenboss";
  if (S.rep >= 90) return "Plug";
  if (S.rep >= 40) return "Dealer";
  if (S.rep >= 10) return "Läufer+";
  return "Läufer";
}
function log(msg) {
  S.log.unshift("Tag " + S.day + ": " + msg);
  S.log = S.log.slice(0, 40);
}
let toastTimer = null;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 3200);
}
function updateHUD() {
  $("stat-cash").textContent = fmt(S.cash);
  $("stat-rep").textContent = S.rep;
  const heat = Math.round(S.heat);
  $("stat-heat").textContent = heat + "%";
  $("stat-heat").classList.toggle("hot", heat >= 60);
  $("heatfill").style.width = clamp(heat, 0, 100) + "%";
  $("stat-bag").textContent = fmtG(bagUsed()) + "/" + S.capacity + " g";
  $("hud-day").textContent = "Tag " + S.day + " · Nacht · " + rankName() + (S.debt > 0 ? " · Schulden " + fmt(S.debt) : "");
}

// ---------- Welt ----------
const WORLD_W = 2600;
const canvas = $("game");
const ctx = canvas.getContext("2d");
let viewW = 0, viewH = 0, dpr = 1;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = window.innerWidth; viewH = window.innerHeight;
  canvas.width = viewW * dpr; canvas.height = viewH * dpr;
}
window.addEventListener("resize", resize);
resize();

// Boden-Linien relativ zur Höhe
function groundY() { return viewH * 0.78; }        // Gehweg-Linie
function walkTop() { return viewH * 0.60; }
function walkBottom() { return viewH * 0.90; }

const player = { x: 500, y: 0, vx: 0, vy: 0, dir: 1, walkPhase: 0, moving: false,
  skin: "#c68642", clothes: "#14161f", pants: "#1f2430", hair: "#14100c", cap: "#ffc21c", style: "cap" };
player.y = 0; // wird relativ gesetzt (0 = groundY)

let npcs = [];
function makeNPC(x) {
  const mood = pick(MOODS);
  // Kenner wollen Static/Frozen/Rosin, Party Speed/MDMA, sonst gemischt
  let want;
  if (mood.id === "kenner") want = pick(["static", "frozen", "rosin", "cali"]);
  else if (mood.id === "party") want = pick(["speed", "mdma", "koks", "cali", "static"]);
  else if (mood.id === "knapp") want = pick(["gruen", "hash", "amnesia"]);
  else want = pick(PRODUCTS).id;
  const rich = mood.id === "kenner" || mood.id === "party";
  return {
    id: Math.random().toString(36).slice(2),
    name: pick(NPC_NAMES), mood, want,
    budget: Math.round(rand(rich ? 120 : 35, rich ? 520 : 190)),
    x: x !== undefined ? x : rand(120, WORLD_W - 120),
    yOff: rand(-46, 46), dir: Math.random() < 0.5 ? -1 : 1,
    speed: rand(14, 42), walkPhase: rand(0, 6), state: "walk", stateT: rand(2, 9),
    skin: pick(SKIN), clothes: pick(CLOTHES), pants: pick(PANTS), hair: pick(HAIR),
    style: pick(["cap", "hood", "hair", "hair", "beanie"]), cap: pick(CLOTHES),
    scale: rand(0.94, 1.06), served: false
  };
}
function spawnNPCs() {
  npcs = [];
  for (let i = 0; i < 16; i++) npcs.push(makeNPC(140 + i * (WORLD_W - 280) / 15 + rand(-50, 50)));
}
spawnNPCs();

// Gebäude & Deko (fest generiert)
const buildings = [];
(function () {
  let x = -60;
  const tones = ["#171b2e", "#1c2138", "#141828", "#201a30", "#182030"];
  while (x < WORLD_W + 200) {
    const w = randi(150, 280), h = randi(190, 360);
    const windows = [];
    for (let wy = 26; wy < h - 50; wy += 34)
      for (let wx = 16; wx < w - 24; wx += 32)
        if (Math.random() < 0.42) windows.push({ x: wx, y: wy, warm: Math.random() < 0.75 });
    buildings.push({ x, w, h, tone: pick(tones), windows,
      sign: Math.random() < 0.4 ? pick(["BAR", "KIOSK", "CLUB 7", "DÖNER", "HOTEL", "24H", "BARBER", "CASINO"]) : null,
      signColor: pick(["#ff4d8d", "#57c7ff", "#ffc21c", "#7be495", "#c792ff"]) });
    x += w + randi(6, 26);
  }
})();
const lamps = [];
for (let x = 180; x < WORLD_W; x += 320) lamps.push(x + rand(-30, 30));
const parkedCars = [];
for (let x = 260; x < WORLD_W - 160; x += randi(420, 700))
  parkedCars.push({ x, color: pick(["#2b3a55", "#5b2333", "#343a40", "#155e75", "#6d597a", "#7f1d1d", "#c0c4cc"]) });

// Polizei-Auto fährt bei hoher Heat vorbei
const police = { active: false, x: -300, dir: 1, cooldown: 20 };

// ---------- Zeichnen ----------
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCharacter(c, sx, sy, isPlayer) {
  const s = (c.scale || 1) * clamp(viewH / 760, 0.78, 1.15);
  const moving = c.moving !== undefined ? c.moving : c.state === "walk";
  const phase = c.walkPhase;
  const bob = moving ? Math.abs(Math.sin(phase)) * 3 : Math.sin(performance.now() / 700 + sx) * 0.8;
  const legSwing = moving ? Math.sin(phase) * 11 : 0;
  const armSwing = moving ? Math.sin(phase) * 8 : 0;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(c.dir * s, s);
  // Schatten
  ctx.fillStyle = "rgba(0,0,0,.45)";
  ctx.beginPath(); ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -bob);
  // Beine
  ctx.strokeStyle = c.pants; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(legSwing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(-legSwing, -4); ctx.stroke();
  // Schuhe
  ctx.fillStyle = "#e8e8ec";
  ctx.beginPath(); ctx.ellipse(legSwing + 3, -3, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-legSwing + 3, -3, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  // Hinterer Arm
  ctx.strokeStyle = c.clothes; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(-armSwing - 2, -44); ctx.stroke();
  // Oberkörper (Hoodie/Jacke)
  ctx.fillStyle = c.clothes;
  roundRect(-13, -82, 26, 48, 9); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.10)";
  roundRect(-13, -82, 26, 12, 9); ctx.fill();
  if (isPlayer) { // goldene Kette
    ctx.strokeStyle = "#ffc21c"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(2, -76, 8, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = "#ffc21c"; ctx.beginPath(); ctx.arc(2, -66, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Vorderer Arm
  ctx.strokeStyle = c.clothes; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(2, -72); ctx.lineTo(armSwing + 4, -44); ctx.stroke();
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.arc(armSwing + 4, -42, 4.2, 0, Math.PI * 2); ctx.fill();
  // Kopf
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.arc(2, -94, 12.5, 0, Math.PI * 2); ctx.fill();
  // Bart
  ctx.fillStyle = "rgba(20,14,8,.85)";
  ctx.beginPath(); ctx.arc(5, -88, 8.5, 0.15, Math.PI * 0.95); ctx.fill();
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.arc(6, -93, 6.5, 0, Math.PI * 2); ctx.fill();
  // Auge
  ctx.fillStyle = "#14100c";
  ctx.beginPath(); ctx.arc(9.5, -95, 1.7, 0, Math.PI * 2); ctx.fill();
  // Frisur / Cap / Hood / Beanie
  if (c.style === "cap") {
    ctx.fillStyle = c.cap;
    ctx.beginPath(); ctx.arc(1, -99, 13, Math.PI, 0); ctx.fill();
    roundRect(6, -101, 17, 4.5, 2); ctx.fill();
  } else if (c.style === "hood") {
    ctx.strokeStyle = c.clothes; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, -95, 14.5, Math.PI * 0.75, Math.PI * 2.05); ctx.stroke();
  } else if (c.style === "beanie") {
    ctx.fillStyle = c.cap;
    ctx.beginPath(); ctx.arc(1, -98, 13.5, Math.PI, 0); ctx.fill();
    roundRect(-13, -100, 28, 6, 3); ctx.fill();
  } else {
    ctx.fillStyle = c.hair;
    ctx.beginPath(); ctx.arc(0, -98, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    roundRect(-13, -104, 26, 9, 4); ctx.fill();
  }
  ctx.restore();
}

function drawCar(sx, sy, color, policeCar, t) {
  ctx.save(); ctx.translate(sx, sy);
  ctx.fillStyle = "rgba(0,0,0,.5)";
  ctx.beginPath(); ctx.ellipse(0, 4, 78, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = policeCar ? "#e8eaf0" : color;
  roundRect(-78, -34, 156, 30, 10); ctx.fill();
  roundRect(-46, -56, 92, 28, 12); ctx.fill();
  ctx.fillStyle = "#10182c";
  roundRect(-38, -52, 34, 20, 6); ctx.fill();
  roundRect(4, -52, 34, 20, 6); ctx.fill();
  if (policeCar) {
    ctx.fillStyle = "#1d3557"; ctx.fillRect(-78, -24, 156, 12);
    ctx.fillStyle = "#fff"; ctx.font = "900 11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("POLIZEI", 0, -14);
    const blink = Math.floor(t / 180) % 2 === 0;
    ctx.fillStyle = blink ? "#3b82f6" : "#1e3a8a";
    roundRect(-22, -66, 44, 10, 4); ctx.fill();
    if (blink) {
      const g = ctx.createRadialGradient(0, -60, 4, 0, -60, 130);
      g.addColorStop(0, "rgba(59,130,246,.5)"); g.addColorStop(1, "rgba(59,130,246,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -60, 130, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = "rgba(255,240,180,.9)";
    ctx.beginPath(); ctx.ellipse(76, -20, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,80,80,.9)";
    ctx.beginPath(); ctx.ellipse(-76, -20, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#0c0e14";
  for (const wx of [-50, 50]) { ctx.beginPath(); ctx.arc(wx, -4, 14, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#9aa3b8";
  for (const wx of [-50, 50]) { ctx.beginPath(); ctx.arc(wx, -4, 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function drawScene(t) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const camX = clamp(player.x - viewW / 2, 0, Math.max(0, WORLD_W - viewW));
  // Himmel
  const sky = ctx.createLinearGradient(0, 0, 0, viewH);
  sky.addColorStop(0, "#070a1c"); sky.addColorStop(0.55, "#141a3a"); sky.addColorStop(0.78, "#2a2148");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, viewW, viewH);
  // Mond + Sterne
  ctx.fillStyle = "#f5f0d8";
  ctx.beginPath(); ctx.arc(viewW - 84, 96, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#141a3a";
  ctx.beginPath(); ctx.arc(viewW - 94, 88, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (let i = 0; i < 70; i++) {
    const sx = ((i * 173.3) % viewW), sy = ((i * 97.7) % (viewH * 0.42));
    ctx.fillRect(sx, sy, 1.6, 1.6);
  }
  const gy = groundY();
  // Gebäude
  for (const b of buildings) {
    const sx = b.x - camX * 0.92;
    if (sx + b.w < -40 || sx > viewW + 40) continue;
    ctx.fillStyle = b.tone;
    ctx.fillRect(sx, gy - b.h, b.w, b.h);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.fillRect(sx, gy - b.h, b.w, 6);
    for (const w of b.windows) {
      ctx.fillStyle = w.warm ? "rgba(255,205,110,.92)" : "rgba(160,210,255,.85)";
      ctx.fillRect(sx + w.x, gy - b.h + w.y, 15, 20);
    }
    if (b.sign) {
      ctx.save();
      ctx.shadowColor = b.signColor; ctx.shadowBlur = 16;
      ctx.fillStyle = b.signColor;
      ctx.font = "900 17px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(b.sign, sx + b.w / 2, gy - b.h + 34);
      ctx.restore();
    }
    // Eingang
    ctx.fillStyle = "#0a0d18";
    ctx.fillRect(sx + b.w / 2 - 17, gy - 52, 34, 52);
    ctx.fillStyle = "rgba(255,205,110,.25)";
    ctx.fillRect(sx + b.w / 2 - 17, gy - 52, 34, 4);
  }
  // Gehweg
  ctx.fillStyle = "#232838"; ctx.fillRect(0, gy, viewW, viewH * 0.13);
  ctx.fillStyle = "rgba(255,255,255,.06)";
  for (let x = -(camX % 90); x < viewW; x += 90) ctx.fillRect(x, gy, 2, viewH * 0.13);
  ctx.fillStyle = "#39415c"; ctx.fillRect(0, gy, viewW, 5);
  // Straße
  const roadY = gy + viewH * 0.13;
  ctx.fillStyle = "#141722"; ctx.fillRect(0, roadY, viewW, viewH - roadY);
  ctx.fillStyle = "rgba(255,220,120,.75)";
  for (let x = -(camX % 110); x < viewW; x += 110) ctx.fillRect(x, roadY + (viewH - roadY) * 0.42, 52, 5);
  // Laternen
  for (const lx of lamps) {
    const sx = lx - camX;
    if (sx < -160 || sx > viewW + 160) continue;
    const g = ctx.createRadialGradient(sx, gy - 150, 6, sx, gy - 150, 150);
    g.addColorStop(0, "rgba(255,205,110,.34)"); g.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, gy - 150, 150, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#39415c"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx, gy - 148); ctx.lineTo(sx + 22, gy - 148); ctx.stroke();
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(sx + 26, gy - 146, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Geparkte Autos (hinter den Personen)
  for (const car of parkedCars) {
    const sx = car.x - camX;
    if (sx < -180 || sx > viewW + 180) continue;
    drawCar(sx, roadY + 26, car.color, false, t);
  }
  // Personen nach Tiefe sortiert
  const actors = npcs.map(n => ({ c: n, x: n.x, y: gy + 34 + n.yOff, npc: n }));
  actors.push({ c: player, x: player.x, y: gy + 34 + player.y, npc: null });
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) {
    const sx = a.x - camX;
    if (sx < -90 || sx > viewW + 90) continue;
    drawCharacter(a.c, sx, a.y, !a.npc);
    if (a.npc && !a.npc.served) {
      // Namensschild + Wunsch
      const label = a.npc.name;
      ctx.font = "700 12px sans-serif"; ctx.textAlign = "center";
      const w = ctx.measureText(label).width + 16;
      ctx.fillStyle = "rgba(8,11,24,.78)";
      roundRect(sx - w / 2, a.y - 138, w, 20, 10); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(label, sx, a.y - 124);
      const prod = PRODUCT_BY_ID[a.npc.want];
      ctx.fillStyle = prod.color;
      ctx.beginPath(); ctx.arc(sx, a.y - 146, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 1.5; ctx.stroke();
    }
    if (!a.npc) {
      ctx.fillStyle = "#ffc21c"; ctx.font = "900 11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("▼ DU", sx, a.y - 132);
    }
  }
  // Polizei fährt vorne vorbei
  if (police.active) drawCar(police.x - camX, roadY + (viewH - roadY) * 0.62, "#fff", true, t);
  // Vignette
  const vg = ctx.createRadialGradient(viewW / 2, viewH / 2, viewH * 0.45, viewW / 2, viewH / 2, viewH);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.42)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, viewW, viewH);
  return camX;
}

// ---------- Steuerung ----------
const input = { x: 0, y: 0 };
const keys = {};
window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "e") tryInteract();
  if (e.key === "Escape") { closePanel(); closeSell(); }
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) e.preventDefault();
});
window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

const joy = $("joystick"), stick = $("stick");
let joyId = null;
function joyMove(e) {
  const r = joy.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const max = r.width / 2 - 8;
  const len = Math.hypot(dx, dy);
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  stick.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))";
  input.x = dx / max; input.y = dy / max;
  if (Math.hypot(input.x, input.y) < 0.14) { input.x = 0; input.y = 0; }
}
function joyEnd() {
  joyId = null; input.x = 0; input.y = 0;
  stick.style.transform = "translate(-50%, -50%)";
}
joy.addEventListener("pointerdown", e => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyMove(e); });
joy.addEventListener("pointermove", e => { if (e.pointerId === joyId) joyMove(e); });
joy.addEventListener("pointerup", joyEnd);
joy.addEventListener("pointercancel", joyEnd);

let started = false;
let nearestNPC = null;
function findNearest() {
  let best = null, bestD = 95;
  for (const n of npcs) {
    if (n.served) continue;
    const d = Math.hypot(n.x - player.x, (n.yOff - player.y) * 1.6);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

let lastT = performance.now();
let priceTick = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - lastT) / 1000);
  lastT = t;
  if (started) update(dt, t);
  drawScene(t);
}
requestAnimationFrame(loop);

function update(dt, t) {
  // Bewegung
  let mx = input.x, my = input.y;
  if (keys["a"] || keys["arrowleft"]) mx -= 1;
  if (keys["d"] || keys["arrowright"]) mx += 1;
  if (keys["w"] || keys["arrowup"]) my -= 1;
  if (keys["s"] || keys["arrowdown"]) my += 1;
  const len = Math.hypot(mx, my);
  const speed = S.upgrades.car ? 330 : 245;
  player.moving = len > 0.12 && $("sellbox").classList.contains("hidden");
  if (player.moving) {
    player.x = clamp(player.x + mx / Math.max(1, len) * speed * dt, 60, WORLD_W - 60);
    player.y = clamp(player.y + my / Math.max(1, len) * speed * 0.55 * dt, -58, 58);
    if (Math.abs(mx) > 0.1) player.dir = mx > 0 ? 1 : -1;
    player.walkPhase += dt * 11;
  }
  // NPCs
  for (const n of npcs) {
    if (n.served) { // zufriedene Kunden gehen weg
      n.x += n.dir * 70 * dt; n.walkPhase += dt * 10; n.state = "walk";
      if (n.x < -80 || n.x > WORLD_W + 80) Object.assign(n, makeNPC(n.dir > 0 ? 80 : WORLD_W - 80));
      continue;
    }
    n.stateT -= dt;
    if (n.stateT <= 0) {
      n.state = Math.random() < 0.62 ? "walk" : "idle";
      if (Math.random() < 0.4) n.dir *= -1;
      n.stateT = rand(2.5, 8);
    }
    if (n.state === "walk") {
      n.x += n.dir * n.speed * dt;
      n.walkPhase += dt * 8;
      if (n.x < 70) { n.x = 70; n.dir = 1; }
      if (n.x > WORLD_W - 70) { n.x = WORLD_W - 70; n.dir = -1; }
    }
    // Blick zum Spieler, wenn nah
    if (Math.abs(n.x - player.x) < 130) n.dir = player.x >= n.x ? 1 : -1;
  }
  // Heat kühlt langsam ab
  if (S.heat > 0) S.heat = Math.max(0, S.heat - dt * (S.upgrades.lookout ? 0.55 : 0.32));
  // Polizei bei hoher Heat
  police.cooldown -= dt;
  if (!police.active && S.heat >= 55 && police.cooldown <= 0) {
    police.active = true;
    police.dir = Math.random() < 0.5 ? 1 : -1;
    police.x = police.dir > 0 ? player.x - viewW : player.x + viewW;
    toast("Polizei in der Nähe! Bleib cool, keine Deals jetzt.");
  }
  if (police.active) {
    police.x += police.dir * 430 * dt;
    if (Math.abs(police.x - player.x) < 60 && bagUsed() > 0 && Math.random() < dt * 0.55) {
      // Kontrolle: Teil der Ware + Strafe
      const seized = Math.ceil(bagUsed() * rand(0.25, 0.5));
      let left = seized;
      for (const id of Object.keys(S.inventory)) {
        const take = Math.min(S.inventory[id], left);
        S.inventory[id] -= take; left -= take;
        if (S.inventory[id] <= 0) delete S.inventory[id];
        if (left <= 0) break;
      }
      const fine = Math.min(S.cash, randi(80, 260));
      S.cash -= fine;
      S.heat = Math.max(10, S.heat - 45);
      log("Polizeikontrolle! " + seized + " g beschlagnahmt, " + fmt(fine) + " Strafe.");
      toast("Kontrolle! " + seized + " g weg, " + fmt(fine) + " Strafe. Heat sinkt.");
      police.active = false; police.cooldown = 45;
      save(); updateHUD();
    }
    if (police.x < -350 || police.x > WORLD_W + 350) { police.active = false; police.cooldown = rand(25, 50); }
  }
  // Kurse bewegen sich leicht
  priceTick += dt;
  if (priceTick > 6) {
    priceTick = 0;
    for (const p of PRODUCTS) {
      const drift = rand(-0.035, 0.035);
      S.prices[p.id] = clamp(S.prices[p.id] * (1 + drift), p.base * 0.45, p.base * 2.4);
      S.trend[p.id] = drift;
    }
    if (currentTab === "market") renderPanel();
    save();
  }
  // Nächster Kunde / Prompt
  nearestNPC = findNearest();
  const prompt = $("prompt"), btn = $("btn-interact");
  if (nearestNPC && $("sellbox").classList.contains("hidden")) {
    const prod = PRODUCT_BY_ID[nearestNPC.want];
    prompt.textContent = nearestNPC.name + " · " + nearestNPC.mood.label + " · sucht " + prod.name + " · Budget " + fmt(nearestNPC.budget);
    prompt.classList.remove("hidden");
    btn.disabled = false;
    btn.textContent = "ANSPRECHEN";
  } else {
    prompt.classList.add("hidden");
    btn.disabled = true;
    btn.textContent = bagUsed() > 0 ? "KUNDE SUCHEN" : "WARE KAUFEN";
  }
  updateHUD();
}
$("btn-interact").addEventListener("click", tryInteract);
function tryInteract() {
  if (!started) return;
  if (bagUsed() <= 0) { toast("Rucksack leer! Kauf erst was bei den Lieferanten."); openPanel("suppliers"); return; }
  if (nearestNPC) openSell(nearestNPC);
  else toast("Lauf zu einer Person mit Namensschild.");
}

// ---------- Verkaufen ----------
let sellNPC = null, sellProduct = null, sellQty = 1;
function offerPrice(npc, productId) {
  const prod = PRODUCT_BY_ID[productId];
  let factor = npc.mood.pay;
  if (productId === npc.want) factor *= 1.12;              // genau das Gesuchte
  else if (prod.hot && npc.mood.id === "kenner") factor *= 1.05;
  else factor *= 0.88;                                     // Ersatzware
  return S.prices[productId] * factor;
}
function openSell(npc) {
  sellNPC = npc;
  sellProduct = S.inventory[npc.want] > 0 ? npc.want : Object.keys(S.inventory)[0];
  sellQty = 1;
  $("sell-name").textContent = npc.name;
  $("sell-meta").textContent = "Stimmung: " + npc.mood.label + " · Budget: " + fmt(npc.budget) +
    " · sucht: " + PRODUCT_BY_ID[npc.want].name;
  $("sell-quote").textContent = "„" + npc.mood.quote + "“";
  $("sellbox").classList.remove("hidden");
  closePanel();
  renderSell();
}
function closeSell() { $("sellbox").classList.add("hidden"); sellNPC = null; }
$("sell-close").addEventListener("click", closeSell);

function renderSell() {
  if (!sellNPC) return;
  const wrap = $("sell-products");
  wrap.innerHTML = "";
  const ids = Object.keys(S.inventory).filter(id => S.inventory[id] > 0);
  if (!ids.length) {
    wrap.innerHTML = '<p class="muted" style="padding:4px">Rucksack leer. Kauf erst Ware ein.</p>';
  }
  for (const id of ids) {
    const p = PRODUCT_BY_ID[id];
    const price = offerPrice(sellNPC, id);
    const btn = document.createElement("button");
    btn.className = "row" + (id === sellProduct ? " selected" : "");
    btn.innerHTML =
      '<span class="dot" style="background:' + p.color + '"></span>' +
      '<span class="row-main"><span class="row-name">' + p.name +
      (p.hot ? '<span class="badge">TOP</span>' : "") +
      (id === sellNPC.want ? '<span class="badge blue">GESUCHT</span>' : "") +
      '</span><span class="row-sub">Du hast ' + fmtG(S.inventory[id]) + " · Kurs " + fmt(S.prices[id]) + "/g</span></span>" +
      '<span class="row-price">' + fmt(price) + '<span class="row-sub"> /g</span></span>';
    btn.addEventListener("click", () => { sellProduct = id; sellQty = 1; renderSell(); });
    wrap.appendChild(btn);
  }
  updateSellTotal();
}
function maxSellQty() {
  if (!sellNPC || !sellProduct) return 0;
  const price = offerPrice(sellNPC, sellProduct);
  return Math.max(0, Math.min(S.inventory[sellProduct] || 0, Math.floor(sellNPC.budget / price)));
}
function updateSellTotal() {
  const max = maxSellQty();
  sellQty = clamp(sellQty, max > 0 ? 1 : 0, Math.max(max, 0));
  $("qty-display").textContent = sellQty + " g";
  const total = sellProduct ? offerPrice(sellNPC, sellProduct) * sellQty : 0;
  $("sell-total").innerHTML = max > 0
    ? "Du bekommst <strong>" + fmt(total) + "</strong> · max. " + max + " g für sein Budget"
    : "Dafür reicht sein Budget nicht / keine Ware.";
  $("btn-sell").disabled = max <= 0 || sellQty <= 0;
}
$("qty-minus").addEventListener("click", () => { sellQty = Math.max(1, sellQty - 1); updateSellTotal(); });
$("qty-plus").addEventListener("click", () => { sellQty += 1; updateSellTotal(); });
$("qty-max").addEventListener("click", () => { sellQty = maxSellQty(); updateSellTotal(); });
$("btn-sell").addEventListener("click", () => {
  if (!sellNPC || !sellProduct || sellQty <= 0) return;
  const p = PRODUCT_BY_ID[sellProduct];
  const total = Math.round(offerPrice(sellNPC, sellProduct) * sellQty);
  S.inventory[sellProduct] -= sellQty;
  if (S.inventory[sellProduct] <= 0) delete S.inventory[sellProduct];
  S.cash += total; S.earned += total; S.sales += 1;
  const repGain = Math.max(1, Math.round(sellQty * (p.hot ? 1.6 : 1) + total / 90));
  S.rep += repGain;
  let heatGain = p.heat * (0.7 + sellQty * 0.22);
  if (S.upgrades.lookout) heatGain *= 0.55;
  S.heat = clamp(S.heat + heatGain, 0, 100);
  sellNPC.served = true;
  sellNPC.dir = sellNPC.x < WORLD_W / 2 ? -1 : 1;
  log(sellQty + " g " + p.name + " an " + sellNPC.name + " für " + fmt(total) + " verkauft. (+" + repGain + " Ruf)");
  toast("Deal! +" + fmt(total) + " · +" + repGain + " Ruf" + (S.heat >= 70 ? " · Heat gefährlich hoch!" : ""));
  closeSell(); save(); updateHUD();
});

// ---------- Panels ----------
let currentTab = "street";
const TABS = { market: "Kurse", suppliers: "Lieferanten", inventory: "Inventar", more: "Imperium" };
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    if (tab === "street") { closePanel(); setActiveTab("street"); }
    else openPanel(tab);
  });
});
function setActiveTab(tab) {
  currentTab = tab;
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
}
function openPanel(tab) {
  setActiveTab(tab);
  $("panel-title").textContent = TABS[tab] || "Panel";
  $("panel").classList.remove("hidden");
  renderPanel();
}
function closePanel() {
  $("panel").classList.add("hidden");
  if (currentTab !== "street") setActiveTab("street");
}
$("panel-close").addEventListener("click", closePanel);

function trendArrow(id) {
  const tr = S.trend[id] || 0;
  if (tr > 0.008) return '<span class="up">▲</span>';
  if (tr < -0.008) return '<span class="down">▼</span>';
  return '<span class="muted">●</span>';
}
function renderPanel() {
  const body = $("panel-body");
  if (currentTab === "market") {
    let html = '<p class="muted" style="margin:2px 4px 10px">Straßenkurse pro Gramm. Sie schwanken laufend und jeden Tag neu. Kauf unter Kurs bei Lieferanten, verkauf über Kurs an Leute mit Budget.</p>';
    for (const p of PRODUCTS) {
      const have = S.inventory[p.id] || 0;
      html += '<div class="row"><span class="dot" style="background:' + p.color + '"></span>' +
        '<span class="row-main"><span class="row-name">' + p.name + (p.hot ? '<span class="badge">TOP</span>' : "") + '</span>' +
        '<span class="row-sub">' + p.desc + (have ? " · Du hast " + fmtG(have) : "") + '</span></span>' +
        '<span class="row-price">' + fmt(S.prices[p.id]) + "/g " + trendArrow(p.id) + "</span></div>";
    }
    body.innerHTML = html;
  }
  else if (currentTab === "suppliers") {
    body.innerHTML = "";
    const info = document.createElement("p");
    info.className = "muted"; info.style.margin = "2px 4px 10px";
    info.textContent = "Cash: " + fmt(S.cash) + " · Rucksack: " + fmtG(bagUsed()) + "/" + S.capacity + " g. Mengenrabatt ab 25 g.";
    body.appendChild(info);
    for (const sup of SUPPLIERS) {
      const locked = S.rep < sup.rep;
      const title = document.createElement("div");
      title.className = "section-title";
      title.textContent = sup.name + " · " + sup.hood + (locked ? " · ab " + sup.rep + " Ruf" : "");
      body.appendChild(title);
      const note = document.createElement("p");
      note.className = "muted"; note.style.margin = "0 4px 8px"; note.textContent = sup.note;
      body.appendChild(note);
      for (const id of sup.stock) {
        const p = PRODUCT_BY_ID[id];
        const unit = S.prices[id] * sup.factor;
        const row = document.createElement("div");
        row.className = "row";
        row.innerHTML = '<span class="dot" style="background:' + p.color + '"></span>' +
          '<span class="row-main"><span class="row-name">' + p.name + (p.hot ? '<span class="badge">TOP</span>' : "") + '</span>' +
          '<span class="row-sub">Einkauf ' + fmt(unit) + "/g · Straße " + fmt(S.prices[id]) + "/g</span></span>";
        const btns = document.createElement("span");
        btns.className = "buy-btns";
        for (const qty of [5, 25]) {
          const b = document.createElement("button");
          const cost = Math.round(unit * qty * (qty >= 25 ? 0.92 : 1));
          b.textContent = qty + " g · " + fmt(cost);
          b.disabled = locked || S.cash < cost || bagUsed() + qty > S.capacity;
          b.addEventListener("click", () => buy(sup, id, qty, cost));
          btns.appendChild(b);
        }
        row.appendChild(btns);
        body.appendChild(row);
      }
    }
  }
  else if (currentTab === "inventory") {
    const ids = Object.keys(S.inventory).filter(id => S.inventory[id] > 0);
    let html = '<p class="muted" style="margin:2px 4px 10px">Rucksack: ' + fmtG(bagUsed()) + " / " + S.capacity + " g · Cash: " + fmt(S.cash) + "</p>";
    if (!ids.length) html += '<p style="padding:6px 4px">Leer, mein Bra. Geh zu den Lieferanten und deck dich ein.</p>';
    let totalValue = 0;
    for (const id of ids) {
      const p = PRODUCT_BY_ID[id];
      const val = S.prices[id] * S.inventory[id];
      totalValue += val;
      html += '<div class="row"><span class="dot" style="background:' + p.color + '"></span>' +
        '<span class="row-main"><span class="row-name">' + p.name + (p.hot ? '<span class="badge">TOP</span>' : "") + '</span>' +
        '<span class="row-sub">' + fmtG(S.inventory[id]) + " · Kurs " + fmt(S.prices[id]) + "/g</span></span>" +
        '<span class="row-price">≈ ' + fmt(val) + "</span></div>";
    }
    if (ids.length) html += '<p class="muted" style="margin:8px 4px">Warenwert gesamt: <strong style="color:#7be495">' + fmt(totalValue) + "</strong></p>";
    body.innerHTML = html;
  }
  else if (currentTab === "more") {
    body.innerHTML = "";
    const add = html => { const d = document.createElement("div"); d.innerHTML = html; body.appendChild(d); return d; };
    add('<div class="row"><span class="row-main"><span class="row-name">' + rankName() + " · Tag " + S.day + '</span>' +
      '<span class="row-sub">Ruf ' + S.rep + " · Deals " + S.sales + " · Gesamt verdient " + fmt(S.earned) +
      (S.debt > 0 ? " · Schulden " + fmt(S.debt) : "") + "</span></span>" +
      '<span class="row-price">' + fmt(S.cash) + "</span></div>");
    const sleep = document.createElement("button");
    sleep.className = "action-btn";
    sleep.textContent = "Schlafen → Tag " + (S.day + 1) + " (neue Kurse, Heat sinkt)";
    sleep.addEventListener("click", nextDay);
    body.appendChild(sleep);
    add('<div class="section-title">Kredithai</div>');
    const loan = document.createElement("button");
    loan.className = "action-btn secondary";
    loan.textContent = "500 € leihen (10 % Zinsen pro Tag)";
    loan.addEventListener("click", () => {
      S.cash += 500; S.debt += 500;
      log("500 € beim Kredithai geliehen.");
      toast("+500 € Cash. Schulden: " + fmt(S.debt));
      save(); updateHUD(); renderPanel();
    });
    body.appendChild(loan);
    if (S.debt > 0) {
      const repay = document.createElement("button");
      repay.className = "action-btn secondary";
      repay.textContent = "Schulden zurückzahlen (" + fmt(Math.min(S.cash, S.debt)) + ")";
      repay.disabled = S.cash <= 0;
      repay.addEventListener("click", () => {
        const pay = Math.min(S.cash, S.debt);
        S.cash -= pay; S.debt -= pay;
        log(fmt(pay) + " Schulden zurückgezahlt.");
        toast(S.debt > 0 ? "Restschulden: " + fmt(S.debt) : "Schuldenfrei, stabil!");
        save(); updateHUD(); renderPanel();
      });
      body.appendChild(repay);
    }
    add('<div class="section-title">Upgrades</div>');
    const upgrades = [
      { id: "bag", name: "Größerer Rucksack (+100 g)", cost: 450, done: S.capacity >= 300, can: S.capacity < 300,
        apply: () => { S.capacity += 100; } },
      { id: "lookout", name: "Lookout (Heat steigt langsamer)", cost: 700, done: S.upgrades.lookout, can: !S.upgrades.lookout,
        apply: () => { S.upgrades.lookout = true; } },
      { id: "runner", name: "Läufer (passives Einkommen/Nacht)", cost: 1200, done: S.upgrades.runner, can: !S.upgrades.runner,
        apply: () => { S.upgrades.runner = true; } },
      { id: "car", name: "Auto (du läufst schneller)", cost: 2000, done: S.upgrades.car, can: !S.upgrades.car,
        apply: () => { S.upgrades.car = true; } }
    ];
    for (const u of upgrades) {
      const b = document.createElement("button");
      b.className = "action-btn secondary";
      b.textContent = u.done && !u.can ? u.name + " ✓" : u.name + " · " + fmt(u.cost);
      b.disabled = !u.can || S.cash < u.cost;
      b.addEventListener("click", () => {
        S.cash -= u.cost; u.apply();
        log("Upgrade gekauft: " + u.name);
        toast("Upgrade aktiv: " + u.name);
        save(); updateHUD(); renderPanel();
      });
      body.appendChild(b);
    }
    add('<div class="section-title">Logbuch</div>');
    for (const line of S.log.slice(0, 14)) add('<div class="log-line">' + line + "</div>");
  }
}
function buy(sup, productId, qty, cost) {
  if (S.cash < cost || bagUsed() + qty > S.capacity) return;
  S.cash -= cost;
  S.inventory[productId] = (S.inventory[productId] || 0) + qty;
  log(qty + " g " + PRODUCT_BY_ID[productId].name + " bei " + sup.name + " für " + fmt(cost) + " gekauft.");
  toast("+" + qty + " g " + PRODUCT_BY_ID[productId].name + " im Rucksack.");
  save(); updateHUD(); renderPanel();
}
function nextDay() {
  S.day += 1;
  for (const p of PRODUCTS) {
    const change = rand(-0.28, 0.32);
    S.prices[p.id] = clamp(p.base * rand(0.65, 1.55) * (1 + change * 0.4), p.base * 0.45, p.base * 2.4);
    S.trend[p.id] = change;
  }
  const costs = randi(25, 60);
  S.cash = Math.max(0, S.cash - costs);
  let msg = "Neuer Tag, neue Kurse. Tageskosten " + fmt(costs) + ".";
  if (S.debt > 0) {
    const interest = Math.round(S.debt * 0.10);
    S.debt += interest;
    msg += " Kredithai-Zinsen +" + fmt(interest) + ".";
  }
  if (S.upgrades.runner) {
    const income = randi(90, 240);
    S.cash += income;
    msg += " Dein Läufer brachte " + fmt(income) + ".";
  }
  S.heat = Math.max(0, S.heat - 38);
  spawnNPCs();
  log(msg);
  toast(msg);
  closePanel(); save(); updateHUD();
}

// ---------- Start ----------
$("btn-start").addEventListener("click", () => {
  started = true;
  $("startscreen").classList.add("hidden");
  updateHUD();
  if (bagUsed() <= 0) toast("Geh unten auf „Lieferanten“ und kauf deine erste Ware.");
  else toast("Weiter geht's, " + rankName() + ". Tag " + S.day + ".");
});
$("btn-reset").addEventListener("click", () => {
  if (confirm("Spielstand wirklich löschen und von vorne anfangen?")) {
    S = freshState(); save(); updateHUD(); spawnNPCs();
    toast("Neuer Spielstand. 600 € Start-Cash.");
  }
});
updateHUD();

// Service Worker (Offline)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
