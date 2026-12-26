/* logic.js — 화가, 사건 파일, 단서의 뜻, 채점, 무한 경매 생성, 용의자. 화면과 무관한 규칙만 둔다. */
import { rng } from "./paint.js";
export const TOOLS = { loupe: { rate: 1, key: 1 }, ir: { rate: 1.6, key: 2 }, uv: { rate: 1.4, key: 3 }, back: { rate: 1, key: 4 }, rake: { rate: 1.2, key: 5 } };
export const ARTISTS = {
  valdor: { born: 1831, died: 1894, hand: "R", scenes: ["harbor"], years: [1861, 1884] },
  osta: { born: 1815, died: 1879, hand: "R", scenes: ["still"], years: [1846, 1872] },
  renn: { born: 1738, died: 1801, hand: "R", scenes: ["portrait"], years: [1768, 1792] },
  korn: { born: 1862, died: 1926, hand: "L", scenes: ["street", "cat"], years: [1888, 1912] },
  vellin: { born: 1845, died: 1908, hand: "R", scenes: ["field"], years: [1874, 1899], reuse: true },
};
/* F: 위작의 결정적 근거 · G: 진품의 결정적 근거 · N: 그것만으로는 결정할 수 없는 것 */
export const KIND = { ghostF: "ir", traceF: "ir", mirrorF: "ir", sigF: "loupe", zincF: "uv", labelF: "back", stapleF: "back", crackF: "rake", pentG: "ir", sigG: "loupe", reuseN: "ir", noirN: "ir", hatchN: "ir", retouchN: "uv", zincN: "uv", labelN: "back", restretchN: "back", relineN: "back", crackN: "rake", patchN: "back", trace: "uv" };
export const side = (k) => (k === "trace" ? "T" : k.slice(-1)), DEXF = ["ghostF", "sigF", "zincF", "labelF", "stapleF", "crackF", "traceF", "mirrorF"], DEXN = ["retouchN", "zincN", "reuseN", "restretchN", "labelN", "hatchN", "crackN", "noirN", "relineN"];
const C = (artist, scene, year, truth, clues, o = {}) => ({ artist, scene, year, truth, clues, ...o });
/* 사건 8개. 처음에는 A, 다시 할 때는 A와 B가 섞여 나온다(정답을 외워 풀 수 없게) */
export const CASES = [
  { sec: 45, tools: ["ir", "loupe"], add: "ir", A: C("valdor", "harbor", 1868, "F", ["ghostF"], { ghost: "plane" }), B: C("valdor", "harbor", 1868, "G", ["pentG"]) },
  { sec: 45, tools: ["loupe", "ir", "uv"], add: "loupe", A: C("osta", "still", 1857, "F", ["sigF", "zincN"]), B: C("osta", "still", 1857, "G", ["sigG", "zincN"]) },
  { sec: 50, tools: ["loupe", "ir", "uv", "back"], add: "uv", A: C("vellin", "field", 1882, "G", ["retouchN", "reuseN", "sigG"]), B: C("vellin", "field", 1882, "F", ["retouchN", "reuseN", "sigF"]) },
  { sec: 50, tools: ["loupe", "ir", "uv", "back"], add: "zinc", A: C("renn", "portrait", 1784, "F", ["zincF", "labelN", "retouchN"]), B: C("renn", "portrait", 1784, "G", ["pentG", "labelN", "retouchN"]) },
  { sec: 55, tools: ["loupe", "ir", "uv", "back"], add: "back", A: C("korn", "cat", 1904, "G", ["restretchN", "zincN", "pentG"]), B: C("korn", "cat", 1904, "F", ["stapleF", "zincN", "hatchN"]) },
  { sec: 55, tools: ["loupe", "ir", "uv", "back", "rake"], add: "rake", A: C("vellin", "field", 1891, "F", ["crackF", "reuseN", "labelN"], { flip: true }), B: C("vellin", "field", 1891, "G", ["crackN", "reuseN", "sigG", "labelN"], { flip: true }) },
  { sec: 60, tools: ["loupe", "ir", "uv", "back", "rake"], add: "hold", A: C("osta", "still", 1866, "H", ["noirN", "relineN", "retouchN"], { flip: true }), B: C("osta", "still", 1866, "F", ["traceF", "relineN", "retouchN"], { flip: true }) },
  { sec: 60, tools: ["loupe", "ir", "uv", "back", "rake"], add: "mirror", A: C("korn", "street", 1898, "F", ["mirrorF", "labelN", "restretchN", "retouchN"]), B: C("korn", "street", 1898, "G", ["hatchN", "sigG", "labelN", "restretchN"]) },
];
export const TRACES = ["left", "gold", "night", "glass"];
/* 용의자: 네 습관을 모두 가진 사람은 하나뿐 */
export const SUSPECTS = { framer: ["left", "gold", "glass"], restorer: ["left", "gold", "night"], dealer: ["gold", "night", "glass"], guard: ["left", "night", "glass"], director: ["left", "gold", "night", "glass"] };
export const CULPRIT = "director";

function finish(c, base, seed, trace) {
  const a = ARTISTS[c.artist], r = rng(seed + 5), later = c.year + 6 + ((r() * 14) | 0);
  return { ...c, seed, sec: base.sec, tools: base.tools, hand: a.hand, label: String(c.clues.includes("labelF") ? c.year - 4 - ((r() * 9) | 0) : c.clues.includes("labelN") ? later : ""), trace: c.truth === "F" ? trace : null, restored: c.clues.includes("retouchN") ? 1912 + ((r() * 30) | 0) : 0, restretch: 0 };
}
export const makeCase = (i, again, trace, seed = 100 + i) => { const b = CASES[i]; return { ...finish(!again || rng(seed)() < 0.5 ? b.A : b.B, b, seed, trace), idx: i }; };
/* 무한 경매: 갈수록 헷갈리는 흔적이 늘고 시간이 준다 */
export function makeLot(n, seed, trace) {
  const r = rng(seed), pick = (a) => a[(r() * a.length) | 0], artist = pick(Object.keys(ARTISTS)), a = ARTISTS[artist], scene = pick(a.scenes), year = a.years[0] + ((r() * (a.years[1] - a.years[0])) | 0), v = r(), truth = v < 0.5 ? "F" : v < 0.88 ? "G" : "H", used = {}, clues = [];
  const group = { ghostF: "ir", traceF: "ir", mirrorF: "ir", pentG: "ir", reuseN: "ir", noirN: "ir", hatchN: "ir", sigF: "sig", sigG: "sig", zincF: "z", zincN: "z", retouchN: "t", labelF: "lab", labelN: "lab", stapleF: "st", restretchN: "st", relineN: "lab", crackF: "cr", crackN: "cr" };
  const fit = (k) => !used[group[k]] && !(k === "zincF" && year >= 1834) && !(k === "zincN" && year < 1850) && !(k === "reuseN" && !a.reuse) && !(k === "relineN" && used.st) && !(group[k] === "st" && clues.includes("relineN")) && !(k === "traceF" && 0), add = (k) => { used[group[k]] = 1; clues.push(k); };
  if (truth === "F") add(pick(DEXF.filter(fit))); else if (truth === "G") add(pick(["pentG", "sigG"])); else { add("noirN"); add("relineN"); }
  const N = DEXN.filter((k) => k !== "noirN" && k !== "relineN"); for (let i = 0, m = Math.min(4, 1 + ((n / 2) | 0)); i < m; i++) { const f = N.filter(fit); if (f.length) add(pick(f)); }
  return { ...finish({ artist, scene, year, truth, clues, flip: r() < 0.5, ghost: pick(["plane", "tv"]) }, { sec: Math.max(34, 62 - n * 2), tools: ["loupe", "ir", "uv", "back", "rake"] }, seed, trace), price: 200 + ((r() * 60) | 0) * 10 + n * 60 };
}
/* 채점: 판정 500 · 근거 300 · 남은 시간 200. 근거가 없는 그림의 보류는 '확인 불가' 증거가 근거가 된다 */
export function judge(c, verdict, basis, left) {
  const ok = verdict === c.truth, need = c.truth === "H" ? ["noirN", "relineN"] : c.clues.filter((k) => side(k) === c.truth), why = ok && !!basis && need.includes(basis), hold = !ok && verdict === "H";
  const p = ok ? 500 + (why ? 300 : 0) + Math.round(200 * left) : hold ? 150 : 0; return { ok, why, hold, need, score: p, stars: ok ? 1 + (why ? 1 : 0) + (left >= 0.35 && why ? 1 : 0) : 0 };
}
