"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Calendar, Check, Database, FileText, Mail, MessageSquare, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Three features for an AI agent, in black and white, each acted out by a small line
 * drawing over a faint dot grid while it's on screen: a plan that branches before one
 * path through it lights up, the agent reaching out to one tool at a time, and an action
 * that waits until a cursor approves it and it's stamped. Made to sit under Dunes
 * Hero; with reduced motion each drawing shows its finished state.
 */

const ease = [0.22, 1, 0.36, 1] as const;
const C = { paper: "#FFFFFF", ink: "#0A0A0A", accent: "#0A0A0A" };

/** Steps 0..n-1 on a timer while `on`, holding the last step for `hold` ms. */
function useLoop(n: number, every: number, hold: number, on: boolean) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce || !on) return;
    const t = setTimeout(() => setI((s) => (s + 1) % n), i === n - 1 ? hold : every);
    return () => clearTimeout(t);
  }, [i, n, every, hold, on, reduce]);
  return reduce ? n - 1 : i;
}

/* -------------------------------- features -------------------------------- */

const line = { stroke: C.ink, strokeWidth: 1.5, fill: "none" } as const;

/** A plan that branches out, then one path through it lights up; a different one each time. */
function PlanArt({ on }: { on: boolean }) {
  const pick = useLoop(3, 2600, 2600, on);
  const root = [160, 34], mids = [[70, 104], [160, 104], [250, 104]], leaves = [[40, 176], [100, 176], [130, 176], [190, 176], [220, 176], [280, 176]];
  const paths = [[0, 1], [1, 3], [2, 4]]; // [mid, leaf]
  const [pm, pl] = paths[pick];
  const seg = (a: number[], b: number[]) => `M${a[0]} ${a[1]} C ${a[0]} ${(a[1] + b[1]) / 2}, ${b[0]} ${(a[1] + b[1]) / 2}, ${b[0]} ${b[1]}`;
  return (
    <svg viewBox="0 0 320 210" className="size-full">
      {mids.map((m, i) => (
        <motion.path key={i} d={seg(root, m)} {...line} strokeOpacity={0.35} initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.08 }} />
      ))}
      {leaves.map((l, i) => (
        <motion.path key={i} d={seg(mids[Math.floor(i / 2)], l)} {...line} strokeOpacity={0.35} initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.5, delay: 0.5 + i * 0.05 }} />
      ))}
      <motion.path key={`a${pick}`} d={seg(root, mids[pm])} stroke={C.accent} strokeWidth={3} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.5, delay: 0.9 }} />
      <motion.path key={`b${pick}`} d={seg(mids[pm], leaves[pl])} stroke={C.accent} strokeWidth={3} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.5, delay: 1.35 }} />
      <rect x={root[0] - 34} y={root[1] - 14} width={68} height={28} rx={14} fill={C.ink} />
      <text x={root[0]} y={root[1] + 4} textAnchor="middle" fontSize={11} fontWeight={500} fill={C.paper}>Goal</text>
      {mids.map((m, i) => (
        <circle key={i} cx={m[0]} cy={m[1]} r={9} fill={i === pm ? C.accent : C.paper} stroke={C.ink} strokeWidth={1.5} style={{ transition: "fill .4s" }} />
      ))}
      {leaves.map((l, i) => (
        <rect key={i} x={l[0] - 7} y={l[1] - 7} width={14} height={14} rx={3} fill={i === pl ? C.accent : C.paper} stroke={C.ink} strokeWidth={1.5} style={{ transition: "fill .4s .4s" }} />
      ))}
      <motion.g key={`c${pick}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: on ? 1 : 0, y: 0 }} transition={{ delay: 1.8 }}>
        <text x={leaves[pl][0]} y={202} textAnchor="middle" fontSize={10} fill={C.ink} fillOpacity={0.6} className="font-mono">chosen</text>
      </motion.g>
    </svg>
  );
}

const TOOLS = [Mail, Calendar, FileText, Table2, MessageSquare, Database];
const TOOL_NOTES = ["Sent 3 replies", "Moved 2 meetings", "Updated the brief", "Filled 61 rows", "Posted the summary", "Logged the run"];

/** The agent in the middle reaching out to one tool at a time along a drawn line. */
function ToolsArt({ on }: { on: boolean }) {
  const at = useLoop(TOOLS.length, 1500, 1500, on);
  const cx = 160, cy = 100, rx = 118, ry = 62;
  const pos = TOOLS.map((_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / TOOLS.length;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  return (
    <div className="relative size-full">
      <svg viewBox="0 0 320 210" className="absolute inset-0 size-full">
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} {...line} strokeOpacity={0.25} strokeDasharray="3 5" />
        <motion.line key={at} x1={cx} y1={cy} x2={pos[at][0]} y2={pos[at][1]} stroke={C.accent} strokeWidth={2.5} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease }} />
        <circle cx={cx} cy={cy} r={22} fill={C.ink} />
        <path d={`M${cx} ${cy - 10} Q ${cx} ${cy} ${cx + 10} ${cy} Q ${cx} ${cy} ${cx} ${cy + 10} Q ${cx} ${cy} ${cx - 10} ${cy} Q ${cx} ${cy} ${cx} ${cy - 10} Z`} fill={C.paper} />
        <text x={cx} y={196} textAnchor="middle" fontSize={11} fill={C.ink} fillOpacity={0.65} className="font-mono">{TOOL_NOTES[at]}</text>
      </svg>
      {TOOLS.map((Icon, i) => (
        <motion.span
          key={i}
          animate={{ y: i === at ? -4 : 0, backgroundColor: i === at ? C.ink : C.paper, color: i === at ? C.paper : C.ink }}
          transition={{ duration: 0.3 }}
          className="absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-[1.5px] border-[#0A0A0A]"
          style={{ left: `${(pos[i][0] / 320) * 100}%`, top: `${(pos[i][1] / 210) * 100}%` }}
        >
          <Icon className="size-4" strokeWidth={1.8} />
        </motion.span>
      ))}
    </div>
  );
}

const ASKS = [
  { q: "Send 12 check-ins to account owners?", a: "Sent" },
  { q: "Refund $240 to Oakmere Studio?", a: "Refunded" },
  { q: "Move Friday's review to Monday?", a: "Moved" },
];

/** An action that waits for you: the cursor comes over, presses Approve, it's stamped and the next one rises. */
function ApproveArt({ on }: { on: boolean }) {
  const t = useLoop(ASKS.length * 3, 900, 900, on); // per ask: ask, press, stamped
  const k = Math.floor(t / 3), phase = t % 3;
  const ask = ASKS[k];
  return (
    <div className="relative flex size-full items-center justify-center">
      <div className="absolute inset-x-12 top-[22%] h-24 translate-y-3 scale-95 rounded-xl border-[1.5px] border-[#0A0A0A]/30 bg-[#FFFFFF]" />
      <AnimatePresence mode="popLayout">
        <motion.div
          key={k}
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -30, opacity: 0 }}
          transition={{ duration: 0.45, ease }}
          className="relative w-[78%] rounded-xl border-[1.5px] border-[#0A0A0A] bg-white p-4"
        >
          <p className="text-[10px] font-medium tracking-[0.08em] text-[#0A0A0A]/45 uppercase">Your agent is asking</p>
          <p className="mt-1.5 text-[14px] leading-snug font-medium text-[#0A0A0A]">{ask.q}</p>
          <div className="mt-3 flex gap-2">
            <span className="rounded-md px-2.5 py-1 text-[12px] ring-1 ring-[#0A0A0A]/20">Not now</span>
            <motion.span animate={{ scale: phase === 1 ? 0.92 : 1 }} className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[12px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.3)]">Approve</motion.span>
          </div>
          <AnimatePresence>
            {phase === 2 && (
              <motion.span
                initial={{ scale: 1.6, opacity: 0, rotate: -14 }}
                animate={{ scale: 1, opacity: 1, rotate: -8 }}
                exit={{ opacity: 0 }}
                className="absolute top-3 right-3 flex items-center gap-1 rounded-md border-2 border-[#0A0A0A] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0A0A0A] uppercase"
              >
                <Check className="size-3" strokeWidth={3} /> {ask.a}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
      <motion.svg
        width="20" height="26" viewBox="0 0 20 26"
        animate={{ x: phase === 0 ? 70 : 28, y: phase === 0 ? 70 : 40, scale: phase === 1 ? 0.88 : 1 }}
        transition={{ duration: 0.5, ease }}
        className="absolute top-1/2 left-1/2"
      >
        <path d="M1 1v20l5-5 4 8 3-1.5-4-8h7z" fill={C.ink} stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
      </motion.svg>
    </div>
  );
}

function Feature({ art, title, body }: { art: (on: boolean) => ReactNode; title: string; body: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { amount: 0.4 });
  return (
    <div ref={ref} className="flex flex-col border-t border-[#0A0A0A]/15 pt-5">
      <div className="aspect-[32/21] w-full rounded-2xl bg-[radial-gradient(#0A0A0A1a_1px,transparent_1px)] [background-size:14px_14px] p-2">{art(on)}</div>
      <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em] text-[#0A0A0A]">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-[#0A0A0A]/65">{body}</p>
    </div>
  );
}

export function FeatureAgent({ className }: { className?: string }) {
  return (
    <section data-slot="feature-agent" className={cn("bg-white px-6 py-24 text-[#0A0A0A] sm:px-10 sm:py-32", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <h2 className="font-display text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-5xl">An agent you can actually leave alone</h2>
          <p className="max-w-md text-[17px] leading-relaxed text-[#0A0A0A]/60 md:justify-self-end">It thinks before it acts, works in the tools you already pay for, and anything that spends money or speaks for you waits for a yes.</p>
        </div>
        <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          <Feature art={(on) => <PlanArt on={on} />} title="Plans before it moves" body="It lays out the ways to reach your goal and picks the shortest one that's safe. You see the plan before anything happens." />
          <Feature art={(on) => <ToolsArt on={on} />} title="Works where you work" body="Mail, calendar, docs, sheets, chat and your database. It signs in once and does the clicking for you." />
          <Feature art={(on) => <ApproveArt on={on} />} title="Asks before it acts" body="Anything that sends, spends or deletes waits for your approval, one tap from wherever you are." />
        </div>
      </div>
    </section>
  );
}

export default function Demo() {
  return <FeatureAgent />;
}
