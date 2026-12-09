"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * A glass capsule. A frosted pill with a lit top edge, a hairline rim and a small
 * contact shadow. Every few seconds a soft strip of colour passes through it, behind
 * the text, and the rim catches the same colours where the strip crosses it.
 *
 * The strip's position is one registered custom property (--badge-sweep) that both
 * layers read, so the band and the lit rim always move together. With reduced
 * motion the strip holds still near the trailing edge.
 */

export const badgePalettes = {
  spectrum: ["#ff5f6d", "#ffb347", "#f9f871", "#4ade80", "#22d3ee", "#6366f1", "#d946ef"],
  ember: ["#b45309", "#ea580c", "#f59e0b", "#fcd34d", "#e11d48"],
  sea: ["#0f766e", "#14b8a6", "#38bdf8", "#6366f1", "#a5f3fc"],
  moss: ["#3f6212", "#65a30d", "#a3e635", "#ca8a04", "#57534e"],
} as const;

export type BadgePalette = keyof typeof badgePalettes;

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "color"> & {
  children: ReactNode;
  /** A leading segment set in its own inner pill, e.g. "New" before a name. */
  label?: ReactNode;
  /** Pass the strip through the capsule. Default true. */
  sweep?: boolean;
  /** Colours of the strip, in order. A palette name or any CSS colours. */
  colors?: BadgePalette | readonly string[];
  /** Seconds between the starts of two passes; the strip crosses in about the first half. */
  duration?: number;
  /** Seconds before the first pass, to stagger badges that sit side by side. */
  delay?: number;
  size?: "sm" | "md" | "lg" | "xl";
};

const css = `
@property --badge-sweep { syntax: "<percentage>"; inherits: true; initial-value: -40%; }
:where(.act-badge) {
  position: relative; isolation: isolate; overflow: hidden;
  display: inline-flex; align-items: center; border-radius: 9999px; white-space: nowrap;
  font-weight: 500;
  color: light-dark(#262626, #f5f5f5);
  background: linear-gradient(light-dark(rgb(255 255 255 / .72), rgb(255 255 255 / .09)), light-dark(rgb(255 255 255 / .36), rgb(255 255 255 / .03)));
  -webkit-backdrop-filter: blur(12px) saturate(1.5); backdrop-filter: blur(12px) saturate(1.5);
  box-shadow:
    inset 0 1px 0 light-dark(rgb(255 255 255 / .95), rgb(255 255 255 / .14)),
    inset 0 0 0 1px light-dark(rgb(10 10 10 / .08), rgb(255 255 255 / .1)),
    0 1px 2px light-dark(rgb(10 10 10 / .06), rgb(0 0 0 / .4));
}
.act-badge[data-size="sm"] { gap: .25rem; font-size: 11px; line-height: 1rem; padding: .0625rem .5rem; }
.act-badge[data-size="md"] { gap: .375rem; font-size: 12px; line-height: 1rem; padding: .125rem .625rem; }
.act-badge[data-size="lg"] { gap: .5rem; font-size: 14px; line-height: 1.25rem; padding: .25rem .875rem; }
.act-badge[data-size="xl"] { gap: .625rem; font-size: 16px; line-height: 1.5rem; padding: .375rem 1.125rem; }
.act-badge[data-label][data-size="sm"] { padding: .125rem .5rem .125rem .125rem; }
.act-badge[data-label][data-size="md"] { padding: .125rem .625rem .125rem .125rem; }
.act-badge[data-label][data-size="lg"] { padding: .1875rem .875rem .1875rem .1875rem; }
.act-badge[data-label][data-size="xl"] { padding: .25rem 1.125rem .25rem .25rem; }
.act-badge-label {
  border-radius: 9999px; padding: .17em .67em;
  color: light-dark(#0a0a0a, #fafafa);
  background: light-dark(rgb(10 10 10 / .06), rgb(255 255 255 / .08));
  box-shadow: inset 0 0 0 1px light-dark(rgb(10 10 10 / .04), rgb(255 255 255 / .05));
}
.act-badge-rest { color: light-dark(#525252, #a3a3a3); }
.act-badge[data-sweep] {
  animation: act-badge-sweep var(--badge-duration, 4.2s) cubic-bezier(.45, 0, .25, 1) var(--badge-delay, 0s) infinite both;
}
.act-badge[data-sweep]::before {
  content: ""; position: absolute; z-index: -1; pointer-events: none;
  top: -60%; bottom: -60%; left: var(--badge-sweep); width: 3.6em;
  translate: -50% 0; rotate: 20deg;
  background: linear-gradient(90deg, transparent, var(--badge-colors), transparent);
  filter: blur(.42em); opacity: light-dark(.5, .42);
}
.act-badge[data-sweep]::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  border-radius: inherit; padding: 1px;
  background: var(--badge-rim);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: .9;
}
@keyframes act-badge-sweep { 0% { --badge-sweep: -40%; } 45%, 100% { --badge-sweep: 140%; } }
@media (prefers-reduced-motion: reduce) {
  .act-badge[data-sweep] { animation: none; --badge-sweep: 72%; }
}
`;

/** The rim's gradient: the colours spread over a window centred on the strip. */
function rim(colors: readonly string[]) {
  const span = 32; // % of the badge the lit stretch of rim covers
  const stops = colors.map((c, i) => {
    const at = -span / 2 + (span * i) / Math.max(colors.length - 1, 1);
    return `${c} calc(var(--badge-sweep) ${at < 0 ? "-" : "+"} ${Math.abs(at).toFixed(1)}%)`;
  });
  return `linear-gradient(110deg, transparent calc(var(--badge-sweep) - ${span / 2 + 10}%), ${stops.join(", ")}, transparent calc(var(--badge-sweep) + ${span / 2 + 10}%))`;
}

export function Badge({
  children,
  label,
  sweep = true,
  colors = "spectrum",
  duration = 4.2,
  delay = 0,
  size = "md",
  className,
  style,
  ...props
}: BadgeProps) {
  const list = typeof colors === "string" ? badgePalettes[colors] : colors;
  const vars = sweep
    ? ({
        "--badge-colors": list.join(", "),
        "--badge-rim": rim(list),
        "--badge-duration": `${duration}s`,
        "--badge-delay": `${delay}s`,
      } as CSSProperties)
    : undefined;

  return (
    <span
      data-slot="badge"
      data-size={size}
      data-sweep={sweep || undefined}
      data-label={label ? "" : undefined}
      className={cn("act-badge", className)}
      style={{ ...vars, ...style }}
      {...props}
    >
      <style href="act-badge" precedence="default">
        {css}
      </style>
      {label ? (
        <>
          <span className="act-badge-label">{label}</span>
          <span className="act-badge-rest">{children}</span>
        </>
      ) : (
        children
      )}
    </span>
  );
}

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Badge>New</Badge>
        <Badge colors="ember" delay={0.6}>Beta</Badge>
        <Badge sweep={false}>Controls</Badge>
      </div>
      <Badge label="New" delay={1.2}>
        Dial Gallery →
      </Badge>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {(["sm", "md", "lg", "xl"] as const).map((size, i) => (
          <Badge key={size} size={size} delay={i * 0.3}>
            {size}
          </Badge>
        ))}
      </div>
    </div>
  );
}
