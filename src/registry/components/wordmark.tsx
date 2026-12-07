"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * An icon and a word, set as one lockup: a product name, a section mark, a logo.
 * The icon is sized from the type (in em), so the pair scales together from a
 * nav item to a poster. The icon takes the accent; the word takes the text colour.
 *
 * Five icons come drawn in, each with a small motion of its own (a click with
 * flashing rays, a twinkling spark, a flickering bolt, an orbiting moon, a sound
 * wave) that plays on hover, on a loop, or not at all. Any other icon works too:
 * pass a node and it is sized and tinted the same way.
 *
 * A plate puts the lockup on a rounded tile: `solid` is a deep tile tinted by the
 * accent, `soft` a light wash of it.
 */

export type WordmarkIcon = "click" | "spark" | "bolt" | "orbit" | "wave";

export type WordmarkProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The word. */
  text: string;
  /** A drawn icon by name, or any node (an SVG, an image). */
  icon?: WordmarkIcon | ReactNode;
  /** Font size of the word, in px. Everything else scales from it. */
  size?: number;
  /** Font weight of the word. */
  weight?: number;
  /** Letter spacing, in em. */
  tracking?: number;
  /** Any CSS font-family. Inherits by default. */
  font?: string;
  /** The icon's colour, and the plate's tint. Any CSS colour. */
  accent?: string;
  /** Icon size relative to the type, in em. */
  iconScale?: number;
  /** Space between icon and word, in em. */
  gap?: number;
  /** Put the lockup on a tile. */
  plate?: "none" | "soft" | "solid";
  /** When the drawn icons move. */
  animate?: "hover" | "loop" | "none";
};

const css = `
.act-wm {
  display: inline-flex; align-items: center; line-height: 1; white-space: nowrap;
  font-size: var(--wm-size); font-weight: var(--wm-weight); letter-spacing: var(--wm-tracking);
  font-family: var(--wm-font, inherit);
}
.act-wm-icon { display: inline-grid; place-items: center; flex-shrink: 0; color: var(--wm-accent); width: var(--wm-icon); height: var(--wm-icon); }
.act-wm-icon > svg, .act-wm-icon > img { width: 100%; height: 100%; display: block; overflow: visible; }
.act-wm-text { padding-bottom: .06em; }

.act-wm[data-plate="solid"] {
  padding: .2em .45em .2em .38em; border-radius: .3em;
  color: #f8fafc;
  background: linear-gradient(color-mix(in oklab, var(--wm-accent) 16%, #0d1119), color-mix(in oklab, var(--wm-accent) 9%, #090c12));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .07), inset 0 0 0 1px rgb(255 255 255 / .05), 0 .12em .4em -.1em rgb(0 0 0 / .35);
}
.act-wm[data-plate="soft"] {
  padding: .2em .45em .2em .38em; border-radius: .3em;
  background: color-mix(in oklab, var(--wm-accent) 9%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--wm-accent) 18%, transparent);
}

.act-wm svg * { transform-box: view-box; }

/* click: the pointer taps, the rays flash out */
.act-wm-rays line { transform-origin: 8px 8.5px; }
.act-wm-cursor { transform-origin: 8px 7.5px; }
.act-wm:is([data-animate="loop"], [data-animate="hover"]:hover) .act-wm-cursor { animation: act-wm-tap 1.6s cubic-bezier(.3, 0, .2, 1) infinite; }
.act-wm:is([data-animate="loop"], [data-animate="hover"]:hover) .act-wm-rays line { animation: act-wm-ray 1.6s cubic-bezier(.3, 0, .2, 1) infinite; }
.act-wm-rays line:nth-child(2) { animation-delay: .04s !important; }
.act-wm-rays line:nth-child(3) { animation-delay: .08s !important; }
.act-wm-rays line:nth-child(4) { animation-delay: .12s !important; }
.act-wm-rays line:nth-child(5) { animation-delay: .02s !important; }
@keyframes act-wm-tap { 0%, 100% { transform: none; } 12% { transform: translate(-1px, -1px) scale(.88); } 26% { transform: none; } }
@keyframes act-wm-ray { 0%, 12% { transform: scale(.55); opacity: .2; } 30% { transform: scale(1.12); opacity: 1; } 55%, 100% { transform: none; opacity: 1; } }

/* spark: the star turns and swells, the small one twinkles */
.act-wm-star { transform-origin: 11px 13px; }
.act-wm-twinkle { transform-origin: 19.5px 4.5px; }
.act-wm:is([data-animate="loop"], [data-animate="hover"]:hover) .act-wm-star { animation: act-wm-star 2.4s cubic-bezier(.45, 0, .25, 1) infinite; }
.act-wm:is([data-animate="loop"], [data-animate="hover"]:hover) .act-wm-twinkle { animation: act-wm-twinkle 2.4s ease-in-out infinite; }
@keyframes act-wm-star { 0%, 100% { transform: none; } 50% { transform: rotate(90deg) scale(.82); } }
@keyframes act-wm-twinkle { 0%, 100% { transform: scale(1); opacity: 1; } 25% { transform: scale(.2); opacity: .2; } 50% { transform: scale(1.25); opacity: 1; } }

/* bolt: a flicker, like a tube catching */
.act-wm:is([data-animate="loop"], [data-animate="hover"]:hover) .act-wm-bolt { animation: act-wm-flicker 2s steps(1, end) infinite; }
@keyframes act-wm-flicker { 0%, 100% { opacity: 1; } 8% { opacity: .25; } 12% { opacity: 1; } 16% { opacity: .4; } 20% { opacity: 1; } 60% { opacity: 1; } 63% { opacity: .5; } 66% { opacity: 1; } }

/* orbit: the moon goes round */
.act-wm-moon { transform-origin: 12px 12px; }
.act-wm:is([data-animate="loop"], [data-animate="hover"]:hover) .act-wm-moon { animation: act-wm-orbit 2.8s linear infinite; }
@keyframes act-wm-orbit { to { transform: rotate(360deg); } }

/* wave: the bars play */
.act-wm-bars rect { transform-origin: 50% 12px; }
.act-wm:is([data-animate="loop"], [data-animate="hover"]:hover) .act-wm-bars rect { animation: act-wm-bar 1.1s ease-in-out infinite; }
.act-wm-bars rect:nth-child(2) { animation-delay: -.2s !important; }
.act-wm-bars rect:nth-child(3) { animation-delay: -.45s !important; }
.act-wm-bars rect:nth-child(4) { animation-delay: -.7s !important; }
.act-wm-bars rect:nth-child(5) { animation-delay: -.9s !important; }
@keyframes act-wm-bar { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(.4); } }

@media (prefers-reduced-motion: reduce) {
  .act-wm * { animation: none !important; }
}
`;

const fill = "color-mix(in oklab, currentColor 38%, transparent)";

const ICONS: Record<WordmarkIcon, ReactNode> = {
  click: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <g className="act-wm-rays">
        <line x1="8" y1="1.6" x2="8" y2="4" />
        <line x1="2.9" y1="3.4" x2="4.6" y2="5.1" />
        <line x1="1.3" y1="8.5" x2="3.7" y2="8.5" />
        <line x1="3" y1="13.6" x2="4.7" y2="11.9" />
        <line x1="13" y1="3.5" x2="11.4" y2="5.1" />
      </g>
      <path className="act-wm-cursor" d="M8.2 7.4 20.6 12.1 14.9 14 13 19.8Z" fill={fill} />
    </svg>
  ),
  spark: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path className="act-wm-star" d="M11 3.5c.6 5.3 3.7 8.4 9 9-5.3.6-8.4 3.7-9 9-.6-5.3-3.7-8.4-9-9 5.3-.6 8.4-3.7 9-9Z" />
      <path className="act-wm-twinkle" d="M19.5 1.5c.25 1.7 1.3 2.75 3 3-1.7.25-2.75 1.3-3 3-.25-1.7-1.3-2.75-3-3 1.7-.25 2.75-1.3 3-3Z" opacity=".7" />
    </svg>
  ),
  bolt: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
      <path className="act-wm-bolt" d="M13.5 2 4.5 13.5H11L10 22l9.5-12H13L13.5 2Z" fill={fill} />
    </svg>
  ),
  orbit: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="9" opacity=".35" />
      <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
      <circle className="act-wm-moon" cx="12" cy="3" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  ),
  wave: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <g className="act-wm-bars">
        <rect x="0.5" y="8.5" width="3" height="7" rx="1.5" />
        <rect x="5.5" y="4.5" width="3" height="15" rx="1.5" />
        <rect x="10.5" y="1.5" width="3" height="21" rx="1.5" />
        <rect x="15.5" y="5.5" width="3" height="13" rx="1.5" />
        <rect x="20.5" y="9.5" width="3" height="5" rx="1.5" opacity=".6" />
      </g>
    </svg>
  ),
};

export const wordmarkIcons = Object.keys(ICONS) as WordmarkIcon[];

export function Wordmark({
  text,
  icon = "click",
  size = 64,
  weight = 600,
  tracking = -0.03,
  font,
  accent = "#3b82f6",
  iconScale = 0.95,
  gap = 0.28,
  plate = "none",
  animate = "hover",
  className,
  style,
  ...props
}: WordmarkProps) {
  const drawn = typeof icon === "string" && icon in ICONS ? ICONS[icon as WordmarkIcon] : icon;
  const vars = {
    "--wm-size": `${size}px`,
    "--wm-weight": weight,
    "--wm-tracking": `${tracking}em`,
    "--wm-font": font,
    "--wm-accent": accent,
    "--wm-icon": `${iconScale}em`,
    gap: `${gap}em`,
  } as CSSProperties;

  return (
    <span data-slot="wordmark" data-plate={plate} data-animate={animate} className={cn("act-wm", className)} style={{ ...vars, ...style }} {...props}>
      <style href="act-wordmark" precedence="default">
        {css}
      </style>
      {drawn && (
        <span aria-hidden className="act-wm-icon">
          {drawn}
        </span>
      )}
      <span className="act-wm-text">{text}</span>
    </span>
  );
}

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Wordmark text="interactions" plate="solid" size={56} />
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-neutral-900 dark:text-neutral-100">
        <Wordmark text="spark" icon="spark" accent="#e0913a" size={28} />
        <Wordmark text="volt" icon="bolt" accent="#d9a521" size={28} />
        <Wordmark text="orbit" icon="orbit" accent="#2f8f83" size={28} />
        <Wordmark text="tune" icon="wave" accent="#c4624a" size={28} plate="soft" />
      </div>
    </div>
  );
}
