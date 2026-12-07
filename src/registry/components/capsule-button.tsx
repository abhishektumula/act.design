"use client";

import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * A button in a glass capsule. A frosted pill with a lit top edge and a hairline rim;
 * now and then a soft strip of colour passes through it behind the label, and the rim
 * catches the same colours as the strip crosses it.
 *
 * It answers the hand: hover and the strip runs through at once, quicker, while the
 * capsule lifts a pixel and a trailing icon nudges forward; press and it sinks, the
 * bevel pressing in. The strip's position is one registered custom property
 * (--cb-sweep) read by both the band and the rim, so they always move together.
 * With reduced motion the strip holds still near the trailing edge.
 */

export const capsulePalettes = {
  spectrum: ["#ff5f6d", "#ffb347", "#f9f871", "#4ade80", "#22d3ee", "#6366f1", "#d946ef"],
  ember: ["#b45309", "#ea580c", "#f59e0b", "#fcd34d", "#e11d48"],
  sea: ["#0f766e", "#14b8a6", "#38bdf8", "#6366f1", "#a5f3fc"],
  moss: ["#3f6212", "#65a30d", "#a3e635", "#ca8a04", "#57534e"],
} as const;

export type CapsulePalette = keyof typeof capsulePalettes;

export type CapsuleButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  /** An icon before the label. */
  icon?: ReactNode;
  /** An icon after the label; it nudges forward on hover. */
  trailing?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  /** Colours of the strip, in order. A palette name or any CSS colours. */
  colors?: CapsulePalette | readonly string[];
  /** Let the strip pass on its own while the button rests. Default true. Hover always sends one through. */
  idle?: boolean;
  /** Seconds between resting passes. */
  duration?: number;
  /** Seconds before the first resting pass, to stagger neighbours. */
  delay?: number;
};

const css = `
@property --cb-sweep { syntax: "<percentage>"; inherits: true; initial-value: -40%; }
:where(.act-cbtn) {
  position: relative; isolation: isolate; overflow: hidden;
  display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 9999px; cursor: pointer; white-space: nowrap; user-select: none;
  font: inherit; font-weight: 500; letter-spacing: -.006em;
  -webkit-tap-highlight-color: transparent;
  color: light-dark(#171717, #fafafa);
  background: linear-gradient(light-dark(rgb(255 255 255 / .78), rgb(255 255 255 / .1)), light-dark(rgb(255 255 255 / .42), rgb(255 255 255 / .035)));
  -webkit-backdrop-filter: blur(14px) saturate(1.5); backdrop-filter: blur(14px) saturate(1.5);
  box-shadow:
    inset 0 1px 0 light-dark(rgb(255 255 255 / .95), rgb(255 255 255 / .16)),
    inset 0 -1px 0 light-dark(rgb(10 10 10 / .04), rgb(0 0 0 / .3)),
    inset 0 0 0 1px light-dark(rgb(10 10 10 / .08), rgb(255 255 255 / .1)),
    0 1px 2px light-dark(rgb(10 10 10 / .06), rgb(0 0 0 / .4)),
    0 8px 20px -10px light-dark(rgb(10 10 10 / .25), rgb(0 0 0 / .7));
  transition: translate .2s ease, scale .15s ease, box-shadow .2s ease, background .2s ease;
}
.act-cbtn[data-size="sm"] { height: 30px; padding: 0 12px; gap: 6px; font-size: 13px; }
.act-cbtn[data-size="md"] { height: 36px; padding: 0 16px; gap: 7px; font-size: 14px; }
.act-cbtn[data-size="lg"] { height: 44px; padding: 0 20px; gap: 8px; font-size: 15px; }
.act-cbtn[data-size="xl"] { height: 52px; padding: 0 26px; gap: 10px; font-size: 17px; }
.act-cbtn svg { width: 1.1em; height: 1.1em; flex-shrink: 0; }
.act-cbtn-trail { display: inline-flex; transition: translate .25s cubic-bezier(.3, 0, .2, 1); }

.act-cbtn::before {
  content: ""; position: absolute; z-index: -1; pointer-events: none;
  top: -60%; bottom: -60%; left: var(--cb-sweep); width: 3.6em;
  translate: -50% 0; rotate: 20deg;
  background: linear-gradient(90deg, transparent, var(--cb-colors), transparent);
  filter: blur(.42em); opacity: light-dark(.5, .42);
}
.act-cbtn::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  border-radius: inherit; padding: 1px;
  background: var(--cb-rim);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: .9;
}

.act-cbtn[data-idle] { animation: act-cbtn-idle var(--cb-duration, 5s) cubic-bezier(.45, 0, .25, 1) var(--cb-delay, 0s) infinite both; }
.act-cbtn:hover {
  animation: act-cbtn-pass .85s cubic-bezier(.3, 0, .2, 1) 1 both;
  translate: 0 -1px;
  background: linear-gradient(light-dark(rgb(255 255 255 / .9), rgb(255 255 255 / .14)), light-dark(rgb(255 255 255 / .5), rgb(255 255 255 / .05)));
  box-shadow:
    inset 0 1px 0 light-dark(#fff, rgb(255 255 255 / .2)),
    inset 0 -1px 0 light-dark(rgb(10 10 10 / .04), rgb(0 0 0 / .3)),
    inset 0 0 0 1px light-dark(rgb(10 10 10 / .1), rgb(255 255 255 / .14)),
    0 1px 2px light-dark(rgb(10 10 10 / .06), rgb(0 0 0 / .4)),
    0 12px 26px -12px light-dark(rgb(10 10 10 / .3), rgb(0 0 0 / .8));
}
.act-cbtn:hover .act-cbtn-trail { translate: 3px 0; }
.act-cbtn:active {
  translate: 0 0; scale: .97; transition-duration: .07s;
  box-shadow:
    inset 0 2px 5px light-dark(rgb(10 10 10 / .12), rgb(0 0 0 / .5)),
    inset 0 0 0 1px light-dark(rgb(10 10 10 / .1), rgb(255 255 255 / .1)),
    0 1px 1px light-dark(rgb(10 10 10 / .05), rgb(0 0 0 / .3));
}
.act-cbtn:focus-visible { outline: 2px solid color-mix(in oklab, var(--cb-accent) 65%, transparent); outline-offset: 2px; }
.act-cbtn:disabled { opacity: .5; pointer-events: none; animation: none; }

@keyframes act-cbtn-idle { 0% { --cb-sweep: -40%; } 40%, 100% { --cb-sweep: 140%; } }
@keyframes act-cbtn-pass { 0% { --cb-sweep: -40%; } 100% { --cb-sweep: 140%; } }
@media (prefers-reduced-motion: reduce) {
  .act-cbtn, .act-cbtn:hover { animation: none; --cb-sweep: 72%; transition: none; translate: none; }
  .act-cbtn:hover .act-cbtn-trail { translate: none; }
}
`;

/** The rim's gradient: the colours spread over a window centred on the strip. */
function rim(colors: readonly string[]) {
  const span = 32;
  const stops = colors.map((c, i) => {
    const at = -span / 2 + (span * i) / Math.max(colors.length - 1, 1);
    return `${c} calc(var(--cb-sweep) ${at < 0 ? "-" : "+"} ${Math.abs(at).toFixed(1)}%)`;
  });
  return `linear-gradient(110deg, transparent calc(var(--cb-sweep) - ${span / 2 + 10}%), ${stops.join(", ")}, transparent calc(var(--cb-sweep) + ${span / 2 + 10}%))`;
}

export function CapsuleButton({
  children,
  icon,
  trailing,
  size = "md",
  colors = "spectrum",
  idle = true,
  duration = 5,
  delay = 0,
  type = "button",
  className,
  style,
  ...props
}: CapsuleButtonProps) {
  const list = typeof colors === "string" ? capsulePalettes[colors] : colors;
  const vars = {
    "--cb-colors": list.join(", "),
    "--cb-rim": rim(list),
    "--cb-accent": list[Math.floor(list.length / 2)],
    "--cb-duration": `${duration}s`,
    "--cb-delay": `${delay}s`,
  } as CSSProperties;

  return (
    <button
      type={type}
      data-slot="capsule-button"
      data-size={size}
      data-idle={idle || undefined}
      className={cn("act-cbtn", className)}
      style={{ ...vars, ...style }}
      {...props}
    >
      <style href="act-capsule-button" precedence="default">
        {css}
      </style>
      {icon}
      {children}
      {trailing && <span className="act-cbtn-trail">{trailing}</span>}
    </button>
  );
}

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <CapsuleButton size="lg" trailing={<ArrowRight />}>
          Get started
        </CapsuleButton>
        <CapsuleButton size="lg" icon={<Sparkles />} colors="ember" delay={1.2}>
          Generate
        </CapsuleButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {(["sm", "md", "lg", "xl"] as const).map((size, i) => (
          <CapsuleButton key={size} size={size} colors="sea" delay={2 + i * 0.3}>
            {size}
          </CapsuleButton>
        ))}
      </div>
    </div>
  );
}
