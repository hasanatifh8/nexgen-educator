/** Small SVG drawings for the BrainMap questions. Static, written by us: nothing here comes from users. */

export const INK = "#0f2a4a";
const C = { sky: "#38bdf8", violet: "#8b5cf6", orange: "#fb923c", green: "#34d399", pink: "#f472b6", yellow: "#fbbf24", grey: "#cbd5e1" };

export const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const at = (x: number, y: number, body: string, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
export const label = (x: number, y: number, t: string | number, size = 14, color = INK) =>
  `<text x="${x}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="700" text-anchor="middle" fill="${color}">${t}</text>`;

const polygon = (n: number, r: number, turn = -90) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((turn + (360 / n) * i) * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
const starPoints = (r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = ((-90 + 36 * i) * Math.PI) / 180;
    const rad = i % 2 ? r * 0.45 : r;
    return `${(rad * Math.cos(a)).toFixed(1)},${(rad * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

export type ShapeName = "circle" | "triangle" | "square" | "star" | "diamond" | "pentagon" | "hexagon";
const FILL: Record<ShapeName, string> = { circle: C.sky, triangle: C.orange, square: C.violet, star: C.yellow, diamond: C.pink, pentagon: C.green, hexagon: C.sky };
/** A shape centred on (0, 0), about 2×r wide. */
export function shape(name: ShapeName, r = 24) {
  const s = `fill="${FILL[name]}" stroke="${INK}" stroke-width="2.5"`;
  if (name === "circle") return `<circle r="${r}" ${s}/>`;
  if (name === "star") return `<polygon points="${starPoints(r * 1.1)}" ${s}/>`;
  if (name === "square") return `<rect x="${-r * 0.88}" y="${-r * 0.88}" width="${r * 1.76}" height="${r * 1.76}" rx="3" ${s}/>`;
  const n = { triangle: 3, diamond: 4, pentagon: 5, hexagon: 6 }[name];
  return `<polygon points="${polygon(n, r * 1.08)}" ${s}/>`;
}

/** A regular shape with `dots` dots inside, for the “secret rule” puzzle. */
export const dotted = (name: ShapeName, dots: number) => svg(110, 100, dottedShape(name, dots));
function dottedShape(name: ShapeName, dots: number) {
  const far = name === "triangle" ? 10 : 14; // triangles have less room, so their dots stay closer in
  const around = Array.from({ length: dots }, (_, i) => {
    const a = (((dots === 2 ? 0 : -90) + (360 / dots) * i) * Math.PI) / 180;
    return `<circle cx="${(far * Math.cos(a)).toFixed(1)}" cy="${(far * Math.sin(a) + (name === "triangle" ? 3 : 0)).toFixed(1)}" r="4.4" fill="${INK}"/>`;
  }).join("");
  return at(55, name === "triangle" ? 56 : 50, shape(name, 36) + around);
}

/** A robot, in colour or as a shadow. */
export function robot(o: { antenna: "left" | "right"; armUp: "left" | "right"; shadow?: boolean }) {
  const line = o.shadow ? "#334155" : INK;
  const fill = (c: string) => (o.shadow ? "#334155" : c);
  const st = `stroke="${line}" stroke-width="4"`;
  const ax = o.antenna === "right" ? 1 : -1;
  const arm = (side: 1 | -1, up: boolean) => {
    const x = 60 + side * 24;
    return `<path d="M${x} 74 L${x + side * 18} ${up ? 54 : 94}" ${st} stroke-width="8"/><circle cx="${x + side * 19}" cy="${up ? 51 : 97}" r="6" fill="${fill(C.yellow)}" ${st}/>`;
  };
  return svg(120, 140, `
    <path d="M${60 + ax * 8} 28 L${60 + ax * 18} 12" ${st}/><circle cx="${60 + ax * 19}" cy="10" r="5" fill="${fill(C.orange)}" ${st}/>
    ${arm(-1, o.armUp === "left")}${arm(1, o.armUp === "right")}
    <rect x="38" y="28" width="44" height="32" rx="7" fill="${fill(C.sky)}" ${st}/>
    <rect x="36" y="64" width="48" height="42" rx="7" fill="${fill(C.violet)}" ${st}/>
    <rect x="42" y="108" width="12" height="20" rx="3" fill="${fill(C.grey)}" ${st}/><rect x="66" y="108" width="12" height="20" rx="3" fill="${fill(C.grey)}" ${st}/>
    ${o.shadow ? "" : `<circle cx="51" cy="42" r="4" fill="${INK}"/><circle cx="69" cy="42" r="4" fill="${INK}"/><path d="M52 52 h16" stroke="${INK}" stroke-width="3"/>`}`);
}

/** Everyday objects, each drawn inside a 60×60 box. */
const S = `stroke="${INK}" stroke-width="2.5"`;
export const THINGS = {
  book: `<path d="M8 14 q11 -6 22 0 v34 q-11 -6 -22 0 z" fill="${C.sky}" ${S}/><path d="M52 14 q-11 -6 -22 0 v34 q11 -6 22 0 z" fill="#e0f2fe" ${S}/>`,
  ball: `<circle cx="30" cy="30" r="20" fill="${C.orange}" ${S}/><path d="M12 22 q18 14 36 0 M12 38 q18 -14 36 0" ${S}/>`,
  cup: `<path d="M12 18 h28 v18 q0 12 -14 12 t-14 -12 z" fill="${C.pink}" ${S}/><path d="M40 23 q12 0 10 9 q-2 7 -11 7" ${S}/>`,
  key: `<circle cx="18" cy="30" r="10" fill="${C.yellow}" ${S}/><circle cx="18" cy="30" r="3" fill="#fff" ${S}/><path d="M28 30 h24 M44 30 v9 M51 30 v7" ${S} stroke-width="4"/>`,
  clock: `<circle cx="30" cy="30" r="21" fill="#fff" ${S}/><path d="M30 17 v13 l9 6" ${S}/>`,
  leaf: `<path d="M12 48 q-4 -34 38 -36 q2 38 -38 36 z" fill="${C.green}" ${S}/><path d="M12 48 L38 24" ${S}/>`,
  bell: `<path d="M14 42 q6 -5 6 -16 q0 -12 10 -12 t10 12 q0 11 6 16 z" fill="${C.yellow}" ${S}/><path d="M26 47 q4 5 8 0 M30 14 v-4" ${S}/>`,
  star: at(30, 31, `<polygon points="${starPoints(22)}" fill="${C.yellow}" ${S}/>`),
} as const;
export type Thing = keyof typeof THINGS;

/** Objects in a row on a desk. */
export const desk = (items: Thing[]) =>
  svg(items.length * 75 + 25, 120, `<rect x="6" y="80" width="${items.length * 75 + 13}" height="16" rx="5" fill="#d6a56f" ${S}/>${items.map((t, i) => at(18 + i * 75, 20, THINGS[t])).join("")}`);

/** A 5 × 4 map with the start square bottom-left. Cells are [column, row], counted from the bottom-left as 1. */
export function map(things: [Thing, number, number][]) {
  const cell = 62;
  const x = (c: number) => 8 + (c - 1) * cell;
  const y = (r: number) => 8 + (4 - r) * cell;
  const grid = Array.from({ length: 20 }, (_, i) => `<rect x="${x((i % 5) + 1)}" y="${y(Math.floor(i / 5) + 1)}" width="${cell}" height="${cell}" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>`).join("");
  return svg(326, 264, `${grid}<rect x="${x(1)}" y="${y(1)}" width="${cell}" height="${cell}" fill="#dcfce7" stroke="#047857" stroke-width="3"/>${label(x(1) + 31, y(1) + 36, "START", 14, "#047857")}${things.map(([t, c, r]) => at(x(c) + 6, y(r) + 6, THINGS[t], 0.83)).join("")}`);
}

/** The park scene for “what quietly changed?”. */
export function park(apples: number, { flag = C.pink, windows = 2 }: { flag?: string; windows?: 1 | 2 } = {}) {
  const spots = [[262, 62], [292, 48], [318, 72], [284, 86], [310, 100]].slice(0, apples);
  const bird = (x: number, y: number) => `<path d="M${x} ${y} q8 -9 14 0 q6 -9 14 0" stroke="${INK}" stroke-width="3"/>`;
  return svg(400, 220, `
    <rect width="400" height="220" rx="12" fill="#e0f2fe"/><rect y="160" width="400" height="60" fill="#bbf7d0"/>
    <circle cx="46" cy="42" r="20" fill="${C.yellow}" ${S}/>
    ${bird(110, 36)}${bird(154, 54)}${bird(194, 30)}
    <rect x="60" y="100" width="104" height="80" fill="#fef3c7" ${S}/><path d="M48 104 L112 62 L176 104 z" fill="${C.orange}" ${S}/>
    <rect x="72" y="118" width="22" height="20" fill="#fff" ${S}/>${windows === 2 ? `<rect x="130" y="118" width="22" height="20" fill="#fff" ${S}/>` : ""}<rect x="102" y="142" width="20" height="38" fill="${C.violet}" ${S}/>
    <rect x="280" y="118" width="16" height="66" fill="#a16207" ${S}/><circle cx="290" cy="76" r="48" fill="${C.green}" ${S}/>
    ${spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#ef4444" ${S}/>`).join("")}
    <path d="M364 188 V96" ${S} stroke-width="4"/><path d="M364 98 h26 v20 h-26 z" fill="${flag}" ${S}/>
    <g transform="translate(196 162)"><rect x="6" y="8" width="34" height="16" rx="7" fill="#d6a56f" ${S}/><circle cx="44" cy="6" r="9" fill="#d6a56f" ${S}/><path d="M12 24 v10 M34 24 v10 M6 12 l-8 -8" ${S}/></g>`);
}

/** Books borrowed from the library, Monday to Friday. */
export function bars() {
  const data: [string, number][] = [["Mon", 4], ["Tue", 6], ["Wed", 9], ["Thu", 7], ["Fri", 2]];
  return svg(340, 210, `<path d="M30 176 H326" ${S}/>${data.map(([d, n], i) => `<rect x="${44 + i * 56}" y="${176 - n * 15}" width="36" height="${n * 15}" rx="3" fill="${C.sky}" ${S}/>${label(62 + i * 56, 170 - n * 15, n)}${label(62 + i * 56, 197, d, 13)}`).join("")}`);
}

/** Number code on shapes. */
export const code = (items: [ShapeName, number][]) =>
  svg(items.length * 78 + 10, 100, items.map(([s, n], i) => at(44 + i * 78, 50, shape(s, 32) + label(0, s === "triangle" ? 12 : 7, n, 21))).join(""));

export const row = (items: (ShapeName | "?")[]) =>
  svg(items.length * 62 + 10, 72, items.map((s, i) => at(36 + i * 62, s === "triangle" ? 40 : 36, s === "?" ? `<rect x="-24" y="-24" width="48" height="48" rx="8" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-dasharray="5 6"/>${label(0, 9, "?", 26)}` : shape(s, 22))).join(""));
export const single = (s: ShapeName) => svg(100, 90, at(50, s === "triangle" ? 50 : 45, shape(s, 30)));

/** Layouts to explain a day out. */
export const layouts = {
  timeline: svg(200, 110, `<path d="M16 58 H184" ${S} stroke-width="4"/>${[24, 62, 100, 138, 176].map((x, i) => `<circle cx="${x}" cy="58" r="8" fill="${[C.sky, C.violet, C.orange, C.green, C.pink][i]}" ${S}/>${label(x, 38, ["7", "9", "12", "2", "5"][i], 14)}<path d="M${x - 11} 82 h22" stroke="#94a3b8" stroke-width="5"/>`).join("")}`),
  pie: svg(200, 110, `<circle cx="100" cy="55" r="42" fill="${C.sky}" ${S}/><path d="M100 55 V13 A42 42 0 0 1 140 68 z" fill="${C.orange}" ${S}/><path d="M100 55 L140 68 A42 42 0 0 1 75 89 z" fill="${C.green}" ${S}/>`),
  venn: svg(200, 110, `<circle cx="78" cy="55" r="40" fill="${C.sky}" fill-opacity=".6" ${S}/><circle cx="122" cy="55" r="40" fill="${C.pink}" fill-opacity=".6" ${S}/>`),
  tree: svg(200, 110, `<path d="M100 28 V50 M48 76 V50 H152 V76 M100 50 V76" ${S}/><rect x="74" y="10" width="52" height="20" rx="4" fill="${C.violet}" ${S}/>${[48, 100, 152].map((x) => `<rect x="${x - 20}" y="76" width="40" height="20" rx="4" fill="${C.green}" ${S}/>`).join("")}`),
};

/** A square sheet, opened out, with holes at the given spots (0–100 each way). */
export const sheet = (holes: [number, number][]) =>
  svg(120, 120, `<rect x="10" y="10" width="100" height="100" fill="#fff7ed" ${S}/><path d="M60 10 V110 M10 60 H110" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 5"/>${holes.map(([x, y]) => `<circle cx="${10 + x}" cy="${10 + y}" r="5.5" fill="${INK}"/>`).join("")}`);

/** The same sheet being folded: right half over left, then top half down, then punched. Holes are placed as on `sheet`. */
export const folding = (holes: [number, number][] = [[38, 62]]) => {
  const arrow = (x: number) => `<path d="M${x} 74 h22 m-8 -7 l8 7 l-8 7" ${S}/>`;
  const ghost = `fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 5"`;
  return svg(560, 150, `
    <rect x="14" y="24" width="100" height="100" fill="#fff7ed" ${S}/><path d="M64 24 V124" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 5"/><path d="M98 60 q-22 -20 -46 -2 m2 -12 l-3 13 l13 1" stroke="#c94a0c" stroke-width="3"/>
    ${arrow(128)}
    <rect x="164" y="24" width="100" height="100" ${ghost}/><rect x="164" y="24" width="50" height="100" fill="#fed7aa" ${S}/><path d="M164 74 H214" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 5"/><path d="M182 40 q-14 24 2 48 m-12 -3 l13 4 l2 -13" stroke="#c94a0c" stroke-width="3"/>
    ${arrow(278)}
    <rect x="314" y="24" width="100" height="100" ${ghost}/><rect x="314" y="74" width="50" height="50" fill="#fdba74" ${S}/>
    ${arrow(420)}
    <rect x="450" y="24" width="100" height="100" ${ghost}/><rect x="450" y="74" width="50" height="50" fill="#fdba74" ${S}/>${holes.map(([x, y]) => `<circle cx="${450 + x}" cy="${24 + y}" r="5.5" fill="${INK}"/>`).join("")}
    ${label(64, 144, "1. Fold", 13)}${label(214, 144, "2. Fold again", 13)}${label(364, 144, "3. Folded", 13)}${label(500, 144, "4. Punch", 13)}`);
};

/** A 3 × 3 grid of dotted shapes with the last box empty. */
export const matrix = (cells: [ShapeName, number][]) =>
  svg(346, 316, Array.from({ length: 9 }, (_, i) => {
    const x = 5 + (i % 3) * 112;
    const y = 5 + Math.floor(i / 3) * 102;
    const c = cells[i];
    return `<rect x="${x}" y="${y}" width="112" height="102" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>${at(x + 1, y + 1, c ? dottedShape(c[0], c[1]) : label(55, 63, "?", 38))}`;
  }).join(""));

/** Number-machine cards: what went in, and what came out. */
export const machine = (pairs: [number, number][]) =>
  svg(pairs.length * 78 + 6, 128, pairs.map(([a, b], i) => at(6 + i * 78, 6, `<rect width="66" height="116" rx="12" fill="#ede9fe" ${S}/>${label(33, 36, a, 24)}<path d="M33 48 v20 m-7 -7 l7 7 l7 -7" ${S}/>${label(33, 101, b, 24, "#6d28d9")}`)).join(""));

/** A five-square tile, given quarter turns and, for the wrong answers, a flip. */
export function tile(turns: number, flipped = false) {
  const cells = [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]].map(([a, b]) => {
    let [x, y] = [flipped ? 2 - a : a, b];
    for (let i = 0; i < turns; i++) [x, y] = [2 - y, x];
    return `<rect x="${10 + x * 30}" y="${10 + y * 30}" width="30" height="30" fill="${C.orange}" ${S}/>`;
  });
  return svg(110, 110, cells.join(""));
}

/** Six joined squares that fold into a cube, in steps from top left to bottom right. */
export const net = (faces: ShapeName[]) =>
  svg(268, 204, [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]].map(([x, y], i) => at(6 + x * 64, 6 + y * 64, `<rect width="64" height="64" fill="#fff7ed" ${S}/>${at(32, faces[i] === "triangle" ? 36 : 32, shape(faces[i], 19))}`)).join(""));

/** Pieces of chain, three links each. */
export const chains = (n: number) =>
  svg(n * 104 + 8, 60, Array.from({ length: n }, (_, i) => [0, 1, 2].map((j) => `<ellipse cx="${28 + i * 104 + j * 26}" cy="30" rx="18" ry="11" stroke="${j === 1 ? C.orange : "#64748b"}" stroke-width="6"/>`).join("")).join(""));
