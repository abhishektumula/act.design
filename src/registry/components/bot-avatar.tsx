"use client";

import { useEffect, useRef, useState, type CanvasHTMLAttributes, type KeyboardEvent, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

/*
 * Fuzzy bot avatars. Six original creatures, each drawn in code from thousands of short
 * hairs (or curls) that are rendered once per creature and cached, then animated as
 * layers: body, back parts on pivots (sprouts, antennas) and over parts (fringes, tips).
 * Glossy button eyes, mouths, brows and props are drawn live every frame.
 *
 * Three states, and each creature plays them its own way:
 *   resting  eyes shut, sagging slow breaths, drifting z's
 *   active   a personality: bouncy, focused, precise, floaty, intense or shy
 *   working  a job: thinking, searching, syncing, writing, on a call or replying
 *
 * It answers the hand. Only the creature's outline is the hit area; over it, its eyes
 * follow the pointer and it reacts in character. Click (or Enter / Space) pokes it and it
 * plays its own reaction. Pauses off screen; holds still under reduced motion.
 */

export const botAvatarVariants = ["pip", "moss", "bolt", "nimbus", "ember", "shag"] as const;
export type BotAvatarVariant = (typeof botAvatarVariants)[number];
export const botAvatarStates = ["resting", "active", "working"] as const;
export type BotAvatarState = (typeof botAvatarStates)[number];

type ActiveKind = "bouncy" | "focused" | "precise" | "floaty" | "intense" | "shy";
type WorkKind = "think" | "search" | "signal" | "write" | "call" | "chat";

/* ------------------------------- geometry -------------------------------- */

type Shape = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  r?: number;
  box?: boolean;
  rad?: number;
};
type HSL = [number, number, number];
type Vec = [number, number];

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (u: number) => 1 - Math.pow(1 - clamp(u), 3);

const C = (x: number, y: number, r: number): Shape => ({ x, y, rx: r, ry: r });
const E = (x: number, y: number, rx: number, ry: number, r = 0): Shape => ({
  x,
  y,
  rx,
  ry,
  r,
});
const B = (x: number, y: number, w: number, h: number, rad: number): Shape => ({
  box: true,
  x,
  y,
  rx: w / 2,
  ry: h / 2,
  rad,
});

function dE(e: Shape, x: number, y: number) {
  if (e.box) {
    const rad = e.rad ?? 0;
    const qx = Math.abs(x - e.x) - e.rx + rad,
      qy = Math.abs(y - e.y) - e.ry + rad;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
  }
  const r = -(e.r ?? 0),
    c = Math.cos(r),
    s = Math.sin(r);
  const dx = x - e.x,
    dy = y - e.y,
    u = dx * c - dy * s,
    v = dx * s + dy * c;
  return (Math.hypot(u / e.rx, v / e.ry) - 1) * Math.min(e.rx, e.ry);
}
const dU = (shapes: Shape[], x: number, y: number) => {
  let d = 1e9;
  for (const e of shapes) d = Math.min(d, dE(e, x, y));
  return d;
};

const perm = Array.from({ length: 512 }, (_, i) => Math.floor((Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1) * 256));
const hash = (x: number, y: number) => perm[(perm[x & 255] + y) & 511] / 255;
function noise(x: number, y: number) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    xf = x - xi,
    yf = y - yi;
  const u = xf * xf * (3 - 2 * xf),
    v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi),
    b = hash(xi + 1, yi),
    c = hash(xi, yi + 1),
    d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const hsl = (c: HSL, dl = 0) => `hsl(${c[0]} ${c[1]}% ${clamp(c[2] + dl, 2, 98)}%)`;
function hslToRgb(h: number, s: number, l: number) {
  s /= 100;
  l = clamp(l, 0, 100) / 100;
  const k = (n: number) => (n + h / 30) % 12,
    a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [255 * f(0), 255 * f(8), 255 * f(4)];
}
const away =
  (px: number, py: number) =>
  (x: number, y: number): Vec => [x - px, y - py];

/* ------------------------------- the cast -------------------------------- */

type Part = {
  layer: "back" | "body" | "over";
  shapes?: Shape[];
  vector?: (g: CanvasRenderingContext2D) => void;
  pivot?: Vec;
  sway?: number;
  len?: number;
  density?: number;
  width?: number;
  curl?: number;
  jitter?: number;
  vary?: number;
  style?: "curl";
  color?: (x: number, y: number) => HSL;
  flow?: (x: number, y: number) => Vec;
  lenAt?: (x: number, y: number) => number;
  glow?: boolean;
};
type EyeSpec = {
  r: number;
  white: string;
  irisC: string;
  irisLight: string;
  irisDark: string;
  iris: number;
  pr: number;
  lid: string;
  h?: number;
};
type Def = {
  name: string;
  shape: string;
  job: string;
  active: ActiveKind;
  work: WorkKind;
  notes: Record<BotAvatarState | "poke", string>;
  parts: Part[];
  eyes: Vec[];
  eye: EyeSpec;
  mouth: Vec;
  light?: Vec;
};

const OCHRE: HSL = [36, 58, 56],
  SAGE: HSL = [92, 17, 52],
  HARBOUR: HSL = [204, 20, 46],
  WOOL: HSL = [40, 30, 87],
  CLAY: HSL = [14, 46, 52],
  CHAR: HSL = [28, 9, 24];
const tone =
  (c: HSL, f?: (x: number, y: number) => number) =>
  (x: number, y: number): HSL => [c[0], c[1], c[2] + (f ? f(x, y) : 0) + (noise(x * 0.07, y * 0.07) - 0.5) * 6];
const PLUSH: EyeSpec = {
  r: 12,
  white: "#F3EEE4",
  irisC: "#2A1C14",
  irisLight: "#5C4030",
  irisDark: "#120a06",
  iris: 0.52,
  pr: 0.62,
  lid: "#24160c",
};
const RESTING = "Eyes shut, slow breaths";

export const BOTS: Record<BotAvatarVariant, Def> = {
  pip: {
    name: "Pip",
    shape: "Orb",
    job: "General assistant",
    active: "bouncy",
    work: "think",
    notes: {
      resting: RESTING,
      active: "Bouncy: hops, squashes, looks around",
      working: "Thinking: a thought bubble fills with dots",
      poke: "Spin-jump with a jelly landing",
    },
    parts: [
      {
        layer: "body",
        shapes: [C(100, 112, 58)],
        len: 7,
        color: tone(OCHRE, (x, y) => (y - 112) * -0.06),
        flow: away(100, 100),
      },
      {
        layer: "over",
        pivot: [100, 60],
        sway: 0.25,
        shapes: [E(100, 48, 7, 15)],
        len: 6,
        color: tone([OCHRE[0], OCHRE[1], OCHRE[2] - 6]),
        flow: () => [0, -1],
      },
    ],
    eyes: [
      [83, 108],
      [117, 108],
    ],
    eye: { ...PLUSH, r: 11 },
    mouth: [100, 130],
  },
  moss: {
    name: "Moss",
    shape: "Bean",
    job: "Research agent",
    active: "focused",
    work: "search",
    notes: {
      resting: RESTING,
      active: "Focused: locks onto a firefly and follows it",
      working: "Searching: sweeps a magnifying glass",
      poke: "Giggles, sprout spins, leaves fly",
    },
    parts: [
      {
        layer: "back",
        pivot: [100, 44],
        sway: 0.35,
        vector(g) {
          g.strokeStyle = "#5E6A4A";
          g.lineWidth = 2.4;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(100, 44);
          g.quadraticCurveTo(96, 30, 104, 22);
          g.stroke();
        },
      },
      {
        layer: "back",
        pivot: [100, 44],
        sway: 0.35,
        shapes: [E(110, 20, 8, 5, -0.5)],
        len: 2.5,
        color: tone([88, 24, 44]),
      },
      {
        layer: "body",
        shapes: [E(100, 106, 44, 66)],
        len: 6,
        color: tone(SAGE, (x, y) => (y - 100) * -0.05),
        flow: away(100, 120),
      },
    ],
    eyes: [
      [86, 94],
      [114, 94],
    ],
    eye: { ...PLUSH, r: 10.5 },
    mouth: [100, 118],
  },
  bolt: {
    name: "Bolt",
    shape: "Block",
    job: "Ops bot",
    active: "precise",
    work: "signal",
    notes: {
      resting: RESTING,
      active: "Precise: snaps its gaze point to point",
      working: "Syncing: the antenna broadcasts in waves",
      poke: "Static shock, fur stands on end",
    },
    parts: [
      {
        layer: "back",
        pivot: [100, 62],
        sway: 0.18,
        vector(g) {
          g.strokeStyle = "#3B4A55";
          g.lineWidth = 2.6;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(100, 62);
          g.lineTo(100, 36);
          g.stroke();
        },
      },
      {
        layer: "back",
        pivot: [100, 62],
        sway: 0.18,
        shapes: [C(100, 31, 8)],
        len: 3,
        color: tone([30, 70, 62]),
        glow: true,
      },
      {
        layer: "body",
        shapes: [B(100, 114, 118, 104, 30)],
        len: 6,
        color: tone(HARBOUR, (x, y) => (y - 114) * -0.05),
        flow: () => [0, 1],
      },
    ],
    eyes: [
      [80, 108],
      [120, 108],
    ],
    eye: { ...PLUSH, r: 12, h: 0.9 },
    mouth: [100, 134],
    light: [100, 31],
  },
  nimbus: {
    name: "Nimbus",
    shape: "Cloud",
    job: "Writing agent",
    active: "floaty",
    work: "write",
    notes: {
      resting: RESTING,
      active: "Floaty: drifts and daydreams",
      working: "Writing: a pencil fills the page",
      poke: "Breathes in, sneezes, puffs fly",
    },
    parts: [
      {
        layer: "body",
        shapes: [C(70, 118, 30), C(100, 98, 38), C(132, 112, 32), C(100, 132, 34), C(58, 138, 20), C(144, 138, 20)],
        style: "curl",
        density: 0.6,
        len: 3,
        color: tone(WOOL, (x, y) => (y - 110) * -0.08),
      },
    ],
    eyes: [
      [86, 116],
      [114, 116],
    ],
    eye: { ...PLUSH, r: 9 },
    mouth: [100, 134],
  },
  ember: {
    name: "Ember",
    shape: "Flame",
    job: "Sales bot",
    active: "intense",
    work: "call",
    notes: {
      resting: RESTING,
      active: "Intense: rapid hops, wide eyes, darting looks",
      working: "On a call: headset on, talking",
      poke: "Flares up, sparks rise",
    },
    parts: [
      {
        layer: "over",
        pivot: [100, 88],
        sway: 0.22,
        shapes: [E(100, 66, 15, 32)],
        len: 7,
        color: tone([CLAY[0], CLAY[1], CLAY[2] + 4]),
        flow: () => [0, -1],
      },
      {
        layer: "body",
        shapes: [C(100, 128, 50), E(100, 96, 34, 40)],
        len: 7,
        color: tone(CLAY, (x, y) => (y - 120) * -0.06),
        flow: (x) => [(x - 100) * 0.01, -1],
      },
    ],
    eyes: [
      [84, 124],
      [116, 124],
    ],
    eye: { ...PLUSH, r: 10 },
    mouth: [100, 146],
  },
  shag: {
    name: "Shag",
    shape: "Mop",
    job: "Support bot",
    active: "shy",
    work: "chat",
    notes: {
      resting: RESTING,
      active: "Shy: shuffles, glances away, then peeks",
      working: "Replying: reads, types, sends",
      poke: "Startled jump, then hides and trembles",
    },
    parts: [
      {
        layer: "body",
        shapes: [E(100, 128, 66, 46)],
        len: 9,
        curl: 0.5,
        color: tone(CHAR, (x, y) => (y - 128) * -0.06),
        flow: () => [0, 1],
      },
      {
        layer: "over",
        shapes: [E(100, 96, 52, 15), E(78, 102, 18, 8, -0.3), E(122, 102, 18, 8, 0.3)],
        len: 10,
        curl: 0.6,
        lenAt: (x, y) => 0.8 + sstep(92, 108, y) * 0.4,
        color: tone([CHAR[0], CHAR[1], CHAR[2] + 6]),
        flow: (x) => [(x - 100) * 0.012, 1],
      },
    ],
    eyes: [
      [84, 132],
      [116, 132],
    ],
    eye: { ...PLUSH, r: 9.5 },
    mouth: [100, 152],
  },
};

/** Names, jobs and what each creature does, for lists and labels. */
export const botAvatars = botAvatarVariants.map((id) => ({
  id,
  name: BOTS[id].name,
  shape: BOTS[id].shape,
  job: BOTS[id].job,
  notes: BOTS[id].notes,
}));

/* ------------------------------ fur renderer ------------------------------ */

function renderPart(p: Part, S: number, rnd: () => number) {
  const W = 200 * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = W;
  const g = cv.getContext("2d")!;
  g.scale(S, S);
  if (p.vector) {
    p.vector(g);
    return cv;
  }
  const shapes = p.shapes!,
    color = p.color!;
  let x0 = 200,
    y0 = 200,
    x1 = 0,
    y1 = 0;
  for (const e of shapes) {
    const m = Math.max(e.rx, e.ry);
    x0 = Math.min(x0, e.x - m);
    y0 = Math.min(y0, e.y - m);
    x1 = Math.max(x1, e.x + m);
    y1 = Math.max(y1, e.y + m);
  }
  x0 = Math.max(0, x0);
  y0 = Math.max(0, y0);
  x1 = Math.min(200, x1);
  y1 = Math.min(200, y1);

  // undercoat: a solid, slightly darker fill so no gaps show between hairs
  const img = g.createImageData(W, W);
  for (let py = Math.floor(y0 * S); py < Math.ceil(y1 * S); py++)
    for (let px = Math.floor(x0 * S); px < Math.ceil(x1 * S); px++) {
      const x = px / S,
        y = py / S;
      const d = dU(shapes, x, y);
      if (d > -0.5) continue;
      const c = color(x, y),
        rgb = hslToRgb(c[0], c[1], c[2] * 0.72);
      const i = (py * W + px) * 4;
      img.data[i] = rgb[0];
      img.data[i + 1] = rgb[1];
      img.data[i + 2] = rgb[2];
      img.data[i + 3] = 255 * sstep(-0.5, -3, d);
    }
  const under = document.createElement("canvas");
  under.width = under.height = W;
  under.getContext("2d")!.putImageData(img, 0, 0);
  g.drawImage(under, 0, 0, 200, 200);

  // strands, lower ones first so the upper ones lie over them
  const strands: { x: number; y: number; d: number; k: number }[] = [];
  const N = Math.floor((x1 - x0) * (y1 - y0) * (p.density ?? 0.9));
  for (let i = 0; i < N; i++) {
    const x = x0 + rnd() * (x1 - x0),
      y = y0 + rnd() * (y1 - y0);
    const d = dU(shapes, x, y);
    if (d <= 0) strands.push({ x, y, d, k: rnd() });
  }
  strands.sort((a, b) => b.y - a.y);
  g.lineCap = "round";
  const L = p.len ?? 6;
  for (const s of strands) {
    const { x, y, d } = s;
    const h = 0.6;
    const nx0 = dU(shapes, x + h, y) - dU(shapes, x - h, y),
      ny0 = dU(shapes, x, y + h) - dU(shapes, x, y - h);
    const nl = Math.hypot(nx0, ny0) || 1,
      nx = nx0 / nl,
      ny = ny0 / nl;
    const edge = sstep(-L * 1.6, 0, d);
    let [fx, fy] = p.flow ? p.flow(x, y) : [0, 1];
    const fl = Math.hypot(fx, fy) || 1;
    fx /= fl;
    fy /= fl;
    const w = 0.12 + edge * 0.7;
    const a = (noise(x * 0.08, y * 0.08) - 0.5) * (p.jitter ?? 1.2) + (rnd() - 0.5) * 0.5;
    let dx = fx * (1 - w) + nx * w,
      dy = fy * (1 - w) + ny * w;
    const ca = Math.cos(a),
      sa = Math.sin(a);
    [dx, dy] = [dx * ca - dy * sa, dx * sa + dy * ca];
    const dl = Math.hypot(dx, dy) || 1;
    dx /= dl;
    dy /= dl;
    const len = L * (0.65 + 0.7 * s.k) * (1 + edge * 0.35) * (p.lenAt ? p.lenAt(x, y) : 1);
    const c = color(x, y);
    const light = (-nx * 0.35 - ny * 0.75) * edge * 7 + (100 - y) * 0.05 + (rnd() - 0.5) * (p.vary ?? 9);
    if (p.style === "curl") {
      const r = 1.6 + rnd() * 1.8,
        a0 = rnd() * TAU;
      g.lineWidth = 1.15;
      g.strokeStyle = hsl(c, -14 + light * 0.5);
      g.beginPath();
      g.arc(x + 0.7, y + 0.9, r, a0, a0 + 4.6);
      g.stroke();
      g.strokeStyle = hsl(c, light + 2);
      g.beginPath();
      g.arc(x, y, r, a0, a0 + 4.4);
      g.stroke();
      continue;
    }
    const ex = x + dx * len,
      ey = y + dy * len;
    const bend = (rnd() - 0.5) * len * (p.curl ?? 0.35);
    const cx = x + dx * len * 0.5 - dy * bend,
      cy = y + dy * len * 0.5 + dx * bend;
    g.lineWidth = p.width ?? 0.85;
    g.strokeStyle = hsl(c, light - 6);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(cx, cy, ex, ey);
    g.stroke();
    if (s.k > 0.55) {
      g.lineWidth = (p.width ?? 0.85) * 0.7;
      g.strokeStyle = hsl(c, light + 7);
      g.beginPath();
      g.moveTo(x + dx * len * 0.35, y + dy * len * 0.35);
      g.quadraticCurveTo(cx, cy, ex, ey);
      g.stroke();
    }
  }
  return cv;
}

// Fur is rendered once per creature and resolution, then shared by every instance.
const furCache = new Map<string, HTMLCanvasElement[]>();
function furFor(variant: BotAvatarVariant, S: number) {
  const key = `${variant}@${S}`;
  let parts = furCache.get(key);
  if (!parts) {
    const rnd = rng(7 + botAvatarVariants.indexOf(variant) * 101);
    parts = BOTS[variant].parts.map((p) => renderPart(p, S, rnd));
    furCache.set(key, parts);
  }
  return parts;
}

/* --------------------------------- motion --------------------------------- */

type Mouth = "smile" | "grin" | "o" | "talk" | "flat" | null;
type Pose = {
  sx: number;
  sy: number;
  lift: number;
  open: number;
  look: Vec;
  sway: number;
  mouth: Mouth;
  rot: number;
  dx: number;
  es: number;
  glow: number;
  talk: number;
  brow: "up" | "focus" | null;
  spin: number;
  tip: number;
  bright: number;
  fuzz: number;
  blush?: boolean;
  marks?: boolean;
  zz?: boolean;
  eyeMode?: "happy";
  fly?: Vec;
  lens?: Vec;
  pen?: Vec;
  prog?: number;
  waves?: boolean;
  headset?: boolean;
  chat?: number;
  think?: boolean;
};
type Fx = {
  kind: "star" | "leaf" | "puff" | "spark" | "bolt" | "bang";
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  life: number;
  rot?: number;
  r?: number;
};
type Live = {
  seed: number;
  look: Vec;
  tgt: Vec;
  next: number;
  blink: number;
  hk: number;
  hover: boolean;
  px: number;
  py: number;
  fx: Fx[];
  clickT: number | null;
  landed: boolean;
  sneezed: boolean;
  now: number;
};

const base = (): Pose => ({
  sx: 1,
  sy: 1,
  lift: 0,
  open: 1,
  look: [0, 0],
  sway: 0,
  mouth: "smile",
  rot: 0,
  dx: 0,
  es: 1,
  glow: 0,
  talk: 0,
  brow: null,
  spin: 0,
  tip: 1,
  bright: 0,
  fuzz: 0,
});
const blinkAt = (a: Live, t: number, period: number) => {
  const bt = (t + a.blink) % period;
  return bt < 0.16 ? Math.abs(bt - 0.08) / 0.08 : 1;
};
function chase(a: Live, t: number, every: number, speed: number): Vec {
  if (t > a.next) {
    a.tgt = [Math.sin(a.seed * 9 + t * 3.1), Math.sin(a.seed * 5 + t * 1.7) * 0.6];
    a.next = t + every * (0.7 + 0.6 * (Math.sin(t * 7 + a.seed) * 0.5 + 0.5));
  }
  a.look[0] += (a.tgt[0] - a.look[0]) * speed;
  a.look[1] += (a.tgt[1] - a.look[1]) * speed;
  return [a.look[0], a.look[1]];
}

function rest(o: Pose, t: number, ph: number) {
  const b = Math.sin(t * 1.1 + ph);
  o.sy = 0.95 + b * 0.02;
  o.sx = 1.04 - b * 0.015;
  o.open = 0;
  o.sway = 0.35 + b * 0.04;
  o.mouth = null;
  o.zz = true;
}

const ACTIVE: Record<ActiveKind, (o: Pose, a: Live, t: number, ph: number) => void> = {
  bouncy(o, a, t, ph) {
    const p = ((t + a.seed * 0.37) % 2.6) / 2.6;
    if (p < 0.1) {
      const k = Math.sin((Math.PI * p) / 0.1);
      o.sy = 1 - 0.09 * k;
      o.sx = 1 + 0.07 * k;
    } else if (p < 0.42) {
      const k = Math.sin((Math.PI * (p - 0.1)) / 0.32);
      o.lift = k * 16;
      o.sy = 1 + 0.06 * k;
      o.sx = 1 - 0.04 * k;
    } else if (p < 0.52) {
      const k = Math.sin((Math.PI * (p - 0.42)) / 0.1);
      o.sy = 1 - 0.08 * k;
      o.sx = 1 + 0.06 * k;
    }
    o.look = chase(a, t, 1.8, 0.12);
    o.sway = Math.sin(t * 5 + ph) * 0.12 + (p > 0.1 && p < 0.42 ? -0.25 : 0);
    o.open = blinkAt(a, t, 3.4);
  },
  intense(o, a, t) {
    const p = ((t + a.seed * 0.2) % 0.62) / 0.62;
    if (p < 0.6) {
      const k = Math.sin((Math.PI * p) / 0.6);
      o.lift = k * 9;
      o.sy = 1 + 0.05 * k;
      o.sx = 1 - 0.03 * k;
    } else {
      const k = Math.sin((Math.PI * (p - 0.6)) / 0.4);
      o.sy = 1 - 0.1 * k;
      o.sx = 1 + 0.08 * k;
    }
    o.look = chase(a, t, 0.32, 0.45);
    o.es = 1.16;
    o.mouth = "grin";
    o.dx = Math.sin(t * 47) * 0.6;
    o.sway = Math.sin(t * 14) * 0.3;
    o.open = blinkAt(a, t, 2.2);
    o.marks = true;
    o.brow = "up";
  },
  focused(o, a, t, ph) {
    const fx = Math.sin(t * 0.9 + ph) * 50,
      fy = Math.sin(t * 1.7 + ph) * 18 - 52;
    o.fly = [100 + fx, 110 + fy];
    o.look = [fx / 50, -0.55 + (fy + 52) / 40];
    o.rot = (fx / 50) * 0.07;
    o.sway = o.rot * 2.5;
    o.sy = 1 + Math.sin(t * 1.3) * 0.006;
    o.mouth = "o";
    o.open = blinkAt(a, t, 6);
    o.es = 1.06;
  },
  precise(o, a, t, ph) {
    const P: Vec[] = [
      [-0.85, 0],
      [0.85, 0],
      [0, -0.6],
      [0.6, 0.5],
      [-0.5, 0.5],
    ];
    const ft = (t + ph) % 0.95,
      tg = P[Math.floor((t + ph) / 0.95) % P.length];
    a.look[0] += (tg[0] - a.look[0]) * 0.4;
    a.look[1] += (tg[1] - a.look[1]) * 0.4;
    o.look = [a.look[0], a.look[1]];
    o.rot = Math.round(a.look[0] * 2) * 0.025;
    o.sy = ft < 0.1 ? 1 - 0.03 * Math.sin((Math.PI * ft) / 0.1) : 1;
    o.glow = ft < 0.12 ? 1 : 0.15;
    o.mouth = "flat";
    o.open = blinkAt(a, t, 4.2);
    o.sway = o.rot * 3;
  },
  floaty(o, a, t, ph) {
    o.lift = 9 + Math.sin(t * 1.3 + ph) * 7;
    o.rot = Math.sin(t * 0.8 + ph) * 0.07;
    o.sx = 1 + Math.sin(t * 1.3 + ph) * 0.015;
    o.sy = 2 - o.sx;
    o.look = [Math.sin(t * 0.5 + ph) * 0.7, -0.3 + Math.sin(t * 0.37) * 0.3];
    o.open = 0.78 * blinkAt(a, t, 4.4);
    o.mouth = "smile";
  },
  shy(o, a, t, ph) {
    const w = Math.sin(t * 2.6 + ph);
    o.dx = w * 4;
    o.rot = w * 0.05;
    const peek = (t + ph) % 3.4 < 1.1;
    o.look = peek ? [0, 0.05] : [-0.9, 0.6];
    o.es = peek ? 1.14 : 0.95;
    o.open = blinkAt(a, t, 2.3);
    o.mouth = peek ? "smile" : "flat";
    o.blush = true;
    o.sy = 1 - Math.abs(w) * 0.015;
  },
};

const WORK: Record<WorkKind, (o: Pose, t: number, ph: number) => void> = {
  think(o, t) {
    o.look = [0.75, -0.85];
    o.open = 0.92;
    o.brow = "up";
    o.mouth = "o";
    o.rot = -0.04 + Math.sin(t * 0.9) * 0.02;
    o.think = true;
  },
  search(o, t, ph) {
    const lx = 100 + Math.sin(t * 1.1 + ph) * 38,
      ly = 146 + Math.sin(t * 2.2 + ph) * 9;
    o.lens = [lx, ly];
    o.look = [(lx - 100) / 38, 0.9];
    o.rot = ((lx - 100) / 38) * 0.04;
    o.brow = "focus";
    o.mouth = "flat";
  },
  signal(o, t) {
    const s = (t * 0.55) % 1;
    o.look = [-0.9 + (s < 0.85 ? s / 0.85 : 1 - (s - 0.85) / 0.15) * 1.8, 0.2];
    o.glow = 0.6 + 0.4 * Math.sin(t * 7);
    o.waves = true;
    o.brow = "focus";
    o.mouth = "flat";
  },
  write(o, t) {
    const prog = (t * 0.28) % 1,
      line = Math.min(3, Math.floor(prog * 4)),
      f = (prog * 4) % 1;
    o.prog = prog;
    o.pen = [128 + f * 40, 160 + line * 6.5];
    o.look = [0.55 + f * 0.4, 0.95];
    o.open = 0.7;
    o.brow = "focus";
    o.rot = 0.04;
    o.mouth = "flat";
  },
  call(o, t) {
    o.talk = Math.abs(Math.sin(t * 9) * Math.sin(t * 2.3 + 1));
    o.mouth = "talk";
    o.look = [Math.sin(t * 0.7) * 0.3, 0];
    o.open = 0.95;
    o.headset = true;
    o.sy = 1 + o.talk * 0.012;
  },
  chat(o, t) {
    const c = t % 4.2;
    o.chat = c;
    o.look = c < 1.6 ? [0.9, -0.5] : c < 3.0 ? [0.3, 0.6] : [0.9, -0.2];
    o.open = 0.8;
    o.mouth = c > 3.0 ? "smile" : "flat";
  },
};

const spawn = (a: Live, n: number, f: (i: number) => Fx) => {
  for (let i = 0; i < n; i++) a.fx.push(f(i));
};

const HOVER: Record<BotAvatarVariant, (o: Pose, t: number, h: number, lx: number) => void> = {
  pip(o, t, h) {
    o.lift += Math.abs(Math.sin(t * 8)) * 4 * h;
  },
  moss(o, t, h, lx) {
    o.sway = o.sway * (1 - h) + lx * 0.6 * h;
    if (h > 0.5) o.blush = true;
  },
  bolt(o, t, h, lx) {
    o.glow = Math.max(o.glow, 0.9 * h);
    o.sway = o.sway * (1 - h) + lx * 0.45 * h;
  },
  nimbus(o, t, h) {
    o.sx *= 1 + 0.05 * h;
    o.sy *= 1 + 0.05 * h;
    o.lift += 5 * h;
  },
  ember(o, t, h, lx) {
    o.sway = o.sway * (1 - h) + lx * 0.55 * h;
    o.bright = 0.12 * h;
    o.tip = 1 + 0.2 * h;
  },
  shag(o, t, h, lx) {
    o.dx -= lx * 7 * h;
    o.rot -= lx * 0.06 * h;
    o.blush = h > 0.4;
  },
};

type Poke = {
  dur: number;
  start?: (a: Live) => void;
  run: (o: Pose, a: Live, u: number, t: number) => void;
};
const POKE: Record<BotAvatarVariant, Poke> = {
  pip: {
    dur: 1.15,
    run(o, a, u) {
      o.open = 1;
      o.mouth = "grin";
      o.es = 1.1;
      if (u < 0.15) {
        const k = Math.sin((Math.PI * u) / 0.15);
        o.sy = 1 - 0.24 * k;
        o.sx = 1 + 0.2 * k;
      } else if (u < 0.7) {
        const v = (u - 0.15) / 0.55;
        o.lift = Math.sin(Math.PI * v) * 30;
        o.spin = ease(v) * TAU;
        o.sy = 1.08;
        o.sx = 0.94;
      } else {
        const v = (u - 0.7) / 0.3;
        o.sy = 1 - 0.2 * Math.exp(-v * 4) * Math.cos(v * 22);
        o.sx = 2 - o.sy;
        o.eyeMode = "happy";
        if (!a.landed) {
          a.landed = true;
          spawn(a, 7, (i) => ({
            kind: "star",
            x: 100,
            y: 176,
            vx: Math.cos(Math.PI + (i * Math.PI) / 6) * 70,
            vy: Math.sin(Math.PI + (i * Math.PI) / 6) * 70,
            life: 0.6,
          }));
        }
      }
    },
  },
  moss: {
    dur: 1.25,
    start: (a) =>
      spawn(a, 6, (i) => ({
        kind: "leaf",
        x: 100 + (i - 2.5) * 6,
        y: 40,
        vx: (i - 2.5) * 22,
        vy: -60 - i * 6,
        life: 1.1,
        rot: i,
      })),
    run(o, a, u) {
      const f = 1 - u;
      o.dx = Math.sin(u * 62) * 6 * f;
      o.rot = Math.sin(u * 50) * 0.12 * f;
      o.sway = ease(u) * TAU * 3;
      o.eyeMode = "happy";
      o.mouth = "grin";
      o.blush = true;
      o.sy = 1 + Math.sin(u * 40) * 0.03 * f;
    },
  },
  bolt: {
    dur: 1.0,
    start: (a) =>
      spawn(a, 5, (i) => ({
        kind: "bolt",
        x: 100 + Math.cos(i * 1.3) * 70,
        y: 108 + Math.sin(i * 1.3) * 56,
        life: 0.5 + i * 0.06,
        rot: i * 1.3,
      })),
    run(o, a, u, t) {
      const k = Math.sin(Math.PI * u);
      o.sx = o.sy = 1 + 0.12 * k;
      o.dx = Math.sin(t * 90) * 2 * k;
      o.glow = Math.sin(t * 40) > 0 ? 1 : 0.3;
      o.es = 1 + 0.35 * k;
      o.open = 1;
      o.mouth = "o";
      o.sway = Math.sin(t * 70) * 0.4 * k;
      o.fuzz = k;
    },
  },
  nimbus: {
    dur: 1.35,
    run(o, a, u) {
      if (u < 0.38) {
        const v = u / 0.38;
        o.sy = 1 + 0.12 * v;
        o.sx = 1 - 0.05 * v;
        o.look = [0, -0.8];
        o.open = 1 - v * 0.9;
        o.mouth = "o";
        o.rot = -0.08 * v;
      } else {
        const v = (u - 0.38) / 0.62;
        o.dx = -16 * Math.exp(-v * 5) * Math.cos(v * 9);
        o.sy = 1 - 0.12 * Math.exp(-v * 6);
        o.sx = 2 - o.sy;
        o.rot = 0.1 * Math.exp(-v * 5);
        o.open = v < 0.25 ? 0 : 0.7;
        o.mouth = v < 0.3 ? "grin" : "flat";
        if (!a.sneezed) {
          a.sneezed = true;
          spawn(a, 14, (i) => ({
            kind: "puff",
            x: 112,
            y: 136,
            vx: 110 + ((i * 37) % 110),
            vy: ((i * 53) % 110) - 55,
            life: 0.9,
            r: 5 + ((i * 29) % 7),
          }));
        }
      }
    },
  },
  ember: {
    dur: 1.2,
    start: (a) =>
      spawn(a, 12, (i) => ({
        kind: "spark",
        x: 100 + (((i * 41) % 50) - 25),
        y: 70 + ((i * 23) % 40),
        vx: ((i * 31) % 40) - 20,
        vy: -90 - ((i * 47) % 90),
        life: 0.7 + ((i * 13) % 50) / 100,
      })),
    run(o, a, u, t) {
      const k = Math.sin(Math.PI * Math.min(1, u * 1.4));
      o.tip = 1 + 0.32 * k;
      o.sy = 1 + 0.08 * k;
      o.sx = 1 - 0.04 * k;
      o.bright = 0.3 * k;
      o.es = 1 + 0.25 * k;
      o.open = 1;
      o.mouth = "grin";
      o.brow = "up";
      o.sway = Math.sin(t * 30) * 0.15 * k;
    },
  },
  shag: {
    dur: 1.5,
    start: (a) => spawn(a, 1, () => ({ kind: "bang", x: 156, y: 70, life: 0.6 })),
    run(o, a, u, t) {
      if (u < 0.28) {
        const k = Math.sin((Math.PI * u) / 0.28);
        o.lift = 22 * k;
        o.sx = o.sy = 1 + 0.14 * k;
        o.es = 1.45;
        o.open = 1;
        o.mouth = "o";
        o.fuzz = k;
      } else {
        const v = (u - 0.28) / 0.72,
          k = Math.sin(Math.PI * Math.min(1, v * 1.15));
        o.sy = 1 - 0.15 * k;
        o.sx = 1 + 0.08 * k;
        o.dx = Math.sin(t * 60) * 1.6 * k;
        o.open = v > 0.85 ? 0.6 : 0;
        o.mouth = "flat";
        o.blush = true;
      }
    },
  },
};

/* ---------------------------------- draw ---------------------------------- */

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, e: EyeSpec, open: number, lx: number, ly: number) {
  const r = e.r;
  if (open < 0.14) {
    ctx.strokeStyle = e.lid;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - r * 0.95, y - r * 0.1);
    ctx.quadraticCurveTo(x, y + r * 0.65, x + r * 0.95, y - r * 0.1);
    ctx.stroke();
    return;
  }
  const ry = r * (e.h ?? 1) * open;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, ry, 0, 0, TAU);
  ctx.clip();
  ctx.fillStyle = e.white;
  ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  const ix = x + lx * r * 0.28,
    iy = y + ly * r * 0.22,
    ir = r * e.iris;
  const gr = ctx.createRadialGradient(ix, iy - ir * 0.3, ir * 0.1, ix, iy, ir);
  gr.addColorStop(0, e.irisLight);
  gr.addColorStop(0.75, e.irisC);
  gr.addColorStop(1, e.irisDark);
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(ix, iy, ir, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#0d0805";
  ctx.beginPath();
  ctx.arc(ix, iy, ir * e.pr, 0, TAU);
  ctx.fill();
  const sh = ctx.createLinearGradient(0, y - ry, 0, y);
  sh.addColorStop(0, "rgba(0,0,0,.45)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sh;
  ctx.fillRect(x - r * 2, y - ry, r * 4, ry);
  ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.beginPath();
  ctx.arc(ix - ir * 0.38, iy - ir * 0.4, ir * 0.24, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath();
  ctx.arc(ix + ir * 0.35, iy + ir * 0.32, ir * 0.1, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = e.lid;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(x, y, r, ry, 0, 0, TAU);
  ctx.stroke();
}

function bubble(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, tail?: Vec) {
  ctx.save();
  ctx.shadowColor = "rgba(40,25,10,.18)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  if (tail) {
    ctx.beginPath();
    ctx.moveTo(x + tail[0], y + h - 2);
    ctx.lineTo(x + tail[0] + tail[1] * 6, y + h + 5);
    ctx.lineTo(x + tail[0] + tail[1] * 8, y + h - 2);
    ctx.fill();
  }
  ctx.restore();
}
function dots(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, c: string) {
  for (let i = 0; i < 3; i++) {
    const k = Math.max(0, Math.sin(t * 7 - i * 0.9));
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.45 + k * 0.55;
    ctx.beginPath();
    ctx.arc(x + i * 6, y - k * 1.6, 1.8, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function propsBehind(ctx: CanvasRenderingContext2D, d: Def, o: Pose, t: number) {
  if (!o.waves || !d.light) return;
  const [x, y] = d.light;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.8 + i / 3) % 1;
    ctx.strokeStyle = `rgba(201,138,46,${(1 - k) * 0.8})`;
    ctx.beginPath();
    ctx.arc(x, y, 9 + k * 30, Math.PI * 0.8, Math.PI * 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 9 + k * 30, -Math.PI * 0.2, Math.PI * 0.2);
    ctx.stroke();
  }
}

function propsFront(ctx: CanvasRenderingContext2D, o: Pose, t: number) {
  if (o.marks && Math.sin(t * 13) > -0.2) {
    ctx.strokeStyle = "#B5502A";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    for (const [x1, y1, x2, y2] of [
      [50, 66, 42, 56],
      [58, 58, 54, 46],
      [150, 66, 158, 56],
      [142, 58, 146, 46],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }
  if (o.fly) {
    const [x, y] = o.fly;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
    g.addColorStop(0, "rgba(255,214,120,.9)");
    g.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#E0A63A";
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, TAU);
    ctx.fill();
    const f = Math.sin(t * 60) * 0.5 + 0.5;
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.beginPath();
    ctx.ellipse(x - 2.5, y - 2.5, 2.6, 1.2 + f, -0.6, 0, TAU);
    ctx.ellipse(x + 2.5, y - 2.5, 2.6, 1.2 + f, 0.6, 0, TAU);
    ctx.fill();
  }
  if (o.think) {
    const c = t % 3.6,
      out = 1 - sstep(3.2, 3.6, c),
      s = sstep(0, 0.35, c) * out;
    ctx.fillStyle = "#FBF8F2";
    for (const [x, y, r, d] of [
      [140, 70, 3, 0],
      [148, 59, 5, 0.12],
    ]) {
      const k = sstep(d, d + 0.2, c) * out;
      ctx.save();
      ctx.shadowColor = "rgba(40,25,10,.16)";
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(x, y, r * k, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    if (s > 0) {
      ctx.save();
      ctx.translate(166, 38);
      ctx.scale(s, s);
      bubble(ctx, -24, -14, 48, 28, "#FBF8F2");
      dots(ctx, -6, 0, t, "#8A7A66");
      ctx.restore();
    }
  }
  if (o.lens) {
    const [x, y] = o.lens;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#5A3E26";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 10);
    ctx.lineTo(x + 22, y + 22);
    ctx.stroke();
    ctx.fillStyle = "rgba(214,232,236,.4)";
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#2F2A26";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 8.5, Math.PI * 1.1, Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();
  }
  if (o.pen && o.prog != null) {
    ctx.save();
    ctx.translate(148, 172);
    ctx.rotate(0.06);
    ctx.translate(-148, -172);
    ctx.shadowColor = "rgba(40,25,10,.2)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#FFFDF7";
    ctx.beginPath();
    ctx.roundRect(122, 150, 54, 40, 4);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#7E8DA0";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const f = clamp(o.prog * 4 - i);
      if (f <= 0) continue;
      ctx.beginPath();
      ctx.moveTo(128, 160 + i * 6.5);
      for (let x = 0; x <= f * 40; x += 2) ctx.lineTo(128 + x, 160 + i * 6.5 + Math.sin(x * 0.9 + i) * 0.8);
      ctx.stroke();
    }
    const [px, py] = o.pen;
    ctx.translate(px, py);
    ctx.rotate(-0.9);
    ctx.fillStyle = "#D9A33E";
    ctx.fillRect(0, -2.4, 22, 4.8);
    ctx.fillStyle = "#E9CFA0";
    ctx.beginPath();
    ctx.moveTo(0, -2.4);
    ctx.lineTo(-6, 0);
    ctx.lineTo(0, 2.4);
    ctx.fill();
    ctx.fillStyle = "#2a1a10";
    ctx.beginPath();
    ctx.moveTo(-3.6, -1);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-3.6, 1);
    ctx.fill();
    ctx.fillStyle = "#C97A6A";
    ctx.fillRect(22, -2.4, 4, 4.8);
    ctx.restore();
  }
  if (o.chat != null) {
    const c = o.chat,
      inA = sstep(0, 0.3, c) * (1 - sstep(3.9, 4.2, c));
    if (inA > 0) {
      ctx.save();
      ctx.globalAlpha = inA;
      ctx.translate(0, (1 - inA) * 6);
      bubble(ctx, 136, 30, 56, 22, "#FBF8F2", [8, -1]);
      ctx.fillStyle = "#C9BFB1";
      ctx.fillRect(143, 37, 40, 3);
      ctx.fillRect(143, 43, 26, 3);
      ctx.restore();
    }
    if (c > 1.6 && c < 3.0) {
      bubble(ctx, 148, 62, 34, 18, "#3E3833", [26, 1]);
      dots(ctx, 159, 71, t, "#E9E2D6");
    }
    if (c >= 3.0) {
      const k = sstep(3.0, 3.25, c) * (1 - sstep(3.9, 4.2, c));
      ctx.save();
      ctx.globalAlpha = k;
      ctx.translate(0, (1 - k) * 6);
      bubble(ctx, 132, 60, 60, 22, "#5E8C5A", [50, 1]);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      ctx.fillRect(139, 67, 44, 3);
      ctx.fillRect(139, 73, 30, 3);
      ctx.restore();
    }
  }
}

function headset(ctx: CanvasRenderingContext2D, o: Pose, t: number) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2E2925";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(100, 120, 52, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  for (const x of [50, 150]) {
    ctx.fillStyle = "#2E2925";
    ctx.beginPath();
    ctx.roundRect(x - 6, 110, 12, 22, 5);
    ctx.fill();
    ctx.fillStyle = "#4A433D";
    ctx.beginPath();
    ctx.roundRect(x - 3.5, 114, 7, 14, 3);
    ctx.fill();
  }
  ctx.strokeStyle = "#2E2925";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(150, 128);
  ctx.quadraticCurveTo(144, 150, 118, 150);
  ctx.stroke();
  ctx.fillStyle = "#2E2925";
  ctx.beginPath();
  ctx.arc(116, 150, 3.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#B5502A";
  for (let i = 0; i < 4; i++) {
    const h = 4 + Math.abs(Math.sin(t * 9 + i * 1.3)) * 14 * (0.4 + o.talk);
    ctx.beginPath();
    ctx.roundRect(166 + i * 6, 150 - h / 2, 3.4, h, 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFx(ctx: CanvasRenderingContext2D, a: Live, dt: number) {
  a.fx = a.fx.filter((p) => (p.life -= dt) > 0);
  for (const p of a.fx) {
    p.x += (p.vx ?? 0) * dt;
    p.y += (p.vy ?? 0) * dt;
    if (p.kind === "leaf" || p.kind === "star") p.vy = (p.vy ?? 0) + 160 * dt;
    if (p.kind === "puff") {
      p.vx = (p.vx ?? 0) * 0.93;
      p.vy = (p.vy ?? 0) * 0.93;
    }
    ctx.save();
    ctx.globalAlpha = clamp(p.life * 2.2);
    ctx.translate(p.x, p.y);
    if (p.kind === "star") {
      ctx.fillStyle = "#D9A33E";
      ctx.rotate(p.life * 8);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 1.6 : 4.4;
        ctx.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
      }
      ctx.fill();
    } else if (p.kind === "leaf") {
      p.rot = (p.rot ?? 0) + 0.15;
      ctx.rotate(p.rot);
      ctx.fillStyle = "#7E9A5C";
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.4, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(40,50,25,.5)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();
    } else if (p.kind === "puff") {
      ctx.fillStyle = "#F4EFE4";
      ctx.shadowColor = "rgba(40,25,10,.18)";
      ctx.shadowBlur = 3;
      ctx.beginPath();
      ctx.arc(0, 0, (p.r ?? 5) * (1.6 - p.life), 0, TAU);
      ctx.fill();
    } else if (p.kind === "spark") {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 5);
      g.addColorStop(0, "rgba(255,200,110,1)");
      g.addColorStop(1, "rgba(230,110,40,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, TAU);
      ctx.fill();
    } else if (p.kind === "bolt") {
      if (Math.sin(p.life * 60) > -0.3) {
        ctx.rotate(p.rot ?? 0);
        ctx.strokeStyle = "#E0A23A";
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-12, -9);
        ctx.lineTo(1, -1);
        ctx.lineTo(-5, 3);
        ctx.lineTo(12, 10);
        ctx.stroke();
      }
    } else if (p.kind === "bang") {
      const s = 1 + (0.6 - p.life);
      ctx.scale(s, s);
      ctx.fillStyle = "#B5502A";
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", 0, 0);
    }
    ctx.restore();
  }
}

const STAGE = 0.86; // the creature is drawn a touch smaller so props and jumps stay inside the square

function pose(variant: BotAvatarVariant, state: BotAvatarState, a: Live, t: number) {
  const d = BOTS[variant],
    ph = a.seed * 1.7,
    o = base();
  if (state === "resting") rest(o, t, ph);
  else if (state === "active") ACTIVE[d.active](o, a, t, ph);
  else {
    WORK[d.work](o, t, ph);
    const bt = (t + a.blink) % 4.6;
    if (bt < 0.14) o.open *= Math.abs(bt - 0.07) / 0.07;
  }
  a.hk += ((a.hover ? 1 : 0) - a.hk) * 0.14;
  const h = a.hk;
  if (h > 0.01) {
    const lx = clamp((a.px - 100) / 55, -1, 1),
      ly = clamp((a.py - 110) / 55, -1, 1);
    o.look = [o.look[0] * (1 - h) + lx * h, o.look[1] * (1 - h) + ly * h];
    if (state === "resting") o.open = Math.max(o.open, 0.38 * h);
    HOVER[variant](o, t, h, lx);
  }
  if (a.clickT != null) {
    const P = POKE[variant],
      u = (t - a.clickT) / P.dur;
    if (u >= 1 || u < 0) {
      a.clickT = null;
      a.landed = a.sneezed = false;
    } else {
      o.zz = false;
      P.run(o, a, u, t);
    }
  }
  return o;
}

function paint(ctx: CanvasRenderingContext2D, variant: BotAvatarVariant, fur: HTMLCanvasElement[], o: Pose, a: Live, t: number, scale: number, dt: number) {
  const d = BOTS[variant];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.save();
  ctx.translate(100, 112);
  ctx.scale(STAGE, STAGE);
  ctx.translate(-100, -112);

  // contact shadow, shrinking as it leaves the ground
  const k = 1 - o.lift / 40;
  const gs = ctx.createRadialGradient(100, 182, 2, 100, 182, 52 * k);
  gs.addColorStop(0, `rgba(40,25,10,${0.32 * k})`);
  gs.addColorStop(1, "rgba(40,25,10,0)");
  ctx.save();
  ctx.fillStyle = gs;
  ctx.translate(100 + o.dx, 182);
  ctx.scale(1, 0.18);
  ctx.translate(-100, -182);
  ctx.beginPath();
  ctx.arc(100, 182, 52 * k * o.sx, 0, TAU);
  ctx.fill();
  ctx.restore();

  propsBehind(ctx, d, o, t);

  ctx.save();
  ctx.translate(100 + o.dx, 176 - o.lift);
  ctx.rotate(o.rot);
  ctx.scale(o.sx, o.sy);
  ctx.translate(-100, -176);
  if (o.spin) {
    ctx.translate(100, 112);
    ctx.rotate(o.spin);
    ctx.translate(-100, -112);
  }

  const draw = (layer: Part["layer"]) =>
    d.parts.forEach((p, i) => {
      if (p.layer !== layer) return;
      ctx.save();
      if (p.pivot && p.sway) {
        ctx.translate(p.pivot[0], p.pivot[1]);
        ctx.rotate(o.sway * (p.sway / 0.25));
        ctx.translate(-p.pivot[0], -p.pivot[1]);
      }
      if (layer === "over" && o.tip !== 1 && p.pivot) {
        ctx.translate(p.pivot[0], p.pivot[1]);
        ctx.scale(1, o.tip);
        ctx.translate(-p.pivot[0], -p.pivot[1]);
      }
      if (o.fuzz && layer !== "back") {
        ctx.translate(100, 112);
        ctx.scale(1 + o.fuzz * 0.05, 1 + o.fuzz * 0.05);
        ctx.translate(-100, -112);
      }
      if (o.bright) ctx.filter = `brightness(${1 + o.bright}) saturate(${1 + o.bright})`;
      ctx.drawImage(fur[i], 0, 0, 200, 200);
      ctx.filter = "none";
      if (p.glow && d.light && o.glow > 0) {
        const [lx, ly] = d.light;
        const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18);
        g.addColorStop(0, `rgba(255,214,130,${o.glow})`);
        g.addColorStop(1, "rgba(255,214,130,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 18, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    });

  draw("back");
  draw("body");

  const e2 = { ...d.eye, r: d.eye.r * o.es };
  if (o.open > 0.14 && o.eyeMode !== "happy")
    for (const [x, y] of d.eyes) {
      const g = ctx.createRadialGradient(x, y + 1, e2.r * 0.6, x, y + 1, e2.r * 1.6);
      g.addColorStop(0, "rgba(20,10,5,.35)");
      g.addColorStop(1, "rgba(20,10,5,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y + 1, e2.r * 1.6, 0, TAU);
      ctx.fill();
    }
  if (o.blush)
    for (const [x, y] of d.eyes) {
      ctx.fillStyle = "rgba(214,128,112,.5)";
      ctx.beginPath();
      ctx.ellipse(x + (x < 100 ? -4 : 4), y + e2.r + 6, 7, 3.5, 0, 0, TAU);
      ctx.fill();
    }
  for (const [x, y] of d.eyes) {
    if (o.eyeMode === "happy") {
      ctx.strokeStyle = "#24160c";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - e2.r * 0.8, y + e2.r * 0.25);
      ctx.quadraticCurveTo(x, y - e2.r * 0.75, x + e2.r * 0.8, y + e2.r * 0.25);
      ctx.stroke();
    } else eye(ctx, x, y, e2, o.open, o.look[0], o.look[1]);
  }
  if (o.brow)
    for (const [x, y] of d.eyes) {
      const r = e2.r,
        s = x < 100 ? 1 : -1;
      ctx.strokeStyle = "rgba(20,12,6,.75)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (o.brow === "up") {
        ctx.moveTo(x - r * 0.8, y - r * 1.35);
        ctx.quadraticCurveTo(x, y - r * 1.75, x + r * 0.8, y - r * 1.35);
      } else {
        ctx.moveTo(x - r * 0.9, y - r * 1.2 - s * 1.6);
        ctx.lineTo(x + r * 0.9, y - r * 1.2 + s * 1.6);
      }
      ctx.stroke();
    }
  const [mx, my] = d.mouth;
  ctx.strokeStyle = "#2a1a10";
  ctx.fillStyle = "#4a2418";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  if (o.mouth === "smile") {
    ctx.beginPath();
    ctx.moveTo(mx - 6, my - 1);
    ctx.quadraticCurveTo(mx, my + 7, mx + 6, my - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (o.mouth === "grin") {
    ctx.beginPath();
    ctx.moveTo(mx - 9, my - 2);
    ctx.quadraticCurveTo(mx, my + 11, mx + 9, my - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F3EEE4";
    ctx.fillRect(mx - 5, my - 1.6, 10, 2.4);
  } else if (o.mouth === "o") {
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 2.4, 3, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  } else if (o.mouth === "talk") {
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 4.5, 1 + o.talk * 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  } else if (o.mouth === "flat") {
    ctx.beginPath();
    ctx.moveTo(mx - 3.5, my + 1);
    ctx.lineTo(mx + 3.5, my + 1);
    ctx.stroke();
  }

  draw("over");
  if (o.headset) headset(ctx, o, t);
  ctx.restore();

  propsFront(ctx, o, t);
  drawFx(ctx, a, dt);

  if (o.zz) {
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.32 + i / 3 + a.seed * 1.7) % 1;
      ctx.fillStyle = `rgba(140,128,112,${Math.sin(q * Math.PI) * 0.85})`;
      ctx.save();
      ctx.translate(148 + q * 16 + Math.sin(q * 6) * 3, 64 - q * 44);
      ctx.scale(0.6 + q * 0.6, 0.6 + q * 0.6);
      ctx.fillText("z", 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}

/* -------------------------------- component -------------------------------- */

export type BotAvatarProps = Omit<CanvasHTMLAttributes<HTMLCanvasElement>, "children"> & {
  /** Which creature. */
  variant?: BotAvatarVariant;
  /** What it's doing: asleep, awake in its own way, or busy at its job. */
  state?: BotAvatarState;
  /** Rendered size in px; the avatar is square. */
  size?: number;
  /** Follow the pointer, react on hover and play a reaction when poked. Default true. */
  interactive?: boolean;
  /** Called when it's poked by click, Enter or Space. */
  onPoke?: () => void;
};

let seedCounter = 0;

export function BotAvatar({ variant = "pip", state = "active", size = 160, interactive = true, onPoke, className, style, ...props }: BotAvatarProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef<Live | null>(null);
  const stateRef = useRef(state);
  const redraw = useRef<(() => void) | null>(null);
  const reduced = useRef(false);

  useEffect(() => {
    stateRef.current = state;
    redraw.current?.();
  }, [state]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    if (!live.current) {
      const s = seedCounter++ % 17;
      live.current = {
        seed: s,
        look: [0, 0],
        tgt: [0, 0],
        next: 0,
        blink: 1 + (s % 5) * 0.7,
        hk: 0,
        hover: false,
        px: 100,
        py: 110,
        fx: [],
        clickT: null,
        landed: false,
        sneezed: false,
        now: 0,
      };
    }
    const a = live.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = cv.height = Math.round(size * dpr);
    const scale = cv.width / 200;
    const S = Math.min(3, Math.max(1, Math.ceil(scale)));
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let fur: HTMLCanvasElement[] | null = null,
      raf = 0,
      visible = true,
      last = performance.now(),
      cancelled = false;
    const t0 = performance.now();

    const frame = (now: number) => {
      raf = 0;
      if (!fur) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = mq.matches ? 2.2 : (now - t0) / 1000 + 2.2;
      a.now = t;
      paint(ctx, variant, fur, pose(variant, stateRef.current, a, t), a, t, scale, dt);
      if (visible && !mq.matches) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && fur) raf = requestAnimationFrame(frame);
    };
    redraw.current = kick;

    // Render the fur in its own task so the page paints first.
    const build = window.setTimeout(() => {
      if (cancelled) return;
      fur = furFor(variant, S);
      kick();
    }, 0);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(cv);
    const onMq = () => {
      reduced.current = mq.matches;
      kick();
    };
    onMq();
    mq.addEventListener("change", onMq);
    return () => {
      cancelled = true;
      clearTimeout(build);
      cancelAnimationFrame(raf);
      io.disconnect();
      mq.removeEventListener("change", onMq);
      redraw.current = null;
    };
  }, [variant, size]);

  const hit = (e: MouseEvent<HTMLCanvasElement>) => {
    const a = live.current;
    if (!a) return false;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 200,
      y = ((e.clientY - r.top) / r.height) * 200;
    a.px = 100 + (x - 100) / STAGE;
    a.py = 112 + (y - 112) / STAGE;
    return BOTS[variant].parts.some((p) => p.shapes && dU(p.shapes, a.px, a.py) < 8);
  };
  const poke = () => {
    const a = live.current;
    if (!a) return;
    onPoke?.();
    if (reduced.current || a.clickT != null) return;
    a.clickT = a.now;
    a.landed = a.sneezed = false;
    POKE[variant].start?.(a);
    redraw.current?.();
  };

  const d = BOTS[variant];
  const events = interactive
    ? {
        role: "button" as const,
        tabIndex: 0,
        "aria-label": `${d.name}, ${d.job.toLowerCase()}, ${state}. Poke`,
        onPointerMove: (e: MouseEvent<HTMLCanvasElement>) => {
          const over = hit(e);
          if (live.current) live.current.hover = over;
          e.currentTarget.style.cursor = over ? "pointer" : "";
        },
        onPointerLeave: () => {
          if (live.current) live.current.hover = false;
        },
        onClick: (e: MouseEvent<HTMLCanvasElement>) => {
          if (e.detail === 0 || hit(e)) poke();
        },
        onKeyDown: (e: KeyboardEvent<HTMLCanvasElement>) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            poke();
          }
        },
        onFocus: () => {
          if (live.current) Object.assign(live.current, { hover: true, px: 100, py: 120 });
        },
        onBlur: () => {
          if (live.current) live.current.hover = false;
        },
      }
    : {
        role: "img" as const,
        "aria-label": `${d.name}, ${d.job.toLowerCase()}, ${state}`,
      };

  return (
    <canvas
      ref={ref}
      {...events}
      {...props}
      className={cn("block shrink-0 touch-manipulation rounded-full outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60", className)}
      style={{ width: size, height: size, ...style }}
    />
  );
}

/* ---------------------------------- demo ---------------------------------- */

const STATE_DOT: Record<BotAvatarState, string> = {
  resting: "bg-neutral-400",
  active: "bg-emerald-600",
  working: "bg-amber-500",
};
const STATE_LABEL: Record<BotAvatarState, string> = {
  resting: "Resting",
  active: "Active",
  working: "Working",
};

export default function Demo() {
  const [pick, setPick] = useState<BotAvatarVariant>("pip");
  const [states, setStates] = useState<Record<BotAvatarVariant, BotAvatarState>>({
    pip: "active",
    moss: "working",
    bolt: "working",
    nimbus: "resting",
    ember: "active",
    shag: "working",
  });
  const state = states[pick];
  const setState = (s: BotAvatarState) => setStates((m) => ({ ...m, [pick]: s }));
  const [pokes, setPokes] = useState(0);
  const bot = BOTS[pick];

  return (
    <div className="@container w-full max-w-3xl text-neutral-900 dark:text-neutral-100">
      <div className="grid gap-3 @2xl:grid-cols-[1.15fr_1fr]">
        <section className="flex flex-col rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0/.05)] ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">{bot.name}</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{bot.job}</p>
            </div>
            <div role="radiogroup" aria-label="State" className="flex rounded-full bg-neutral-100 p-0.5 shadow-[inset_0_1px_2px_rgb(0_0_0/.06)] dark:bg-neutral-800">
              {botAvatarStates.map((s) => (
                <button
                  key={s}
                  role="radio"
                  aria-checked={state === s}
                  onClick={() => setState(s)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition",
                    state === s
                      ? "bg-white text-neutral-900 shadow-[0_1px_2px_rgb(0_0_0/.12)] dark:bg-neutral-700 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200",
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", STATE_DOT[s])} />
                  {STATE_LABEL[s]}
                </button>
              ))}
            </div>
          </div>
          <div className="grid flex-1 place-items-center py-4">
            <BotAvatar variant={pick} state={state} size={220} onPoke={() => setPokes((n) => n + 1)} />
          </div>
          <div className="grid gap-1">
            <p className="text-sm text-neutral-600 dark:text-neutral-300">{bot.notes[state]}</p>
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              {pokes ? `Poked ${pokes}× · ${bot.notes.poke}` : `Click ${bot.name} to poke it: ${bot.notes.poke.toLowerCase()}`}
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-2 shadow-[0_1px_2px_rgb(0_0_0/.05)] ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10">
          <div className="flex items-center justify-between px-3 pt-2 pb-1.5">
            <h3 className="text-sm font-semibold">Your bots</h3>
            <span className="text-xs text-neutral-400">{botAvatars.length} on the team</span>
          </div>
          <ul className="grid gap-0.5">
            {botAvatars.map((b) => {
              const on = b.id === pick;
              return (
                <li key={b.id}>
                  <button
                    onClick={() => {
                      setPick(b.id);
                      setPokes(0);
                    }}
                    aria-pressed={on}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition",
                      on ? "bg-neutral-100 dark:bg-neutral-800" : "hover:bg-neutral-50 dark:hover:bg-neutral-800/60",
                    )}
                  >
                    <BotAvatar variant={b.id} state={states[b.id]} size={48} interactive={false} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{b.name}</span>
                      <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">{b.job}</span>
                    </span>
                    <span className="flex items-center gap-1.5 pr-1 text-xs text-neutral-500 dark:text-neutral-400">
                      <span className={cn("size-1.5 rounded-full", STATE_DOT[states[b.id]])} />
                      {STATE_LABEL[states[b.id]]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
