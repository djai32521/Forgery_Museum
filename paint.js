/* paint.js — 가상의 그림을 코드로 그린다: 밑색(장면) → 붓질 쌓기(색 + 물감 두께). 외부 이미지는 없다.
 * 좌표는 1000 x 800. 장면마다 밑그림 선과 단서를 놓을 자리(anchor)를 함께 돌려준다. */
export const rng = (s) => { let a = (s * 2654435761) >>> 0 || 7; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const mk = (w, h, o) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", o); return [c, x]; };
const TAU = Math.PI * 2;

/* ---------- 장면 도우미 ---------- */
class Sc {
  constructor(x, r) { this.x = x; this.r = r; this.lines = []; this.fl = []; }
  rnd(a, b) { return a + (b - a) * this.r(); }
  grad(y0, y1, st, x0 = 0, x1 = 0) { const g = this.x.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; }
  rad(x, y, r, st) { const g = this.x.createRadialGradient(x, y, 0, x, y, r); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; }
  rect(x, y, w, h, f) { this.x.fillStyle = f; this.x.fillRect(x, y, w, h); }
  path(p, close) { const { x } = this; x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) { const q = p[i], n = p[i + 1]; if (n && q[2]) x.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); else x.lineTo(q[0], q[1]); } if (close) x.closePath(); }
  poly(p, f, line = 1) { this.path(p, 1); this.x.fillStyle = f; this.x.fill(); if (line) this.lines.push(smooth([...p, p[0]])); return this; }
  el(x, y, a, b, f, line = 0, rot = 0) { this.x.beginPath(); this.x.ellipse(x, y, a, b, rot, 0, TAU); this.x.fillStyle = f; this.x.fill(); if (line) this.lines.push(oval(x, y, a, b, rot)); return this; }
  st(p, c, w, line = 0) { this.path(p); this.x.strokeStyle = c; this.x.lineWidth = w; this.x.lineCap = this.x.lineJoin = "round"; this.x.stroke(); if (line) this.lines.push(smooth(p)); return this; }
  soft(x, y, a, b, c) { const { x: k } = this; k.save(); k.translate(x, y); k.scale(a, b); k.fillStyle = (() => { const g = k.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); return g; })(); k.fillRect(-1, -1, 2, 2); k.restore(); }
}
/* 곡선 표시가 붙은 점들을 잘게 나누어 밑그림 선으로 쓴다 */
export const smooth = (p) => { const o = [[p[0][0], p[0][1]]]; for (let i = 1; i < p.length; i++) { const q = p[i], n = p[i + 1], a = o[o.length - 1]; if (n && q[2]) { const e = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]; for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * q[0] + t * t * e[0], u * u * a[1] + 2 * u * t * q[1] + t * t * e[1]]); } } else o.push([q[0], q[1]]); } return o; };
export const oval = (x, y, a, b, rot = 0, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * TAU, c = Math.cos(t) * a, s = Math.sin(t) * b; return [x + c * Math.cos(rot) - s * Math.sin(rot), y + c * Math.sin(rot) + s * Math.cos(rot)]; });

/* ---------- 장면 ---------- */
export const SCENES = {
  harbor(S) {
    const mx = S.rnd(300, 380), my = S.rnd(150, 190), hz = 450;
    S.rect(0, 0, 1000, 800, S.grad(0, hz, [[0, "#16264f"], [0.45, "#2f5a86"], [0.8, "#87a8a6"], [1, "#f0b878"]]));
    S.soft(mx, my, 260, 230, "rgba(255,232,170,.65)"); for (let i = 0; i < 9; i++) S.soft(S.rnd(0, 1000), S.rnd(210, 400), S.rnd(120, 220), S.rnd(16, 34), i % 2 ? "rgba(238,196,150,.6)" : "rgba(70,96,140,.55)");
    S.el(mx, my, 50, 50, "#fff3cc", 1);
    S.poly([[0, hz], [0, 400], [120, 380, 1], [260, 415, 1], [420, 405, 1], [560, 440], [600, hz]], "#3b5878");
    S.rect(0, hz, 1000, 350, S.grad(hz, 800, [[0, "#d79f72"], [0.13, "#4f7f90"], [0.6, "#1f4a68"], [1, "#122c48"]]));
    for (let i = 0; i < 46; i++) { const y = hz + 8 + i * 7.2, w = 12 + i * 2.3; S.el(mx + S.rnd(-w, w) * 0.6, y, S.rnd(10, 26 + i), 3.2, i % 3 ? "#f6d79a" : "#ffeec2"); }
    for (let i = 0; i < 70; i++) S.el(S.rnd(0, 1000), S.rnd(470, 800), S.rnd(18, 60), 2.8, ["#7fb0b0", "#183a5a", "#2e6a86", "#e0a878"][i % 4]);
    // 등대와 방파제
    S.poly([[770, hz + 24], [800, 418], [1000, 408], [1000, hz + 40]], "#2a3448"); S.poly([[858, 412], [868, 210], [912, 210], [922, 412]], "#efe6d2"); S.poly([[866, 262], [914, 262], [917, 312], [863, 312]], "#b8412f"); S.poly([[862, 210], [872, 172], [908, 172], [918, 210]], "#2c3346"); S.poly([[866, 172], [890, 146], [914, 172]], "#8f2f25"); S.soft(890, 192, 90, 60, "rgba(255,226,130,.9)"); S.el(890, 192, 11, 12, "#fff0b0");
    const boat = (x, y, s, c, line) => { const P = (a) => a.map(([u, v, q]) => [x + u * s, y + v * s, q]); S.poly(P([[-6, -10], [-6, -210], [-100, -22]]), c, line); S.poly(P([[6, -14], [6, -190], [74, -20]]), "#f4e3c4", line); S.st(P([[0, 0], [0, -222]]), "#2b2028", 5 * s); S.poly(P([[-112, 0], [104, 0], [76, 36], [-84, 36]]), "#3a2230", line); S.st(P([[-108, 4], [100, 4]]), "#d86b40", 5 * s); S.x.globalAlpha = 0.5; S.poly(P([[-90, 40], [84, 40], [20, 150], [-40, 150]]), "#2a3850", 0); S.x.globalAlpha = 1; };
    boat(700, 520, 0.62, "#c9563a", 1); boat(470, 610, 1.12, "#e58a4a", 1);
    S.st([[0, 742], [250, 716]], "#2a1d22", 24, 1); for (const x of [40, 128, 214]) S.st([[x, 700], [x, 800]], "#2a1d22", 18);
    S.flow = (x, y) => y > hz ? Math.sin(x * 0.01 + y * 0.02) * 0.12 : Math.atan2(y - my, x - mx) + Math.PI / 2;
    return { sky: [585, 185], white: [890, 370], sig: [820, 740], pent: { p: [[470, 598], [470, 380], [364, 588]].map(([x, y]) => [x - 118, y + 8]), at: [300, 500] }, tear: [640, 330], hatch: [150, 600], mark: [120, 90] };
  },
  still(S) {
    S.rect(0, 0, 1000, 800, S.grad(0, 560, [[0, "#6b6a45"], [0.6, "#a08d55"], [1, "#c9a864"]], 0, 600)); S.soft(200, 120, 420, 360, "rgba(236,206,140,.6)"); S.soft(920, 300, 320, 380, "rgba(52,48,36,.7)");
    S.poly([[0, 520], [1000, 500], [1000, 800], [0, 800]], "#dfe0dc"); for (let i = 0; i < 9; i++) { const x = 40 + i * 118 + S.rnd(-20, 20); S.poly([[x, 560], [x + 34, 560], [x + 78, 800], [x + 14, 800]], i % 2 ? "#a9b7c4" : "#f6f3ea", 0); } S.st([[0, 700], [260, 716, 1], [520, 690, 1], [780, 716, 1], [1000, 694]], "#4a76a4", 13, 1); S.st([[0, 730], [260, 746, 1], [520, 720, 1], [780, 746, 1], [1000, 724]], "#4a76a4", 5);
    S.soft(420, 566, 240, 40, "rgba(60,60,80,.65)"); const jx = 330;
    S.poly([[jx - 62, 250], [jx - 50, 330, 1], [jx - 128, 420, 1], [jx - 100, 560, 1], [jx - 58, 580], [jx + 62, 580], [jx + 104, 560, 1], [jx + 126, 420, 1], [jx + 48, 330, 1], [jx + 60, 250]], S.grad(0, 0, [[0, "#f8f4e6"], [0.45, "#dfe2da"], [1, "#6f8590"]], jx - 120, jx + 130)); S.st([[jx + 56, 290], [jx + 160, 280, 1], [jx + 172, 400, 1], [jx + 108, 450]], "#93a5aa", 19, 1); S.el(jx, 250, 62, 15, "#4c5a5e", 1);
    S.st([[jx - 104, 430], [jx - 40, 462, 1], [jx + 40, 462, 1], [jx + 106, 430]], "#2f5f9a", 12); for (let i = 0; i < 6; i++) S.el(jx - 75 + i * 30, 500 + Math.sin(i * 1.2) * 10, 11, 13, "#2f5f9a"); 
    const pear = (x, y, s, a, b, rot) => { S.x.save(); S.x.translate(x, y); S.x.rotate(rot); S.x.scale(s, s); const g = S.rad(-22, -4, 130, [[0, "#fff0a0"], [0.35, a], [1, b]]); S.path([[0, -112], [30, -96, 1], [34, -40, 1], [84, 20, 1], [40, 78, 1], [-40, 78, 1], [-84, 20, 1], [-34, -40, 1], [-30, -96, 1], [0, -112]], 1); S.x.fillStyle = g; S.x.fill(); S.x.restore(); S.lines.push(oval(x, y + 14 * s, 66 * s, 62 * s), [[x - 20 * s, y - 40 * s], [x - 12 * s, y - 108 * s], [x + 14 * s, y - 108 * s], [x + 22 * s, y - 40 * s]]); S.st([[x + Math.sin(rot) * 108 * s, y - Math.cos(rot) * 108 * s], [x + Math.sin(rot) * 108 * s + 12, y - Math.cos(rot) * 108 * s - 34]], "#4a2c18", 6); };
    S.soft(660, 610, 260, 34, "rgba(50,54,78,.7)"); pear(560, 512, 0.98, "#d9b83c", "#6d7a22", -0.12); pear(716, 520, 1.05, "#e0a03a", "#a0421e", 0.18); 
    S.el(872, 566, 62, 50, S.rad(852, 540, 90, [[0, "#fff5a6"], [0.5, "#f0cd3a"], [1, "#a87a18"]]), 1); for (let i = 0; i < 15; i++) S.el(420 + (i % 5) * 30 + S.rnd(-6, 6), 604 + ((i / 5) | 0) * 24 - Math.abs((i % 5) - 2) * 8, 18, 18, i % 3 ? "#4a2350" : "#7d3f78"); S.lines.push(oval(480, 622, 86, 42)); for (let i = 0; i < 15; i += 2) S.el(414 + (i % 5) * 30, 598 + ((i / 5) | 0) * 24, 4, 4, "#d9b8dc");
    S.flow = (x, y) => (y > 600 ? 0.1 : y > 330 && Math.abs(x - 330) < 130 ? 1.4 : Math.sin(x * 0.006) + y * 0.004);
    return { sky: [720, 210], white: [285, 390], sig: [820, 745], pent: { p: oval(890, 410, 60, 54), at: [890, 410] }, tear: [560, 180], hatch: [120, 640], mark: [890, 90] };
  },
  field(S) {
    const hz = 420; S.rect(0, 0, 1000, 800, S.grad(0, hz, [[0, "#3f7fc0"], [0.6, "#8fc0dc"], [1, "#f4e6c0"]]));
    for (let k = 0; k < 4; k++) { const cx = [180, 520, 830, 660][k] + S.rnd(-30, 30), cy = [170, 110, 230, 320][k]; for (let i = 0; i < 12; i++) { const a = S.rnd(-1, 1); S.soft(cx + a * 120, cy + S.rnd(-10, 34) - (1 - a * a) * 46, S.rnd(48, 80), S.rnd(34, 54), i < 4 ? "rgba(150,170,205,.75)" : "rgba(255,250,236,.95)"); } S.lines.push(oval(cx, cy - 8, 140, 50)); }
    S.poly([[0, hz + 10], [0, 390], [180, 372, 1], [400, 402, 1], [640, 366, 1], [860, 398, 1], [1000, 376], [1000, hz + 10]], "#5f8a8e");
    S.rect(0, hz, 1000, 400, S.grad(hz, 800, [[0, "#d8c060"], [0.35, "#eab83e"], [1, "#b8701e"]])); S.poly([[0, 470], [330, 440, 1], [1000, 480], [1000, 520], [400, 476, 1], [0, 520]], "#7f9a48", 0);
    S.poly([[470, 446], [520, 446], [760, 800], [420, 800]], "#e8cf9c"); for (let i = 0; i < 260; i++) { const y = hz + 60 + 320 * Math.sqrt(S.r()), x = S.rnd(0, 1000), e = 470 - (y - 446) * 0.14, f = 520 + (y - 446) * 0.68; if (x > e - 10 && x < f + 10) continue; const h = 14 + (y - hz) * 0.12; S.st([[x, y], [x + S.rnd(2, 12), y - h]], ["#f8dc6a", "#a85e1a", "#ffd23c", "#c98a26"][i % 4], 5); }
    for (const [x, h] of [[96, 270], [156, 320], [214, 250]]) { S.poly([[x - 6, 470], [x - 32, 420, 1], [x - 26, 470 - h * 0.6, 1], [x, 470 - h], [x + 27, 470 - h * 0.6, 1], [x + 32, 420, 1], [x + 6, 470]], S.grad(0, 0, [[0, "#6f9440"], [1, "#1f4a34"]], x - 30, x + 30)); }
    S.poly([[716, 456], [716, 380], [850, 380], [850, 456]], "#f6ead0"); S.poly([[698, 384], [736, 320], [836, 320], [868, 384]], "#b8442a"); S.rect(772, 408, 26, 48, "#4a3428"); S.rect(732, 402, 22, 24, "#486a86"); S.poly([[812, 322], [812, 292], [828, 292], [828, 322]], "#8a3a28", 0);
    S.poly([[548, 600], [566, 520], [592, 520], [616, 600]], "#fbf6ee"); S.el(579, 506, 13, 15, "#d79a74"); S.st([[590, 540], [616, 520], [616, 470]], "#6a3a28", 5); S.poly([[560, 474], [586, 440, 1], [616, 432, 1], [650, 440, 1], [676, 474]], "#d0402f"); S.soft(600, 604, 70, 12, "rgba(110,60,30,.8)");
    S.flow = (x, y) => (y < hz ? Math.sin(x * 0.008 + y * 0.012) * 0.6 : -1.25 + Math.sin(x * 0.01) * 0.2);
    return { sky: [420, 235], white: [525, 110], sig: [160, 745], pent: { p: [[690, 616], [708, 536], [734, 536], [758, 616], [690, 616]].concat([[704, 490], [740, 450], [800, 452], [820, 490], [704, 490]]), at: [742, 545] }, tear: [330, 330], hatch: [880, 640], mark: [890, 90] };
  },
  street(S) {
    S.rect(0, 0, 1000, 800, S.grad(0, 460, [[0, "#3a3f66"], [0.6, "#8a6f86"], [1, "#f0b48a"]])); S.soft(500, 430, 260, 170, "rgba(255,222,150,.9)");
    const wall = (sx, c, c2) => { const X = (u) => (sx < 0 ? u : 1000 - u); S.poly([[X(0), 30], [X(170), 110], [X(170), 90], [X(290), 190], [X(290), 230], [X(410), 310], [X(410), 480], [X(0), 640]], S.grad(0, 0, [[0, c], [1, c2]], X(0), X(410))); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u = 34 + i * 92 - i * i * 4, s = 1 - u / 560, y = 460 - (460 - (150 + j * 96)) * s, w = 42 * s, h = 56 * s; if (y < 120 + u * 0.55) continue; S.poly([[X(u), y], [X(u + w), y + 4 * s], [X(u + w), y + h], [X(u), y + h + 3]], S.r() < 0.6 ? "#ffd070" : "#2c3354", j === 1); } };
    wall(-1, "#4a3350", "#a06a68"); wall(1, "#3a3a5c", "#96686e"); S.poly([[474, 470], [474, 300], [500, 240], [526, 300], [526, 470]], "#7a5a78");
    S.poly([[0, 640], [410, 480], [590, 480], [1000, 640], [1000, 800], [0, 800]], S.grad(480, 800, [[0, "#e0a884"], [0.3, "#8a6a86"], [1, "#2c3050"]])); for (let i = 0; i < 90; i++) { const x = S.rnd(20, 980), y = S.rnd(510, 800); S.st([[x, y], [x + S.rnd(-3, 3), y + S.rnd(16, 52)]], ["#ffcf7a", "#5a5a86", "#f0a878", "#20264a"][i % 4], 6); }
    for (const [x, s] of [[300, 0.75], [742, 1]]) { S.st([[x, 480 + 150 * s], [x, 480 - 180 * s]], "#1c1a2c", 10 * s, 1); S.soft(x, 480 - 200 * s, 110 * s, 110 * s, "rgba(255,214,120,.95)"); S.el(x, 480 - 200 * s, 17 * s, 23 * s, "#fff4c8", 1); S.st([[x, 490 + 150 * s], [x, 490 + 290 * s]], "#ffd88a", 13 * s); }
    const man = (x, y, s, c, k) => { S.poly([[x - 32 * s, y], [x - 24 * s, y - 118 * s], [x, y - 138 * s], [x + 24 * s, y - 118 * s], [x + 34 * s, y]], k); S.el(x, y - 146 * s, 13 * s, 15 * s, "#c99a7c"); S.st([[x + 12 * s, y - 100 * s], [x + 14 * s, y - 210 * s]], "#1c1626", 5 * s); S.poly([[x - 82 * s, y - 150 * s], [x - 62 * s, y - 206 * s, 1], [x + 8 * s, y - 232 * s, 1], [x + 80 * s, y - 206 * s, 1], [x + 100 * s, y - 150 * s], [x + 50 * s, y - 164 * s, 1], [x + 8 * s, y - 150 * s, 1], [x - 34 * s, y - 164 * s, 1]], c); S.x.globalAlpha = 0.55; S.poly([[x - 30 * s, y + 4], [x + 32 * s, y + 4], [x + 18 * s, y + 100 * s], [x - 18 * s, y + 100 * s]], k, 0); S.x.globalAlpha = 1; };
    man(585, 540, 0.5, "#3d6a8a", "#2a2438"); man(430, 660, 1.08, "#d23a2c", "#231f34");
    S.flow = (x, y) => (y > 520 ? Math.PI / 2 : x < 410 || x > 590 ? (x < 500 ? 0.3 : -0.3) : 0.8);
    return { sky: [505, 130], white: [742, 280], sig: [840, 745], pent: { p: [[212, 690], [220, 562], [244, 542], [268, 562], [278, 690], [212, 690]].concat([[162, 528], [184, 468], [254, 440], [326, 468], [346, 528], [162, 528]]), at: [252, 560] }, tear: [640, 640], hatch: [120, 700], mark: [70, 230] };
  },
  cat(S) {
    S.rect(0, 0, 1000, 800, "#b9774f"); S.soft(100, 200, 360, 420, "rgba(226,160,104,.8)"); S.poly([[240, 60], [820, 60], [820, 600], [240, 600]], S.grad(60, 600, [[0, "#6fb0d8"], [0.6, "#d4e6dc"], [1, "#f8dcae"]]));
    for (let i = 0; i < 8; i++) S.soft(S.rnd(280, 780), S.rnd(110, 300), S.rnd(60, 110), S.rnd(18, 30), "rgba(255,252,240,.95)"); for (let i = 0; i < 6; i++) { const x = 250 + i * 96, y = 440 + (i % 3) * 26; S.poly([[x, y + 60], [x, y], [x + 44, y - 40], [x + 92, y], [x + 92, y + 60]], ["#c8623c", "#a04a38", "#d88450"][i % 3], i % 2); S.rect(x + 34, y + 14, 20, 24, "#4a5a78"); } S.rect(240, 520, 580, 80, "#7c8f5a");
    S.st([[240, 60], [820, 60], [820, 600], [240, 600], [240, 60]], "#f6efde", 26, 1); S.st([[530, 60], [530, 600]], "#f6efde", 18, 1); S.st([[240, 300], [820, 300]], "#f6efde", 13);
    S.poly([[150, 30], [330, 30], [306, 260, 1], [230, 420, 1], [190, 620], [120, 640]], S.grad(0, 0, [[0, "#f4e8cc"], [1, "#c9b69a"]], 130, 320)); for (let i = 0; i < 4; i++) S.st([[180 + i * 34, 40], [180 + i * 24, 300, 1], [150 + i * 16, 610]], "#b39a80", 6);
    S.poly([[80, 600], [960, 600], [1000, 676], [40, 676]], "#efe4cc"); S.rect(0, 676, 1000, 124, "#8a4a38"); S.rect(40, 670, 920, 14, "#a88a70");
    const cx = 470; S.soft(cx + 40, 628, 170, 22, "rgba(80,50,60,.7)"); S.poly([[cx - 92, 624], [cx - 108, 520, 1], [cx - 62, 410, 1], [cx - 46, 374], [cx + 46, 374], [cx + 66, 410, 1], [cx + 108, 520, 1], [cx + 92, 624]], S.grad(0, 0, [[0, "#f0a040"], [1, "#a8501e"]], cx - 100, cx + 100)); S.el(cx, 340, 58, 52, S.rad(cx - 20, 320, 80, [[0, "#f8b050"], [1, "#b85c20"]]), 1); S.poly([[cx - 52, 322], [cx - 50, 262], [cx - 12, 296]], "#d87a2c"); S.poly([[cx + 52, 322], [cx + 50, 262], [cx + 12, 296]], "#b85c20"); for (let i = 0; i < 6; i++) S.st([[cx - 62 + i * 3, 424 + i * 30], [cx, 410 + i * 31, 1], [cx + 62 - i * 3, 424 + i * 30]], "#7c3616", 10); for (let i = 0; i < 3; i++) S.st([[cx - 14 + i * 14, 296], [cx - 14 + i * 14, 326]], "#7c3616", 7); S.st([[cx + 84, 606], [cx + 170, 616, 1], [cx + 190, 690, 1], [cx + 140, 730]], "#c8702a", 28, 1);
    S.poly([[668, 620], [652, 520], [776, 520], [760, 620]], "#c0503a"); S.poly([[644, 522], [644, 496], [784, 496], [784, 522]], "#d86a4a"); for (let i = 0; i < 16; i++) S.el(714 + S.rnd(-84, 84), 450 + S.rnd(-60, 50), 27, 19, i % 2 ? "#3f7a42" : "#78a850"); for (let i = 0; i < 12; i++) S.el(714 + S.rnd(-76, 76), 410 + S.rnd(-60, 50), 21, 19, i % 3 ? "#d8283c" : "#ff7a78"); S.lines.push(oval(714, 430, 96, 80));
    S.flow = (x, y) => (Math.abs(x - 470) < 110 && y > 280 && y < 630 ? 1.5 : y > 600 ? 0 : Math.sin(x * 0.01) * 0.5 + 0.2);
    return { sky: [660, 190], white: [236, 210], sig: [810, 750], pent: { p: [[812, 610], [800, 470], [826, 410], [820, 350], [856, 384], [884, 350], [884, 412], [910, 470], [900, 610]], at: [856, 470] }, tear: [910, 260], hatch: [90, 520], mark: [890, 90] };
  },
  portrait(S) {
    S.rect(0, 0, 1000, 800, S.grad(0, 800, [[0, "#2f4238"], [1, "#54603e"]])); S.soft(270, 280, 420, 420, "rgba(150,158,104,.8)"); S.soft(900, 600, 380, 420, "rgba(24,32,34,.8)"); const cx = 500;
    S.poly([[130, 800], [180, 660, 1], [330, 574, 1], [430, 550], [580, 550], [690, 580, 1], [830, 670, 1], [880, 800]], S.grad(0, 0, [[0, "#b03a30"], [0.5, "#8a2428"], [1, "#3c1420"]], 160, 860)); for (let i = 0; i < 9; i++) S.st([[230 + i * 66, 800], [270 + i * 58, 690, 1], [330 + i * 42, 610]], i % 2 ? "#d05a44" : "#5a1822", 9);
    S.poly([[452, 470], [448, 580], [500, 616, 1], [560, 580], [552, 470]], S.grad(0, 0, [[0, "#eec09a"], [1, "#a8644a"]], 450, 560)); 
    S.poly([[340, 610], [420, 562, 1], [500, 626, 1], [584, 562, 1], [668, 616], [610, 676, 1], [500, 704, 1], [396, 676, 1]], "#f6f1e4"); for (let i = 0; i < 11; i++) S.st([[500 + (i - 5) * 13, 622 - Math.abs(i - 5) * 6], [500 + (i - 5) * 28, 694 - Math.abs(i - 5) * 9]], "#b9bcc0", 5);
    S.poly([[396, 300], [372, 420, 1], [380, 560, 1], [420, 590], [440, 480], [440, 300]], "#4a2a1c"); S.poly([[590, 300], [634, 420, 1], [626, 560, 1], [586, 586], [566, 470]], "#351c16");
    S.el(500, 388, 88, 112, S.rad(466, 356, 170, [[0, "#ffe0bc"], [0.55, "#e8ae86"], [1, "#a05a44"]]), 1); S.soft(450, 424, 30, 22, "rgba(224,104,84,.75)"); S.soft(546, 426, 28, 22, "rgba(196,84,70,.6)");
    for (const [x, d] of [[464, -1], [536, 1]]) { S.st([[x - 20, 352], [x, 342, 1], [x + 20, 350]], "#54301e", 6); S.el(x, 374, 17, 9, "#f8efe4"); S.el(x + 3, 374, 8, 9, "#2c3a38"); S.st([[x - 19, 372], [x, 361, 1], [x + 19, 371]], "#3a2018", 4.5); }
    S.st([[506, 374], [516, 414, 1], [500, 424]], "#b8745a", 6); S.st([[474, 452], [500, 460, 1], [528, 451]], "#a83a34", 10); S.st([[476, 462], [500, 468, 1], [524, 461]], "#d87868", 5);
    S.poly([[250, 300], [330, 262, 1], [500, 244, 1], [680, 262, 1], [760, 310], [640, 330, 1], [500, 316, 1], [360, 326, 1]], "#1f2a40"); S.poly([[384, 270], [398, 160, 1], [500, 126, 1], [604, 160, 1], [618, 270], [500, 254, 1]], S.grad(0, 0, [[0, "#3c5478"], [1, "#141c30"]], 384, 620)); S.st([[386, 262], [500, 244, 1], [617, 262]], "#d8a440", 18);
    S.poly([[590, 250], [650, 170, 1], [760, 120, 1], [846, 170, 1], [800, 214, 1], [700, 236, 1], [612, 268]], "#f4efe2"); for (let i = 0; i < 9; i++) S.st([[612 + i * 24, 246 - i * 10], [640 + i * 24, 200 - i * 7]], "#aeb2bc", 5);
    S.lines.push([[500, 300], [500, 470]], [[420, 384], [580, 384]]);
    S.flow = (x, y) => (Math.hypot(x - 500, (y - 388) * 0.8) < 100 ? Math.atan2(y - 388, x - 500) + 1.57 : y > 560 ? (x < 500 ? -0.8 : 0.8) : 0.9 + Math.sin(y * 0.01) * 0.4);
    return { sky: [205, 400], white: [740, 172], sig: [140, 745], pent: { p: smooth([[410, 250], [350, 170, 1], [240, 120, 1], [154, 170, 1], [200, 214, 1], [300, 236, 1], [388, 268]]).concat([[388, 268], [300, 196], [190, 156]]), at: [270, 200] }, tear: [830, 440], hatch: [860, 560], mark: [80, 80] };
  },
};

/* ---------- 붓질 쌓기: 밑색을 따라 큰 붓에서 작은 붓으로 칠하며, 같은 획을 두께 지도에도 남긴다 ---------- */
export async function paintScene(key, seed, W, { flip = false, quick = false, tick } = {}) {
  const H = W * 0.8, K = W / 1000, r = rng(seed), [T, tx] = mk(400, 320, { willReadFrequently: true }); tx.scale(0.4, 0.4); if (flip) { tx.translate(1000, 0); tx.scale(-1, 1); }
  const S = new Sc(tx, rng(seed + 11)), A = SCENES[key](S); tx.setTransform(1, 0, 0, 1, 0, 0);
  const D = tx.getImageData(0, 0, 400, 320).data, [C, c] = mk(W, H, { willReadFrequently: true }), [Hc, h] = mk(W, H, { willReadFrequently: true }), [M, m] = mk(400, 320, { willReadFrequently: true });
  c.fillStyle = "#7a6248"; c.fillRect(0, 0, W, H); h.fillStyle = "#707070"; h.fillRect(0, 0, W, H); c.lineCap = h.lineCap = "round";
  const at = (d, x, y) => { const i = ((Math.min(319, Math.max(0, y * 0.4)) | 0) * 400 + (Math.min(399, Math.max(0, x * 0.4)) | 0)) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const flow = (x, y) => (flip ? Math.PI - S.flow(1000 - x, y) : S.flow(x, y));
  for (const [R, gap, th, len] of quick ? [[24, 24, 0, 5], [9, 11, 24, 4], [4.5, 7, 40, 3]] : [[26, 22, 0, 5], [12, 12, 16, 5], [6, 7.5, 26, 4.5], [3, 4.6, 36, 4.5]]) {
    m.drawImage(C, 0, 0, 400, 320); const cur = m.getImageData(0, 0, 400, 320).data, L = [];
    for (let y = gap / 2; y < 800; y += gap) for (let x = gap / 2; x < 1000; x += gap) { const px = x + (r() - 0.5) * gap, py = y + (r() - 0.5) * gap, a = at(D, px, py), b = at(cur, px, py); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) >= th) L.push([px, py, a, r()]); }
    L.sort((a, b) => a[3] - b[3]); const nb = R > 8 ? 6 : R > 4 ? 4 : 2; let k = 0;
    for (const [x, y, col] of L) {
      if (++k % 700 === 0 && tick) await tick();
      let ang = flow(x, y) + (r() - 0.5) * 0.35, px = x, py = y; const P = [[x, y]]; for (let i = 0; i < len; i++) { px += Math.cos(ang) * R; py += Math.sin(ang) * R; const q = at(D, px, py); if (Math.abs(q[0] - col[0]) + Math.abs(q[1] - col[1]) + Math.abs(q[2] - col[2]) > 54) break; P.push([px, py]); ang += (flow(px, py) - ang) * 0.3; } if (P.length < 2) P.push([x + Math.cos(ang) * R * 0.5, y + Math.sin(ang) * R * 0.5]);
      const j = (r() - 0.5) * 20, warm = (r() - 0.5) * 12, nx = -Math.sin(ang), ny = Math.cos(ang), base = 96 + r() * 70;
      for (let b = 0; b < nb; b++) { const o = ((b + 0.5) / nb - 0.5) * 1.8 * R, v = j + (r() - 0.5) * (R > 8 ? 26 : 16), w = ((1.8 * R) / nb) * 1.5 * K; const tr = (g) => { g.lineWidth = w; g.beginPath(); P.forEach(([a, q], i) => g[i ? "lineTo" : "moveTo"]((a + nx * o) * K, (q + ny * o) * K)); g.stroke(); };
        c.strokeStyle = `rgb(${col[0] + v + warm | 0},${col[1] + v | 0},${col[2] + v - warm | 0})`; tr(c); if (!quick) { const e = base + (r() - 0.5) * 60 + (b === 0 || b === nb - 1 ? 34 : 0); h.strokeStyle = `rgb(${e | 0},${e | 0},${e | 0})`; tr(h); } }
    }
    if (tick) await tick();
  }
  if (flip) { for (const k in A) { if (k === "pent") { A.pent.p = A.pent.p.map(([x, y]) => [1000 - x, y]); A.pent.at[0] = 1000 - A.pent.at[0]; } else A[k][0] = 1000 - A[k][0]; } S.lines = S.lines.map((l) => l.map(([x, y]) => [1000 - x, y])); }
  return { T, col: C, hgt: Hc, A, lines: S.lines, W, H, K };
}
