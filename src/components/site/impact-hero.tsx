"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { registry } from "@/registry/meta";
import { Chip } from "./fx";
import { EARTH_WIDTH, paintEarth } from "./earth";
import "./impact-hero.css";

/*
 * The landing hero: an illustration, not a component.
 *
 * Faint dotted lines cut diagonally across the page and run down to the horizon
 * of a planet seen from orbit. Every few seconds a meteor takes one of them: it
 * comes in slowly, gathering speed, lighting the dots behind it in its colour,
 * and where the line meets the planet it strikes: a bloom of light, a streak
 * along the horizon, rings spreading over the surface and a patch of heat
 * that cools away.
 *
 * The planet is painted once onto a canvas (procedural land, sea and cloud, lit
 * from the upper left); everything that moves is SVG on top of it, in the same
 * 1200-wide coordinate space.
 */

const W = 1200;
const H = 640;
const CX = 600;
const R = 1250;
const TOP = 250; // the planet's highest point
const CY = TOP + R;
const L = 1050; // length of each line
const GAP = 11; // between dots
const TRAIL = 230;
const FALL = 2600; // ms for a meteor to come down
const FADE = 900; // ms for its trail to go out after impact
const SINK = 220; // ms for the head to melt into the flash

const arcY = (x: number) => CY - Math.sqrt(R * R - (x - CX) ** 2);
/** The horizon's slope at x, in degrees, so streaks and shockwaves lie along it. */
const tilt = (x: number) => (Math.atan((x - CX) / Math.sqrt(R * R - (x - CX) ** 2)) * 180) / Math.PI;

const COLORS = ["#60a5fa", "#93c5fd", "#a5b4fc", "#7dd3fc", "#c4b5fd", "#60a5fa"];

type Line = { x: number; y: number; dx: number; dy: number; color: string; dots: { x: number; y: number }[] };

/** Six lines, crossing: alternate ones fall from the left and from the right. */
const LINES: Line[] = [130, 310, 500, 700, 890, 1070].map((x, i) => {
  const a = ((i % 2 ? -1 : 1) * 30 * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = Math.cos(a);
  const y = arcY(x);
  const n = Math.floor(L / GAP);
  const dots = Array.from({ length: n + 1 }, (_, k) => {
    const d = L - k * GAP;
    return { x: x - dx * d, y: y - dy * d };
  });
  return { x, y, dx, dy, color: COLORS[i], dots };
});

type Meteor = { line: number; t0: number; hit: boolean };
type Impact = { id: number; x: number; y: number; color: string; angle: number };

let impactId = 0;
const out = [0.22, 1, 0.36, 1] as const;
/** Grow from nothing about the impact point, by transform only, so it stays smooth. */
const from = { transformBox: "fill-box", transformOrigin: "center" } as const;

/**
 * The strike, kept small and calm: one flash, a thin streak along the horizon,
 * two rings spreading across the surface (only below the horizon, so nothing
 * climbs into the sky), and a patch of heat that cools from white through amber
 * to nothing. Everything grows and fades in a single eased tween.
 */
function Strike({ i }: { i: Impact }) {
  return (
    <g style={{ color: i.color }} transform={`rotate(${i.angle} ${i.x} ${i.y})`}>
      {/* Heat, lying on the ground and cooling slowly */}
      <g clipPath="url(#on-planet)">
        <motion.ellipse cx={i.x} cy={i.y} rx={46} ry={12} fill="url(#heat)" style={from} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: [0, 1, 0] }} transition={{ scale: { duration: 1.4, ease: out }, opacity: { duration: 3.2, times: [0, 0.06, 1], ease: "easeOut" } }} />
        {/* Rings across the surface */}
        {[0, 0.22].map((delay, k) => (
          <motion.ellipse
            key={delay}
            cx={i.x}
            cy={i.y}
            rx={130 - k * 30}
            ry={16 - k * 4}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.2 - k * 0.3}
            vectorEffect="non-scaling-stroke"
            style={from}
            initial={{ scale: 0.04, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 2.2, delay, ease: out }}
          />
        ))}
      </g>
      {/* Flash */}
      <motion.circle cx={i.x} cy={i.y} r={44} fill="url(#bloom)" style={from} initial={{ scale: 0.1, opacity: 1 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 1.1, ease: out }} />
      {/* A streak of light along the horizon */}
      <motion.ellipse cx={i.x} cy={i.y} rx={90} ry={0.9} fill="white" style={from} initial={{ scaleX: 0, opacity: 1 }} animate={{ scaleX: 1, opacity: 0 }} transition={{ duration: 0.9, ease: out }} />
    </g>
  );
}

/** The planet, painted once at a fixed size; the browser scales it to the width on screen. */
function Earth() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    canvas.width = EARTH_WIDTH;
    canvas.height = Math.round((EARTH_WIDTH * H) / W);
    paintEarth(canvas, { W, H, CX, CY, R, TOP }, () => setReady(true));
  }, []);
  return <canvas ref={ref} aria-hidden className={`absolute inset-0 size-full transition-opacity duration-[1600ms] ${ready ? "opacity-100" : "opacity-0"}`} />;
}

function Sky() {
  const reduce = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const live = useInView(svg, { margin: "100px" });
  const dots = useRef<(SVGCircleElement | null)[][]>(LINES.map(() => []));
  const heads = useRef<(SVGGElement | null)[]>([]);
  const [impacts, setImpacts] = useState<Impact[]>([]);

  useEffect(() => {
    if (reduce || !live) return;
    const meteors: Meteor[] = [];
    let raf = 0;
    let timer = 0;

    const launch = () => {
      const busy = new Set(meteors.map((m) => m.line));
      const free = LINES.map((_, i) => i).filter((i) => !busy.has(i));
      if (free.length && meteors.length < 2) meteors.push({ line: free[Math.floor(Math.random() * free.length)], t0: performance.now(), hit: false });
      timer = window.setTimeout(launch, 1700 + Math.random() * 1500);
    };

    const paint = (line: number, head: number, fade: number, glow = 0) => {
      const l = LINES[line];
      const els = dots.current[line];
      for (let k = 0; k < els.length; k++) {
        const el = els[k];
        if (!el) continue;
        const behind = head - k * GAP;
        if (behind >= 0 && behind < TRAIL && fade > 0) {
          const t = (1 - behind / TRAIL) ** 1.4 * fade;
          el.style.fill = l.color;
          el.style.opacity = String(0.15 + 0.85 * t);
          el.setAttribute("r", String(0.8 + 1.3 * t));
        } else if (el.style.fill) {
          el.style.fill = "";
          el.style.opacity = "";
          el.setAttribute("r", "0.8");
        }
      }
      const h = heads.current[line];
      if (h) {
        const d = Math.min(head, L);
        const p = l.dots[0];
        h.setAttribute("transform", `translate(${p.x + l.dx * d} ${p.y + l.dy * d})`);
        h.style.opacity = String(glow);
      }
    };

    const tick = (now: number) => {
      for (let m = meteors.length - 1; m >= 0; m--) {
        const met = meteors[m];
        const t = (now - met.t0) / FALL;
        if (t < 1) {
          // Eases in from rest to a steady speed, with no jolt at either end of the ramp
          const head = (1 - Math.cos((t * Math.PI) / 2)) * L;
          paint(met.line, head, 1, Math.min(1, t / 0.18));
        } else {
          if (!met.hit) {
            met.hit = true;
            const l = LINES[met.line];
            const id = ++impactId;
            const imp: Impact = {
              id,
              x: l.x,
              y: l.y,
              color: l.color,
              angle: tilt(l.x),
            };
            setImpacts((all) => [...all, imp]);
            window.setTimeout(() => setImpacts((all) => all.filter((x) => x.id !== id)), 3400);
          }
          const since = now - met.t0 - FALL;
          const q = Math.min(1, since / FADE);
          const k = 1 - q * q * (3 - 2 * q); // smoothstep out
          const sink = Math.max(0, 1 - since / SINK);
          paint(met.line, L + 1, k, sink * sink);
          if (q >= 1) {
            paint(met.line, -1, 0);
            meteors.splice(m, 1);
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    timer = window.setTimeout(launch, 1200);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      LINES.forEach((_, i) => paint(i, -1, 0));
    };
  }, [reduce, live]);

  const arc = `M ${-300} ${arcY(-300)} A ${R} ${R} 0 0 1 ${W + 300} ${arcY(W + 300)}`;

  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="bloom">
          <stop offset="0" stopColor="white" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="currentColor" stopOpacity="0.6" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="heat">
          <stop offset="0" stopColor="#fffbeb" stopOpacity="1" />
          <stop offset="0.25" stopColor="#fcd34d" stopOpacity="0.75" />
          <stop offset="0.6" stopColor="#f97316" stopOpacity="0.3" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="meteor-glow">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="currentColor" stopOpacity="0.3" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        {/* Tails: objectBoundingBox runs corner to corner, which is the line's own direction */}
        <linearGradient id="tail-r" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="white" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="tail-l" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="white" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="horizon" x1="0" x2="1">
          <stop offset="0" stopColor="#7dd3fc" stopOpacity="0" />
          <stop offset="0.3" stopColor="#bae6fd" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#7dd3fc" stopOpacity="0.6" />
          <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="haze" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0.28" />
        </linearGradient>
        <clipPath id="on-planet">
          <path d={`${arc} L ${W + 300} 3000 L -300 3000 Z`} />
        </clipPath>
        <clipPath id="above-planet">
          <path d={`${arc} L ${W + 300} -2000 L -300 -2000 Z`} />
        </clipPath>
      </defs>

      {/* Atmosphere: a soft haze above the horizon and a thin lit edge */}
      <path d={arc} fill="none" stroke="url(#haze)" strokeWidth="60" transform="translate(0 -30)" />
      <path d={arc} fill="none" stroke="url(#haze)" strokeWidth="18" transform="translate(0 -9)" />
      <path d={arc} fill="none" stroke="url(#horizon)" strokeWidth="1.4" />

      {/* The lines, barely there, stopping at the horizon */}
      <g clipPath="url(#above-planet)">
        {LINES.map((l, i) => (
          <g key={i}>
            {l.dots.map((p, k) => (
              <circle
                key={k}
                ref={(el) => {
                  dots.current[i][k] = el;
                }}
                cx={p.x}
                cy={p.y}
                r={0.8}
                className="fill-neutral-400/40 dark:fill-neutral-500/30"
              />
            ))}
          </g>
        ))}
      </g>

      {/* A meteor for each line: glow, a tail behind it and a white-hot core */}
      {LINES.map((l, i) => (
        <g
          key={i}
          ref={(el) => {
            heads.current[i] = el;
          }}
          style={{ opacity: 0, color: l.color }}
        >
          <line x1={-l.dx * 90} y1={-l.dy * 90} x2={0} y2={0} stroke={l.dx > 0 ? "url(#tail-r)" : "url(#tail-l)"} strokeWidth={2} strokeLinecap="round" />
          <circle r={18} fill="url(#meteor-glow)" />
          <circle r={2.4} fill="white" />
        </g>
      ))}

      <AnimatePresence>
        {impacts.map((i) => (
          <Strike key={i.id} i={i} />
        ))}
      </AnimatePresence>
    </svg>
  );
}

const latest = registry.filter((r) => r.isNew).at(-1);
const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease },
});

export function ImpactHero() {
  return (
    <section className="relative overflow-hidden pt-16">
      {/* Headline */}
      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col items-center px-6 pt-16 text-center sm:pt-24">
        {latest && (
          <motion.div {...rise(0)}>
            <Chip
              href={`/components/${latest.slug}`}
              label="New"
              count={
                <span className="inline-flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200">
                  {latest.name} <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              }
            />
          </motion.div>
        )}
        <motion.h1
          {...rise(0.08)}
          className="mt-8 max-w-4xl text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-neutral-950 dark:text-neutral-50"
        >
          Components that <span className="text-blue-600 dark:text-blue-500">land.</span>
        </motion.h1>
        <motion.p {...rise(0.16)} className="mt-6 max-w-xl text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400">
          Hand-built React components and blocks with weight, springs and detents. Copy the source, keep the feel.
        </motion.p>
        <motion.div {...rise(0.24)} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/components" className="btn-orb group">
            Browse components <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link href="/blocks" className="btn-glass">
            See the blocks
          </Link>
        </motion.div>
      </div>

      {/* The planet from orbit, the lines running up behind the headline, fading into the page below */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4, delay: 0.3, ease }} className="relative -mt-8 sm:-mt-20">
        <div className="relative mx-auto max-w-[1800px]">
          <Earth />
          <Sky />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-b from-transparent via-white/80 to-white dark:via-black/80 dark:to-black" />
        </div>
      </motion.div>
    </section>
  );
}
