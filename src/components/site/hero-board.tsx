"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Orb, type OrbPalette, type OrbVariant } from "@/components/ui/orb";
import { Dial } from "@/components/ui/dial";
import { Fader } from "@/components/ui/fader";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
import { Repeat2 } from "lucide-react";
import "./hero-board.css";

/*
 * The landing's big card: a board where four real components are wired into one.
 *
 * An Orb sits in the middle inside drawn rings. Around it, four live controls on
 * their own plates, each wired to it by a dotted route that carries a light in
 * toward the centre: the Dial sets its energy, the Fader its glow, the Segmented
 * Control its colour, and Hold to Confirm swaps its form. Touch one and its route
 * fires and the readout written along it changes.
 *
 * On wide screens the board is drawn in a 1200 x 600 space and the plates are
 * placed in it by percentage, so routes and plates stay in register at any width.
 * Narrower, the plates stack under the orb and the wiring is left out.
 */

const VW = 1200;
const VH = 600;
const OX = 600;
const OY = 300;

const GLOW: Record<OrbPalette, string> = {
  accent: "rgb(59 130 246)",
  ocean: "rgb(56 189 248)",
  moss: "rgb(16 185 129)",
  ink: "rgb(251 146 60)",
};

type Wire = { id: string; a: [number, number]; b: [number, number]; d: string; label: [number, number]; anchor: "start" | "end" };

/** A cable from a plate's inner edge (a) to the orb's ring (b), leaving and arriving level. */
const wire = (id: string, a: [number, number], b: [number, number]): Wire => {
  const dir = Math.sign(b[0] - a[0]);
  const below = b[1] > a[1];
  return {
    id,
    a,
    b,
    d: `M ${a[0]} ${a[1]} C ${a[0] + dir * 90} ${a[1]}, ${b[0] - dir * 60} ${b[1]}, ${b[0]} ${b[1]}`,
    label: [a[0] + dir * 16, a[1] + (below ? -13 : 25)],
    anchor: dir > 0 ? "start" : "end",
  };
};

// The ring meets each wire at 40 degrees off the horizontal.
const RX = Math.round(132 * Math.cos((40 * Math.PI) / 180));
const RY = Math.round(132 * Math.sin((40 * Math.PI) / 180));
const WIRES: Wire[] = [
  wire("dial", [386, 165], [OX - RX, OY - RY]),
  wire("fader", [386, 435], [OX - RX, OY + RY]),
  wire("palette", [814, 165], [OX + RX, OY - RY]),
  wire("variant", [814, 435], [OX + RX, OY + RY]),
];

const out = [0.22, 1, 0.36, 1] as const;

/** A light running along a wire toward the orb, over and over. */
function Pulse({ d, delay, color }: { d: string; delay: number; color: string }) {
  return (
    <motion.circle
      r={2.6}
      fill={color}
      style={{ offsetPath: `path("${d}")`, offsetRotate: "0deg", filter: `drop-shadow(0 0 4px ${color})` }}
      initial={{ offsetDistance: "0%", opacity: 0 }}
      animate={{ offsetDistance: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
      transition={{ duration: 2.6, delay, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut", times: [0, 0.15, 0.85, 1] }}
    />
  );
}

/** A quick bright light down a wire, fired when its part is touched. */
function Burst({ d, color }: { d: string; color: string }) {
  return (
    <motion.circle
      r={3.4}
      fill="white"
      style={{ offsetPath: `path("${d}")`, offsetRotate: "0deg", filter: `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 2px ${color})` }}
      initial={{ offsetDistance: "0%", opacity: 1 }}
      animate={{ offsetDistance: "100%", opacity: [1, 1, 0] }}
      transition={{ duration: 0.7, ease: out, times: [0, 0.8, 1] }}
    />
  );
}

/** A plate a component sits on: an index, its name linking to its page, and the live piece. */
function Plate({
  n,
  slug,
  name,
  note,
  x,
  y,
  children,
}: {
  n: string;
  slug: string;
  name: string;
  note: string;
  x: number;
  y: number;
  children: ReactNode;
}) {
  return (
    <div
      className="board-plate relative flex min-h-44 flex-col rounded-2xl xl:absolute xl:top-(--y) xl:left-(--x) xl:h-[42%] xl:min-h-0 xl:w-[26%] xl:-translate-x-1/2 xl:-translate-y-1/2"
      style={{ "--x": `${(x / VW) * 100}%`, "--y": `${(y / VH) * 100}%` } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <Link href={`/components/${slug}`} className="group/plate flex items-baseline gap-2 text-[13px]">
          <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-600">{n}</span>
          <span className="font-medium text-neutral-800 transition-colors group-hover/plate:text-blue-600 dark:text-neutral-200 dark:group-hover/plate:text-blue-400">{name}</span>
        </Link>
        <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">{note}</span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center px-5 pt-1 pb-4">{children}</div>
    </div>
  );
}

export function HeroBoard() {
  const reduce = useReducedMotion();
  const [energy, setEnergy] = useState(0.7);
  const [glow, setGlow] = useState(62);
  const [palette, setPalette] = useState<OrbPalette>("accent");
  const [variant, setVariant] = useState<OrbVariant>("liquid");
  const [fired, setFired] = useState<Record<string, number>>({});
  const fire = (id: string) => setFired((f) => ({ ...f, [id]: (f[id] ?? 0) + 1 }));

  const color = GLOW[palette];
  const readout: Record<string, string> = {
    dial: `level ${energy.toFixed(2)}`,
    fader: `glow ${Math.round(glow)}%`,
    palette: `palette ${palette}`,
    variant: `form ${variant}`,
  };

  return (
    <div className="board relative isolate overflow-hidden rounded-[28px]">
      {/* Dot grid, fading toward the edges */}
      <div aria-hidden className="board-dots pointer-events-none absolute inset-0 -z-10" />

      <div className="relative flex flex-col gap-4 p-4 sm:p-6 xl:block xl:aspect-[2/1] xl:p-0">
        {/* The drawing: rings, crosshair, crop marks, wires and their lights */}
        <svg viewBox={`0 0 ${VW} ${VH}`} aria-hidden className="pointer-events-none absolute inset-0 hidden size-full xl:block">
          <defs>
            <radialGradient id="board-core">
              <stop offset="0" stopColor={color} stopOpacity="0.12" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Crosshair through the centre, fading out */}
          <g className="stroke-neutral-950/[0.06] dark:stroke-neutral-50/[0.06]" strokeWidth="1">
            <line x1={OX} y1={20} x2={OX} y2={VH - 20} strokeDasharray="2 6" />
            <line x1={420} y1={OY} x2={780} y2={OY} strokeDasharray="2 6" />
          </g>

          {/* Rings: a soft field, a slow dashed turn, a scale of ticks */}
          <circle cx={OX} cy={OY} r={230} fill="url(#board-core)" style={{ transition: "all 0.6s" }} />
          <circle cx={OX} cy={OY} r={228} fill="none" className="stroke-neutral-950/[0.06] dark:stroke-neutral-50/[0.07]" />
          <g className={reduce ? undefined : "board-spin"} style={{ transformOrigin: `${OX}px ${OY}px` }}>
            <circle cx={OX} cy={OY} r={176} fill="none" strokeWidth="1" strokeDasharray="1 9" strokeLinecap="round" className="stroke-neutral-950/25 dark:stroke-neutral-50/25" />
          </g>
          <g className={reduce ? undefined : "board-spin-back"} style={{ transformOrigin: `${OX}px ${OY}px` }}>
            <circle cx={OX} cy={OY} r={132} fill="none" strokeWidth="1.2" strokeDasharray="40 14 4 14" stroke={color} strokeOpacity="0.45" style={{ transition: "stroke 0.6s" }} />
          </g>
          {/* Cardinal ticks on the outer ring */}
          {[0, 90, 180, 270].map((a) => (
            <line
              key={a}
              x1={OX}
              y1={OY - 222}
              x2={OX}
              y2={OY - 234}
              transform={`rotate(${a} ${OX} ${OY})`}
              strokeWidth="1.2"
              className="stroke-neutral-950/30 dark:stroke-neutral-50/30"
            />
          ))}

          {/* Crop marks in the corners */}
          <g className="stroke-neutral-950/20 dark:stroke-neutral-50/20" strokeWidth="1" fill="none">
            <path d="M 28 46 V 28 H 46" />
            <path d={`M ${VW - 46} 28 H ${VW - 28} V 46`} />
            <path d={`M 28 ${VH - 46} V ${VH - 28} H 46`} />
            <path d={`M ${VW - 46} ${VH - 28} H ${VW - 28} V ${VH - 46}`} />
          </g>
          <g className="fill-neutral-400 font-mono dark:fill-neutral-600" fontSize="10" letterSpacing="0.08em">
            <text x={OX} y={40} textAnchor="middle">
              ACT / BOARD 01 · 4 PARTS · 1 ORB
            </text>
            <text x={OX} y={VH - 32} textAnchor="middle">
              ALL LIVE · TOUCH ANY PART
            </text>
          </g>

          {/* Wires */}
          {WIRES.map((w, k) => (
            <g key={w.id}>
              <path d={w.d} fill="none" strokeWidth="1.2" strokeDasharray="1.5 5" strokeLinecap="round" className="stroke-neutral-950/30 dark:stroke-neutral-50/25" />
              {/* Ports at both ends */}
              <circle cx={w.a[0]} cy={w.a[1]} r={3} className="fill-white stroke-neutral-950/25 dark:fill-neutral-950 dark:stroke-neutral-50/30" />
              <circle cx={w.b[0]} cy={w.b[1]} r={2.6} fill={color} style={{ transition: "fill 0.6s" }} />
              <text x={w.label[0]} y={w.label[1]} textAnchor={w.anchor} fontSize="10.5" letterSpacing="0.04em" className="fill-neutral-500 font-mono dark:fill-neutral-500">
                {readout[w.id]}
              </text>
              {!reduce && <Pulse d={w.d} delay={k * 0.9} color={color} />}
              {fired[w.id] ? <Burst key={fired[w.id]} d={w.d} color={color} /> : null}
            </g>
          ))}
        </svg>

        {/* The orb, centred in its rings */}
        <div className="relative order-first flex justify-center py-6 xl:absolute xl:top-1/2 xl:left-1/2 xl:-translate-x-1/2 xl:-translate-y-1/2 xl:py-0">
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-[background-color,opacity] duration-500"
            style={{ backgroundColor: color, opacity: (glow / 100) * 0.38 }}
          />
          <Orb state="speaking" level={energy / 2} variant={variant} palette={palette} size={200} />
        </div>

        {/* The four parts, wired in */}
        <div className="grid gap-4 sm:grid-cols-2 xl:contents">
          <Plate n="01" slug="dial" name="Dial" note="energy" x={230} y={165}>
            <Dial
              size="md"
              label="Energy"
              min={0}
              max={2}
              step={0.01}
              value={energy}
              onValueChange={(v) => {
                setEnergy(v);
                fire("dial");
              }}
              format={(v) => v.toFixed(2)}
            />
          </Plate>
          <Plate n="02" slug="fader" name="Fader" note="glow" x={230} y={435}>
            <div className="w-full">
              <Fader
                label="Glow"
                value={glow}
                onValueChange={(v) => {
                  setGlow(v);
                  fire("fader");
                }}
                format={(v) => `${Math.round(v)}%`}
                marks={["Dim", "Bright"]}
              />
            </div>
          </Plate>
          <Plate n="03" slug="segmented-control" name="Segmented Control" note="colour" x={970} y={165}>
            <SegmentedControl<OrbPalette>
              aria-label="Orb colour"
              size="sm"
              value={palette}
              onValueChange={(v) => {
                setPalette(v);
                fire("palette");
              }}
              options={[
                { value: "accent", label: "Accent" },
                { value: "ocean", label: "Ocean" },
                { value: "moss", label: "Moss" },
                { value: "ink", label: "Ink" },
              ]}
            />
          </Plate>
          <Plate n="04" slug="hold-to-confirm" name="Hold to Confirm" note="form" x={970} y={435}>
            <HoldToConfirm
              icon={<Repeat2 />}
              doneLabel={variant === "liquid" ? "Now a halo" : "Now liquid"}
              onConfirm={() => {
                setVariant((v) => (v === "liquid" ? "halo" : "liquid"));
                fire("variant");
              }}
            >
              Hold to change form
            </HoldToConfirm>
          </Plate>
        </div>
      </div>
    </div>
  );
}
