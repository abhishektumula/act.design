"use client";

import Link from "next/link";
import { useEffect } from "react";
import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowUpRight,
  Command,
  Layers,
  Moon,
  MousePointer2,
  MousePointerClick,
  Search,
  Sun,
  SunMoon,
  Type,
  Waves,
} from "lucide-react";

const CURVE = "M4 70 C 66 70, 90 14, 196 14";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function LooseTag({
  children,
  rotate = 0,
  dot = false,
  className,
}: {
  children: ReactNode;
  rotate?: number;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cx("pg-tag", className)}
      style={{ "--tag-rotate": `${rotate}deg` } as CSSProperties}
    >
      {dot ? <span className="pg-tag-dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

function CursorLight() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const springX = useSpring(x, { stiffness: 90, damping: 22, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 90, damping: 22, mass: 0.5 });

  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;

    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };

    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, x, y]);

  return (
    <motion.div
      aria-hidden="true"
      className="pg-cursor-light"
      style={{ x: springX, y: springY }}
    />
  );
}

function StudyLabel({ index, label }: { index: string; label: string }) {
  return (
    <p className="font-mono text-[9px] uppercase leading-none tracking-[0.22em] text-[var(--pg-muted)]">
      <span className="text-[var(--pg-faint)]">{index}</span>
      <span className="mx-1.5 text-[var(--pg-line-strong)]">/</span>
      {label}
    </p>
  );
}

function Card({
  index,
  label,
  icon,
  title,
  body,
  children,
  className,
  wide = false,
}: {
  index: string;
  label: string;
  icon: ReactNode;
  title: string;
  body: string;
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <article
      className={cx(
        "pg-card pg-grain group relative flex min-h-[264px] flex-col overflow-hidden p-5 lg:min-h-0",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <StudyLabel index={index} label={label} />
        <span className="text-[var(--pg-faint)] transition-colors duration-300 group-hover:text-[var(--pg-ink)]">
          {icon}
        </span>
      </div>

      <div className="relative mt-4 flex-1">{children}</div>

      <div className={cx("relative z-10 mt-5", wide && "border-t border-[var(--pg-line)] pt-3.5")}>
        <h3
          className={cx(
            "font-medium leading-[1.2] tracking-[-0.022em]",
            wide ? "text-[18px]" : "text-[16px]",
          )}
        >
          {title}
        </h3>
        <p
          className={cx(
            "mt-1.5 text-[12px] leading-[1.55] text-[var(--pg-muted)]",
            wide ? "max-w-[44ch]" : "max-w-[34ch]",
          )}
        >
          {body}
        </p>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* 01 — Surface                                                               */
/* -------------------------------------------------------------------------- */

function SurfaceCard() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [8, -8]), {
    stiffness: 120,
    damping: 18,
    mass: 0.4,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-10, 10]), {
    stiffness: 120,
    damping: 18,
    mass: 0.4,
  });
  const xPct = useTransform(px, [0, 1], [0, 100]);
  const yPct = useTransform(py, [0, 1], [0, 100]);
  const glow = useMotionTemplate`radial-gradient(520px circle at ${xPct}% ${yPct}%, var(--pg-accent-soft), transparent 62%)`;

  const handleMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <article
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="pg-card pg-grain group relative flex min-h-[540px] flex-col overflow-hidden p-6 sm:p-8 lg:col-span-2 lg:row-span-2 lg:min-h-0"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{ background: glow }}
      />

      <div className="relative z-10 flex items-center justify-between gap-3">
        <StudyLabel index="01" label="Surface" />
        <span className="hidden items-center gap-2 font-mono text-[8px] uppercase tracking-[0.2em] text-[var(--pg-faint)] sm:flex">
          <span className="size-1 rounded-full bg-[var(--pg-accent)] shadow-[0_0_8px_var(--pg-accent)]" />
          pointer aware
        </span>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center py-7 sm:py-8">
        <div className="relative flex w-full items-center justify-center [perspective:1100px]">
          <span className="absolute right-0 top-0 hidden items-center gap-2 font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--pg-faint)] sm:flex">
            <span className="h-px w-6 bg-[var(--pg-line-strong)]" />
            ± 10°
          </span>
          <span className="absolute bottom-1 left-0 hidden items-center gap-2 font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--pg-faint)] sm:flex">
            rise / 12px
            <span className="h-px w-6 bg-[var(--pg-line-strong)]" />
          </span>

          <div className="flex flex-col items-center">
            <motion.div
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              className="pg-deck"
            >
              <div className="pg-deck-card pg-deck-back" aria-hidden="true" />
              <div className="pg-deck-card pg-deck-mid" aria-hidden="true" />

              <motion.div
                className="pg-deck-card pg-deck-front"
                animate={reduce ? undefined : { y: [0, -7, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="flex h-full flex-col p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--pg-faint)]">
                      surface / 01
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-[var(--pg-accent)]" />
                      <span className="size-1.5 rounded-full bg-[var(--pg-line-strong)]" />
                    </span>
                  </div>

                  <div className="relative mt-3 flex-1 overflow-hidden rounded-[11px] bg-[var(--pg-stage)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.07),inset_0_0_0_1px_var(--pg-line)]">
                    <div className="pg-mini-dots absolute inset-0" />
                    <span className="absolute left-1/2 top-1/2 size-[104px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[var(--pg-line-strong)]" />
                    <span className="pg-orb absolute left-1/2 top-1/2 size-[62px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-700 ease-out group-hover:scale-110" />
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] font-medium tracking-[-0.01em]">Levitate</span>
                    <span className="font-mono text-[7.5px] uppercase tracking-[0.16em] text-[var(--pg-faint)]">
                      spring 90 / 14
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            <div className="pg-deck-shadow mt-6" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-3">
        <h3 className="text-[28px] font-medium leading-[1.04] tracking-[-0.04em] sm:text-[34px]">
          Hover that has{" "}
          <span className="font-serif font-normal italic tracking-[-0.01em] text-[var(--pg-accent)]">
            weight
          </span>
          .
        </h3>
        <p className="mt-2.5 max-w-[370px] text-[12.5px] leading-[1.65] text-[var(--pg-muted)]">
          A spring in the lift, a shadow that knows where it sits. Every surface moves like it&apos;s
          made of something.
        </p>
        <div className="mt-5 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.22em] text-[var(--pg-faint)]">
          <MousePointer2 className="size-3" strokeWidth={1.6} />
          move your cursor
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 — Pressure                                                              */
/* -------------------------------------------------------------------------- */

function PressureCard() {
  return (
    <Card
      index="02"
      label="Pressure"
      icon={<MousePointerClick className="size-[15px]" strokeWidth={1.7} />}
      title="A press you can feel."
      body="Depth flips from cast to inset on contact. A click with a little consequence."
    >
      <div className="pg-stage flex h-full min-h-[110px] flex-col items-center justify-center gap-4">
        <div className="relative">
          <span className="absolute -inset-4 -z-0 rounded-full bg-[var(--pg-accent-soft)] opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100" />
          <motion.button
            type="button"
            whileTap={{ scale: 0.97, y: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 28 }}
            className="pg-press relative z-10 inline-flex h-10 items-center gap-2 rounded-full px-5 text-[12px] font-medium"
          >
            <span className="size-1.5 rounded-full bg-[var(--pg-accent)]" />
            Press me
          </motion.button>
        </div>
        <p className="font-mono text-[7.5px] uppercase tracking-[0.2em] text-[var(--pg-faint)]">
          shadow · cast → inset
        </p>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* 03 — Focus                                                                 */
/* -------------------------------------------------------------------------- */

function FocusCard() {
  return (
    <Card
      index="03"
      label="Focus"
      icon={<Command className="size-[15px]" strokeWidth={1.7} />}
      title="Every edge is a doorway."
      body="A ring that arrives, rather than appears. Tab into the field and look around."
    >
      <div className="flex h-full min-h-[110px] items-center justify-center">
        <div className="pg-focus w-full max-w-[212px]">
          <div className="pg-focus-glow" aria-hidden="true" />
          <div className="pg-input-shell flex items-center gap-2 rounded-[12px] px-3 py-2.5">
            <Search className="size-3.5 shrink-0 text-[var(--pg-faint)]" strokeWidth={1.8} />
            <input
              aria-label="Search studies"
              placeholder="Search studies…"
              className="min-w-0 flex-1 bg-transparent text-[11.5px] tracking-[-0.01em] outline-none placeholder:text-[var(--pg-faint)]"
            />
            <span className="flex shrink-0 items-center gap-1">
              <kbd className="pg-key grid h-5 min-w-5 place-items-center rounded-[5px] px-1 font-mono text-[9px] text-[var(--pg-muted)]">
                ⌘
              </kbd>
              <kbd className="pg-key grid h-5 min-w-5 place-items-center rounded-[5px] px-1 font-mono text-[9px] text-[var(--pg-muted)]">
                K
              </kbd>
            </span>
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[7.5px] uppercase tracking-[0.18em] text-[var(--pg-faint)]">
            <span className="size-1 rounded-full bg-[var(--pg-accent)]" />
            focus visible
          </div>
        </div>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 — Layers                                                                */
/* -------------------------------------------------------------------------- */

function LayersCard() {
  return (
    <Card
      index="04"
      label="Layers"
      icon={<Layers className="size-[15px]" strokeWidth={1.7} />}
      title="Order, with a little air."
      body="A stack that makes room when you lean in. Order you can see, not just z-index."
    >
      <div className="flex h-full min-h-[110px] items-center justify-center">
        <div className="pg-stack relative h-[104px] w-[152px]">
          <div className="pg-stack-layer pg-stack-back" aria-hidden="true" />
          <div className="pg-stack-layer pg-stack-mid" aria-hidden="true" />
          <div className="pg-stack-layer pg-stack-front">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-[var(--pg-faint)]">
                layer / 03
              </span>
              <span className="size-1.5 rounded-full bg-[var(--pg-accent)]" />
            </div>
            <div className="mt-auto space-y-1.5">
              <span className="block h-1 w-10 rounded-full bg-[var(--pg-line-strong)]" />
              <span className="block h-1 w-16 rounded-full bg-[var(--pg-line)]" />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 — Motion                                                                */
/* -------------------------------------------------------------------------- */

function MotionCard() {
  return (
    <Card
      index="05"
      label="Motion"
      icon={<Waves className="size-[15px]" strokeWidth={1.7} />}
      title="Curves with a temperament."
      body="Nothing worth seeing arrives in a straight line. A dot on a curve, forever arriving."
    >
      <div className="relative flex h-full min-h-[110px] flex-col justify-center">
        <span className="absolute right-0 top-0 font-mono text-[7px] uppercase tracking-[0.16em] text-[var(--pg-faint)]">
          cubic-bezier
        </span>
        <svg
          viewBox="0 0 200 84"
          className="w-full overflow-visible"
          aria-hidden="true"
          role="presentation"
        >
          <defs>
            <linearGradient id="pg-curve-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--pg-line-strong)" />
              <stop offset="100%" stopColor="var(--pg-accent)" />
            </linearGradient>
            <linearGradient id="pg-curve-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--pg-accent)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--pg-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[20, 40, 60].map((y) => (
            <line
              key={y}
              x1="0"
              x2="200"
              y1={y}
              y2={y}
              stroke="var(--pg-line)"
              strokeDasharray="1 4"
            />
          ))}
          <path d={`${CURVE} L196 80 L4 80 Z`} fill="url(#pg-curve-fill)" stroke="none" />
          <path
            d={CURVE}
            fill="none"
            stroke="url(#pg-curve-line)"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="opacity-80 transition-opacity duration-300 group-hover:opacity-100"
          />
          <circle r="8" fill="var(--pg-accent)" opacity="0.14" className="pg-curve-dot">
            <animateMotion dur="3.4s" repeatCount="indefinite" path={CURVE} />
          </circle>
          <circle r="3" fill="var(--pg-accent)" className="pg-curve-dot">
            <animateMotion dur="3.4s" repeatCount="indefinite" path={CURVE} />
          </circle>
          <circle cx="4" cy="70" r="2" fill="var(--pg-line-strong)" />
          <circle cx="196" cy="14" r="2" fill="var(--pg-accent)" />
        </svg>
        <div className="mt-2 flex items-center justify-between font-mono text-[7px] uppercase tracking-[0.16em] text-[var(--pg-faint)]">
          <span>0.00s</span>
          <span>0.64s</span>
        </div>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* 06 — Type                                                                  */
/* -------------------------------------------------------------------------- */

function TypeCard() {
  return (
    <article className="pg-card pg-grain group/type relative flex min-h-[264px] flex-col overflow-hidden p-5 sm:col-span-2 lg:col-span-2 lg:min-h-0">
      <div className="flex items-center justify-between gap-3">
        <StudyLabel index="06" label="Type" />
        <span className="text-[var(--pg-faint)] transition-colors duration-300 group-hover/type:text-[var(--pg-ink)]">
          <Type className="size-[15px]" strokeWidth={1.7} />
        </span>
      </div>

      <div className="relative mt-4 flex flex-1 items-center gap-5">
        <div className="relative h-[108px] w-[42%] shrink-0">
          <span className="absolute inset-0 flex items-center justify-center font-serif text-[86px] italic leading-none tracking-[-0.045em] transition-all duration-500 ease-out group-hover/type:-translate-y-1.5 group-hover/type:opacity-0 sm:text-[104px]">
            Aa
          </span>
          <span className="absolute inset-0 flex items-center justify-center text-[84px] font-medium leading-none tracking-[-0.06em] text-[var(--pg-accent)] opacity-0 transition-all duration-500 ease-out group-hover/type:translate-y-0 group-hover/type:opacity-100 sm:text-[100px]">
            Aa
          </span>
        </div>

        <div className="min-w-0 flex-1 border-l border-[var(--pg-line)] pl-4">
          <div className="flex items-baseline justify-between gap-3 border-t border-[var(--pg-line)] py-2">
            <span className="font-serif text-[15px] italic">Feeling</span>
            <span className="font-mono text-[7px] uppercase tracking-[0.14em] text-[var(--pg-faint)]">
              serif / 400
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[var(--pg-line)] py-2">
            <span className="text-[14px] font-medium tracking-[-0.02em]">Function</span>
            <span className="font-mono text-[7px] uppercase tracking-[0.14em] text-[var(--pg-faint)]">
              sans / 500
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-y border-[var(--pg-line)] py-2">
            <span className="font-mono text-[11.5px] tracking-[-0.02em]">0.24s</span>
            <span className="font-mono text-[7px] uppercase tracking-[0.14em] text-[var(--pg-faint)]">
              mono / 500
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <h3 className="text-[18px] font-medium leading-[1.2] tracking-[-0.022em]">
          Two voices, one page.
        </h3>
        <p className="max-w-[300px] text-[12px] leading-[1.55] text-[var(--pg-muted)]">
          Hover the specimen to trade the serif for the sans. Feeling and function, sharing a desk.
        </p>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* 07 — Theme                                                                 */
/* -------------------------------------------------------------------------- */

function ThemeCard() {
  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Storage can be unavailable; the toggle still works for this visit.
    }
  };

  return (
    <article className="pg-card pg-grain group relative flex min-h-[264px] flex-col overflow-hidden p-5 sm:col-span-2 lg:col-span-2 lg:min-h-0">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle between light and dark mode"
        className="absolute inset-0 z-30 cursor-pointer rounded-[26px] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--pg-accent)]"
      />

      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-3">
        <StudyLabel index="07" label="Theme" />
        <span className="text-[var(--pg-faint)] transition-colors duration-300 group-hover:text-[var(--pg-ink)]">
          <SunMoon className="size-[15px]" strokeWidth={1.7} />
        </span>
      </div>

      <div className="pointer-events-none relative z-10 mt-4 flex flex-1 items-stretch gap-5">
        <div className="flex w-[43%] shrink-0 flex-col justify-center">
          <span className="font-serif text-[26px] italic leading-none">Day</span>
          <span className="my-2 h-px w-6 bg-[var(--pg-line-strong)]" />
          <span className="text-[26px] font-medium leading-none tracking-[-0.035em] text-[var(--pg-muted)]">
            Night
          </span>
          <p className="mt-3 text-[10.5px] leading-[1.6] text-[var(--pg-muted)]">
            Same card.
            <br />
            Different weather.
          </p>
        </div>

        <div className="relative min-h-[118px] flex-1 overflow-hidden rounded-[16px] border border-[var(--pg-line)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]">
          <div className="absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(160deg,#fbfaf6_0%,#e8e4da_100%)]" />
          <div className="absolute inset-y-0 right-0 w-1/2 bg-[linear-gradient(160deg,#1b1b20_0%,#08080a_100%)]" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-black/10 dark:bg-white/15" />

          <span className="absolute left-2.5 top-2 font-mono text-[6.5px] uppercase tracking-[0.18em] text-black/35">
            light
          </span>
          <span className="absolute right-2.5 top-2 font-mono text-[6.5px] uppercase tracking-[0.18em] text-white/35">
            dark
          </span>

          <span className="pg-sun absolute left-[24%] top-[31%] size-7 -translate-x-1/2 -translate-y-1/2 rounded-full" />
          <span className="pg-moon absolute right-[24%] top-[31%] size-7 translate-x-1/2 -translate-y-1/2 rounded-full" />

          <span className="absolute right-[12%] top-[20%] size-[2px] rounded-full bg-white/70" />
          <span className="absolute right-[27%] top-[16%] size-[1.5px] rounded-full bg-white/50" />
          <span className="absolute right-[18%] top-[62%] size-[1.5px] rounded-full bg-white/40" />

          <span className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.12))] dark:bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.4))]" />

          <div className="absolute bottom-2.5 left-1/2 flex h-6 w-[52px] -translate-x-1/2 items-center rounded-full border border-black/10 bg-white/65 p-[3px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.14)] backdrop-blur-sm dark:border-white/15 dark:bg-black/45 dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
            <span className="pg-thumb grid size-[18px] place-items-center rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.32)] dark:bg-[#2a2a30]">
              <Sun className="size-2.5 text-[#c68a3f] dark:hidden" strokeWidth={2} />
              <Moon className="hidden size-2.5 text-[#b9c4ff] dark:block" strokeWidth={2} />
            </span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none relative z-10 mt-4 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <h3 className="text-[18px] font-medium leading-[1.2] tracking-[-0.022em]">
          Both weathers, one card.
        </h3>
        <p className="max-w-[270px] text-[12px] leading-[1.55] text-[var(--pg-muted)]">
          Click anywhere to flip the lights. The whole room changes — card, paper and all.
        </p>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export function Playground() {
  return (
    <div className="relative">
      <div aria-hidden="true" className="pg-dots pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pg-glow pointer-events-none absolute inset-x-0 top-0 h-[680px]" />

      <div className="relative mx-auto w-full max-w-[1180px] px-5 pb-8 pt-6 sm:px-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="group flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-[9px] bg-[var(--pg-ink)] text-[var(--pg-paper)] shadow-[0_1px_1px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.2)]">
                <span className="text-[13px] font-medium leading-none">a</span>
              </span>
              <span className="text-[13px] font-medium tracking-[-0.02em]">act.design</span>
            </Link>
            <span className="h-3.5 w-px bg-[var(--pg-line)]" />
            <span className="font-mono text-[8.5px] uppercase tracking-[0.22em] text-[var(--pg-muted)]">
              Playground
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-2 font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--pg-faint)] sm:flex">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--pg-accent)] opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-[var(--pg-accent)]" />
              </span>
              7 live studies
            </span>
            <Link
              href="/components"
              className="group flex h-8 items-center gap-1.5 rounded-full border border-[var(--pg-line-strong)] px-3 text-[10.5px] font-medium text-[var(--pg-muted)] transition-colors hover:text-[var(--pg-ink)]"
            >
              Library
              <ArrowUpRight
                className="size-3 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px"
                strokeWidth={1.8}
              />
            </Link>
          </div>
        </header>

        <main>
          <header className="mt-20 sm:mt-28 lg:mt-36">
            <div className="flex items-end justify-between gap-12">
              <div className="max-w-[820px]">
                <div className="flex items-center gap-2.5 font-mono text-[8.5px] uppercase tracking-[0.24em] text-[var(--pg-muted)]">
                  <span className="h-px w-7 bg-[var(--pg-line-strong)]" />
                  Vol. 01 · Studies in feel
                </div>
                <h1 className="mt-6 text-[clamp(3rem,7.5vw,5.6rem)] font-medium leading-[0.94] tracking-[-0.055em]">
                  <span className="block">A playground</span>
                  <span className="block">
                    for{" "}
                    <span className="font-serif font-normal italic tracking-[-0.02em] text-[var(--pg-accent)]">
                      feel
                      <span className="text-[var(--pg-ink)]">.</span>
                    </span>
                  </span>
                </h1>
                <p className="mt-7 max-w-[460px] text-[13px] leading-[1.7] text-[var(--pg-muted)] sm:text-[14px]">
                  Seven small studies in weight, depth and light. Each tile is live — built to be
                  hovered, pressed, typed into and turned over.
                </p>
              </div>

              <aside className="hidden w-[224px] shrink-0 flex-col gap-3 border-l border-[var(--pg-line)] pb-1.5 pl-5 lg:flex">
                <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[var(--pg-faint)]">
                  Field notes
                </span>
                <p className="text-[11px] leading-[1.7] text-[var(--pg-muted)]">
                  Hover the surfaces. Press the button. Type in the dark. Then flip the lights.
                </p>
                <span className="mt-1 inline-flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--pg-faint)]">
                  <span className="h-px w-5 bg-[var(--pg-line-strong)]" />
                  everything is live
                </span>
              </aside>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-2.5 gap-y-3 sm:mt-14 sm:gap-x-3">
              <LooseTag rotate={-2.4} dot>
                made of paper
              </LooseTag>
              <LooseTag rotate={1.2} className="relative top-[3px]">
                spring 90 / 14
              </LooseTag>
              <LooseTag rotate={-1.1} className="relative -top-[2px]">
                inset + cast
              </LooseTag>
              <LooseTag rotate={2.1} dot className="relative top-[2px]">
                one blue accent
              </LooseTag>
            </div>
          </header>

          <section className="mt-24 sm:mt-32" aria-labelledby="studies">
            <div className="border-b border-[var(--pg-line)] pb-7">
              <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.24em] text-[var(--pg-muted)]">
                    The studies · 01 — 07
                  </span>
                  <h2
                    id="studies"
                    className="mt-6 font-serif text-[clamp(2.7rem,5.2vw,4.3rem)] italic leading-[0.9] tracking-[-0.035em]"
                  >
                    weight, depth <span className="text-[var(--pg-accent)]">&amp;</span> light.
                  </h2>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-4 pb-1 sm:items-end">
                  <LooseTag rotate={2.4} dot>
                    seven live pieces
                  </LooseTag>
                  <p className="max-w-[230px] text-[11px] leading-[1.6] text-[var(--pg-muted)] sm:text-right">
                    Hover, press, type and flip.
                    <br className="hidden sm:block" /> Nothing here is a screenshot.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:auto-rows-[260px] lg:grid-cols-4">
              <SurfaceCard />
              <PressureCard />
              <FocusCard />
              <LayersCard />
              <MotionCard />
              <TypeCard />
              <ThemeCard />
            </div>
          </section>
        </main>

        <footer className="mt-24 border-t border-[var(--pg-line)] pt-10 sm:mt-28">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="font-mono text-[8px] uppercase tracking-[0.24em] text-[var(--pg-faint)]">
                A parting note
              </span>
              <p className="mt-5 max-w-[660px] text-[clamp(1.45rem,2.7vw,2.1rem)] font-medium leading-[1.14] tracking-[-0.04em]">
                Nothing leaves the playground until it{" "}
                <span className="font-serif font-normal italic text-[var(--pg-accent)]">
                  feels right
                </span>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <LooseTag rotate={-2.2} dot>
                kept loose
              </LooseTag>
              <LooseTag rotate={1.8}>vol. 01</LooseTag>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-[var(--pg-line)] py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-[var(--pg-faint)]">
              Playground · MMXXVI
            </p>
            <p className="text-[10.5px] text-[var(--pg-muted)]">
              Built with Roobert, Instrument Serif and Motion.
            </p>
          </div>
        </footer>
      </div>

      <CursorLight />
    </div>
  );
}
