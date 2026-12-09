"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Hash, Mic, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * A feature bento for a team of bots, on a dark ground. Every card is the same quiet
 * frame: a title and a line of copy at the top, a small label in the corner, and at its
 * foot a fragment of the product running off the card's edge, acting out the feature
 * while it's on screen: a bot checking things off unasked, two bots handing work to each
 * other in a channel, a bot offering to make a habit of something, the whole cast bobbing
 * on one plan, a live call with its waveform, and the activity log filling in. With
 * reduced motion every fragment shows its finished state.
 */

const ease = [0.22, 1, 0.36, 1] as const;
const BOT = { orange: "#F08A4B", green: "#5FB98A", sand: "#E9C46A", blue: "#5B8DEF", rose: "#E2725B" };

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

/** A panel inside a card: one step lighter than the card, with a hairline and a faint top light. */
const panel = "rounded-2xl bg-[#1C1C1C] shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_0_0_1px_rgb(255_255_255/0.07)]";

/** A small round bot avatar in a solid colour, with two eyes. */
function Avatar({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full shadow-[inset_0_1px_1px_rgb(255_255_255/0.35),inset_0_-2px_2px_rgb(0_0_0/0.2)]" style={{ width: size, height: size, background: color }}>
      <span className="flex w-[44%] gap-[20%]">
        <span className="aspect-square flex-1 rounded-full bg-[#141414]" />
        <span className="aspect-square flex-1 rounded-full bg-[#141414]" />
      </span>
    </span>
  );
}

/* --------------------------------- fragments --------------------------------- */

const RENEWALS = ["Northwind Studio", "Helios Freight", "Marlow & Co", "Atlas Robotics", "Fenwick Labs"];

/** A bot posts unasked, then works down the list it mentioned, ticking each one off. */
function ProactiveArt({ on }: { on: boolean }) {
  const t = useLoop(RENEWALS.length + 2, 650, 2600, on);
  return (
    <div className="space-y-2">
      <div className={cn(panel, "p-4")}>
        <p className="flex items-center gap-2 text-[13px] font-medium text-white">
          <Avatar color={BOT.green} size={18} /> Renewals bot <span className="font-normal text-white/40">8:02 AM</span>
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-white/80">Five accounts renew next month. I checked their usage, ran health checks and drafted proposals.</p>
      </div>
      <div className={cn(panel, "space-y-1 p-2.5")}>
        {RENEWALS.map((r, i) => {
          const done = i < t;
          return (
            <div key={r} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-[13.5px]">
              <span className={cn("grid size-[18px] place-items-center rounded-full transition-colors duration-300", done ? "bg-[#3FB97A] text-[#0E0E0E]" : "shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.2)]")}>
                {done && <Check className="size-3" strokeWidth={3.5} />}
              </span>
              <span className={cn("transition-colors", done ? "text-white/85" : "text-white/40")}>{r}</span>
              {done && <span className="ml-auto text-[11px] text-white/35">proposal ready</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Two bots in a channel: one hands work to the other, which thinks and answers. */
function ChannelArt({ on }: { on: boolean }) {
  const t = useLoop(4, 1300, 2600, on); // 0 post · 1 thinking · 2 reply · 3 reaction
  return (
    <div className={cn(panel, "overflow-hidden")}>
      <p className="flex items-center gap-1.5 border-b border-white/[0.07] px-4 py-3 text-[13.5px] font-medium text-white">
        <Hash className="size-3.5 text-white/45" /> finance
      </p>
      <div className="space-y-4 p-4">
        <div className="flex gap-3">
          <Avatar color={BOT.blue} size={28} />
          <div className="text-[13.5px] leading-relaxed">
            <p className="font-medium text-white">Ledger <span className="ml-1 rounded bg-white/[0.08] px-1 py-px text-[10px] text-white/55">BOT</span> <span className="ml-1 font-normal text-white/35">9:14 AM</span></p>
            <p className="text-white/80">Three invoices came in. <span className="text-[#8FB3F5]">@Tally</span>, can you match them to the POs?</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Avatar color={BOT.sand} size={28} />
          <AnimatePresence mode="wait">
            {t === 0 ? (
              <span key="wait" className="h-7" />
            ) : t === 1 ? (
              <motion.p key="thinking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-[13.5px] text-white/45">
                Tally is thinking
                <span className="flex gap-0.5">
                  {[0, 1, 2].map((d) => (
                    <motion.span key={d} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.18 }} className="size-1 rounded-full bg-white" />
                  ))}
                </span>
              </motion.p>
            ) : (
              <motion.div key="reply" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[13.5px] leading-relaxed">
                <p className="font-medium text-white">Tally <span className="ml-1 rounded bg-white/[0.08] px-1 py-px text-[10px] text-white/55">BOT</span></p>
                <p className="text-white/80">All three match. Filed under March and flagged one for a late fee.</p>
                {t === 3 && (
                  <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-0.5 text-[12px] text-white/70 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]">
                    ✓ 2
                  </motion.span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** A bot notices a habit and offers to take it on; a cursor says yes. */
function HabitArt({ on }: { on: boolean }) {
  const t = useLoop(4, 1200, 2600, on); // 0 offer · 1 cursor over · 2 pressed · 3 done
  return (
    <div className="rounded-2xl bg-[linear-gradient(160deg,#3A2418,#1A1410_70%)] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_rgb(255_255_255/0.06)]">
      <div className={cn(panel, "relative bg-[#1F1915] p-4")}>
        <p className="flex items-center gap-2 text-[12.5px] font-medium text-[#F5B48A]">
          <Avatar color={BOT.orange} size={16} /> Chief of staff
        </p>
        <AnimatePresence mode="wait">
          {t < 3 ? (
            <motion.div key="ask" exit={{ opacity: 0, y: -4 }}>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/85">You always add a one-line summary to docs longer than two pages. Want me to start doing that for you?</p>
              <div className="mt-3 flex items-center gap-2">
                <motion.span animate={{ scale: t === 2 ? 0.94 : 1 }} className="rounded-full bg-white px-3 py-1 text-[12.5px] font-medium text-[#141414] shadow-[inset_0_-1px_0_rgb(0_0_0/0.15)]">Yes, do that</motion.span>
                <span className="px-2 text-[12.5px] text-white/50">Not now</span>
              </div>
            </motion.div>
          ) : (
            <motion.p key="ok" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex items-start gap-2 text-[13.5px] leading-relaxed text-white/85">
              <Check className="mt-1 size-3.5 shrink-0 text-[#3FB97A]" strokeWidth={3} /> Done. I’ll add summaries from now on and show you the first few.
            </motion.p>
          )}
        </AnimatePresence>
        <motion.svg
          width="16" height="20" viewBox="0 0 16 20"
          animate={t === 0 ? { x: 150, y: 150, opacity: 0 } : t < 3 ? { x: 62, y: 112, opacity: 1 } : { x: 90, y: 150, opacity: 0 }}
          transition={{ duration: 0.6, ease }}
          className="pointer-events-none absolute top-0 left-0"
        >
          <path d="M1 1v15l4-4 3 6 2.5-1.2-3-6h5.5z" fill="#fff" stroke="#000" strokeWidth={1} strokeLinejoin="round" />
        </motion.svg>
      </div>
    </div>
  );
}

const CAST = [
  { name: "Scout", color: BOT.orange, d: "M30 4 C 46 4 56 18 56 34 C 56 50 44 60 30 60 C 16 60 4 50 4 34 C 4 18 14 4 30 4 Z", w: 60 },
  { name: "Tally", color: BOT.sand, d: "M14 6 H 46 Q 56 6 56 16 V 48 Q 56 58 46 58 H 14 Q 4 58 4 48 V 16 Q 4 6 14 6 Z", w: 60 },
  { name: "Ledger", color: BOT.blue, d: "M8 32 C 8 14 20 6 34 6 C 50 6 62 14 62 30 C 62 48 52 58 36 58 C 20 58 8 50 8 32 Z M 62 26 L 72 18 L 70 34 Z", w: 74 },
  { name: "Quill", color: BOT.green, d: "M20 14 C 20 6 30 2 38 8 C 46 2 58 6 58 16 C 66 18 68 30 62 36 C 66 46 58 56 46 54 C 40 62 26 62 22 54 C 10 56 4 44 10 36 C 2 30 6 16 20 14 Z", w: 70 },
  { name: "Echo", color: BOT.rose, d: "M16 10 H 44 C 54 10 60 18 60 28 V 34 C 60 46 52 56 40 56 H 20 C 10 56 4 48 4 38 V 22 C 4 14 8 10 16 10 Z", w: 64 },
];

/** The cast on one plan: five bots of different shapes bobbing out of step, each blinking. */
function CastArt({ on }: { on: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex items-end justify-center gap-4 pb-6 sm:gap-9">
      {CAST.map((b, i) => (
        <motion.div
          key={b.name}
          initial={{ y: 30, opacity: 0 }}
          animate={on ? { y: reduce ? 0 : [0, -8, 0], opacity: 1 } : { y: 30, opacity: 0 }}
          transition={reduce ? { duration: 0.4 } : { y: { duration: 2.4, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }, opacity: { duration: 0.5, delay: i * 0.08 } }}
          className="flex flex-col items-center gap-2"
        >
          <svg width={b.w * 1.55} height={100} viewBox={`0 0 ${b.w} 64`} className="drop-shadow-[0_10px_14px_rgb(0_0_0/0.45)]">
            <path d={b.d} fill={b.color} />
            <path d={b.d} fill="url(#cast-light)" />
            <g style={{ animation: "cast-blink 4.6s infinite", animationDelay: `${i * 0.7}s`, transformOrigin: "50% 50%", transformBox: "fill-box" }}>
              <rect x={b.w / 2 - 10} y={24} width={6} height={13} rx={3} fill="#121212" />
              <rect x={b.w / 2 + 4} y={24} width={6} height={13} rx={3} fill="#121212" />
            </g>
          </svg>
          <span className="text-[12px] text-white/45">{b.name}</span>
        </motion.div>
      ))}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="cast-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.18" />
          </linearGradient>
        </defs>
      </svg>
      <style>{`@keyframes cast-blink { 0%, 93%, 100% { transform: scaleY(1) } 96% { transform: scaleY(.1) } }`}</style>
    </div>
  );
}

const LINES = ["“Can you move Thursday's delivery?”", "“Sure. Two to four in the afternoon works?”", "“Perfect, thanks.”"];

/** A live call: a timer counting up, a waveform that moves, and the last thing said. */
function CallArt({ on }: { on: boolean }) {
  const reduce = useReducedMotion();
  const line = useLoop(LINES.length, 1800, 1800, on);
  const [secs, setSecs] = useState(42);
  useEffect(() => {
    if (!on || reduce) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [on, reduce]);
  return (
    <div className={cn(panel, "p-4")}>
      <div className="flex items-center gap-2 text-[12px] text-white/50">
        <span className="size-1.5 animate-pulse rounded-full bg-[#3FB97A]" /> Live call · 0:{String(secs % 60).padStart(2, "0")}
        <span className="ml-auto flex gap-1.5">
          <span className="grid size-6 place-items-center rounded-full bg-white/[0.07]"><Mic className="size-3 text-white/70" /></span>
          <span className="grid size-6 place-items-center rounded-full bg-[#E2725B] shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]"><Phone className="size-3 rotate-[135deg] text-white" /></span>
        </span>
      </div>
      <div className="mt-4 flex h-10 items-center gap-[3px]">
        {Array.from({ length: 36 }, (_, i) => (
          <motion.span
            key={i}
            animate={on && !reduce ? { scaleY: [0.25, 0.4 + ((i * 37) % 60) / 100, 0.25] } : { scaleY: 0.3 + ((i * 37) % 60) / 120 }}
            transition={{ duration: 0.9 + (i % 5) * 0.12, repeat: Infinity, delay: (i % 7) * 0.08 }}
            className="h-full flex-1 rounded-full bg-white/70"
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={line} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="mt-4 text-[13.5px] text-white/85">
          {LINES[line]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

const LOG = [
  ["Scout", "Summarised 14 sources for #launch", BOT.orange],
  ["Tally", "Reconciled March invoices", BOT.sand],
  ["Echo", "Rescheduled a delivery by phone", BOT.rose],
  ["Ledger", "Flagged a duplicate charge", BOT.blue],
  ["Quill", "Edited the Q2 board letter", BOT.green],
  ["Scout", "Found 3 competitors' new pricing", BOT.orange],
] as const;

/** The activity log: a new row lands at the top every so often and the rest shift down. */
function LogArt({ on }: { on: boolean }) {
  const reduce = useReducedMotion();
  const [head, setHead] = useState(0);
  useEffect(() => {
    if (!on || reduce) return;
    const id = setInterval(() => setHead((h) => h + 1), 1600);
    return () => clearInterval(id);
  }, [on, reduce]);
  const rows = Array.from({ length: 5 }, (_, k) => {
    const n = head - k;
    return { n, item: LOG[((n % LOG.length) + LOG.length) % LOG.length], time: `09:${String(41 - ((k + head) % 40)).padStart(2, "0")}` };
  });
  return (
    <div className={cn(panel, "overflow-hidden")}>
      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 text-[12px] text-white/45">
        <span>Activity</span>
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-[#3FB97A]" /> Live · all bots</span>
      </div>
      <div className="relative">
        <AnimatePresence initial={false}>
          {rows.map(({ n, item, time }) => (
            <motion.div
              key={n}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease }}
              className="flex items-center gap-4 border-b border-white/[0.05] px-4 py-2.5 font-mono text-[12px]"
            >
              <span className="text-white/35">{time}</span>
              <span className="flex w-20 items-center gap-2 text-white/80"><span className="size-2 rounded-full" style={{ background: item[2] }} />{item[0]}</span>
              <span className="truncate font-sans text-[13px] text-white/70">{item[1]}</span>
              <span className="ml-auto text-[#3FB97A]">done</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ----------------------------------- card ----------------------------------- */

function Card({ title, body, label, art, className, artClass }: { title: string; body: string; label: string; art: (on: boolean) => ReactNode; className?: string; artClass?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { amount: 0.35 });
  return (
    <div ref={ref} className={cn("relative flex h-[520px] flex-col overflow-hidden rounded-[26px] bg-[#141414] shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_0_0_1px_rgb(255_255_255/0.06)]", className)}>
      <div className="flex items-start justify-between gap-4 p-7 pb-0">
        <div>
          <h3 className="text-[22px] font-medium tracking-[-0.015em] text-white">{title}</h3>
          <p className="mt-2 max-w-xs text-[14.5px] leading-relaxed text-white/50">{body}</p>
        </div>
        <span className="shrink-0 pt-1.5 text-[10.5px] font-medium tracking-[0.1em] text-white/35 uppercase">{label}</span>
      </div>
      {/* The fragment sits at the foot and runs off the card's bottom edge */}
      <div className={cn("relative mt-auto px-7 [mask-image:linear-gradient(to_bottom,#000_75%,transparent)]", artClass)}>
        <div className="translate-y-3">{art(on)}</div>
      </div>
    </div>
  );
}

/* ---------------------------------- block ---------------------------------- */

export function FeatureBots({ className }: { className?: string }) {
  return (
    <section data-slot="feature-bots" className={cn("bg-[#0B0B0B] px-6 py-24 text-white sm:px-10 sm:py-32", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
          <div>
            <p className="text-[12px] font-medium tracking-[0.1em] text-white/40 uppercase">Bramble bots</p>
            <h2 className="mt-3 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Teammates that finish the work</h2>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/50">They sign in to your tools, work alongside your team and come back with the job done.</p>
          </div>
          <a href="#" className="flex items-center gap-1.5 text-[15px] text-white/85 transition-colors hover:text-white">
            Meet the bots <ArrowRight className="size-4" />
          </a>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Card label="Proactive" title="They notice first" body="Bots spot what needs doing and offer to take it, so you don't manage every task." art={(on) => <ProactiveArt on={on} />} />
          <Card label="Together" title="They hand work off" body="Bots work alongside you and each other in your channels, so everyone stays in sync." art={(on) => <ChannelArt on={on} />} />
          <Card label="Learning" title="They pick up your habits" body="They learn how your team works and offer to make it routine, like a real colleague." art={(on) => <HabitArt on={on} />} />
          <Card className="md:col-span-2" label="One plan" title="The whole cast, one bill" body="Research, writing, sheets, finance and calls. Every bot is included with Plus." art={(on) => <CastArt on={on} />} artClass="[mask-image:none] pb-10" />
          <Card label="Voice" title="Calls, handled" body="A bot picks up, sorts it out in any language and texts a confirmation." art={(on) => <CallArt on={on} />} />
          <Card className="md:col-span-3 md:h-[440px]" label="Activity" title="Every run on the record" body="See what each bot did, when, and with which tool. Undo anything from the log." art={(on) => <LogArt on={on} />} />
        </div>
      </div>
    </section>
  );
}

export default function Demo() {
  return <FeatureBots />;
}
