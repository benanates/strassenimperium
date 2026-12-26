import * as THREE from "three";
/* Straßenimperium 3D – fiktives Straßen-Handelsspiel (PWA, offline-fähig)
   Third-Person-Nachtstadt mit Three.js (lokal gebündelt, MIT-Lizenz). */

// ---------- Daten ----------
const PRODUCTS = [
  { id: "hash",    name: "Hash",         base: 8,   color: "#8a5a2b", heat: 1, desc: "Klassiker, geht immer." },
  { id: "gruen",   name: "Grün",         base: 9,   color: "#4caf50", heat: 1, desc: "Günstig, schnell weg." },
  { id: "amnesia", name: "Amnesia Haze", base: 12,  color: "#9ccc65", heat: 1, desc: "Starkes Haze, beliebt." },
  { id: "kush",    name: "Kush",         base: 11,  color: "#2e7d32", heat: 1, desc: "Schwer und entspannt." },
  { id: "cali",    name: "Cali",         base: 25,  color: "#ab7be8", heat: 2, desc: "Import-Ware, teurer Name." },
  { id: "static",  name: "Static",       base: 32,  color: "#ffd54f", heat: 3, desc: "Static Room Qualität. Top-Preis!", hot: true },
  { id: "frozen",  name: "Fresh Frozen", base: 38,  color: "#81d4fa", heat: 3, desc: "Fresh Frozen, eiskalt und teuer.", hot: true },
  { id: "rosin",   name: "Rosin",        base: 55,  color: "#ffb74d", heat: 3, desc: "Für Kenner mit Budget." },
  { id: "speed",   name: "Speed",        base: 15,  color: "#e0e0e0", heat: 2, desc: "Party-Nächte zahlen gut." },
  { id: "mdma",    name: "MDMA",         base: 45,  color: "#f48fb1", heat: 3, desc: "Club-Ware, hohes Risiko." },
  { id: "koks",    name: "Kokain",       base: 85,  color: "#ffffff", heat: 5, desc: "Größtes Geld, größtes Risiko." }
];
const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

const SUPPLIERS = [
  { id: "gaertner", name: "Der Gärtner",   hood: "Hinterhof, Ostseite", rep: 0,  factor: 0.68, stock: ["gruen", "amnesia", "kush", "hash"], note: "Zuverlässig, faire Preise für Grünzeug." },
  { id: "marok",    name: "Marok",         hood: "Bahnhofsnähe",        rep: 0,  factor: 0.62, stock: ["hash", "gruen", "kush"], note: "Hash-Spezialist, manchmal schwankende Qualität." },
  { id: "caliplug", name: "Cali Plug",     hood: "Parkhaus, Ebene 3",   rep: 40, factor: 0.66, stock: ["cali", "amnesia", "kush"], note: "Import-Packs, nur für Leute mit Ruf." },
  { id: "staticlab",name: "Static Room",   hood: "Verstecktes Labor",   rep: 90, factor: 0.64, stock: ["static", "frozen", "rosin"], note: "Static, Fresh Frozen und Rosin aus erster Hand.", hot: true },
  { id: "party",    name: "Party-Lieferant", hood: "Club-Keller",       rep: 60, factor: 0.65, stock: ["speed", "mdma"], note: "Versorgt die Nacht. Diskret bleiben." },
  { id: "blanco",   name: "Blanco",        hood: "Treffpunkt wechselt", rep: 160, factor: 0.60, stock: ["koks", "mdma"], note: "Nur mit großem Ruf. Kein Smalltalk." },
  { id: "gross",    name: "Der Großhändler", hood: "Gewerbegebiet",     rep: 260, factor: 0.52, stock: PRODUCTS.map(p => p.id), note: "Alles, beste Kurse – für echte Player." }
];

const NPC_NAMES = ["Murat", "Kevin", "Deniz", "Lukas", "Emre", "Jonas", "Yusuf", "Marco", "Finn", "Omar",
  "Leon", "Serkan", "Tim", "Ali", "Niklas", "Baran", "David", "Can", "Paul", "Rami",
  "Lea", "Mia", "Sara", "Lena", "Aylin", "Emma", "Zeynep", "Julia", "Meryem", "Nina"];
const MOODS = [
  { id: "entspannt", label: "entspannt", pay: 1.0, quote: "Ey, hast du was Gutes für mich?" },
  { id: "gestresst", label: "gestresst", pay: 1.08, quote: "Bruder, ich brauch schnell was. Was hast du da?" },
  { id: "party", label: "auf Party", pay: 1.15, quote: "Heute Nacht wird groß! Zeig mal, was du hast." },
  { id: "vorsichtig", label: "vorsichtig", pay: 0.95, quote: "Psst… nicht so laut. Was kostet dein Zeug?" },
  { id: "kenner", label: "Kenner", pay: 1.18, quote: "Ich zahl gut, aber nur für Qualität. Static oder Frozen da?" },
  { id: "knapp", label: "knapp bei Kasse", pay: 0.9, quote: "Hab nicht viel Cash, aber irgendwas geht doch, oder?" }
];
const SKIN = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac", "#a0663a"];
const CLOTHES = ["#22252f", "#5b2333", "#1d3557", "#2d6a4f", "#6d597a", "#9c6644", "#343a40", "#7f1d1d", "#155e75", "#3f3d56", "#854d0e", "#581c87", "#0f766e", "#9a3412"];
const PANTS = ["#1f2430", "#2b3a55", "#3a3a3a", "#4a3728", "#22223b", "#5c6770"];
const HAIR = ["#14100c", "#2b1d12", "#4a2f18", "#7a5230", "#b08954", "#d9c39a", "#3a3a3a"];

// ---------- Spielstand ----------
const SAVE_KEY = "strassenimperium-save-v1";
const QUALITY_KEY = "strassenimperium-quality";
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
const lerp = (a, b, t) => a + (b - a) * t;
function angleLerp(a, b, t) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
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

// Spieluhr: Nacht läuft von 22:00 bis 05:00
let clockMin = 22 * 60 + 14;
function clockText() {
  const h = Math.floor(clockMin / 60) % 24, m = Math.floor(clockMin % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}
function updateHUD() {
  $("stat-cash").textContent = fmt(S.cash);
  $("stat-rep").textContent = S.rep;
  const heat = Math.round(S.heat);
  $("stat-heat").textContent = heat + "%";
  $("stat-heat").classList.toggle("hot", heat >= 60);
  $("heatfill").style.width = clamp(heat, 0, 100) + "%";
  $("stat-bag").textContent = fmtG(bagUsed()) + "/" + S.capacity + " g";
  $("hud-day").textContent = "Tag " + S.day + " · " + clockText() + " · " + rankName() +
    (S.debt > 0 ? " · Schulden " + fmt(S.debt) : "");
  const stars = Math.round(S.heat / 20);
  let html = "";
  for (let i = 0; i < 5; i++) {
    const cls = i < stars ? (S.heat >= 80 && Math.floor(performance.now() / 400) % 2 ? "flash" : "on") : "";
    html += '<span class="' + cls + '">★</span>';
  }
  $("wanted").innerHTML = html;
}

// ---------- Renderer / Szene ----------
let quality = localStorage.getItem(QUALITY_KEY) || "high"; // "high" | "smooth"
const canvas = $("game");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === "high", powerPreference: "high-performance" });
renderer.shadowMap.enabled = quality === "high";
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0d12);
scene.fog = new THREE.FogExp2(0x141118, 0.0072);

const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 420);

function applyQuality() {
  const dpr = Math.min(window.devicePixelRatio || 1, quality === "high" ? 2 : 1.35);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.shadowMap.enabled = quality === "high";
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  if (rain) rain.visible = quality === "high";
}
window.addEventListener("resize", applyQuality);

// Licht: Mond + Stadtglow, wenige dynamische Lichter
scene.add(new THREE.HemisphereLight(0xa8b8d8, 0x241a12, 0.8));
scene.add(new THREE.AmbientLight(0x3a3648, 0.55));
const moonLight = new THREE.DirectionalLight(0xbfd4ff, 1.5);
moonLight.position.set(-45, 70, -30);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.left = -70; moonLight.shadow.camera.right = 70;
moonLight.shadow.camera.top = 70; moonLight.shadow.camera.bottom = -70;
moonLight.shadow.camera.far = 220;
moonLight.shadow.bias = -0.0006;
scene.add(moonLight); scene.add(moonLight.target);
const cityGlow = new THREE.DirectionalLight(0xff9a3c, 0.55);
cityGlow.position.set(60, 25, 50);
scene.add(cityGlow);

// Himmel: Sterne, Mond, ferne Skyline
(function buildSky() {
  const starGeo = new THREE.BufferGeometry();
  const pos = [];
  for (let i = 0; i < 900; i++) {
    const a = rand(0, Math.PI * 2), e = rand(0.12, 1.4), r = 380;
    pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xcfe0ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false
  })));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(16, 32),
    new THREE.MeshBasicMaterial({ color: 0xf5efcf, fog: false }));
  moon.position.set(-190, 150, -300); moon.lookAt(0, 0, 0);
  scene.add(moon);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(30, 32),
    new THREE.MeshBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: 0.16, fog: false, depthWrite: false }));
  halo.position.copy(moon.position).multiplyScalar(0.99); halo.lookAt(0, 0, 0);
  scene.add(halo);
  // Skyline-Silhouetten
  const mat = new THREE.MeshBasicMaterial({ color: 0x0d1330 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffc46b });
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + rand(-0.05, 0.05);
    const r = rand(210, 300), w = rand(18, 42), h = rand(35, 110);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
    b.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r);
    b.rotation.y = -a;
    scene.add(b);
    if (Math.random() < 0.7) {
      const dot = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, h * 0.6),
        new THREE.MeshBasicMaterial({ color: 0x2a3560, transparent: true, opacity: 0.5 }));
      dot.position.set(Math.cos(a) * (r - w * 0.52), h * 0.45, Math.sin(a) * (r - w * 0.52));
      dot.lookAt(0, h * 0.45, 0);
      scene.add(dot);
    }
    void winMat;
  }
})();

// ---------- Prozedurale Texturen ----------
function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
const asphaltTex = canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = "#191c24"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const v = randi(18, 62);
    g.fillStyle = "rgb(" + v + "," + (v + 3) + "," + (v + 9) + ")";
    g.fillRect(rand(0, w), rand(0, h), rand(1, 2.6), rand(1, 2.6));
  }
  for (let i = 0; i < 14; i++) { // Flecken / Pfützen-Andeutung
    const x = rand(0, w), y = rand(0, h), r = rand(14, 52);
    const gr = g.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, "rgba(90,120,180,.20)"); gr.addColorStop(1, "rgba(90,120,180,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(0,0,0,.5)"; g.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    g.beginPath(); let x = rand(0, w), y = rand(0, h); g.moveTo(x, y);
    for (let s = 0; s < 5; s++) { x += rand(-34, 34); y += rand(-20, 20); g.lineTo(x, y); }
    g.stroke();
  }
});
asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping;

const sidewalkTex = canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = "#3a3f4c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3600; i++) {
    const v = randi(48, 92);
    g.fillStyle = "rgb(" + v + "," + (v + 4) + "," + (v + 12) + ")";
    g.fillRect(rand(0, w), rand(0, h), 2, 2);
  }
  g.strokeStyle = "rgba(12,14,20,.85)"; g.lineWidth = 3;
  g.strokeRect(1, 1, w / 2 - 2, h / 2 - 2); g.strokeRect(w / 2 + 1, 1, w / 2 - 2, h / 2 - 2);
  g.strokeRect(1, h / 2 + 1, w / 2 - 2, h / 2 - 2); g.strokeRect(w / 2 + 1, h / 2 + 1, w / 2 - 2, h / 2 - 2);
});
sidewalkTex.wrapS = sidewalkTex.wrapT = THREE.RepeatWrapping;

// Fassaden: mehrere Varianten mit Fenstern, Balkonen, Klimaanlagen
function facadeTexture(base, trim) {
  return canvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = "rgba(" + (Math.random() < 0.5 ? "255,255,255" : "0,0,0") + "," + rand(0.02, 0.07) + ")";
      g.fillRect(rand(0, w), rand(0, h), rand(2, 9), rand(2, 9));
    }
    g.fillStyle = trim; g.fillRect(0, 0, w, 10);
    const cols = 4, rows = 9, cw = w / cols, ch = (h - 70) / rows;
    for (let r = 0; r < rows; r++) {
      g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, 16 + r * ch + ch - 3, w, 3);
      for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.24, y = 16 + r * ch + ch * 0.16, ww = cw * 0.52, hh = ch * 0.58;
        g.fillStyle = "#0c101e"; g.fillRect(x - 3, y - 3, ww + 6, hh + 6);
        const lit = Math.random() < 0.46;
        if (lit) {
          const warm = Math.random() < 0.78;
          const gr = g.createLinearGradient(x, y, x, y + hh);
          gr.addColorStop(0, warm ? "#ffe3a3" : "#bfe2ff");
          gr.addColorStop(1, warm ? "#e8a84e" : "#6fa8d8");
          g.fillStyle = gr;
        } else {
          const gr = g.createLinearGradient(x, y, x + ww, y + hh);
          gr.addColorStop(0, "#2b3a5c"); gr.addColorStop(0.5, "#16203a"); gr.addColorStop(1, "#0e1628");
          g.fillStyle = gr;
        }
        g.fillRect(x, y, ww, hh);
        g.fillStyle = "rgba(10,12,20,.8)";
        g.fillRect(x + ww / 2 - 1.5, y, 3, hh); g.fillRect(x, y + hh / 2 - 1.5, ww, 3);
        if (lit && Math.random() < 0.4) { // Vorhang / Silhouette
          g.fillStyle = "rgba(60,30,20,.55)"; g.fillRect(x, y, ww * rand(0.3, 0.6), hh);
        }
        if (Math.random() < 0.3) { // Balkon
          g.fillStyle = "rgba(16,20,32,.95)"; g.fillRect(x - 7, y + hh + 2, ww + 14, 5);
          g.strokeStyle = "rgba(150,165,200,.55)"; g.lineWidth = 1.6;
          for (let bx = x - 6; bx < x + ww + 6; bx += 6) {
            g.beginPath(); g.moveTo(bx, y + hh + 2); g.lineTo(bx, y + hh - 9); g.stroke();
          }
        }
        if (Math.random() < 0.22) { // Klimaanlage
          g.fillStyle = "#7d879c"; g.fillRect(x + ww + 3, y + hh * 0.3, 13, 11);
          g.fillStyle = "#4c5568"; g.fillRect(x + ww + 5, y + hh * 0.3 + 2, 9, 7);
        }
      }
    }
    // Erdgeschoss: dunkler Sockel (Läden kommen als 3D-Elemente davor)
    g.fillStyle = "rgba(6,8,16,.92)"; g.fillRect(0, h - 54, w, 54);
    g.fillStyle = trim; g.fillRect(0, h - 58, w, 4);
  });
}
const FACADE_DEFS = [
  ["#4a4038", "#2c2620"], ["#3d4457", "#232838"], ["#54423a", "#33261f"],
  ["#39424a", "#20262e"], ["#4c3a4a", "#2e2230"], ["#42503f", "#27301f"],
  ["#5a4a34", "#382c1e"], ["#37415e", "#1f2740"]
];
const facadeMats = FACADE_DEFS.map(([base, trim]) => {
  const tex = facadeTexture(base, trim);
  return new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.86, metalness: 0.04,
    emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.34
  });
});
const roofMat = new THREE.MeshStandardMaterial({ color: 0x141824, roughness: 0.95 });

function neonSignTexture(text, color) {
  return canvasTexture(512, 128, (g, w, h) => {
    g.fillStyle = "rgba(5,6,14,.92)"; g.fillRect(0, 0, w, h);
    g.strokeStyle = color; g.lineWidth = 4;
    g.shadowColor = color; g.shadowBlur = 22;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = "#ffffff";
    g.font = "900 62px Arial, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowBlur = 26;
    g.fillText(text, w / 2, h / 2 + 3);
    g.fillStyle = color;
    g.fillText(text, w / 2, h / 2 + 3);
  });
}
function glowTexture(inner, outer) {
  return canvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
const warmGlowTex = glowTexture("rgba(255,225,170,1)", "rgba(255,170,70,.38)");
const blueGlowTex = glowTexture("rgba(190,220,255,1)", "rgba(70,130,255,.4)");

// ---------- Stadt ----------
const BOUNDS = { x: 96, z: 58 };
const colliders = []; // {minX,maxX,minZ,maxZ}
function addCollider(x, z, w, d) {
  colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
}
const buildingMeshes = [];

const roadMat = new THREE.MeshStandardMaterial({
  map: asphaltTex, roughness: 0.34, metalness: 0.22,
  envMapIntensity: 0.7
});
function roadPlane(w, d, x, z, repeatX, repeatY) {
  const tex = asphaltTex.clone();
  tex.needsUpdate = true;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.24 }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.02, z);
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
function sidewalkBox(w, d, x, z) {
  const tex = sidewalkTex.clone();
  tex.needsUpdate = true;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1, w / 6), Math.max(1, d / 6));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0.05 }));
  m.position.set(x, 0.11, z);
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

(function buildGround() {
  const base = new THREE.Mesh(new THREE.PlaneGeometry(700, 700),
    new THREE.MeshStandardMaterial({ color: 0x11141f, roughness: 1 }));
  base.rotation.x = -Math.PI / 2; base.position.y = -0.05;
  base.receiveShadow = true;
  scene.add(base);

  // Hauptstraße (X-Achse) + Querstraßen
  roadPlane(220, 15, 0, 0, 36, 2.4);
  for (const cx of [-62, 0, 62]) roadPlane(13, 140, cx, 0, 2.2, 22);
  // Gehwege entlang der Hauptstraße
  for (const side of [-1, 1]) {
    sidewalkBox(220, 5.4, 0, side * 10.2);
    // Bordstein-Kante
    const curb = new THREE.Mesh(new THREE.BoxGeometry(220, 0.24, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x59617a, roughness: 0.8 }));
    curb.position.set(0, 0.12, side * 7.65);
    curb.receiveShadow = true;
    scene.add(curb);
  }
  // Gehwege an Querstraßen (Segmente zwischen den Blocks)
  for (const cx of [-62, 0, 62]) for (const side of [-1, 1]) for (const seg of [-1, 1]) {
    sidewalkBox(4.6, 44, cx + side * 8.8, seg * 34);
  }
  // Platz / Hinterhof-Boden in den Blocks
  for (const bx of [-31, 31]) for (const bz of [-34, 34]) {
    const tex = sidewalkTex.clone(); tex.needsUpdate = true;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(8, 6);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(52, 40),
      new THREE.MeshStandardMaterial({ map: tex, color: 0x8a90a5, roughness: 0.85 }));
    m.rotation.x = -Math.PI / 2; m.position.set(bx, 0.015, bz);
    m.receiveShadow = true;
    scene.add(m);
  }

  // Fahrbahnmarkierungen
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf3d27a });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xdfe6f2 });
  const dashGeo = new THREE.PlaneGeometry(3.2, 0.28);
  const dashes = [];
  for (let x = -104; x <= 104; x += 7) {
    if ([-62, 0, 62].some(cx => Math.abs(x - cx) < 9)) continue;
    dashes.push([x, 0, 0]);
  }
  for (const cx of [-62, 0, 62]) for (let z = -64; z <= 64; z += 7) {
    if (Math.abs(z) < 10) continue;
    dashes.push([cx, z, Math.PI / 2]);
  }
  const dashMesh = new THREE.InstancedMesh(dashGeo, lineMat, dashes.length);
  const dummy = new THREE.Object3D();
  dashes.forEach(([x, z, rot], i) => {
    dummy.position.set(x, 0.045, z);
    dummy.rotation.set(-Math.PI / 2, 0, rot);
    dummy.updateMatrix();
    dashMesh.setMatrixAt(i, dummy.matrix);
  });
  scene.add(dashMesh);
  // Zebrastreifen an Kreuzungen
  const stripeGeo = new THREE.PlaneGeometry(0.7, 3.4);
  const stripes = [];
  for (const cx of [-62, 0, 62]) for (const off of [-9.5, 9.5]) for (let i = -3; i <= 3; i++)
    stripes.push([cx + off, i * 1.9, Math.PI / 2]);
  for (const cx of [-62, 0, 62]) for (const off of [-10.5, 10.5]) for (let i = -2; i <= 2; i++)
    stripes.push([cx + i * 2.1, off, 0]);
  const stripeMesh = new THREE.InstancedMesh(stripeGeo,
    new THREE.MeshBasicMaterial({ color: 0xe8edf6, transparent: true, opacity: 0.82 }), stripes.length);
  stripes.forEach(([x, z, rot], i) => {
    dummy.position.set(x, 0.05, z);
    dummy.rotation.set(-Math.PI / 2, 0, rot);
    dummy.updateMatrix();
    stripeMesh.setMatrixAt(i, dummy.matrix);
  });
  scene.add(stripeMesh);
  void whiteMat;
})();

// Gebäude + Läden + Neon
const SHOPS = [
  ["BAR", "#ff4d8d"], ["KIOSK", "#57c7ff"], ["CLUB 7", "#ff3b30"], ["DÖNER", "#ffc21c"],
  ["SHISHA", "#7be495"], ["HOTEL", "#ff8a5c"], ["BARBER", "#57c7ff"], ["CASINO", "#ffd54f"],
  ["24H SHOP", "#7be495"], ["PIZZA", "#ff6b6b"]
];
let shopIdx = 0;
const neonLights = [];
function buildBuilding(x, z, w, d, h, faceDir) {
  const mat = pick(facadeMats);
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, [mat, mat, roofMat, roofMat, mat, mat]);
  mesh.position.set(x, h / 2, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  scene.add(mesh);
  buildingMeshes.push(mesh);
  addCollider(x, z, w, d);
  // Dachdetails: Kasten, Antenne, Wassertank
  const roofBox = new THREE.Mesh(new THREE.BoxGeometry(rand(2, 4), rand(0.8, 1.6), rand(2, 3.5)),
    new THREE.MeshStandardMaterial({ color: 0x2a3042, roughness: 0.9 }));
  roofBox.position.set(x + rand(-w / 4, w / 4), h + 0.6, z + rand(-d / 4, d / 4));
  roofBox.castShadow = true;
  scene.add(roofBox);
  if (Math.random() < 0.5) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, rand(3, 6), 5),
      new THREE.MeshStandardMaterial({ color: 0x11141f }));
    ant.position.set(x + rand(-w / 3, w / 3), h + 2.4, z);
    scene.add(ant);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    beacon.position.copy(ant.position); beacon.position.y = h + 4.9;
    beacon.userData.beacon = rand(0, 6);
    scene.add(beacon);
    beacons.push(beacon);
  }
  // Ladenfront zur Straße
  if (faceDir !== 0 && Math.random() < 0.88) {
    const [name, color] = SHOPS[shopIdx++ % SHOPS.length];
    const frontZ = z + faceDir * (d / 2);
    const shopW = Math.min(w * 0.82, 13);
    // Schaufenster (leuchtend)
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(shopW, 3.1),
      new THREE.MeshStandardMaterial({
        color: 0x1a2438, roughness: 0.15, metalness: 0.4,
        emissive: new THREE.Color(color), emissiveIntensity: 0.28
      }));
    glass.position.set(x, 1.75, frontZ + faceDir * 0.06);
    if (faceDir < 0) glass.rotation.y = Math.PI;
    scene.add(glass);
    // Fensterrahmen-Streben
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0d1018, roughness: 0.6 });
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 0.1), frameMat);
      bar.position.set(x + i * shopW / 5, 1.75, frontZ + faceDir * 0.12);
      scene.add(bar);
    }
    // Markise
    const awning = new THREE.Mesh(new THREE.BoxGeometry(shopW + 0.6, 0.14, 1.7),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.55), roughness: 0.8 }));
    awning.position.set(x, 3.55, frontZ + faceDir * 0.85);
    awning.rotation.x = faceDir * 0.32;
    awning.castShadow = true;
    scene.add(awning);
    // Neon-Schild
    const signTex = neonSignTexture(name, color);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(shopW, 9), 2.1),
      new THREE.MeshBasicMaterial({ map: signTex, transparent: false }));
    sign.position.set(x, 4.9, frontZ + faceDir * 0.18);
    if (faceDir < 0) sign.rotation.y = Math.PI;
    scene.add(sign);
    sign.userData.flicker = Math.random() < 0.25 ? rand(0, 10) : -1;
    neonSigns.push(sign);
    // Neon-Glow auf nassem Asphalt (Fake-Reflexion)
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(shopW * 1.15, 7),
      new THREE.MeshBasicMaterial({
        map: glowTexture(color + "", "rgba(0,0,0,0)"),
        transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false
      }));
    refl.material.map = canvasTexture(64, 128, (g, gw, gh) => {
      const gr = g.createLinearGradient(0, 0, 0, gh);
      gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.globalAlpha = 0.85; g.fillStyle = gr; g.fillRect(0, 0, gw, gh);
      g.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 26; i++) g.fillRect(0, rand(0, gh), gw, rand(1, 4));
    });
    refl.rotation.x = -Math.PI / 2;
    refl.rotation.z = faceDir > 0 ? 0 : Math.PI;
    refl.position.set(x, 0.06, frontZ + faceDir * 4.4);
    scene.add(refl);
    // Wenige echte Neon-Lichter
    if (neonLights.length < 5 && Math.abs(x) < 70) {
      const pl = new THREE.PointLight(new THREE.Color(color), 26, 24, 1.9);
      pl.position.set(x, 4.4, frontZ + faceDir * 2.6);
      scene.add(pl);
      neonLights.push(pl);
    }
  }
  return mesh;
}
const beacons = [];
const neonSigns = [];

(function buildBlocks() {
  // Gebäudezeilen nördlich/südlich der Hauptstraße, Lücken an Querstraßen
  for (const side of [-1, 1]) {
    let x = -104;
    while (x < 100) {
      const w = rand(15, 24);
      const cx = x + w / 2;
      const nearCross = [-62, 0, 62].some(c => Math.abs(cx - c) < 13.5);
      if (!nearCross) {
        const d = rand(13, 19), h = rand(17, 42);
        buildBuilding(cx, side * (13.4 + d / 2), w, d, h, -side);
        // Zweite Reihe dahinter (tiefer, höher)
        if (Math.random() < 0.75) {
          const d2 = rand(14, 20);
          buildBuilding(cx + rand(-3, 3), side * (34 + d2 / 2), w * rand(0.9, 1.15), d2, rand(24, 55), 0);
        }
      }
      x += w + rand(1.2, 3.4);
    }
  }
  // Randbebauung an den Querstraßen-Enden
  for (const cx of [-62, 0, 62]) for (const end of [-1, 1]) {
    buildBuilding(cx + rand(-4, 4), end * 66, rand(20, 30), 16, rand(22, 44), 0);
  }
  for (const end of [-1, 1]) {
    buildBuilding(end * 112, rand(-8, 8), 18, rand(26, 40), rand(26, 48), 0);
  }
})();

// Straßenlaternen mit Lichtkegel + Pool
const lampHeads = [];
function buildLamp(x, z, dirZ) {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c3247, roughness: 0.55, metalness: 0.6 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.4, 8), poleMat);
  pole.position.y = 3.2; pole.castShadow = true;
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 6), poleMat);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, 6.35, dirZ * 0.9);
  g.add(arm);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe2a8 }));
  head.position.set(0, 6.3, dirZ * 1.8);
  g.add(head);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: warmGlowTex, transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  sprite.scale.set(4.6, 4.6, 1);
  sprite.position.copy(head.position);
  g.add(sprite);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.1, 6.2, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffc978, transparent: true, opacity: 0.075,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }));
  cone.position.set(0, 3.2, dirZ * 1.8);
  g.add(cone);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, 0.07, dirZ * 1.8);
  g.add(pool);
  g.position.set(x, 0.22, z);
  scene.add(g);
  lampHeads.push(head);
  addCollider(x, z, 0.5, 0.5);
}
for (let x = -96; x <= 96; x += 19.2) {
  if ([-62, 0, 62].some(c => Math.abs(x - c) < 8)) continue;
  buildLamp(x, -8.6, 1);
  buildLamp(x + 9.6, 8.6, -1);
}
for (const cx of [-62, 0, 62]) for (const z of [-30, -18, 18, 30]) {
  buildLamp(cx - 7.6, z, 0);
}

// Props: Bäume, Mülltonnen, Dumpster, Hydrant, Kisten, Zäune
function buildTree(x, z) {
  const g = new THREE.Group();
  const planter = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.55, 10),
    new THREE.MeshStandardMaterial({ color: 0x3c4257, roughness: 0.9 }));
  planter.position.y = 0.28; planter.castShadow = true; planter.receiveShadow = true;
  g.add(planter);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.6, 7),
    new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 }));
  trunk.position.y = 1.7; trunk.castShadow = true;
  g.add(trunk);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1d4028, roughness: 1 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x265233, roughness: 1 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(rand(0.9, 1.5), 10, 8), i % 2 ? leafMat : leafMat2);
    s.position.set(rand(-0.8, 0.8), rand(3.1, 4.4), rand(-0.8, 0.8));
    s.castShadow = true;
    g.add(s);
  }
  g.position.set(x, 0.22, z);
  scene.add(g);
  addCollider(x, z, 1.6, 1.6);
}
for (let x = -92; x <= 92; x += 15.5) {
  if ([-62, 0, 62].some(c => Math.abs(x - c) < 9)) continue;
  if (Math.random() < 0.82) buildTree(x + rand(-2, 2), -11.6);
  if (Math.random() < 0.82) buildTree(x + 7 + rand(-2, 2), 11.6);
}
function buildBin(x, z) {
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.95, 12),
    new THREE.MeshStandardMaterial({ color: pick([0x2d6a4f, 0x343a40, 0x1d3557]), roughness: 0.6, metalness: 0.4 }));
  bin.position.set(x, 0.7, z); bin.castShadow = true;
  scene.add(bin);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.1, 12),
    new THREE.MeshStandardMaterial({ color: 0x22262f, roughness: 0.5, metalness: 0.5 }));
  lid.position.set(x, 1.22, z);
  scene.add(lid);
  addCollider(x, z, 0.85, 0.85);
}
for (let i = 0; i < 16; i++) {
  const x = rand(-92, 92);
  if ([-62, 0, 62].some(c => Math.abs(x - c) < 8)) continue;
  buildBin(x, pick([-12.2, 12.2]) + rand(-0.4, 0.4));
}
function buildDumpster(x, z, rotY) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x24513c, roughness: 0.55, metalness: 0.45 }));
  body.position.y = 0.85; body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 1.45),
    new THREE.MeshStandardMaterial({ color: 0x183a2a, roughness: 0.6, metalness: 0.4 }));
  lid.position.y = 1.58; lid.rotation.z = 0.04;
  g.add(lid);
  g.position.set(x, 0, z); g.rotation.y = rotY;
  scene.add(g);
  addCollider(x, z, Math.abs(Math.cos(rotY)) > 0.5 ? 2.7 : 1.5, Math.abs(Math.cos(rotY)) > 0.5 ? 1.5 : 2.7);
}
buildDumpster(-44, -13.4, 0); buildDumpster(24, 13.4, 0); buildDumpster(76, -13.4, 0);
buildDumpster(-12, 13.4, 0); buildDumpster(-80, 13.4, 0);
function buildCrates(x, z) {
  for (let i = 0; i < randi(2, 4); i++) {
    const s = rand(0.55, 0.85);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(s, s, s),
      new THREE.MeshStandardMaterial({ color: pick([0x6b4f2e, 0x7a5a36, 0x54402a]), roughness: 0.95 }));
    crate.position.set(x + rand(-0.5, 0.5), s / 2 + (i > 1 ? 0.62 : 0), z + rand(-0.4, 0.4));
    crate.rotation.y = rand(0, 0.8);
    crate.castShadow = true; crate.receiveShadow = true;
    scene.add(crate);
  }
  addCollider(x, z, 1.5, 1.5);
}
buildCrates(-36, 12.4); buildCrates(48, -12.4); buildCrates(-70, -12.4); buildCrates(14, -12.4);

// Regen (nur Hoch-Qualität)
let rain = null, rainVel = null;
(function buildRain() {
  const N = 850;
  const pos = new Float32Array(N * 2 * 3);
  rainVel = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = rand(-55, 55), y = rand(0, 34), z = rand(-55, 55);
    pos.set([x, y, z, x + 0.12, y - 0.85, z], i * 6);
    rainVel[i] = rand(17, 26);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
    color: 0x9fc2ff, transparent: true, opacity: 0.34
  }));
  rain.frustumCulled = false;
  scene.add(rain);
})();

// ---------- Autos ----------
function buildCar(colorHex, opts) {
  opts = opts || {};
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({
    color: colorHex, roughness: 0.22, metalness: 0.75, envMapIntensity: 1.1
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0d1626, roughness: 0.08, metalness: 0.9, envMapIntensity: 1.4
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x11141c, roughness: 0.6, metalness: 0.4 });
  // Karosserie (Länge entlang X)
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.78, 1.95), paint);
  body.position.y = 0.62; body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 1.86), paint);
  hood.position.set(1.95, 0.92, 0); hood.rotation.z = -0.1; hood.castShadow = true;
  g.add(hood);
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.4, 1.86), paint);
  trunk.position.set(-1.95, 0.96, 0); trunk.rotation.z = 0.08;
  g.add(trunk);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.72, 1.78), glassMat);
  cabin.position.set(-0.12, 1.32, 0); cabin.castShadow = true;
  g.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.1, 1.7), paint);
  roof.position.set(-0.12, 1.72, 0); roof.castShadow = true;
  g.add(roof);
  for (const px of [-1.18, 0.94]) { // A-/C-Säulen-Andeutung
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 1.8), paint);
    pillar.position.set(px, 1.32, 0);
    g.add(pillar);
  }
  // Stoßfänger, Grill, Spiegel
  for (const bx of [2.28, -2.28]) {
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 1.98), trimMat);
    bumper.position.set(bx, 0.45, 0);
    g.add(bumper);
  }
  const grill = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 1.1), trimMat);
  grill.position.set(2.42, 0.68, 0);
  g.add(grill);
  for (const mz of [-1.06, 1.06]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.24), paint);
    mirror.position.set(0.95, 1.28, mz);
    g.add(mirror);
  }
  // Räder
  const wheelGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.3, 18);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0a0b0e, roughness: 0.95 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xb8c0d0, roughness: 0.25, metalness: 0.9 });
  const wheels = [];
  for (const wx of [1.5, -1.5]) for (const wz of [-0.92, 0.92]) {
    const wheel = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.rotation.x = Math.PI / 2; tire.castShadow = true;
    wheel.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 10), rimMat);
    rim.rotation.x = Math.PI / 2;
    wheel.add(rim);
    wheel.position.set(wx, 0.37, wz);
    g.add(wheel);
    wheels.push(wheel);
  }
  // Scheinwerfer + Rücklichter
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2d2d });
  for (const hz of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.46), headMat);
    hl.position.set(2.4, 0.78, hz);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.5), tailMat);
    tl.position.set(-2.4, 0.82, hz);
    g.add(tl);
    if (opts.lightsOn) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: warmGlowTex, transparent: true, opacity: 0.9,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sprite.scale.set(1.7, 1.1, 1);
      sprite.position.set(2.55, 0.78, hz);
      g.add(sprite);
      const tailGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture("rgba(255,120,120,1)", "rgba(255,30,30,.4)"),
        transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      tailGlow.scale.set(1.2, 0.8, 1);
      tailGlow.position.set(-2.55, 0.82, hz);
      g.add(tailGlow);
    }
  }
  if (opts.lightsOn) {
    // Lichtkegel + Pool auf der Straße
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.5, 11, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffdf9e, transparent: true, opacity: 0.07,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      }));
    cone.rotation.z = Math.PI / 2 - 0.09;
    cone.position.set(7.6, 0.55, 0);
    g.add(cone);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.6),
      new THREE.MeshBasicMaterial({
        map: warmGlowTex, transparent: true, opacity: 0.42,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(8, 0.06, 0);
    g.add(pool);
  }
  if (opts.police) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.34, 1.97),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.4 }));
    stripe.position.y = 0.66;
    g.add(stripe);
    const signTex = canvasTexture(512, 96, (gg, w, h) => {
      gg.fillStyle = "#1d4ed8"; gg.fillRect(0, 0, w, h);
      gg.fillStyle = "#ffffff"; gg.font = "900 58px Arial";
      gg.textAlign = "center"; gg.textBaseline = "middle";
      gg.fillText("POLIZEI", w / 2, h / 2 + 2);
    });
    for (const sz of [-0.995, 0.995]) {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.42),
        new THREE.MeshBasicMaterial({ map: signTex }));
      sign.position.set(0, 0.66, sz);
      if (sz < 0) sign.rotation.y = Math.PI;
      g.add(sign);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x11141c, roughness: 0.5 }));
    bar.position.set(-0.12, 1.87, 0);
    g.add(bar);
    const blueMat = new THREE.MeshBasicMaterial({ color: 0x2f7bff });
    const blueL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.4), blueMat);
    blueL.position.set(-0.42, 1.98, 0);
    g.add(blueL);
    const blueR = blueL.clone(); blueR.position.x = 0.18;
    g.add(blueR);
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({
      map: blueGlowTex, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    flash.scale.set(9, 5, 1);
    flash.position.set(-0.12, 2.1, 0);
    g.add(flash);
    const pl = new THREE.PointLight(0x2f7bff, 0, 30, 1.8);
    pl.position.set(0, 2.4, 0);
    g.add(pl);
    g.userData.policeFx = { blueMat, flash, pl };
  }
  g.userData.wheels = wheels;
  return g;
}

const CAR_COLORS = [0x2b3a55, 0x5b2333, 0x343a40, 0x155e75, 0x6d597a, 0x7f1d1d, 0xc0c4cc, 0x1f2937, 0x854d0e, 0x0f766e];
// Geparkte Autos am Bordstein
for (let x = -92; x <= 92; x += rand(13, 22)) {
  if ([-62, 0, 62].some(c => Math.abs(x - c) < 10)) continue;
  const side = Math.random() < 0.5 ? -1 : 1;
  const car = buildCar(pick(CAR_COLORS), {});
  car.position.set(x, 0.02, side * 5.6);
  car.rotation.y = side > 0 ? Math.PI : 0;
  scene.add(car);
  addCollider(x, side * 5.6, 4.7, 2.1);
}
// Fahrende Autos
const traffic = [];
for (let i = 0; i < 7; i++) {
  const dir = i % 2 === 0 ? 1 : -1;
  const car = buildCar(pick(CAR_COLORS), { lightsOn: true });
  const lane = dir > 0 ? -3.1 : 3.1;
  car.position.set(rand(-100, 100), 0.02, lane);
  car.rotation.y = dir > 0 ? 0 : Math.PI;
  scene.add(car);
  traffic.push({ mesh: car, dir, lane, speed: rand(9, 15), baseSpeed: rand(9, 15) });
}
// Polizeiauto
const policeCar = buildCar(0xe8eaf0, { lightsOn: true, police: true });
policeCar.visible = false;
scene.add(policeCar);
const police = { active: false, x: -300, z: -3.1, dir: 1, cooldown: 20, speed: 17 };

// ---------- Personen ----------
function mat(color, rough) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough === undefined ? 0.82 : rough, metalness: 0.03 });
}
function buildPerson(look) {
  const g = new THREE.Group();
  const skin = mat(look.skin, 0.62);
  const clothes = mat(look.clothes, 0.88);
  const pants = mat(look.pants, 0.9);
  const hairM = mat(look.hair, 0.95);
  const shoeM = mat(pick([0xe8e8ec, 0x14161c, 0xffc21c, 0xff5c5c]), 0.55);

  const hips = new THREE.Group();
  hips.position.y = 0.98;
  g.add(hips);
  // Becken + Oberkörper (Jacke/Hoodie)
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.14, 4, 10), pants);
  pelvis.scale.set(1.12, 0.9, 0.82);
  pelvis.castShadow = true;
  hips.add(pelvis);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.255, 0.42, 6, 14), clothes);
  torso.position.y = 0.42;
  torso.scale.set(1.18, 1, 0.8);
  torso.castShadow = true;
  hips.add(torso);
  // Reißverschluss / Shirt-Streifen
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.03),
    mat(look.shirt || 0xe8e8ec, 0.8));
  zip.position.set(0, 0.42, 0.215);
  hips.add(zip);
  if (look.player) {
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 22),
      new THREE.MeshStandardMaterial({ color: 0xffc21c, roughness: 0.25, metalness: 0.95 }));
    chain.position.set(0, 0.66, 0.14);
    chain.rotation.x = 0.5;
    hips.add(chain);
    const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd94d, roughness: 0.2, metalness: 1 }));
    pendant.position.set(0, 0.5, 0.24);
    hips.add(pendant);
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.24), mat(0x1c2130, 0.9));
    backpack.position.set(0, 0.44, -0.3);
    backpack.castShadow = true;
    hips.add(backpack);
    const bpStripe = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.09, 0.25), mat(0xffc21c, 0.7));
    bpStripe.position.set(0, 0.56, -0.3);
    hips.add(bpStripe);
  }
  // Arme (Schulter-Gelenke)
  function arm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.33, 0.66, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.3, 4, 10), clothes);
    upper.position.y = -0.2; upper.castShadow = true;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.42;
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.26, 4, 10),
      look.shortSleeve ? skin : clothes);
    fore.position.y = -0.17; fore.castShadow = true;
    elbow.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), skin);
    hand.position.y = -0.38; hand.scale.set(0.85, 1.15, 0.9);
    elbow.add(hand);
    shoulder.add(elbow);
    shoulder.rotation.z = side * 0.09;
    hips.add(shoulder);
    return { shoulder, elbow };
  }
  const armL = arm(-1), armR = arm(1);
  // Beine (Hüft-Gelenke)
  function leg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, -0.05, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.32, 4, 10), pants);
    thigh.position.y = -0.24; thigh.castShadow = true;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.48;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.3, 4, 10), pants);
    shin.position.y = -0.2; shin.castShadow = true;
    knee.add(shin);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.3), shoeM);
    shoe.position.set(0, -0.42, 0.06); shoe.castShadow = true;
    knee.add(shoe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.32), mat(0xf2f2f5, 0.6));
    sole.position.set(0, -0.475, 0.06);
    knee.add(sole);
    hip.add(knee);
    hips.add(hip);
    return { hip, knee };
  }
  const legL = leg(-1), legR = leg(1);
  // Kopf
  const neck = new THREE.Group();
  neck.position.y = 0.82;
  hips.add(neck);
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.16, 10), skin);
  neckMesh.position.y = 0.02;
  neck.add(neckMesh);
  const head = new THREE.Group();
  head.position.y = 0.24;
  neck.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.185, 20, 16), skin);
  skull.scale.set(0.92, 1.08, 0.98);
  skull.castShadow = true;
  head.add(skull);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), skin);
  jaw.position.set(0, -0.09, 0.045);
  jaw.scale.set(0.9, 0.85, 0.95);
  head.add(jaw);
  // Nase, Augen, Brauen, Mund
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8), skin);
  nose.position.set(0, -0.02, 0.185);
  nose.rotation.x = Math.PI / 2.4;
  head.add(nose);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x14100c });
  for (const ex of [-0.065, 0.065]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
    eye.position.set(ex, 0.03, 0.165);
    head.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.02), hairM);
    brow.position.set(ex, 0.085, 0.17);
    brow.rotation.z = ex < 0 ? -0.12 : 0.12;
    head.add(brow);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), skin);
    ear.position.set(ex * 2.45, 0, 0);
    ear.scale.set(0.5, 1, 0.75);
    head.add(ear);
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.02),
    mat(0x8a4a3a, 0.7));
  mouth.position.set(0, -0.115, 0.165);
  head.add(mouth);
  if (look.beard) {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12), hairM);
    beard.position.set(0, -0.1, 0.055);
    beard.scale.set(0.95, 0.95, 0.95);
    head.add(beard);
    const faceCut = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), skin);
    faceCut.position.set(0, -0.015, 0.075);
    faceCut.scale.set(0.88, 0.95, 0.9);
    head.add(faceCut);
    // Nase/Augen/Mund wieder vor den Bart holen
    nose.position.z = 0.2;
    mouth.position.z = 0.185;
  }
  // Frisuren
  if (look.style === "cap") {
    const capMat = mat(look.cap, 0.8);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
    dome.position.y = 0.045; dome.scale.set(0.95, 0.9, 1);
    dome.castShadow = true;
    head.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.025, 16, 1, false, -0.7, 1.4), capMat);
    brim.position.set(0, 0.075, 0.16);
    brim.scale.set(1, 1, 1.25);
    head.add(brim);
  } else if (look.style === "beanie") {
    const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      mat(look.cap, 0.95));
    beanie.position.y = 0.05; beanie.scale.set(0.95, 0.95, 1);
    beanie.castShadow = true;
    head.add(beanie);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.035, 8, 22), mat(look.cap, 0.95));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.055;
    head.add(rim);
  } else if (look.style === "hood") {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.85), clothes);
    hood.position.set(0, 0.03, -0.045);
    hood.scale.set(1, 1.1, 1.05);
    hood.castShadow = true;
    head.add(hood);
    const faceHole = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), skin);
    faceHole.position.set(0, -0.01, 0.045);
    faceHole.scale.set(0.88, 1.05, 0.95);
    head.add(faceHole);
    nose.position.z = 0.215;
    mouth.position.z = 0.2;
  } else if (look.style === "long") {
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hairM);
    hairTop.position.y = 0.04; hairTop.scale.set(0.97, 1, 1.02);
    hairTop.castShadow = true;
    head.add(hairTop);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, 0.12), hairM);
    hairBack.position.set(0, -0.22, -0.15);
    hairBack.castShadow = true;
    head.add(hairBack);
    for (const hx of [-0.17, 0.17]) {
      const strand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.1), hairM);
      strand.position.set(hx, -0.16, 0.05);
      head.add(strand);
    }
  } else { // kurze Haare / Fade
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.195, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM);
    hairTop.position.y = 0.05; hairTop.scale.set(0.94, 0.92, 1);
    hairTop.castShadow = true;
    head.add(hairTop);
  }
  g.scale.setScalar(look.scale || 1);
  g.userData.parts = { hips, head, armL, armR, legL, legR };
  return g;
}
function animatePerson(mesh, phase, speedFactor, t, talking) {
  const p = mesh.userData.parts;
  const run = clamp(speedFactor, 0, 1.6);
  const swing = Math.sin(phase) * (0.35 + run * 0.45);
  const moving = speedFactor > 0.04;
  if (moving) {
    p.legL.hip.rotation.x = swing;
    p.legR.hip.rotation.x = -swing;
    p.legL.knee.rotation.x = Math.max(0, -Math.cos(phase)) * (0.5 + run * 0.7);
    p.legR.knee.rotation.x = Math.max(0, Math.cos(phase)) * (0.5 + run * 0.7);
    p.armL.shoulder.rotation.x = -swing * 0.85;
    p.armR.shoulder.rotation.x = swing * 0.85;
    p.armL.elbow.rotation.x = -0.35 - Math.max(0, Math.sin(phase)) * 0.5 * run;
    p.armR.elbow.rotation.x = -0.35 - Math.max(0, -Math.sin(phase)) * 0.5 * run;
    p.hips.position.y = 0.98 + Math.abs(Math.cos(phase)) * 0.045 * (0.6 + run);
    p.hips.rotation.x = 0.06 + run * 0.13;
    p.hips.rotation.y = Math.sin(phase) * 0.07;
    p.head.rotation.x = -0.04;
  } else {
    const breathe = Math.sin(t * 1.7 + phase) * 0.02;
    p.legL.hip.rotation.x = lerp(p.legL.hip.rotation.x, 0.03, 0.12);
    p.legR.hip.rotation.x = lerp(p.legR.hip.rotation.x, -0.03, 0.12);
    p.legL.knee.rotation.x = lerp(p.legL.knee.rotation.x, 0.04, 0.12);
    p.legR.knee.rotation.x = lerp(p.legR.knee.rotation.x, 0.04, 0.12);
    p.armL.shoulder.rotation.x = breathe;
    p.armR.shoulder.rotation.x = talking ? -0.55 + Math.sin(t * 5.2) * 0.22 : -breathe;
    p.armL.elbow.rotation.x = -0.22;
    p.armR.elbow.rotation.x = talking ? -0.9 + Math.cos(t * 4.6) * 0.3 : -0.22;
    p.hips.position.y = 0.98 + breathe * 0.4;
    p.hips.rotation.x = lerp(p.hips.rotation.x, 0.015, 0.1);
    p.hips.rotation.y = Math.sin(t * 0.6 + phase) * 0.05;
    p.head.rotation.y = talking ? Math.sin(t * 2.1) * 0.14 : Math.sin(t * 0.45 + phase) * 0.3;
    p.head.rotation.x = Math.sin(t * 0.8 + phase) * 0.05;
  }
}
function nameSprite(name, colorHex) {
  const tex = canvasTexture(320, 96, (g, w, h) => {
    g.fillStyle = "rgba(6,9,20,.72)";
    const r = 34;
    g.beginPath();
    g.roundRect(46, 22, w - 92, 52, r);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = colorHex;
    g.beginPath(); g.arc(84, 48, 13, 0, 7); g.fill();
    g.strokeStyle = "rgba(0,0,0,.6)"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#ffffff";
    g.font = "800 34px Arial";
    g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText(name, 108, 50);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, depthWrite: false
  }));
  sprite.scale.set(2.15, 0.65, 1);
  sprite.position.y = 2.32;
  return sprite;
}

// ---------- Spieler & NPCs ----------
const player = {
  pos: new THREE.Vector3(-14, 0, 10.4),
  heading: Math.PI / 2, phase: 0, speedFactor: 0, moving: false
};
const playerMesh = buildPerson({
  skin: "#c68642", clothes: "#14161f", pants: "#1f2430", hair: "#14100c",
  cap: "#ffc21c", style: "cap", beard: true, player: true, scale: 1.02, shirt: "#ffc21c"
});
playerMesh.position.copy(player.pos);
scene.add(playerMesh);

let npcs = [];
function makeNPCData() {
  const mood = pick(MOODS);
  let want;
  if (mood.id === "kenner") want = pick(["static", "frozen", "rosin", "cali"]);
  else if (mood.id === "party") want = pick(["speed", "mdma", "koks", "cali", "static"]);
  else if (mood.id === "knapp") want = pick(["gruen", "hash", "amnesia"]);
  else want = pick(PRODUCTS).id;
  const rich = mood.id === "kenner" || mood.id === "party";
  const female = Math.random() < 0.34;
  const side = Math.random() < 0.5 ? -1 : 1;
  return {
    name: pick(NPC_NAMES), mood, want,
    budget: Math.round(rand(rich ? 120 : 35, rich ? 520 : 190)),
    pos: new THREE.Vector3(rand(-90, 90), 0.22, side * rand(9.2, 12.1)),
    side, heading: Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2,
    speed: rand(1.15, 2.1), phase: rand(0, 6), state: "walk", stateT: rand(2, 9),
    look: {
      skin: pick(SKIN), clothes: pick(CLOTHES), pants: pick(PANTS), hair: pick(HAIR),
      cap: pick(CLOTHES),
      style: female ? pick(["long", "long", "beanie", "cap"]) : pick(["cap", "hood", "hair", "hair", "beanie"]),
      beard: !female && Math.random() < 0.55,
      shortSleeve: Math.random() < 0.25,
      shirt: pick([0xe8e8ec, 0xffc21c, 0xff5c5c, 0x57c7ff]),
      scale: rand(0.94, 1.05)
    },
    served: false, mesh: null, label: null
  };
}
function spawnNPCs() {
  for (const n of npcs) if (n.mesh) scene.remove(n.mesh);
  npcs = [];
  for (let i = 0; i < 18; i++) {
    const n = makeNPCData();
    n.pos.x = -90 + i * (180 / 17) + rand(-4, 4);
    n.mesh = buildPerson(n.look);
    n.mesh.position.copy(n.pos);
    n.label = nameSprite(n.name, PRODUCT_BY_ID[n.want].color);
    n.mesh.add(n.label);
    scene.add(n.mesh);
    npcs.push(n);
  }
}
spawnNPCs();
function respawnNPC(n) {
  const fresh = makeNPCData();
  const mesh = n.mesh;
  Object.assign(n, fresh, { mesh });
  n.pos.set(fresh.side > 0 ? rand(-90, -70) : rand(70, 90), 0.22, fresh.pos.z);
  if (n.label) { mesh.remove(n.label); }
  n.label = nameSprite(n.name, PRODUCT_BY_ID[n.want].color);
  mesh.add(n.label);
  n.served = false;
}

// ---------- Steuerung ----------
const input = { x: 0, y: 0 };
const keys = {};
let sprintHeld = false;
window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "e") tryInteract();
  if (e.key === "Shift") sprintHeld = true;
  if (e.key === "Escape") { closePanel(); closeSell(); }
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) e.preventDefault();
});
window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
  if (e.key === "Shift") sprintHeld = false;
});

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
joy.addEventListener("pointerdown", e => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyMove(e); e.stopPropagation(); });
joy.addEventListener("pointermove", e => { if (e.pointerId === joyId) joyMove(e); });
joy.addEventListener("pointerup", joyEnd);
joy.addEventListener("pointercancel", joyEnd);

const sprintBtn = $("btn-sprint");
sprintBtn.addEventListener("pointerdown", e => { sprintHeld = true; sprintBtn.classList.add("active"); e.preventDefault(); });
for (const ev of ["pointerup", "pointercancel", "pointerleave"])
  sprintBtn.addEventListener(ev, () => { sprintHeld = false; sprintBtn.classList.remove("active"); });

// Kamera: Wischen auf rechter Bildschirmhälfte / Maus ziehen
let camYaw = Math.PI, camPitch = 0.27;
let camDist = 7.1;
let dragId = null, dragLast = null;
canvas.addEventListener("pointerdown", e => {
  if (e.clientX < window.innerWidth * 0.32 && e.pointerType === "touch") return;
  dragId = e.pointerId; dragLast = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", e => {
  if (e.pointerId !== dragId || !dragLast) return;
  const dx = e.clientX - dragLast.x, dy = e.clientY - dragLast.y;
  dragLast = { x: e.clientX, y: e.clientY };
  camYaw -= dx * 0.0052;
  camPitch = clamp(camPitch + dy * 0.0038, 0.08, 1.05);
});
for (const ev of ["pointerup", "pointercancel"])
  canvas.addEventListener(ev, () => { dragId = null; dragLast = null; });
canvas.addEventListener("wheel", e => {
  camDist = clamp(camDist + e.deltaY * 0.01, 4.5, 13);
}, { passive: true });

function collide(pos, radius) {
  pos.x = clamp(pos.x, -BOUNDS.x, BOUNDS.x);
  pos.z = clamp(pos.z, -BOUNDS.z, BOUNDS.z);
  for (const c of colliders) {
    const nx = clamp(pos.x, c.minX, c.maxX);
    const nz = clamp(pos.z, c.minZ, c.maxZ);
    const dx = pos.x - nx, dz = pos.z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius) {
      if (d2 > 0.0001) {
        const d = Math.sqrt(d2);
        pos.x = nx + dx / d * radius;
        pos.z = nz + dz / d * radius;
      } else {
        // Mittelpunkt in der Box: zur nächsten Kante schieben
        const left = pos.x - c.minX, right = c.maxX - pos.x;
        const top = pos.z - c.minZ, bottom = c.maxZ - pos.z;
        const m = Math.min(left, right, top, bottom);
        if (m === left) pos.x = c.minX - radius;
        else if (m === right) pos.x = c.maxX + radius;
        else if (m === top) pos.z = c.minZ - radius;
        else pos.z = c.maxZ + radius;
      }
    }
  }
}

// Minimap
const minimap = $("minimap").getContext("2d");
function drawMinimap(t) {
  const W = 132, C = W / 2, range = 58;
  const scale = C / range;
  minimap.clearRect(0, 0, W, W);
  minimap.fillStyle = "#10162b";
  minimap.fillRect(0, 0, W, W);
  const px = x => C + (x - player.pos.x) * scale;
  const pz = z => C + (z - player.pos.z) * scale;
  minimap.fillStyle = "#232c4a";
  minimap.fillRect(0, pz(-7.5), W, 15 * scale);
  for (const cx of [-62, 0, 62]) minimap.fillRect(px(cx - 6.5), 0, 13 * scale, W);
  minimap.strokeStyle = "rgba(243,210,122,.55)";
  minimap.setLineDash([5, 5]);
  minimap.beginPath(); minimap.moveTo(0, pz(0)); minimap.lineTo(W, pz(0)); minimap.stroke();
  minimap.setLineDash([]);
  for (const n of npcs) {
    if (n.served) continue;
    const x = px(n.pos.x), y = pz(n.pos.z);
    if (x < 4 || x > W - 4 || y < 4 || y > W - 4) continue;
    minimap.fillStyle = PRODUCT_BY_ID[n.want].color;
    minimap.beginPath(); minimap.arc(x, y, 3.4, 0, 7); minimap.fill();
    minimap.strokeStyle = "rgba(0,0,0,.6)"; minimap.stroke();
  }
  if (police.active) {
    minimap.fillStyle = Math.floor(t * 4) % 2 ? "#2f7bff" : "#ffffff";
    minimap.beginPath(); minimap.arc(px(police.x), pz(police.z), 5, 0, 7); minimap.fill();
  }
  // Spieler-Pfeil
  minimap.save();
  minimap.translate(C, C);
  minimap.rotate(Math.PI - player.heading);
  minimap.fillStyle = "#ffc21c";
  minimap.beginPath();
  minimap.moveTo(0, -8); minimap.lineTo(5.5, 6); minimap.lineTo(0, 3); minimap.lineTo(-5.5, 6);
  minimap.closePath(); minimap.fill();
  minimap.strokeStyle = "#000"; minimap.lineWidth = 1.4; minimap.stroke();
  minimap.restore();
}

// ---------- Spiel-Update ----------
let started = false;
let nearestNPC = null;
let priceTick = 0;
function findNearest() {
  let best = null, bestD = 3.4;
  for (const n of npcs) {
    if (n.served) continue;
    const d = Math.hypot(n.pos.x - player.pos.x, n.pos.z - player.pos.z);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

function update(dt, t) {
  clockMin += dt * 1.15; // ~1 Spielminute pro Sekunde
  if (clockMin >= 29 * 60) clockMin = 22 * 60; // Nacht bleibt Nacht
  const dialogOpen = !$("sellbox").classList.contains("hidden") ||
    !$("panel").classList.contains("hidden");

  // Bewegung kamerarelativ
  let mx = input.x, my = input.y;
  if (keys["a"] || keys["arrowleft"]) mx -= 1;
  if (keys["d"] || keys["arrowright"]) mx += 1;
  if (keys["w"] || keys["arrowup"]) my -= 1;
  if (keys["s"] || keys["arrowdown"]) my += 1;
  const len = Math.hypot(mx, my);
  player.moving = len > 0.12 && !dialogOpen;
  const sprinting = sprintHeld && player.moving;
  const baseSpeed = (S.upgrades.car ? 6.1 : 5.2) * (sprinting ? 1.62 : 1);
  if (player.moving) {
    const nx = mx / Math.max(1, len), ny = my / Math.max(1, len);
    // Kamera-Vorwärts (auf Boden projiziert)
    const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
    const rightX = -fwdZ, rightZ = fwdX;
    const wx = rightX * nx + fwdX * (-ny);
    const wz = rightZ * nx + fwdZ * (-ny);
    const wl = Math.hypot(wx, wz) || 1;
    player.pos.x += wx / wl * baseSpeed * dt * Math.min(1, len);
    player.pos.z += wz / wl * baseSpeed * dt * Math.min(1, len);
    collide(player.pos, 0.42);
    const targetHeading = Math.atan2(wx / wl, wz / wl);
    player.heading = angleLerp(player.heading, targetHeading, 1 - Math.pow(0.0001, dt));
    player.phase += dt * (sprinting ? 13.5 : 9.5);
    player.speedFactor = lerp(player.speedFactor, sprinting ? 1.45 : 0.85, 0.18);
  } else {
    player.speedFactor = lerp(player.speedFactor, 0, 0.2);
    if (sellNPC) {
      const target = Math.atan2(sellNPC.pos.x - player.pos.x, sellNPC.pos.z - player.pos.z);
      player.heading = angleLerp(player.heading, target, 0.08);
    }
  }
  player.pos.y = (Math.abs(player.pos.z) > 7.5 && Math.abs(player.pos.z) < 13) ||
    [-62, 0, 62].some(cx => Math.abs(player.pos.x - cx) > 6.5 && Math.abs(player.pos.x - cx) < 11)
    ? 0.22 : 0.02;
  playerMesh.position.copy(player.pos);
  playerMesh.rotation.y = player.heading;
  animatePerson(playerMesh, player.phase, player.speedFactor, t, !!sellNPC);

  // NPCs
  for (const n of npcs) {
    const distP = Math.hypot(n.pos.x - player.pos.x, n.pos.z - player.pos.z);
    if (n.served) {
      n.pos.x += Math.sin(n.heading) * 2.6 * dt;
      n.pos.z += Math.cos(n.heading) * 2.6 * dt;
      n.phase += dt * 10;
      if (Math.abs(n.pos.x) > 98 || Math.abs(n.pos.z) > 60) respawnNPC(n);
    } else if (sellNPC === n) {
      const target = Math.atan2(player.pos.x - n.pos.x, player.pos.z - n.pos.z);
      n.heading = angleLerp(n.heading, target, 0.12);
    } else {
      n.stateT -= dt;
      if (n.stateT <= 0) {
        n.state = Math.random() < 0.66 ? "walk" : "idle";
        if (Math.random() < 0.42) n.heading += Math.PI;
        n.stateT = rand(2.5, 8);
      }
      if (n.state === "walk" && distP > 1.6) {
        n.pos.x += Math.sin(n.heading) * n.speed * dt;
        n.pos.z += Math.cos(n.heading) * n.speed * dt;
        n.phase += dt * 8.2;
        // Auf Gehweg bleiben, an Enden umdrehen
        n.pos.z = clamp(n.pos.z, n.side > 0 ? 8.6 : -12.6, n.side > 0 ? 12.6 : -8.6);
        if (n.pos.x > 93) { n.pos.x = 93; n.heading = -Math.PI / 2; }
        if (n.pos.x < -93) { n.pos.x = -93; n.heading = Math.PI / 2; }
        collide(n.pos, 0.4);
      } else if (distP < 7) {
        const target = Math.atan2(player.pos.x - n.pos.x, player.pos.z - n.pos.z);
        n.heading = angleLerp(n.heading, target, 0.05);
      }
    }
    n.mesh.position.copy(n.pos);
    n.mesh.rotation.y = n.heading;
    const moving = n.served || (n.state === "walk" && distP > 1.6 && sellNPC !== n);
    animatePerson(n.mesh, n.phase, moving ? 0.55 : 0, t, sellNPC === n);
    if (n.label) n.label.visible = distP < 30 && !n.served;
  }

  // Verkehr
  for (const car of traffic) {
    let targetSpeed = car.baseSpeed;
    const aheadX = car.mesh.position.x + car.dir * 7;
    if (Math.abs(player.pos.z - car.lane) < 2.2 &&
        Math.sign(player.pos.x - car.mesh.position.x) === car.dir &&
        Math.abs(player.pos.x - car.mesh.position.x) < 9) {
      targetSpeed = 0; // bremst für den Spieler
    }
    car.speed = lerp(car.speed, targetSpeed, dt * (targetSpeed === 0 ? 2.4 : 0.7));
    car.mesh.position.x += car.dir * car.speed * dt;
    if (car.mesh.position.x > 118) car.mesh.position.x = -118;
    if (car.mesh.position.x < -118) car.mesh.position.x = 118;
    for (const w of car.mesh.userData.wheels) w.rotation.z -= car.dir * car.speed * dt / 0.37;
    void aheadX;
  }

  // Heat kühlt langsam ab
  if (S.heat > 0) S.heat = Math.max(0, S.heat - dt * (S.upgrades.lookout ? 0.55 : 0.32));
  // Polizei bei hoher Heat
  police.cooldown -= dt;
  if (!police.active && S.heat >= 55 && police.cooldown <= 0) {
    police.active = true;
    police.dir = Math.random() < 0.5 ? 1 : -1;
    police.z = police.dir > 0 ? -3.1 : 3.1;
    police.x = clamp(player.pos.x - police.dir * 75, -112, 112);
    policeCar.visible = true;
    toast("Polizei in der Nähe! Bleib cool, keine Deals jetzt.");
  }
  if (police.active) {
    police.x += police.dir * police.speed * dt;
    policeCar.position.set(police.x, 0.02, police.z);
    policeCar.rotation.y = police.dir > 0 ? 0 : Math.PI;
    for (const w of policeCar.userData.wheels) w.rotation.z -= police.dir * police.speed * dt / 0.37;
    const fx = policeCar.userData.policeFx;
    const blink = Math.floor(t * 5) % 2 === 0;
    if (fx) {
      fx.flash.material.opacity = blink ? 0.85 : 0.12;
      fx.pl.intensity = blink ? 60 : 4;
      fx.blueMat.color.setHex(blink ? 0x5ea2ff : 0x1d4ed8);
    }
    if (Math.abs(police.x - player.pos.x) < 5 && Math.abs(police.z - player.pos.z) < 6 &&
        bagUsed() > 0 && Math.random() < dt * 0.5) {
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
      policeCar.visible = false;
      save(); updateHUD();
    }
    if (police.x < -118 || police.x > 118) {
      police.active = false; police.cooldown = rand(25, 50);
      policeCar.visible = false;
    }
  }

  // Kurse bewegen sich leicht
  priceTick += dt;
  if (priceTick > 6) {
    priceTick = 0;
    for (const p of PRODUCTS) {
      const drift = rand(-0.015, 0.015);
      S.prices[p.id] = clamp(S.prices[p.id] * (1 + drift), p.base * 0.78, p.base * 1.32);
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
    btn.disabled = !!sellNPC;
    btn.textContent = bagUsed() > 0 ? "KUNDE SUCHEN" : "WARE KAUFEN";
  }
  drawMinimap(t);
  updateHUD();
}

// Kamera + Effekte (läuft auch im Startbildschirm als Vorschau)
const camTarget = new THREE.Vector3();
const camPos = new THREE.Vector3(-14, 4, 20);
const raycaster = new THREE.Raycaster();
function updateCamera(dt, t) {
  if (!started) {
    // Langsame Orbit-Vorschau über der Straße
    const a = t * 0.07;
    camera.position.set(Math.sin(a) * 26, 9.5, Math.cos(a) * 26 + 6);
    camera.lookAt(0, 2.2, 0);
    return;
  }
  camTarget.set(player.pos.x, player.pos.y + 1.75, player.pos.z);
  const desired = new THREE.Vector3(
    camTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
    camTarget.y + Math.sin(camPitch) * camDist,
    camTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
  );
  // Kamera-Kollision mit Gebäuden: Strahl vom Spieler zur Wunschposition
  const dir = desired.clone().sub(camTarget);
  const dist = dir.length();
  raycaster.set(camTarget, dir.normalize());
  raycaster.far = dist;
  const hits = raycaster.intersectObjects(buildingMeshes, false);
  if (hits.length && hits[0].distance < dist) {
    const safe = Math.max(1.6, hits[0].distance - 0.45);
    desired.copy(camTarget).add(dir.multiplyScalar(safe));
  }
  desired.y = Math.max(desired.y, 0.7);
  const k = 1 - Math.pow(0.000001, dt);
  camPos.lerp(desired, clamp(k, 0, 1));
  camera.position.copy(camPos);
  camera.lookAt(camTarget.x, camTarget.y + 0.25, camTarget.z);
  // Mond-Schatten folgt dem Spieler
  moonLight.position.set(player.pos.x - 45, 70, player.pos.z - 30);
  moonLight.target.position.copy(player.pos);
}
function updateEffects(dt, t) {
  for (const b of beacons) b.material.color.setHex(Math.sin(t * 2.2 + b.userData.beacon) > 0.4 ? 0xff3b30 : 0x57120f);
  for (const s of neonSigns) {
    if (s.userData.flicker >= 0) {
      const f = Math.sin(t * 31 + s.userData.flicker) + Math.sin(t * 7.3 + s.userData.flicker * 2);
      s.material.opacity = f > 1.55 ? 0.35 : 1;
      s.material.transparent = true;
    }
  }
  if (rain && rain.visible) {
    const pos = rain.geometry.attributes.position;
    const cx = camera.position.x, cz = camera.position.z;
    for (let i = 0; i < rainVel.length; i++) {
      let y = pos.getY(i * 2) - rainVel[i] * dt;
      let x = pos.getX(i * 2) + dt * 2.2;
      let z = pos.getZ(i * 2);
      if (y < 0) {
        y = rand(24, 36);
        x = cx + rand(-55, 55);
        z = cz + rand(-55, 55);
      }
      if (Math.abs(x - cx) > 60) x = cx + rand(-55, 55);
      if (Math.abs(z - cz) > 60) z = cz + rand(-55, 55);
      pos.setXYZ(i * 2, x, y, z);
      pos.setXYZ(i * 2 + 1, x + 0.12, y - 0.85, z);
    }
    pos.needsUpdate = true;
  }
}
// ---------- Verkaufen ----------
let sellNPC = null, sellProduct = null, sellQty = 1;
function offerPrice(npc, productId) {
  const prod = PRODUCT_BY_ID[productId];
  let factor = npc.mood.pay;
  if (productId === npc.want) factor *= 1.06;              // genau das Gesuchte
  else if (prod.hot && npc.mood.id === "kenner") factor *= 1.03;
  else factor *= 0.92;                                     // Ersatzware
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
  sellNPC.heading = sellNPC.pos.x < 0 ? -Math.PI/2 : Math.PI/2; if (sellNPC.label) sellNPC.label.visible = false;
  log(sellQty + " g " + p.name + " an " + sellNPC.name + " für " + fmt(total) + " verkauft. (+" + repGain + " Ruf)");
  toast("Deal! +" + fmt(total) + " · +" + repGain + " Ruf" + (S.heat >= 70 ? " · Heat gefährlich hoch!" : ""));
  closeSell(); save(); updateHUD();
});

// ---------- Panels ----------
let currentTab = "street";
const TABS = { market: "Kurse (€/g)", suppliers: "Einkaufen", inventory: "Rucksack", more: "Mehr" };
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
    add('<div class="section-title">Grafik</div>');
    const qBtn = document.createElement("button");
    qBtn.className = "action-btn secondary";
    qBtn.textContent = quality === "high" ? "Grafik: Hoch (Schatten + Regen) – tippen für Flüssig" : "Grafik: Flüssig – tippen für Hoch";
    qBtn.addEventListener("click", () => {
      quality = quality === "high" ? "smooth" : "high";
      try { localStorage.setItem(QUALITY_KEY, quality); } catch (e) {}
      applyQuality();
      toast(quality === "high" ? "Grafik: Hoch" : "Grafik: Flüssig (mehr FPS)");
      renderPanel();
    });
    body.appendChild(qBtn);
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
    const change = rand(-0.14, 0.16);
    S.prices[p.id] = clamp(p.base * rand(0.86, 1.18) * (1 + change * 0.4), p.base * 0.78, p.base * 1.32);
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


// ---------- Start & Loop ----------
$("btn-start").addEventListener("click", () => {
  started = true;
  $("startscreen").classList.add("hidden");
  camYaw = player.heading + Math.PI;
  camPos.set(player.pos.x, 4.5, player.pos.z + 8);
  updateHUD();
  if (bagUsed() <= 0) toast("Geh unten auf „Einkaufen“ und kauf deine erste Ware.");
  else toast("Weiter geht's, " + rankName() + ". Tag " + S.day + ".");
});
$("btn-reset").addEventListener("click", () => {
  if (confirm("Spielstand wirklich löschen und von vorne anfangen?")) {
    S = freshState(); save(); updateHUD(); spawnNPCs();
    toast("Neuer Spielstand. 600 € Start-Cash.");
  }
});
$("btn-interact").addEventListener("click", tryInteract);
function tryInteract() {
  if (!started) return;
  if (bagUsed() <= 0) { toast("Rucksack leer! Kauf erst was ein."); openPanel("suppliers"); return; }
  if (nearestNPC) openSell(nearestNPC);
  else toast("Lauf zu einer Person mit Namensschild.");
}
updateHUD();
applyQuality();

// Auto-Qualität: bei dauerhaft niedrigen FPS sanft runterregeln
let fpsAcc = 0, fpsCount = 0, fpsChecked = false;
let lastT = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const t = now / 1000;
  if (started) {
    update(dt, t);
    if (!fpsChecked && quality === "high") {
      fpsAcc += dt; fpsCount++;
      if (fpsCount >= 240) {
        fpsChecked = true;
        const avgFps = fpsCount / fpsAcc;
        if (avgFps < 27) {
          quality = "smooth";
          try { localStorage.setItem(QUALITY_KEY, quality); } catch (e) {}
          applyQuality();
          toast("Grafik automatisch auf „Flüssig“ gestellt für mehr FPS.");
        }
      }
    }
  } else {
    // NPCs auch in der Vorschau lebendig halten
    for (const n of npcs) {
      n.pos.x += Math.sin(n.heading) * n.speed * dt;
      if (n.pos.x > 93) n.heading = -Math.PI / 2;
      if (n.pos.x < -93) n.heading = Math.PI / 2;
      n.phase += dt * 8.2;
      n.mesh.position.copy(n.pos);
      n.mesh.rotation.y = n.heading;
      animatePerson(n.mesh, n.phase, 0.55, t, false);
      if (n.label) n.label.visible = false;
    }
    for (const car of traffic) {
      car.mesh.position.x += car.dir * car.speed * dt;
      if (car.mesh.position.x > 118) car.mesh.position.x = -118;
      if (car.mesh.position.x < -118) car.mesh.position.x = 118;
      for (const w of car.mesh.userData.wheels) w.rotation.z -= car.dir * car.speed * dt / 0.37;
    }
    drawMinimap(t);
  }
  updateCamera(dt, t);
  updateEffects(dt, t);
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);

// Service Worker (Offline)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
