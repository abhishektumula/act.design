"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { box, disc, ground, iso, path, r2, square } from "./iso";

/*
 * Four principles, each with a small isometric line drawing that acts it out on hover:
 * a slab dropping onto a stack, a thumb travelling its track, a dial stepping through
 * its detents and one block lifting out of the library into your project.
 *
 * Drawn in hairlines on the page colour, with blue only where the thing happens.
 */

const heavy = { type: "spring", stiffness: 170, damping: 11, mass: 1.6 } as const;
const quick = { type: "spring", stiffness: 260, damping: 22 } as const;

const stroke = "stroke-neutral-400 dark:stroke-neutral-600";
const faint = "stroke-neutral-300 dark:stroke-neutral-700";
const line = { fill: "none", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const };

/** A solid slab in hairlines: the page colour on top, a shade darker on each side. */
export function Slab({ x, y, z, w, d, h, top }: { x: number; y: number; z: number; w: number; d: number; h: number; top?: ReactNode }) {
  const b = box(x, y, z, w, d, h);
  return (
    <g className={stroke} strokeWidth={1} strokeLinejoin="round">
      <polygon points={b.left} className="fill-neutral-100 dark:fill-neutral-900" />
      <polygon points={b.right} className="fill-neutral-50 dark:fill-neutral-950" />
      <polygon points={b.top} className="fill-white dark:fill-black" />
      {top}
    </g>
  );
}

/** A grid of blue dots lying on a top face. */
export function Dots({ x, y, z, n = 4, gap = 7 }: { x: number; y: number; z: number; n?: number; gap?: number }) {
  const o = ((n - 1) * gap) / 2;
  return (
    <g transform={ground(x, y, z)} className="fill-blue-500">
      {Array.from({ length: n * n }, (_, k) => (
        <circle key={k} cx={(k % n) * gap - o} cy={Math.floor(k / n) * gap - o} r={1.2} />
      ))}
    </g>
  );
}

/** A soft blue disc lying on a face. */
export function Glow({ x, y, z, r }: { x: number; y: number; z: number; r: number }) {
  const e = disc(r);
  const [cx, cy] = iso(x, y, z);
  return <ellipse cx={cx} cy={cy} rx={e.rx} ry={e.ry} className="fill-blue-500/15 stroke-none" />;
}

/* ---------- 01 Weight ---------- */

function Weight({ on }: { on: boolean }) {
  const H = 9;
  const GAP = 15;
  const top = 3 * GAP + H; // top of the stack
  const lift = 120;
  const FALL = 0.42; // seconds to fall onto the stack
  // Once it lands, the slab and the stack settle together on the same spring, each
  // slab sinking by its share (3px a level), so nothing ever passes through another.
  const settle = { ...heavy, delay: on ? FALL : 0 };
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <motion.g key={i} animate={{ y: on ? i * 3 : 0 }} transition={settle}>
          <Slab x={-56} y={-56} z={i * GAP} w={112} d={112} h={H} />
        </motion.g>
      ))}
      {/* Guides from the slab down to where it will land */}
      <motion.g animate={{ opacity: on ? 0 : 1 }} transition={{ duration: 0.2 }}>
        {[
          [56, -56],
          [56, 56],
          [-56, 56],
        ].map(([x, y]) => (
          <path key={`${x}${y}`} d={path([[x, y, top], [x, y, lift]])} {...line} className={faint} strokeDasharray="2 3" />
        ))}
      </motion.g>
      {/* Falls under gravity until it just touches the top of the stack… */}
      <motion.g animate={{ y: on ? lift - top : 0 }} transition={on ? { duration: FALL, ease: [0.55, 0, 1, 0.45] } : quick}>
        {/* …then rides the top slab down as the stack takes its weight */}
        <motion.g animate={{ y: on ? 3 * 3 : 0 }} transition={settle}>
        <Slab
          x={-56}
          y={-56}
          z={lift}
          w={112}
          d={112}
          h={H}
          top={
            <>
              <Glow x={0} y={0} z={lift + H} r={30} />
              <Dots x={0} y={0} z={lift + H} />
            </>
          }
        />
        </motion.g>
      </motion.g>
    </>
  );
}

/* ---------- 02 Travel ---------- */

function Travel({ on }: { on: boolean }) {
  const from = -96;
  const to = 62;
  const [dx, dy] = iso(to - from, 0);
  return (
    <g transform="translate(0 -20)">
      <Slab
        x={-118}
        y={-20}
        z={0}
        w={236}
        d={40}
        h={8}
        top={
          <>
            {Array.from({ length: 11 }, (_, k) => {
              const x = -100 + k * 20;
              return <path key={k} d={path([[x, -14, 8], [x, -6, 8]])} {...line} className={faint} />;
            })}
            <path d={square(to + 17, 0, 20, 8)} {...line} className={faint} strokeDasharray="2 3" />
            <motion.path d={path([[from + 17, 4, 8], [to + 17, 4, 8]])} {...line} className="stroke-blue-500" strokeWidth={2} initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={quick} />
          </>
        }
      />
      <motion.g animate={{ x: on ? dx : 0, y: on ? dy : 0 }} transition={quick}>
        <Slab x={from} y={-26} z={8} w={34} d={52} h={24} top={<Dots x={from + 17} y={0} z={32} n={3} gap={7} />} />
      </motion.g>
    </g>
  );
}

/* ---------- 03 Detents ---------- */

function Cylinder({ r, z, h, top }: { r: number; z: number; h: number; top?: ReactNode }) {
  const { rx, ry } = disc(r);
  return (
    <g className={stroke} strokeWidth={1}>
      <path d={`M${-rx} ${-z - h} L${-rx} ${-z} A${rx} ${ry} 0 0 0 ${rx} ${-z} L${rx} ${-z - h} Z`} className="fill-neutral-100 dark:fill-neutral-900" />
      <ellipse cx={0} cy={-z - h} rx={rx} ry={ry} className="fill-white dark:fill-black" />
      {top}
    </g>
  );
}

const TICKS = 12;

function Detents({ on }: { on: boolean }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const angle = useSpring(0, { stiffness: 520, damping: 26 });
  useEffect(() => {
    if (!on || reduce) return;
    const t = window.setInterval(() => setStep((s) => s + 1), 420);
    return () => window.clearInterval(t);
  }, [on, reduce]);
  useEffect(() => angle.set(step * ((Math.PI * 2) / TICKS)), [step, angle]);

  const BASE = 14;
  const KNOB = 26;
  const pointer = useTransform(angle, (a) => {
    const z = BASE + KNOB;
    return path([
      [Math.cos(a) * 8, Math.sin(a) * 8, z],
      [Math.cos(a) * 30, Math.sin(a) * 30, z],
    ]);
  });
  const lit = ((step % TICKS) + TICKS) % TICKS;

  return (
    <g transform="translate(0 30)">
      <Cylinder
        r={80}
        z={0}
        h={BASE}
        top={
          <g transform={ground(0, 0, BASE)}>
            {Array.from({ length: TICKS }, (_, k) => {
              const a = (k / TICKS) * Math.PI * 2;
              const hit = on && k === lit;
              return (
                <line
                  key={k}
                  x1={r2(Math.cos(a) * 58)}
                  y1={r2(Math.sin(a) * 58)}
                  x2={r2(Math.cos(a) * 72)}
                  y2={r2(Math.sin(a) * 72)}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={hit ? 2 : 1}
                  className={hit ? "stroke-blue-500" : faint}
                />
              );
            })}
          </g>
        }
      />
      <Cylinder r={40} z={BASE} h={KNOB} top={<Glow x={0} y={0} z={BASE + KNOB} r={22} />} />
      <motion.path d={pointer} {...line} strokeWidth={2.2} strokeLinecap="round" className="stroke-blue-500" />
    </g>
  );
}

/* ---------- 04 Yours to keep ---------- */

function Keep({ on }: { on: boolean }) {
  const A = -78; // the library's centre, along x
  const B = 78; // your project's
  const cube = (x: number, y: number, z: number, accent = false) => (
    <Slab x={x - 9} y={y - 9} z={z} w={18} d={18} h={18} top={accent ? <Dots x={x} y={y} z={z + 18} n={2} gap={6} /> : undefined} />
  );
  const cells: [number, number][] = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) cells.push([i * 26, j * 26]);
  cells.sort((p, q) => p[0] + p[1] - (q[0] + q[1]));
  const [dx, dy] = iso(B - A, 0);
  const [mx, my] = iso((B - A) / 2, 0, 90);

  // The cubes behind the moving one are drawn before it and the ones in front after it
  const behind = cells.filter(([x, y]) => x + y < 0 || (x + y === 0 && x !== 0));
  const before = cells.filter(([x, y]) => x + y > 0);

  return (
    <g transform="translate(-10 0)">
      <Slab x={B - 40} y={-40} z={0} w={80} d={80} h={8} top={<Glow x={B} y={0} z={8} r={26} />} />
      <g transform="translate(0 -6)">
        <Slab x={A - 46} y={-46} z={0} w={92} d={92} h={8} />
        {behind.map(([x, y]) => (
          <g key={`${x}${y}`}>{cube(A + x, y, 8)}</g>
        ))}
        <path d={square(A, 0, 9, 8)} {...line} className={faint} strokeDasharray="2 2" />
      </g>
      <path
        d={`M${iso(A, 0, 40).join(" ")} Q${iso((A + B) / 2, 0, 150).join(" ")} ${iso(B, 0, 40).join(" ")}`}
        {...line}
        className={faint}
        strokeDasharray="2 3"
        transform="translate(0 -6)"
      />
      <motion.g
        initial={false}
        animate={on ? { x: [0, mx, dx], y: [0, my - 10, dy + 6] } : { x: 0, y: 0 }}
        transition={on ? { duration: 0.85, times: [0, 0.45, 1], ease: [0.3, 0, 0.2, 1] } : quick}
      >
        <g transform="translate(0 -6)">{cube(A, 0, 8, true)}</g>
      </motion.g>
      <g transform="translate(0 -6)">
        {before.map(([x, y]) => (
          <g key={`${x}${y}`}>{cube(A + x, y, 8)}</g>
        ))}
      </g>
    </g>
  );
}

/* ---------- The section ---------- */

const CARDS = [
  { n: "01", name: "Weight", title: "Every piece has mass", body: "Things settle rather than stop. Sheets, cards and thumbs carry a little weight, so they land and come to rest.", Art: Weight },
  { n: "02", name: "Travel", title: "Travel you can follow", body: "Sliders, faders and toggles move the whole way at the speed of your hand, and the track shows how far.", Art: Travel },
  { n: "03", name: "Detents", title: "Steps that click", body: "Dials and steppers catch on every value with a step you can feel, so you always know where you stopped.", Art: Detents },
  { n: "04", name: "Source", title: "Yours to keep", body: "Each component is one file you copy into your project. No package to update, nothing you can't change.", Art: Keep },
];

function Card({ title, body, Art }: (typeof CARDS)[number]) {
  const [on, setOn] = useState(false);
  return (
    <div
      tabIndex={0}
      onPointerEnter={() => setOn(true)}
      onPointerLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
      className="group relative flex flex-col px-6 pt-6 pb-10 outline-none focus-visible:bg-neutral-50 dark:focus-visible:bg-neutral-950 sm:px-8"
    >
      <svg viewBox="-160 -170 320 260" className="mx-auto mt-4 h-auto w-full max-w-[300px] overflow-visible" aria-hidden>
        <Art on={on} />
      </svg>
      <h3 className="mt-6 text-lg font-semibold tracking-[-0.01em] text-neutral-950 dark:text-neutral-50">{title}</h3>
      <p className="mt-2 max-w-[30ch] text-[15px] leading-6 text-pretty text-neutral-500 dark:text-neutral-400">{body}</p>
    </div>
  );
}

export function FeelCards() {
  return (
    <section className="relative pt-10 sm:pt-16">
      <div className="mx-auto max-w-[1400px] px-6">
        <h2 className="max-w-3xl pb-1 font-display text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance">
          <span className="block text-neutral-950 dark:text-neutral-50">Built for the part</span>
          <span className="block text-blue-600 dark:text-blue-500">your hand notices</span>
        </h2>
        <p className="mt-5 max-w-xl font-display text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400">
          Four things every component gets right before it gets a single prop.
        </p>
        <div className="mt-14 grid border-y border-neutral-950/[0.07] dark:border-neutral-50/[0.08] sm:grid-cols-2 lg:grid-cols-4 [&>*]:border-neutral-950/[0.07] dark:[&>*]:border-neutral-50/[0.08] max-sm:[&>*+*]:border-t sm:[&>*:nth-child(even)]:border-l lg:[&>*+*]:border-l sm:max-lg:[&>*:nth-child(n+3)]:border-t">
          {CARDS.map((c) => (
            <Card key={c.n} {...c} />
          ))}
        </div>
      </div>
    </section>
  );
}
