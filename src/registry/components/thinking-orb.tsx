"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/*
 * A small orb of dots that stands in for a spinner while an assistant thinks.
 * Each state is its own little choreography: a knot tumbling in 3D with light running
 * along it, a globe scanned by a band of light, dots snapping into a sunflower, sound
 * arcs sweeping into a core, packets passing between nodes, braided strands, lines
 * being typed, a slow breath and an outline that runs through eleven shapes.
 *
 * Every state places the same set of dots, so switching state is a morph: each dot
 * glides from where it is to where the new state wants it. Two scales are tuned
 * separately, a chat-avatar orb (64) and an inline-text orb (20); any size works and
 * picks the tuning nearest to it. Drawn on a canvas, no dependencies besides React.
 */

export const thinkingOrbStates = ["working", "searching", "solving", "listening", "connecting", "weaving", "composing", "breathing", "shaping"] as const;

export type ThinkingOrbState = (typeof thinkingOrbStates)[number];

export type ThinkingOrbProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  state?: ThinkingOrbState;
  /** Pixel size. 64 is the avatar tuning, 20 the inline one; others use the nearer. */
  size?: number;
  /** Multiplies the animation clock. Default 1. */
  speed?: number;
  /** Light or dark tuning. Leave unset to follow the page (`.dark` or the system). */
  dark?: boolean;
  /** Freeze on the current frame. */
  paused?: boolean;
};

type Dot = { x: number; y: number; r: number; a: number; hot: number };
type Ctx = { i: number; n: number; t: number; sm: boolean };

/* Per-scale tuning: dot count, dot radius (in orb radii) and a clock multiplier. */
const SCALES = {
  lg: { n: 56, dot: 0.052, pace: 1 },
  sm: { n: 13, dot: 0.12, pace: 0.85 },
};

/* Per-state, per-scale touches: dot size and pace on top of the scale's own. */
const TUNE: Record<ThinkingOrbState, { lg: [number, number]; sm: [number, number] }> = {
  working: { lg: [1, 1], sm: [0.95, 1] },
  searching: { lg: [1, 1], sm: [1.1, 0.9] },
  solving: { lg: [0.95, 1], sm: [1, 0.85] },
  listening: { lg: [0.9, 1], sm: [1.05, 0.9] },
  connecting: { lg: [0.95, 1], sm: [1.1, 0.9] },
  weaving: { lg: [0.9, 1], sm: [1, 0.85] },
  composing: { lg: [1.05, 1], sm: [1.1, 1] },
  breathing: { lg: [1, 1], sm: [1.05, 1] },
  shaping: { lg: [0.85, 1], sm: [1, 0.9] },
};

/* Ink and a warm accent for the dots that are "doing" something. */
const PALETTE = {
  light: { ink: [44, 38, 32], hot: [194, 104, 56], core: [120, 86, 60] },
  dark: { ink: [236, 228, 216], hot: [230, 162, 106], core: [230, 162, 106] },
};

const TAU = Math.PI * 2;
const GOLD = Math.PI * (3 - Math.sqrt(5));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fract = (v: number) => v - Math.floor(v);
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const hash = (i: number, k = 0) => fract(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

/** A point of an evenly filled disc (sunflower), radius 0..1. */
const sunflower = (i: number, n: number) => {
  const rr = Math.sqrt((i + 0.5) / n);
  return { x: rr * Math.cos(i * GOLD), y: rr * Math.sin(i * GOLD), rr };
};

/* ------------------------------ shape outlines ------------------------------ */

type Pt = { x: number; y: number; c: number };
const RES = 240;

/** Resample a closed outline evenly by length, starting at its top and running clockwise; c marks corners. */
function outline(raw: [number, number][]): Pt[] {
  const len = [0];
  for (let k = 1; k <= raw.length; k++) {
    const [ax, ay] = raw[k - 1],
      [bx, by] = raw[k % raw.length];
    len.push(len[k - 1] + Math.hypot(bx - ax, by - ay));
  }
  const total = len[raw.length];
  const pts: Pt[] = [];
  let seg = 0;
  for (let k = 0; k < RES; k++) {
    const d = (k / RES) * total;
    while (len[seg + 1] < d) seg++;
    const [ax, ay] = raw[seg],
      [bx, by] = raw[(seg + 1) % raw.length];
    const f = (d - len[seg]) / (len[seg + 1] - len[seg] || 1);
    pts.push({ x: ax + (bx - ax) * f, y: ay + (by - ay) * f, c: 0 });
  }
  // start nearest the top centre so every shape lines up with the next
  let s0 = 0,
    best = Infinity;
  pts.forEach((p, k) => {
    const d = Math.abs(Math.atan2(p.x, -p.y)); // 0 straight up
    if (d < best - 1e-6) {
      best = d;
      s0 = k;
    }
  });
  const out = pts.slice(s0).concat(pts.slice(0, s0));
  const span = 6;
  for (let k = 0; k < RES; k++) {
    const p = out[(k - span + RES) % RES],
      q = out[k],
      r = out[(k + span) % RES];
    const a1 = Math.atan2(q.y - p.y, q.x - p.x),
      a2 = Math.atan2(r.y - q.y, r.x - q.x);
    let d = Math.abs(a2 - a1);
    if (d > Math.PI) d = TAU - d;
    q.c = clamp((d - 0.25) / 1.1);
  }
  return out;
}
const curve = (fn: (th: number) => [number, number], steps = 360) => Array.from({ length: steps }, (_, k) => fn(-Math.PI / 2 + (k / steps) * TAU));
const polygon = (pts: [number, number][]) => pts;
const ngon = (k: number, r = 1, dy = 0) =>
  Array.from({ length: k }, (_, j) => [r * Math.cos(-Math.PI / 2 + (j / k) * TAU), r * Math.sin(-Math.PI / 2 + (j / k) * TAU) + dy] as [number, number]);
const starPts = (k: number, inner: number) =>
  Array.from({ length: k * 2 }, (_, j) => {
    const r = j % 2 ? inner : 1;
    const a = -Math.PI / 2 + (j / (k * 2)) * TAU;
    return [r * Math.cos(a), r * Math.sin(a) + 0.05] as [number, number];
  });

const OUTLINES: Pt[][] = [
  outline(curve((th) => [Math.cos(th), Math.sin(th)])), // circle
  outline(ngon(3, 1.08, 0.18)), // triangle
  outline(
    polygon([
      [0, -0.82],
      [0.82, -0.82],
      [0.82, 0.82],
      [-0.82, 0.82],
      [-0.82, -0.82],
    ]),
  ), // square
  outline(starPts(5, 0.45)), // star
  outline(
    curve((th) => {
      const s = th + Math.PI / 2;
      return [(16 * Math.pow(Math.sin(s), 3)) / 16.5, -(13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)) / 16.5 - 0.08];
    }),
  ), // heart
  outline(
    polygon([
      [-0.3, -0.9],
      [0.3, -0.9],
      [0.3, -0.3],
      [0.9, -0.3],
      [0.9, 0.3],
      [0.3, 0.3],
      [0.3, 0.9],
      [-0.3, 0.9],
      [-0.3, 0.3],
      [-0.9, 0.3],
      [-0.9, -0.3],
      [-0.3, -0.3],
    ]),
  ), // plus
  outline(ngon(6, 0.95)), // hexagon
  outline(
    curve((th) => {
      const r = 0.74 + 0.24 * Math.cos(6 * (th + Math.PI / 2));
      return [r * Math.cos(th), r * Math.sin(th)];
    }),
  ), // flower
  outline(
    curve((th) => {
      const d = 1 + Math.sin(th) * Math.sin(th);
      return [(1.15 * Math.cos(th)) / d, (1.15 * Math.sin(th) * Math.cos(th)) / d];
    }),
  ), // infinity
  outline(
    curve((th) => {
      const s = th + Math.PI / 2;
      return [0.85 * Math.sin(s) * Math.sin(s / 2), -Math.cos(s) * 0.95 + 0.05];
    }),
  ), // drop
  outline([
    ...Array.from({ length: 70 }, (_, k) => {
      const a = 0.95 + (k / 69) * (TAU - 1.9);
      return [Math.cos(a) * 0.95, Math.sin(a) * 0.95] as [number, number];
    }),
    ...Array.from({ length: 40 }, (_, k) => {
      const a = -1.506 - (k / 39) * (TAU - 3.012);
      return [0.5 + Math.cos(a) * 0.772, Math.sin(a) * 0.772] as [number, number];
    }),
  ]), // crescent
];
function samplePath(path: Pt[], u: number): Pt {
  const f = fract(u) * RES,
    k = Math.floor(f),
    w = f - k;
  const a = path[k % RES],
    b = path[(k + 1) % RES];
  return { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w, c: a.c + (b.c - a.c) * w };
}

const STATES: Record<ThinkingOrbState, (c: Ctx) => Dot> = {
  // A trefoil knot tumbling in 3D, two pulses of light running along it: a loop that keeps churning.
  // At 20px there are too few dots for a knot, so a single ring tumbles instead.
  working: ({ i, n, t, sm }) => {
    const u = (i / n) * TAU;
    let x = sm ? Math.cos(u) * 0.8 : (Math.sin(u) + 2 * Math.sin(2 * u)) / 3;
    let y = sm ? Math.sin(u) * 0.8 : (Math.cos(u) - 2 * Math.cos(2 * u)) / 3;
    let z = sm ? 0 : -Math.sin(3 * u) * 0.55;
    const a = t * 0.7;
    const b = 0.55 + 0.35 * Math.sin(t * 0.43);
    [x, z] = [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
    [y, z] = [y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)];
    const depth = clamp((z + 1) / 2);
    const head = fract(t * 0.32);
    const tail = (d: number) => Math.pow(1 - d, 7);
    const k = Math.max(tail(fract(head - i / n)), tail(fract(head + 0.5 - i / n)));
    const p = 1 / (1 - z * 0.18);
    return { x: x * 0.86 * p, y: y * 0.86 * p, r: 0.4 + 0.55 * depth + 0.7 * k, a: 0.14 + 0.6 * depth + 0.3 * k, hot: k };
  },

  // A turning globe with a band of light passing across it.
  searching: ({ i, n, t }) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const ring = Math.sqrt(1 - y * y);
    const th = i * GOLD + t * 0.9;
    let x = ring * Math.cos(th);
    let z = ring * Math.sin(th);
    const tilt = 0.38;
    const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
    z = y * Math.sin(tilt) + z * Math.cos(tilt);
    x *= 0.78;
    const sx = 0.82 * Math.sin(t * 1.5);
    const hot = Math.exp(-Math.pow((x - sx) / 0.17, 2)) * (0.4 + 0.6 * (z > 0 ? 1 : 0.3));
    const depth = (z + 1) / 2;
    return { x, y: y2 * 0.78, r: 0.5 + 0.4 * depth + 0.5 * hot, a: 0.12 + 0.45 * depth + 0.45 * hot, hot };
  },

  // Loose dots drifting, then each clicks into place in a sunflower, holds, lets go.
  solving: ({ i, n, t }) => {
    const p = fract(t / 2.6 - hash(i, 3) * 0.16);
    const k = p < 0.42 ? ease(p / 0.42) : p < 0.78 ? 1 : 1 - ease((p - 0.78) / 0.22);
    const o = sunflower(i, n);
    const rot = t * 0.25;
    const ox = (o.x * Math.cos(rot) - o.y * Math.sin(rot)) * 0.74;
    const oy = (o.x * Math.sin(rot) + o.y * Math.cos(rot)) * 0.74;
    const sa = hash(i, 1) * TAU + t * (hash(i, 2) - 0.5) * 1.6;
    const sr = 0.25 + 0.6 * hash(i, 4);
    const sx = sr * Math.cos(sa);
    const sy = sr * Math.sin(sa);
    const lock = p > 0.38 && p < 0.55 ? Math.sin(((p - 0.38) / 0.17) * Math.PI) : 0;
    return { x: sx + (ox - sx) * k, y: sy + (oy - sy) * k, r: 0.6 + 0.35 * k + 0.4 * lock, a: 0.3 + 0.5 * k + 0.2 * lock, hot: lock };
  },

  // Sound arriving: arcs of dots sweep in from both sides, narrowing as they come,
  // and the small core flares each time one lands. Arc wobble follows the voice level.
  listening: ({ i, n, t, sm }) => {
    const waves = sm ? 2 : 3;
    const prog = (k: number) => fract(t * 0.5 + k / waves);
    const level = 0.55 + 0.45 * Math.sin(t * 2.1) * Math.sin(t * 1.3 + 1.1);
    const core = sm ? 3 : 10;
    if (i < core) {
      let hit = 0;
      for (let k = 0; k < waves; k++) {
        const p = prog(k);
        hit = Math.max(hit, Math.exp(-Math.pow((1 - p) / 0.05, 2)), Math.exp(-p / 0.09));
      }
      const th = (i / core) * TAU + t * 0.8;
      const rad = (sm ? 0.18 : 0.13) + (sm ? 0.06 : 0.07) * hit;
      return { x: rad * Math.cos(th), y: rad * Math.sin(th), r: 0.75 + 0.55 * hit, a: 0.55 + 0.45 * hit, hot: hit };
    }
    const m = i - core;
    const arcs = waves * 2;
    const per = Math.max(1, Math.floor((n - core) / arcs));
    const arc = Math.floor(m / per) % arcs;
    const j = m % per;
    const side = arc % 2;
    const k = Math.floor(arc / 2);
    const p = prog(k);
    const off = per > 1 ? (j / (per - 1) - 0.5) * 2 : 0;
    const spread = 0.95 * (0.35 + 0.65 * (1 - p));
    const th = (side ? 0 : Math.PI) + off * spread;
    const rad = 0.24 + 0.68 * Math.pow(1 - p, 1.15) + 0.035 * Math.sin(off * 3.5 + t * 7) * level;
    const vis = clamp(p / 0.12) * clamp((1 - p) / 0.06);
    return {
      x: rad * Math.cos(th),
      y: rad * Math.sin(th) * 0.92,
      r: 0.45 + 0.45 * p * (1 - Math.abs(off) * 0.4),
      a: (0.3 + 0.62 * p) * vis * (1 - Math.abs(off) * 0.35),
      hot: Math.pow(p, 5),
    };
  },

  // Three nodes with packets of light travelling between them.
  connecting: ({ i, t, sm }) => {
    const rot = t * 0.3;
    const node = (k: number) => {
      const a = rot + (k / 3) * TAU - Math.PI / 2;
      return { x: 0.64 * Math.cos(a), y: 0.64 * Math.sin(a) };
    };
    const hubs = sm ? 3 : 9;
    if (i < hubs) {
      const k = i % 3;
      const c = node(k);
      const a = (Math.floor(i / 3) / (hubs / 3)) * TAU + t * 1.6;
      const orbit = sm ? 0 : 0.08;
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 3 - k * 2.1), 3);
      return { x: c.x + orbit * Math.cos(a), y: c.y + orbit * Math.sin(a), r: (sm ? 1.25 : 0.9) + 0.35 * pulse, a: 0.75 + 0.25 * pulse, hot: pulse };
    }
    const e = i % 3;
    const u = fract(hash(i, 5) + t * 0.55);
    const a = node(e);
    const b = node(e + 1);
    const cx = (a.x + b.x) * 0.15;
    const cy = (a.y + b.y) * 0.15;
    const v = 1 - u;
    const x = v * v * a.x + 2 * v * u * cx + u * u * b.x;
    const y = v * v * a.y + 2 * v * u * cy + u * u * b.y;
    const fade = Math.sin(u * Math.PI);
    return { x, y, r: 0.45 + 0.35 * fade, a: 0.15 + 0.65 * fade, hot: Math.pow(u, 8) };
  },

  // Three strands braiding over and under one another.
  weaving: ({ i, n, t }) => {
    const s = i % 3;
    const per = Math.ceil(n / 3);
    const u = (Math.floor(i / 3) + 0.5) / per;
    const ph = u * TAU * 1.1 + t * 2 + (s * TAU) / 3;
    const pinch = Math.sin(u * Math.PI);
    const x = (u * 2 - 1) * 0.8;
    const y = 0.4 * Math.sin(ph) * pinch;
    const z = Math.cos(ph);
    const depth = (z + 1) / 2;
    return { x, y, r: 0.5 + 0.55 * depth, a: 0.15 + 0.75 * depth * (0.4 + 0.6 * pinch), hot: s === 0 ? depth * depth : 0 };
  },

  // Lines of text being written, dot by dot, then cleared for the next draft.
  composing: ({ i, n, t, sm }) => {
    const rows = sm ? 2 : 4;
    const per = Math.ceil(n / rows);
    const row = Math.floor(i / per);
    const col = i % per;
    const gap = sm ? 0.5 : 0.3;
    const y = (row - (rows - 1) / 2) * gap;
    const half = Math.sqrt(Math.max(0, 0.72 * 0.72 - y * y)) * 0.98;
    const lineLen = row === rows - 1 ? Math.ceil(per * (sm ? 0.6 : 0.55)) : per;
    const x = -half + (col / Math.max(1, per - 1)) * half * 2;
    const order = row * per + col;
    const total = (rows - 1) * per + lineLen;
    const p = fract(t / 3.4);
    const typed = clamp(p / 0.78) * total;
    const shown = col < lineLen ? clamp(typed - order) : 0;
    const out = p > 0.88 ? 1 - (p - 0.88) / 0.12 : 1;
    const fresh = shown > 0 ? clamp(1 - (typed - order) / 2.5) : 0;
    return { x: x - (1 - shown) * 0.06, y: y + fresh * -0.04, r: (0.25 + 0.75 * shown) * (1 + 0.35 * fresh), a: 0.85 * shown * out + 0.06, hot: fresh };
  },

  // An even field of dots taking a slow breath, the middle leading the edge.
  breathing: ({ i, n, t }) => {
    const o = sunflower(i, n);
    const br = Math.sin(t * 1.25 - o.rr * 1.1);
    const s = 0.6 + 0.14 * br;
    const rot = t * 0.12;
    const x = o.x * Math.cos(rot) - o.y * Math.sin(rot);
    const y = o.x * Math.sin(rot) + o.y * Math.cos(rot);
    const inhale = (br + 1) / 2;
    return { x: x * s * 1.15, y: y * s * 1.15, r: 0.6 + 0.35 * inhale, a: 0.3 + 0.55 * inhale * (1 - o.rr * 0.5), hot: Math.pow(inhale, 3) * (1 - o.rr) };
  },

  // An outline that keeps changing its mind across eleven shapes. Corners glow.
  shaping: ({ i, n, t }) => {
    const cyc = t / 1.6;
    const k = Math.floor(cyc);
    const f = ease(clamp((fract(cyc) - 0.5) / 0.5));
    const u = i / n;
    const a = samplePath(OUTLINES[k % OUTLINES.length], u);
    const b = samplePath(OUTLINES[(k + 1) % OUTLINES.length], u);
    const sway = Math.sin(t * 0.6) * 0.1;
    const px = a.x + (b.x - a.x) * f,
      py = a.y + (b.y - a.y) * f;
    const x = px * Math.cos(sway) - py * Math.sin(sway),
      y = px * Math.sin(sway) + py * Math.cos(sway);
    const corner = a.c + (b.c - a.c) * f;
    const morph = Math.sin(f * Math.PI);
    return { x: x * 0.74, y: y * 0.74, r: 0.55 + 0.5 * corner + 0.2 * morph, a: 0.4 + 0.45 * corner + 0.15 * morph, hot: corner * 0.9 + morph * 0.3 };
  },
};

const MORPH_MS = 520;

function pageIsDark() {
  if (typeof window === "undefined") return false;
  const root = document.documentElement;
  if (root.classList.contains("dark") || root.dataset.theme === "dark") return true;
  if (root.classList.contains("light") || root.dataset.theme === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThinkingOrb({ state = "working", size = 64, speed = 1, dark, paused = false, className, style, ...props }: ThinkingOrbProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ state, speed, dark, paused });
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    live.current = { state, speed, dark, paused };
    kick.current();
  }, [state, speed, dark, paused]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const scale = size >= 36 ? SCALES.lg : SCALES.sm;
    const sm = scale === SCALES.sm;
    const n = scale.n;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    el.width = Math.round(size * dpr);
    el.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let drawn: Dot[] = Array.from({ length: n }, () => ({ x: 0, y: 0, r: 0, a: 0, hot: 0 }));
    let from: Dot[] = drawn;
    let shownState = live.current.state;
    let morphStart = -Infinity;
    let clock = 0.6;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let darkNow = pageIsDark();
    let darkCheck = 0;

    const frame = (now: number) => {
      raf = 0;
      const { state: want, speed: spd, dark: forced, paused: hold } = live.current;
      const still = hold || reduce.matches;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const tune = TUNE[want][sm ? "sm" : "lg"];
      if (!still) clock += dt * spd * scale.pace * tune[1];

      if (want !== shownState) {
        from = drawn.map((d) => ({ ...d }));
        shownState = want;
        morphStart = now;
      }
      const m = reduce.matches ? 1 : ease(clamp((now - morphStart) / MORPH_MS));

      if (forced === undefined && now - darkCheck > 500) {
        darkNow = pageIsDark();
        darkCheck = now;
      }
      const pal = PALETTE[(forced ?? darkNow) ? "dark" : "light"];

      const place = STATES[want];
      const next: Dot[] = [];
      let heat = 0;
      for (let i = 0; i < n; i++) {
        const d = place({ i, n, t: clock, sm });
        const f = from[i];
        const dot = m >= 1 ? d : { x: f.x + (d.x - f.x) * m, y: f.y + (d.y - f.y) * m, r: f.r + (d.r - f.r) * m, a: f.a + (d.a - f.a) * m, hot: f.hot + (d.hot - f.hot) * m };
        next.push(dot);
        heat += dot.hot * dot.a;
      }
      drawn = next;

      const half = size / 2;
      const R = half * 0.92;
      ctx.clearRect(0, 0, size, size);

      // A faint warm core, brighter the more the dots are working.
      const glow = ctx.createRadialGradient(half, half, 0, half, half, R);
      const g = clamp(heat / n) * 0.22 + 0.05;
      glow.addColorStop(0, `rgba(${pal.core.join(",")},${g})`);
      glow.addColorStop(1, `rgba(${pal.core.join(",")},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      const base = scale.dot * tune[0] * R;
      for (const d of drawn) {
        if (d.a <= 0.01 || d.r <= 0) continue;
        const h = clamp(d.hot);
        const c = pal.ink.map((v, k) => Math.round(v + (pal.hot[k] - v) * h));
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${clamp(d.a)})`;
        ctx.beginPath();
        ctx.arc(half + d.x * R, half + d.y * R, Math.max(0.35, base * d.r), 0, TAU);
        ctx.fill();
      }

      const settling = m < 1;
      if (visible && (!still || settling)) {
        raf = requestAnimationFrame(frame);
      }
    };

    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    kick.current = start;

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    reduce.addEventListener("change", start);
    // Redraw a frozen orb when the page theme flips.
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const retheme = () => {
      darkCheck = -Infinity;
      start();
    };
    scheme.addEventListener("change", retheme);
    const mo = new MutationObserver(retheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      reduce.removeEventListener("change", start);
      scheme.removeEventListener("change", retheme);
      mo.disconnect();
      kick.current = () => {};
    };
  }, [size]);

  return (
    <span
      role="status"
      aria-label={props["aria-label"] ?? `${state[0].toUpperCase()}${state.slice(1)}…`}
      data-slot="thinking-orb"
      data-state={state}
      className={cn("inline-block shrink-0 align-middle", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <canvas ref={canvas} aria-hidden style={{ width: size, height: size, display: "block" }} />
    </span>
  );
}

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="grid grid-cols-3 gap-x-10 gap-y-6">
        {thinkingOrbStates.map((s) => (
          <div key={s} className="flex flex-col items-center gap-2">
            <ThinkingOrb state={s} size={64} />
            <span className="text-xs text-neutral-500">{s}</span>
          </div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
        <ThinkingOrb state="searching" size={20} />
        Searching the docs for an answer…
      </p>
    </div>
  );
}
