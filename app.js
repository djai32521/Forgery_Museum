/* app.js — 화면 흐름: 전시실 → 의뢰 → 감정대(렌즈·채집) → 판정과 근거 → 결과, 무한 경매, 범인 지목, 화가와 대화 */
import { $, $$, S, DEMO, t, esc, store, initCore, setupChrome, applyI18n, toast, tone, noise, gemini, langName } from "./core.js";
import { SCENES, paintScene } from "./paint.js";
import { buildLayers } from "./layers.js";
import { Desk } from "./gl.js";
import * as L from "./logic.js";
initCore("forgery");
let sv = store.get("save", {}); sv = { stars: [], best: [], dex: [], traces: [], auc: [0, 0], done: false, ...sv }; const save = () => store.set("save", sv);
const coarse = matchMedia("(pointer:coarse)").matches; document.body.classList.toggle("coarse", coarse);
const PW = coarse && Math.min(screen.width, screen.height) < 700 ? 1100 : 1500, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let D; try { D = new Desk($("#cv")); } catch (e) { $("#veil").innerHTML = t("glErr"); throw e; }

/* ---------- 그림 준비 ---------- */
const breath = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }), cache = new Map(); let chain = Promise.resolve();
const canvasFor = (scene, flip) => { const k = scene + (flip ? 1 : 0); if (!cache.has(k)) { if (cache.size >= 4) cache.delete(cache.keys().next().value); cache.set(k, (chain = chain.then(() => { let n = 0; return paintScene(scene, 3, PW, { flip, tick: () => { n++; const b = $("#loadBar"); if (b) b.style.width = Math.min(96, n * 1.5) + "%"; return breath(); } }); }))); } return cache.get(k); };
const thumbs = {}; const thumb = (s) => (thumbs[s] ??= (chain = chain.then(async () => (await paintScene(s, 3, 400, { quick: true })).col.toDataURL("image/jpeg", 0.88))));
const paintThumbs = () => $$("[data-th]").forEach(async (e) => { const u = await thumb(e.dataset.th); e.style.backgroundImage = `url(${u})`; });
const name = (c) => t("title_" + c.scene), build = async (c) => buildLayers(await canvasFor(c.scene, c.flip), c, { expo: t("expo"), title: name(c) });

/* ---------- 아이콘 ---------- */
const svg = (p) => `<svg viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" aria-hidden="true">${p}</svg>`;
const IC = {
  loupe: svg('<circle cx="20" cy="20" r="13" fill="#e9dfc4" stroke="#d8b36a"/><path d="M30 30l12 12" stroke="#d8b36a" stroke-width="6"/><path d="M13 24c4-10 5 4 8-3s3 2 6-1" stroke="#7c2a1e"/>'),
  ir: svg('<rect x="5" y="8" width="38" height="32" rx="2" fill="#c9c4b8" stroke="#8d877b"/><path d="M11 33l8-15 7 10 4-5 7 10M31 16h.1" stroke="#2a2420"/><path d="M11 33l9-17" stroke="#2a2420" stroke-width="1.5"/>'),
  uv: svg('<circle cx="24" cy="24" r="18" fill="#3a22b8" stroke="#8d74ff"/><circle cx="18" cy="20" r="6" fill="#d7ff4a" stroke="none"/><path d="M27 32c4-1 7-4 8-8" stroke="#12062e" stroke-width="6"/>'),
  back: svg('<rect x="6" y="8" width="36" height="32" fill="#b89f74" stroke="#8a6238" stroke-width="6"/><path d="M24 8v32" stroke="#8a6238" stroke-width="5"/><rect x="11" y="15" width="10" height="7" fill="#f5eedd" stroke="none"/>'),
  rake: svg('<path d="M4 13l9-5 4 8-9 5z" fill="#d8b36a" stroke="#d8b36a"/><path d="M18 15l25 8M16 20l24 15" stroke="#ffb45a" stroke-width="2"/><path d="M6 40c4-7 6 0 10-5s6 4 10-1 6 5 10 0 4 2 7 6" stroke="#f5eedd"/>'),
  moth: svg('<path d="M24 16v18M24 18C14 6 5 10 6 20c1 7 12 8 18 3M24 18C34 6 43 10 42 20c-1 7-12 8-18 3M24 26c-8 0-10 6-7 11 4 0 7-5 7-9 0 4 3 9 7 9 3-5 1-11-7-11M24 15l-5-8M24 15l5-8" stroke="#8fd0ff"/>'),
  left: svg('<path d="M10 10l10 28M20 10l10 28M30 10l10 28" stroke="#8fd0ff"/>'), gold: svg('<circle cx="14" cy="18" r="5" fill="#f0cc6a"/><circle cx="31" cy="13" r="4" fill="#f0cc6a"/><circle cx="26" cy="32" r="6" fill="#f0cc6a"/><circle cx="39" cy="29" r="3" fill="#f0cc6a"/>'), night: svg('<path d="M31 7a18 18 0 1 0 10 26A15 15 0 0 1 31 7z" stroke="#8fd0ff"/>'), glass: svg('<circle cx="14" cy="26" r="8" stroke="#8fd0ff"/><circle cx="34" cy="26" r="8" stroke="#8fd0ff"/><path d="M22 25h4M6 23l-3-6M42 23l3-6" stroke="#8fd0ff"/>'),
};
const FACE = { framer: ["#7a4a2a", "#e6b48c", 1], restorer: ["#c98a3a", "#f0c8a0", 0], dealer: ["#2a2a34", "#dba880", 1], guard: ["#4a5a78", "#c98f68", 1], director: ["#b8b4b0", "#f0cdb0", 1] };
const face = (k) => { const [h, f, g] = FACE[k]; return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 48c1-12 9-16 18-16s17 4 18 16z" fill="${k === "director" ? "#b5402f" : "#1d4038"}"/><path d="M12 24C8 6 40 4 37 24l-1 9H13z" fill="${h}"/><ellipse cx="24" cy="23" rx="9.5" ry="11.5" fill="${f}"/><path d="M14 19c4-1 8-3 10-7 3 4 6 6 11 7-1-10-6-12-11-12S14 10 14 19z" fill="${h}"/><circle cx="20" cy="23" r="1.3"/><circle cx="28" cy="23" r="1.3"/><path d="M21 29q3 2 6 0" stroke="#8a4030" stroke-width="1.4" fill="none"/>${g ? '<g fill="none" stroke="#1a1512" stroke-width="1.2"><circle cx="20" cy="23" r="3.6"/><circle cx="28" cy="23" r="3.6"/></g>' : ""}</svg>`; };

/* ---------- 렌즈 ---------- */
const lens = { tx: 0.5, ty: 0.5, on: false, touch: false, keys: new Set() }; let G = null, mode = "menu", heroTool = "ir", heroUser = 0, last = 0, fade = 0, flash = 0;
const Rr = () => (coarse ? 0.25 : 0.21), ring = $("#ring"), RC = { loupe: "#fff2cc", ir: "#ff6a55", uv: "#6a48ff", back: "#ffd27a", rake: "#ff9a3a" };
const LO = 0.15; // 렌즈 중심을 손가락 위로 띄우는 거리(그림 높이 기준)
function fit() { const w = $("#stage").clientWidth, d = Math.min(2, devicePixelRatio || 1); D.size(Math.round(w * d), Math.round(w * 0.8 * d)); }
new ResizeObserver(fit).observe($("#stage"));
const cur = () => (mode === "desk" ? G.tool : heroTool);
const cv = $("#cv");
function aim(e) { const r = cv.getBoundingClientRect(); lens.tx = clamp((e.clientX - r.left) / r.width, 0, 1); lens.ty = clamp((e.clientY - r.top) / r.height - (e.pointerType === "mouse" ? 0 : LO + 0.1), 0, 1); }
cv.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" && !lens.touch) return; aim(e); lens.on = true; heroUser = performance.now(); });
cv.addEventListener("pointerdown", (e) => { heroUser = performance.now(); const far = lens.tx; aim(e); if (e.pointerType === "mouse") { if (mode === "desk") collect(); } else { lens.touch = lens.on = true; D.s.x = lens.tx; D.s.y = lens.ty; try { cv.setPointerCapture(e.pointerId); } catch {} } });
const up = (e) => { if (e.pointerType !== "mouse") { lens.touch = lens.on = false; } }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") lens.on = false; }); cv.addEventListener("contextmenu", (e) => e.preventDefault());
const near = () => { if (!G?.lay) return null; const x = D.s.x * 1000, y = D.s.y * 800; return G.lay.spots.filter((s) => s.tools.includes(G.tool) && (s.any || Math.hypot(s.x - x, s.y - y) < s.r + 22)).sort((a, b) => !!a.any - !!b.any || G.found.has(a.kind) - G.found.has(b.kind))[0] || null; };
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (!D.ready) return; const s = D.s; s.t = now / 1000; let show = true;
  if (mode === "menu") { if (now - heroUser > 3500 || !heroUser) { const k = now / 1000; if (!heroUser) { const q = ["ir", "uv", "loupe", "rake"][((k / 5) | 0) % 4]; if (q !== heroTool) setHero(q); } lens.tx = 0.5 + 0.33 * Math.sin(k * 0.8); lens.ty = 0.5 + 0.27 * Math.sin(k * 1.13 + 1); } }
  else if (mode === "desk") {
    const K = lens.keys; if (K.size) { const v = 0.55 * dt; if (K.has("ArrowLeft")) lens.tx -= v; if (K.has("ArrowRight")) lens.tx += v; if (K.has("ArrowUp")) lens.ty -= v * 1.25; if (K.has("ArrowDown")) lens.ty += v * 1.25; lens.tx = clamp(lens.tx, 0, 1); lens.ty = clamp(lens.ty, 0, 1); }
    const act = (lens.on || K.size > 0) && !G.over && G.left > 0 && G.lay && $("#sheet").hidden; if (act) { G.left = Math.max(0, G.left - dt * L.TOOLS[G.tool].rate); if (!G.left) { toast(t("timeUp"), 3600); tone([[330, 0.2], [247, 0.35]]); hint(null); } hud(); } $(".clock").classList.toggle("run", act); show = !!G.lay && G.left > 0;
    const n = near(), hot = n && !G.found.has(n.kind) && (lens.on || K.size > 0 || coarse); ring.classList.toggle("near", !!hot && G.help && !n.any); if (hot && G.near !== n.kind) { G.near = n.kind; if (G.help) tone([[880, 0.06], [1175, 0.09]], "sine", 0.07); } if (!hot) G.near = null; tutor(hot && n);
    const wantBack = G.tool === "back" ? 1 : 0; if (s.back !== wantBack) { s.back = wantBack; $("#stage").animate([{ transform: "scaleX(.02)" }, { transform: "scaleX(1)" }], { duration: 260, easing: "ease-out" }); }
  }
  s.tool = cur(); if (mode === "menu") s.back = 0; s.r = Rr(); s.zoom = coarse ? 1.55 : 1.3; const e = 1 - Math.pow(0.0001, dt * 3); s.x += (lens.tx - s.x) * e; s.y += (lens.ty - s.y) * e; fade += ((show ? 1 : 0) - fade) * Math.min(1, dt * 9); s.on = fade; const dimT = { uv: 0.5, ir: 0.32, rake: 0.42 }[s.tool] || 0; s.dim += ((show ? dimT * (mode === "menu" ? 0.45 : 1) : 0) - s.dim) * Math.min(1, dt * 7); D.draw();
  const w = cv.clientWidth, h = cv.clientHeight, R = s.r * h; ring.hidden = fade < 0.1; ring.style.cssText = `width:${2 * R}px;height:${2 * R}px;transform:translate(${s.x * w - R}px,${s.y * h - R}px);--c:${RC[s.tool]};opacity:${fade}`;
}
requestAnimationFrame(loop);

/* ---------- 전시실 ---------- */
const starText = (n) => "★".repeat(n || 0) + "☆".repeat(3 - (n || 0)), nextCase = () => { const i = L.CASES.findIndex((_, k) => !sv.stars[k]); return i < 0 ? 8 : i; };
const toolBtn = (k, extra = "") => `<button data-t="${k}" aria-pressed="false" ${extra}>${IC[k]}<span><b>${t(k)}</b><small>${t(k + "D")}</small></span><kbd>${L.TOOLS[k].key}</kbd></button>`;
function setHero(k) { heroTool = k; $$("#heroTools button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === k)); }
const veil = (on, txt) => { $("#veil").classList.toggle("off", !on); if (on) { $("#veil span").textContent = txt || t("load"); $("#loadBar").style.width = "0"; } };
const HERO = () => ({ artist: "valdor", scene: "harbor", year: 1871, clues: ["pentG", "retouchN", "zincN", "sigG"], tools: ["uv"], trace: "night", seed: 9, hand: "R", label: "" });
let tok = 0;
async function menu() {
  const my = ++tok; mode = "menu"; G = null; document.body.classList.remove("play"); $("#desk").hidden = true; $("#menu").hidden = false; $("#sheet").hidden = true; hint(null); $("#heroSlot").append($("#stage")); ring.classList.remove("near"); fit();
  const n = nextCase(); $("#startBtn").textContent = n === 0 ? t("start") : n < 8 ? t("cont", { n: n + 1 }) : t("again"); $("#startBtn").onclick = () => (n < 8 ? brief(n) : auction());
  $("#heroTools").innerHTML = ["ir", "uv", "loupe", "rake"].map((k) => toolBtn(k)).join(""); $$("#heroTools button").forEach((b) => (b.onclick = () => { heroUser = performance.now(); setHero(b.dataset.t); blip(b.dataset.t); })); setHero(heroTool);
  $("#wall").innerHTML = L.CASES.map((b, i) => { const c = b.A, lock = i > n; return `<button class="pic ${c.flip ? "fl" : ""}" data-c="${i}" ${lock ? "disabled" : ""}><span class="th"><i ${lock ? "" : `data-th="${c.scene}"`}></i></span><b>${lock || !sv.stars[i] ? "" : `<em>${starText(sv.stars[i])}</em>`}${t("case", { n: i + 1 })}</b><small>${lock ? t("locked") : `${name(c)}, ${c.year} · ${sv.stars[i] ? t("best", { n: sv.best[i] }) : t("newCase")}`}</small></button>`; }).join(""); $$("#wall button").forEach((b) => (b.onclick = () => brief(+b.dataset.c)));
  $("#mothBox").innerHTML = `<h2>${t("moth")}</h2><p>${t("mothD")}</p><ul class="habits">${L.TRACES.map((k) => { const y = sv.traces.includes(k); return `<li class="${y ? "" : "no"}">${y ? IC[k] : IC.moth}<span>${y ? t("tr_" + k) : t("tr_none")}</span></li>`; }).join("")}</ul><button class="primary" ${n < 8 ? "disabled" : ""}>${t("accuse")}</button><small>${sv.done ? t("caught", { n: t(L.CULPRIT) }) : n < 8 ? t("accuseLock") : ""}</small>`; $("#mothBox button").onclick = accuse;
  $("#aucBox").innerHTML = `<h2>${t("auc")}</h2><p>${t("aucD")}</p><button class="primary" ${n < 8 ? "disabled" : ""}>${t("aucGo")}</button><small>${n < 8 ? t("aucLock") : sv.auc[1] ? t("aucBest", { m: sv.auc[0], n: sv.auc[1] }) : ""}</small>`; $("#aucBox button").onclick = auction;
  const li = (A) => { const y = A.filter((k) => sv.dex.includes(k)), m = A.length - y.length; return `<ul>${y.map((k) => `<li><b>${t("d_" + k)}</b><span>${dexText(k)}</span></li>`).join("")}${m ? `<li class="no">${t("unk", { n: m })}</li>` : ""}</ul>`; }; $("#dex").innerHTML = `<div><h3>${t("dexF")}</h3>${li(L.DEXF)}</div><div><h3>${t("dexN")}</h3>${li(L.DEXN)}</div>`;
  $("#talk").innerHTML = Object.entries(L.ARTISTS).map(([k, a]) => `<button data-a="${k}"><i data-th="${a.scenes[a.scenes.length - 1]}"></i>${t(k)}</button>`).join(""); $$("#talk button").forEach((b) => (b.onclick = () => talk(b.dataset.a)));
  veil(true); const lay = await build(HERO()); if (my !== tok) return; D.load(lay); veil(false); paintThumbs();
}
const dexC = { artist: "vellin", year: 1880, hand: "R", restored: 1931 }, DR = { hatchN: "mirror", mirrorF: "mirror", zincF: "zinc", zincN: "zinc", retouchN: "uv", stapleF: "back" }, dexText = (k) => (DR[k] ? t("r_" + DR[k]) : mean(k, dexC, t("painter").toLowerCase()));
const blip = (k) => tone([[{ loupe: 520, ir: 300, uv: 760, back: 240, rake: 430 }[k], 0.07]], "sine", 0.12);

/* ---------- 문구 ---------- */
const slope = (k, c) => ((c.hand === "L") !== (k === "mirrorF") ? "\\" : "/"), obs = (k, c) => t("o_" + k, { g: t("o_" + (c.ghost || "plane")), h: slope(k, c), y: c.label, t: c.trace ? t("tr_" + c.trace) : "" }), josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b), mean = (k, c, a = t(c.artist)) => t("m_" + k, { a, aN: josa(a, "은", "는"), aG: josa(a, "이", "가"), y: c.year, h: t(c.hand === "L" ? "handL" : "handR"), r: c.restored || 1931 });
const RULES = [["ir", "ir"], ["loupe", "loupe"], ["uv", "uv"], ["zinc", "uv"], ["back", "back"], ["rake", "rake"], ["hold", "back"], ["mirror", "ir"]];
function fileHtml(c) { const a = L.ARTISTS[c.artist], d = (k, v, w) => `<div class="${w || ""}"><dt>${t(k)}</dt><dd>${v}</dd></div>`; return `<h3>${name(c)}</h3><dl>${d("made", `<span class="yr">${c.year}</span>`)}${d("painter", t(c.artist))}${d("life", `${a.born}–${a.died}`)}${d("hand", t(c.hand === "L" ? "handL" : "handR"))}${d("habit", t("habDraw") + (a.reuse ? ". " + t("habReuse") : ""), "w")}${d("rec", c.restored ? t("recTear", { y: c.restored }) : t("recNone"), "w")}</dl>`; }
const sheet = (html, cls = "") => { const o = $("#sheet"); $("#toast").classList.remove("on"); o.innerHTML = `<div class="${cls}">${html}</div>`; o.hidden = false; o.scrollTop = 0; return o.firstChild; };
function notes() { const n = Math.min(8, nextCase() + 1); const e = sheet(`<h2>${t("notes")}</h2><ul class="note">${RULES.slice(0, G?.lot ? 8 : Math.max(n, (G?.c.idx ?? 0) + 1)).map(([r, i]) => `<li>${IC[i]}<span>${t("r_" + r)}</span></li>`).join("")}</ul><div class="row"><button class="primary">${t("close")}</button></div>`); $(".primary", e).onclick = () => ($("#sheet").hidden = true); }

/* ---------- 의뢰 → 감정대 ---------- */
const nextTrace = (seed) => L.TRACES.find((k) => !sv.traces.includes(k)) || L.TRACES[seed % 4];
function brief(i) { const again = sv.stars[i] != null, seed = again ? 1000 + ((Math.random() * 1e6) | 0) : 100 + i, c = L.makeCase(i, again, nextTrace(seed), seed), [r, ic] = RULES[i]; const p = build(c); const e = sheet(`<div class="por ${c.flip ? "fl" : ""}" data-th="${c.scene}"></div><div><small>${t("case", { n: i + 1 })} · ${t("dir")}</small><h2>${name(c)}</h2><q>${t("b" + i)}</q></div><div class="rule">${IC[ic]}<div><h3>${t("newRule")}</h3><p>${t("r_" + r)}</p></div></div><div class="row"><button class="primary go">${t("ready")}</button><button class="x">${t("menu")}</button></div>`, "brief"); paintThumbs(); $(".x", e).onclick = () => menu(); $(".go", e).onclick = () => { noise(0.18, 0.12, 500); desk(c, p, null); }; }
async function desk(c, p, run) {
  const my = ++tok; mode = "desk"; G = { c, run, lot: !!run, left: c.sec, tool: run ? "ir" : c.idx === 0 ? "ir" : c.tools.includes({ zinc: "uv", hold: "ir", mirror: "ir" }[L.CASES[c.idx].add] || L.CASES[c.idx].add) ? { zinc: "uv", hold: "ir", mirror: "ir" }[L.CASES[c.idx].add] || L.CASES[c.idx].add : "ir", found: new Map(), lay: null, help: !run && c.idx < 2, tut: !run && c.idx === 0 && !sv.stars[0] ? 1 : 0, over: false };
  lens.on = false; lens.tx = lens.ty = 0.5; D.s.back = 0; document.body.classList.add("play"); $("#menu").hidden = true; $("#desk").hidden = false; $("#sheet").hidden = true; $("#deskSlot").append($("#stage")); fit(); scrollTo(0, 0);
  $("#dName").textContent = run ? t("lot", { n: run.n + 1 }) : t("case", { n: c.idx + 1 }); $("#dRun").textContent = run ? `♥ ${run.life}  ·  ${run.money}${t("unit")}` : ""; $("#file").innerHTML = fileHtml(c) + `<button>${t("notes")}</button>`; $("#file button").onclick = notes; $("#file").classList.remove("on");
  const nw = !run && !sv.stars[c.idx] && { 1: "uv", 3: "", 2: "back", 5: "rake" }[c.idx]; $("#tools").innerHTML = Object.keys(L.TOOLS).filter((k) => c.tools.includes(k)).map((k) => toolBtn(k, nw === k ? 'class="new"' : "")).join(""); $$("#tools button").forEach((b) => (b.onclick = () => pick(b.dataset.t))); pick(G.tool, 1); cards(); hud(); veil(true); const g = G, lay = await p; if (my !== tok) return; D.load(lay); g.lay = lay; veil(false); tone([[392, 0.09], [523, 0.14]], "sine", 0.12);
}
function pick(k, quiet) { if (!G || !G.c.tools.includes(k)) return; G.tool = k; $$("#tools button").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.t === k); if (b.dataset.t === k && !quiet) b.classList.remove("new"); }); if (!quiet) blip(k); }
function hud() { const f = G.left / G.c.sec; $("#dBar").style.width = f * 100 + "%"; $("#dTime").textContent = Math.ceil(G.left); $(".clock").classList.toggle("low", f < 0.25); }
function hint(h) { const e = $("#hint"); if (!h) return (e.hidden = true); if (e.innerHTML !== h) e.innerHTML = h; e.hidden = false; }
function tutor(hot) { if (!G.tut || !G.lay) return; if (!$("#sheet").hidden) return hint(null); hint(G.found.has("ghostF") ? t("h_judge") : hot && hot.kind === "ghostF" ? t(coarse ? "h_takeT" : "h_take") : t("h_rub")); }
const POS = { any: [0.5, 0.45] };
function collect() {
  if (!G?.lay || G.over || !$("#sheet").hidden) return; if (!G.left) return toast(t("timeUp")); const s = near(); ring.classList.remove("hit", "miss"); void ring.offsetWidth;
  if (!s) { ring.classList.add("miss"); G.left = Math.max(0, G.left - 3); hud(); noise(0.12, 0.12, 260); return toast(t("nothing") + " −3", 1300); } if (G.found.has(s.kind)) return toast(t("dup"), 1200);
  ring.classList.add("hit"); const x = s.any ? D.s.x : s.x / 1000, y = s.any ? D.s.y : s.y / 800; G.found.set(s.kind, { img: photo(s.kind, G.tool, x, y) }); if (s.kind === "trace") { if (!sv.traces.includes(G.c.trace)) sv.traces.push(G.c.trace); save(); toast(t("mothGot"), 2600); tone([[659, 0.1], [784, 0.1], [988, 0.1], [1319, 0.25]], "sine", 0.14); } else { noise(0.05, 0.3, 2600); tone([[1047, 0.07], [1397, 0.12]], "triangle", 0.12); } cards();
}
const SZ = { sigF: 0.26, sigG: 0.26, trace: 0.24, ghostF: 0.34, reuseN: 0.36, labelF: 0.28, labelN: 0.28, stapleF: 0.17, restretchN: 0.17, crackF: 0.3, crackN: 0.3, pentG: 0.42, relineN: 0.8, noirN: 0.6, traceF: 0.55 };
const photo = (k, tool, x, y) => D.snap(tool, x, y, SZ[k] || 0.3, 240, 192).toDataURL("image/jpeg", 0.85);
const card = (k, v, c, tag = "div", at = "") => `<${tag} class="ev ${k === "trace" ? "moth" : ""}" data-k="${k}" ${at}><img src="${v.img}" alt=""><span>${obs(k, c)}<small>${t(k === "trace" && !c.tools.includes("uv") ? "ir" : L.KIND[k])}</small></span></${tag}>`;
function cards() { const a = [...G.found]; $("#cards").innerHTML = a.length ? a.reverse().map(([k, v]) => card(k, v, G.c)).join("") : `<p>${t("empty")}</p>`; $("#cards").scrollTo(0, 0); }

/* ---------- 판정 ---------- */
function verdict() {
  if (!G?.lay || G.over) return; let v = null, b = null; const ev = [...G.found].filter(([k]) => k !== "trace"); hint(null); lens.on = false;
  const e = sheet(`<h2>${t("vT")}</h2><div class="vs" role="radiogroup">${["G", "F", "H"].map((k) => `<button role="radio" data-v="${k}" aria-checked="false"><b>${t(k)}</b><small>${t(k + "d")}</small></button>`).join("")}</div>${ev.length ? `<b>${t("vB")}</b><div class="pick" role="radiogroup">${ev.map(([k, x]) => card(k, x, G.c, "button", 'role="radio" aria-checked="false"')).join("")}</div>` : `<p>${t("vNo")}</p>`}<div class="row"><button class="primary ok" disabled>${t("vGo")}</button><button class="x">${t("vBack")}</button></div>`, "ver");
  const up = () => { $(".ok", e).disabled = !v || (ev.length && !b); }; $$(".vs button", e).forEach((q) => (q.onclick = () => { v = q.dataset.v; $$(".vs button", e).forEach((z) => z.setAttribute("aria-checked", z === q)); tone([[500, 0.05]]); up(); })); $$(".pick button", e).forEach((q) => (q.onclick = () => { b = q.dataset.k; $$(".pick button", e).forEach((z) => z.setAttribute("aria-checked", z === q)); tone([[620, 0.05]]); up(); })); $(".x", e).onclick = () => ($("#sheet").hidden = true); $(".ok", e).onclick = () => result(v, b);
}
function result(v, b) {
  const { c, run } = G, f = G.left / c.sec, r = L.judge(c, v, b, f), moth = G.found.has("trace"); if (moth) r.score += 100; G.over = true; G.res = { v, b, r }; hint(null);
  for (const k of c.clues) if (!sv.dex.includes(k) && (L.DEXF.includes(k) || L.DEXN.includes(k))) sv.dex.push(k);
  if (!run) { if (r.ok || sv.stars[c.idx] == null) { if (r.ok) { sv.stars[c.idx] = Math.max(sv.stars[c.idx] || 0, r.stars); sv.best[c.idx] = Math.max(sv.best[c.idx] || 0, r.score); } else sv.stars[c.idx] = sv.stars[c.idx] || 0; } }
  else { run.n++; if (r.ok) { run.right++; run.money += Math.round(c.price * (r.why ? 1 : 0.5) * (0.7 + 0.3 * f) / 10); } else if (r.hold) run.money = Math.max(0, run.money - 10); else run.life--; } save();
  noise(0.09, 0.5, 180); setTimeout(() => tone(r.ok ? [[523, 0.12], [659, 0.12], [784, r.why ? 0.12 : 0.3], ...(r.why ? [[1047, 0.35]] : [])] : [[262, 0.2], [196, 0.4]]), 180);
  const seen = new Map(); for (const s of G.lay.spots) if (!seen.has(s.kind)) seen.set(s.kind, s); const rank = (k) => (r.need.includes(k) ? 0 : k === "trace" ? 2 : 1), rows = [...seen].sort((x, y) => rank(x[0]) - rank(y[0])).map(([k, s]) => { const got = G.found.get(k), im = got?.img || photo(k, s.tools[0], s.any ? POS.any[0] : s.x / 1000, s.any ? POS.any[1] : s.y / 800); return `<div class="clue"><img src="${im}" alt=""><div><b>${r.need.includes(k) ? `<i class="tag k">${t("key")}</i>` : k === "trace" ? "" : `<i class="tag">${t("trap")}</i>`}${k === b ? `<i class="tag u">${t("yours")}</i>` : ""}${got ? "" : `<i class="tag m">${t("missed")}</i>`}${obs(k, c)}</b><span>${mean(k, c)}</span></div></div>`; }).join("");
  const y = (o, k) => `<span class="${o ? "y" : ""}">${o ? "✓" : "✗"} ${t(k)}</span>`, last = !run && c.idx === 7, end = run && run.life <= 0;
  const e = sheet(`<div class="hd"><div><h2>${t(r.ok ? (r.why ? "rOk" : "rOkNo") : r.hold ? "rHold" : "rBad")}</h2><p class="tr">${t("rTruth", { v: `<b>${t(c.truth)}</b>` })}</p></div>${run ? `<p class="tr">♥ ${run.life} · ${run.money}${t("unit")}</p>` : `<span class="stars">${starText(r.stars)}</span>`}</div><div class="nums"><span>${t("score")} <b>${r.score}</b></span>${y(r.ok, "s1")}${y(r.why, "s2")}${y(r.stars === 3, "s3")}</div>${rows}<div class="ai" id="ai"></div>${run ? "" : `<p class="nums">${t("retryNote")}</p>`}<div class="row">${run ? `<button class="primary nx">${t(end ? "over" : "nextLot")}</button>` : `${r.ok ? `<button class="primary nx">${t(last ? "accuse" : "next")}</button>` : ""}<button class="re ${r.ok ? "" : "primary"}">${t("retry")}</button>`}<button class="x">${t("menu")}</button></div>`, "res");
  if ($(".nx", e)) $(".nx", e).onclick = () => (run ? (end ? closeAuction(run) : lot(run)) : last ? (nextCase() < 8 ? menu() : accuse()) : brief(c.idx + 1)); if ($(".re", e)) $(".re", e).onclick = () => brief(c.idx); $(".x", e).onclick = () => (run ? closeAuction(run) : menu()); aiBox();
}

/* ---------- AI 감정사 ---------- */
const SCHEMA = { type: "OBJECT", required: ["verdict", "suspicious", "comment"], properties: { verdict: { type: "STRING", enum: ["genuine", "forgery", "undecided"] }, suspicious: { type: "ARRAY", maxItems: 4, items: { type: "OBJECT", required: ["layer", "where", "reason"], properties: { layer: { type: "STRING", enum: ["visible", "infrared", "ultraviolet", "raking", "back"] }, where: { type: "STRING" }, reason: { type: "STRING" } } } }, comment: { type: "STRING" } } };
const LY = { visible: "loupe", infrared: "ir", ultraviolet: "uv", raking: "rake", back: "back" }, VV = { genuine: "G", forgery: "F", undecided: "H" };
function aiBox() { const live = S.key && !DEMO; $("#ai").innerHTML = `<h3>${t("aiT")}</h3><p>${t("aiD")}</p><button>${t(live ? "aiGo" : "aiDemo")}</button>`; $("#ai button").onclick = () => (live ? askAI() : aiShow(demoAI(), true)); }
function demoAI() { const c = G.c, miss = c.clues.includes("restretchN") && c.truth === "G", ks = c.clues.slice(0, 3); return { verdict: miss ? "forgery" : { G: "genuine", F: "forgery", H: "undecided" }[c.truth], suspicious: ks.map((k) => ({ layer: Object.keys(LY).find((x) => LY[x] === L.KIND[k]), where: "", reason: obs(k, c) })), comment: "" }; }
function aiShow(j, demo) { const v = VV[j.verdict]; $("#ai").innerHTML = `<h3>${demo ? `<i class="tag">${t("ex")}</i>` : ""}${t("aiSay")}: ${t(v)} (${t(v === G.c.truth ? "aiSame" : "aiDiff")})</h3><ul>${j.suspicious.slice(0, 4).map((s) => `<li><b>${t(LY[s.layer] || "loupe")}</b>${s.where ? " · " + esc(s.where) : ""}: ${demo ? s.reason : esc(s.reason)}</li>`).join("")}</ul>${j.comment ? `<p>${esc(j.comment)}</p>` : ""}${demo ? `<p><small>${t("demoTag")}</small></p>` : ""}`; $("#ai").scrollIntoView({ block: "nearest" }); }
async function askAI() {
  const g = G, c = g.c, a = L.ARTISTS[c.artist], b = $("#ai button"); b.disabled = true; b.textContent = t("thinking");
  try { const parts = [{ text: `You examine a painting in a fictional museum game. The painter and picture are invented. File: painted ${c.year}; painter lived ${a.born}-${a.died}, ${c.hand === "L" ? "left" : "right"}-handed; redraws underdrawings often${a.reuse ? "; often reuses old canvases" : ""}; restoration record: ${c.restored ? "tear restored in " + c.restored : "none"}. Five images follow in this order: visible, infrared, ultraviolet, raking, back. Hints about this game: dark patches in ultraviolet are retouching; yellow-green glow is zinc white (sold from 1834); staples became common after the 1940s; left-handed hatching leans like a backslash. Decide genuine, forgery or undecided (undecided only if nothing can settle it). List up to 4 suspicious places with the layer, where, and a short reason. Write where, reason and comment in ${langName()}, one short sentence each.` }]; for (const k of Object.keys(LY)) parts.push({ inlineData: { mimeType: "image/jpeg", data: D.snap(LY[k], 0.5, 0.5, 1, 800, 640).toDataURL("image/jpeg", 0.85).split(",")[1] } });
    const j = await gemini(parts, SCHEMA, { temperature: 0.4 }); if (G !== g || !$("#ai")) return; if (!VV[j.verdict] || !Array.isArray(j.suspicious)) throw new Error(t("aiBad")); aiShow(j, false);
  } catch (e) { toast(e instanceof SyntaxError ? t("aiBad") : t("fail") + ": " + e.message, 5000); if (G === g && $("#ai button")) aiBox(); }
}

/* ---------- 무한 경매 ---------- */
function auction() { lot({ n: 0, right: 0, money: 0, life: 3 }); }
function lot(run) { const seed = (Math.random() * 1e8) | 0, c = L.makeLot(run.n, seed, nextTrace(seed)); desk(c, build(c), run); }
function closeAuction(run) { const nb = run.n > 0 && run.money > sv.auc[0]; if (nb) sv.auc = [run.money, run.n]; save(); if (!run.n) return menu(); const e = sheet(`<h2>${t("over")}</h2><p class="q">${t("overD", { n: run.n, m: run.money })}</p>${nb ? `<p class="msg">${t("newBest")}</p>` : ""}<div class="row"><button class="primary">${t("aucGo")}</button><button class="x">${t("menu")}</button></div>`, "fin"); $(".primary", e).onclick = auction; $(".x", e).onclick = menu; }

/* ---------- 범인 지목과 결말 ---------- */
function accuse() {
  const have = sv.traces, out = new Set(); const e = sheet(`<h2>${t("acT")}</h2><p>${t("acD")}</p><ul class="habits" style="margin:12px 0 0">${L.TRACES.map((k) => `<li>${have.includes(k) ? "✓ " + t("tr_" + k) : "· " + t("tr_none")}</li>`).join("")}</ul><div class="sus">${Object.keys(L.SUSPECTS).map((k) => `<button data-s="${k}">${face(k)}<b>${t(k)}</b>${L.TRACES.filter((x) => L.SUSPECTS[k].includes(x)).map((x) => `<span class="${have.includes(x) ? "hit" : ""}">${t("t_" + x)}</span>`).join("")}</button>`).join("")}</div><p class="msg">${have.length < 4 ? t("acFew") : ""}</p><div class="row"><button class="x">${t("menu")}</button></div>`, "acc"); $(".x", e).onclick = menu;
  $$(".sus button", e).forEach((b) => (b.onclick = () => { const k = b.dataset.s; if (k === L.CULPRIT) return ending(); b.classList.add("out"); b.disabled = true; const m = have.find((x) => !L.SUSPECTS[k].includes(x)); $(".msg", e).textContent = m ? t("acNo", { n: t(k), t: t("t_" + m) }) : t("acNo0", { n: t(k) }); tone([[262, 0.15], [208, 0.3]]); }));
}
function ending() { sv.done = true; save(); tone([[392, 0.16], [494, 0.16], [587, 0.16], [784, 0.5]]); const e = sheet(`<div style="float:right;width:110px">${face("director")}</div><h2>${t("endT")}</h2><p class="q">${t("end1")}</p><p>${t("end2")}</p><p>${t("end3")}</p><p class="msg">${t("endStar", { n: sv.stars.reduce((a, b) => a + (b || 0), 0) })}</p><div class="row"><button class="primary">${t("endGo")}</button><button class="x">${t("menu")}</button></div>`, "fin"); $(".primary", e).onclick = auction; $(".x", e).onclick = menu; }

/* ---------- 화가와 대화 ---------- */
function talk(k) {
  const live = S.key && !DEMO, a = L.ARTISTS[k], hist = []; const e = sheet(`<h2>${t(k)}</h2><p><small>${a.born}–${a.died} · ${t(live ? "liveTag" : "demoTag")}</small></p><div class="log" aria-live="polite"></div><div class="qs">${[0, 1, 2].map((i) => `<button data-q="${i}">${t("q" + i)}</button>`).join("")}</div>${live ? `<form><input maxlength="120" placeholder="${t("talkPh")}"><button class="primary">${t("ask")}</button></form>` : ""}<div class="row"><button class="x">${t("close")}</button></div>`, "chat"), log = $(".log", e); $(".x", e).onclick = () => ($("#sheet").hidden = true);
  const say = async (q, i) => { log.insertAdjacentHTML("beforeend", `<p class="me">${esc(q)}</p><p class="he">…</p>`); const he = log.lastChild; log.scrollTop = 1e6; if (!live) { he.innerHTML = `${esc(t("a_" + k)[i])} <i class="tag">${t("ex")}</i>`; return; } try { hist.push("Visitor: " + q); const r = await gemini(`You play ${t(k)}, an invented painter (${a.born}-${a.died}, ${a.hand === "L" ? "left" : "right"}-handed) in a museum game. Known picture: "${a.scenes.map((s) => t("title_" + s)).join(", ")}". Voice sample: ${t("a_" + k).join(" / ")}. Stay in character, never claim to be or mention real artists, do not know anything after ${a.died}. Reply in ${langName()} with one or two short sentences.\n${hist.slice(-6).join("\n")}\nPainter:`, null, { temperature: 1 }); hist.push("Painter: " + r); he.textContent = r.trim(); } catch (x) { he.textContent = t("fail") + ": " + x.message; } };
  $$(".qs button", e).forEach((b) => (b.onclick = () => say(b.textContent, +b.dataset.q))); if (live) $("form", e).onsubmit = (v) => { v.preventDefault(); const i = $("input", e), q = i.value.trim(); if (q) { i.value = ""; say(q); } };
}

/* ---------- 입력 ---------- */
addEventListener("keydown", (e) => { if (mode !== "desk" || !$("#sheet").hidden || $("#keyDlg").open || e.ctrlKey || e.metaKey) return; if (e.key.startsWith("Arrow")) { lens.keys.add(e.key); e.preventDefault(); } else if (e.key === " ") { e.preventDefault(); if (!e.repeat) collect(); } else if (e.key === "Enter" && document.activeElement === document.body) verdict(); else { const k = Object.keys(L.TOOLS).find((x) => L.TOOLS[x].key === +e.key); if (k) pick(k); } });
addEventListener("keyup", (e) => lens.keys.delete(e.key)); addEventListener("blur", () => { lens.keys.clear(); lens.on = lens.touch = false; });
$("#takeBtn").onclick = collect; $("#judgeBtn").onclick = verdict; $("#fileBtn").onclick = () => $("#file").classList.toggle("on"); $("#quitBtn").onclick = () => (G?.run ? closeAuction(G.run) : menu()); $("#homeBtn").onclick = menu;
setupChrome({ onLang: menu }); applyI18n(); menu();
window.__fm = { get G() { return G; }, get mode() { return mode; }, sv, save, D, lens, L, menu, brief, desk, build, auction, lot, accuse, ending, talk, verdict, result, pick, near, thumb, dirty: () => D.ready && $("#veil").classList.contains("off") };
