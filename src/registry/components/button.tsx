"use client";

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, CornerDownLeft, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Two pill tones for the calls to action on a page.
 *
 *   glass  clear glass. Almost no fill: what sits behind shows through, bent at the
 *          rim like light through a lens (a live SVG refraction in Chromium, a soft
 *          blur and lift elsewhere), with a bright edge where the light enters, a faint
 *          red and blue split along the sides, a highlight across the top and a glint
 *          that crosses on hover.
 *   gloss  a lit lozenge in the accent (`accent`, any CSS colour, blue by default):
 *          glossy across its top half, deep underneath, a layered bevel, a soft glow
 *          outside and a light that sweeps across on hover.
 *
 * Pressing either sinks it a touch and presses the bevel in.
 */
const variants = cva(
  [
    "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full font-medium tracking-[-0.006em] whitespace-nowrap outline-none select-none",
    "transition-[background-color,box-shadow,transform,color,filter] duration-200 ease-out",
    "[&:is(:active,[data-pressed=true])]:translate-y-px [&:is(:active,[data-pressed=true])]:scale-[0.985] [&:is(:active,[data-pressed=true])]:duration-75",
    "[--btn-accent:var(--color-blue-600)]",
    "focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--btn-accent)_50%,transparent)] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black",
    "disabled:pointer-events-none disabled:opacity-45 disabled:saturate-50 [&_svg:not([data-refraction])]:size-4 [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      tone: {
        glass: [
          "text-neutral-900 dark:text-neutral-50 [text-shadow:0_1px_0_rgb(255_255_255/0.45)] dark:[text-shadow:0_1px_1px_rgb(0_0_0/0.45)]",
          // Nearly clear: a breath of white, more at the top where the light lands
          "bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.2),rgb(255_255_255/0.04))] dark:bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.09),rgb(255_255_255/0.01))]",
          "hover:bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.3),rgb(255_255_255/0.08))] dark:hover:bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.13),rgb(255_255_255/0.03))]",
          // Fallback refraction, overridden in Chromium by the SVG lens
          "backdrop-blur-[1.5px] backdrop-saturate-[1.8] backdrop-brightness-[1.06]",
          // Lit top-left edge, dim bottom-right edge, red/blue split on the sides, inner glow, outline, shadow
          "shadow-[inset_1px_1px_0_-0.5px_rgb(255_255_255/0.95),inset_-1px_-1px_0_-0.5px_rgb(255_255_255/0.4),inset_4px_0_6px_-4px_rgb(255_96_120/0.35),inset_-4px_0_6px_-4px_rgb(80_160_255/0.35),inset_0_-8px_14px_-10px_rgb(255_255_255/0.6),0_0_0_1px_rgb(0_0_0/0.08),0_2px_4px_rgb(0_0_0/0.06),0_14px_30px_-14px_rgb(0_0_0/0.3)]",
          "dark:shadow-[inset_1px_1px_0_-0.5px_rgb(255_255_255/0.45),inset_-1px_-1px_0_-0.5px_rgb(255_255_255/0.15),inset_4px_0_6px_-4px_rgb(255_96_120/0.3),inset_-4px_0_6px_-4px_rgb(80_160_255/0.3),inset_0_-8px_14px_-10px_rgb(255_255_255/0.2),0_0_0_1px_rgb(255_255_255/0.1),0_2px_4px_rgb(0_0_0/0.4),0_14px_30px_-14px_rgb(0_0_0/0.8)]",
          "[&:is(:active,[data-pressed=true])]:shadow-[inset_0_2px_6px_rgb(0_0_0/0.12),inset_4px_0_6px_-4px_rgb(255_96_120/0.3),inset_-4px_0_6px_-4px_rgb(80_160_255/0.3),0_0_0_1px_rgb(0_0_0/0.08)] dark:[&:is(:active,[data-pressed=true])]:shadow-[inset_0_2px_6px_rgb(0_0_0/0.5),inset_4px_0_6px_-4px_rgb(255_96_120/0.25),inset_-4px_0_6px_-4px_rgb(80_160_255/0.25),0_0_0_1px_rgb(255_255_255/0.08)]",
          // Highlight across the top, like light caught in the curve of the glass
          "before:pointer-events-none before:absolute before:inset-x-[10%] before:top-0 before:h-[55%] before:-z-10 before:rounded-[50%] before:bg-[radial-gradient(ellipse_at_50%_0%,rgb(255_255_255/0.75),transparent_70%)] dark:before:bg-[radial-gradient(ellipse_at_50%_0%,rgb(255_255_255/0.22),transparent_70%)]",
          // A glint that crosses on hover
          "after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:bg-[linear-gradient(110deg,transparent_32%,rgb(255_255_255/0.55)_46%,rgb(255_255_255/0.1)_52%,transparent_62%)] dark:after:bg-[linear-gradient(110deg,transparent_32%,rgb(255_255_255/0.2)_46%,transparent_60%)] after:-translate-x-[120%] after:transition-transform after:duration-900 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:translate-x-[120%]",
        ].join(" "),
        gloss: [
          "isolate overflow-hidden text-white [text-shadow:0_1px_1px_rgb(0_0_0/0.25)] duration-250",
          "bg-[image:radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.35),transparent_55%),linear-gradient(to_bottom,color-mix(in_oklab,var(--btn-accent)_75%,white),var(--btn-accent)_55%,color-mix(in_oklab,var(--btn-accent)_82%,black))]",
          "shadow-[inset_0_1px_0_rgb(255_255_255/0.55),inset_0_0_0_1px_rgb(255_255_255/0.14),inset_0_10px_18px_-10px_rgb(255_255_255/0.5),inset_0_-6px_12px_-4px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_50%,black)_55%,transparent),inset_0_-1px_0_rgb(0_0_0/0.25),inset_6px_0_12px_-10px_rgb(255_255_255/0.4),inset_-6px_0_12px_-10px_rgb(255_255_255/0.4),0_0_0_1px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_50%,black)_90%,transparent),0_1px_2px_rgb(0_0_0/0.3),0_8px_22px_-6px_color-mix(in_oklab,var(--btn-accent)_65%,transparent),0_18px_40px_-16px_color-mix(in_oklab,var(--btn-accent)_60%,transparent)]",
          "hover:brightness-106 hover:saturate-105",
          "hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.6),inset_0_0_0_1px_rgb(255_255_255/0.18),inset_0_10px_18px_-10px_rgb(255_255_255/0.55),inset_0_-6px_12px_-4px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_50%,black)_50%,transparent),inset_0_-1px_0_rgb(0_0_0/0.25),inset_6px_0_12px_-10px_rgb(255_255_255/0.45),inset_-6px_0_12px_-10px_rgb(255_255_255/0.45),0_0_0_1px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_50%,black)_90%,transparent),0_1px_2px_rgb(0_0_0/0.3),0_10px_28px_-6px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_85%,white)_80%,transparent),0_24px_56px_-18px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_85%,white)_70%,transparent)]",
          "[&:is(:active,[data-pressed=true])]:shadow-[inset_0_2px_6px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_50%,black)_55%,transparent),inset_0_0_0_1px_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(255_255_255/0.15),0_0_0_1px_color-mix(in_oklab,color-mix(in_oklab,var(--btn-accent)_50%,black)_90%,transparent),0_4px_12px_-6px_color-mix(in_oklab,var(--btn-accent)_60%,transparent)]",
          // Reflected light over the whole top half, edge to edge, following the pill's curve
          "before:absolute before:inset-x-px before:top-px before:bottom-1/2 before:-z-10 before:rounded-[9999px_9999px_0.75rem_0.75rem/9999px_9999px_0.4rem_0.4rem] before:bg-linear-to-b before:from-white/30 before:via-white/8 before:via-70% before:to-white/0",
          // A light that sweeps across on hover
          "after:absolute after:inset-0 after:-z-10 after:bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.35)_50%,transparent_65%)] after:-translate-x-[120%] after:transition-transform after:duration-800 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:translate-x-[120%]",
        ].join(" "),
      },
      size: {
        sm: "h-8 px-3.5 text-[13px]",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-6 text-[15px]",
      },
    },
    defaultVariants: { tone: "glass", size: "md" },
  },
);

/** The button's classes, for putting its look on a link or any other element. */
export const buttonVariants = (props?: Parameters<typeof variants>[0]) => cn(variants(props));

/** The small printed key shown inside a button, e.g. ⏎ or K. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "-mr-1 inline-grid h-5 min-w-5 place-items-center rounded-[6px] bg-current/10 px-1 font-sans text-[11px] leading-none font-medium opacity-85 [text-shadow:none] shadow-[inset_0_1px_1.5px_rgb(0_0_0/0.14),0_1px_0_rgb(255_255_255/0.1)] [&_svg]:size-3",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

/**
 * A displacement map for a pill of w × h: neutral grey in the middle, ramps at the rim,
 * so the backdrop bends only near the edge, the way a thick lens does.
 */
function lensMap(w: number, h: number) {
  const b = Math.min(h * 0.3, 14);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="x"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient><filter id="f"><feGaussianBlur stdDeviation="${(b * 0.55).toFixed(1)}"/></filter></defs><rect width="${w}" height="${h}" fill="url(#x)"/><rect width="${w}" height="${h}" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="${b}" y="${b}" width="${Math.max(w - 2 * b, 1)}" height="${Math.max(h - 2 * b, 1)}" rx="${Math.max(h / 2 - b, 0)}" fill="#808080" filter="url(#f)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** The lens itself: the map bends red, green and blue by slightly different amounts, so edges split into colour. */
function Refraction({ id, w, h }: { id: string; w: number; h: number }) {
  const s = -Math.min(h * 0.55, 26);
  const channel = (scale: number, keep: string, name: string) => (
    <>
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="B" result={`${name}d`} />
      <feColorMatrix in={`${name}d`} type="matrix" values={keep} result={name} />
    </>
  );
  return (
    <svg data-refraction aria-hidden width="0" height="0" style={{ position: "absolute", width: 0, height: 0 }}>
      <filter id={id} x="0" y="0" width={w} height={h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={lensMap(w, h)} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="map" />
        {channel(s, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "r")}
        {channel(s * 1.08, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "g")}
        {channel(s * 1.16, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", "b")}
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" result="rgb" />
        <feColorMatrix in="rgb" type="saturate" values="1.6" result="sat" />
        <feComponentTransfer in="sat">
          <feFuncR type="linear" slope="1.05" />
          <feFuncG type="linear" slope="1.05" />
          <feFuncB type="linear" slope="1.05" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

/**
 * A pill call to action: clear `glass` (the default) or a lit `gloss` in your accent.
 * Give it a `hotkey` and that key on the keyboard clicks it too; the key is printed inside the button so people can find it.
 */
export function Button({
  tone,
  size,
  accent,
  hotkey,
  kbd,
  refract = true,
  className,
  style,
  children,
  ...props
}: VariantProps<typeof variants> &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    /** The colour of the gloss tone, any CSS colour. Defaults to Tailwind blue. */
    accent?: string;
    /** A KeyboardEvent.key, e.g. "Enter" or "k". */
    hotkey?: string;
    /** What to print for the hotkey. Defaults to the key itself. */
    kbd?: ReactNode;
    /** Glass only: bend the backdrop at the rim with a live SVG lens (Chromium; elsewhere a soft blur). Default true. */
    refract?: boolean;
  }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pressed, setPressed] = useState(false);
  const lensId = `lens${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const lens = (tone ?? "glass") === "glass" && refract;

  // Only Chromium draws SVG filters as a backdrop; it is also the only engine with userAgentData.
  useEffect(() => {
    const el = ref.current;
    if (!lens || !el || !("userAgentData" in navigator)) return setBox(null);
    const measure = () => setBox({ w: Math.round(el.offsetWidth), h: Math.round(el.offsetHeight) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [lens]);

  useEffect(() => {
    if (!hotkey) return;
    const matches = (e: KeyboardEvent) =>
      e.key.toLowerCase() === hotkey.toLowerCase() &&
      !e.metaKey &&
      !e.ctrlKey &&
      !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (e.target as HTMLElement)?.isContentEditable);
    const down = (e: KeyboardEvent) => {
      if (!matches(e) || e.repeat || ref.current?.disabled) return;
      // A focused button handles its own Enter and Space.
      if (document.activeElement instanceof HTMLButtonElement && (e.key === "Enter" || e.key === " ")) return;
      e.preventDefault();
      setPressed(true);
    };
    const up = (e: KeyboardEvent) => {
      if (!matches(e)) return;
      setPressed((was) => {
        if (was) queueMicrotask(() => ref.current?.click());
        return false;
      });
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [hotkey]);

  const printed = kbd ?? (hotkey === "Enter" ? <CornerDownLeft /> : hotkey?.toUpperCase());
  const refracting = lens && box && box.w > 0 && box.h > 0;

  return (
    <button
      ref={ref}
      data-slot="button"
      data-pressed={pressed}
      className={buttonVariants({ tone, size, className })}
      style={{
        ...(accent ? ({ "--btn-accent": accent } as CSSProperties) : null),
        ...(refracting ? { backdropFilter: `url(#${lensId})`, WebkitBackdropFilter: `url(#${lensId})` } : null),
        ...style,
      }}
      {...props}
    >
      {refracting && <Refraction id={lensId} w={box.w} h={box.h} />}
      {children}
      {hotkey && <Kbd>{printed}</Kbd>}
    </button>
  );
}

/** Something for the glass to bend: a graph-paper grid, whose straight lines show where the rim bends them. */
function Backdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative grid h-64 w-full max-w-lg place-items-center overflow-hidden rounded-2xl bg-[#efe7da] [--line:#2a120830] [--major:#2a120866] dark:bg-[#1b1916] dark:[--line:#ffffff1f] dark:[--major:#ffffff4d]">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(var(--major)_1px,transparent_1px),linear-gradient(90deg,var(--major)_1px,transparent_1px),linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:64px_64px,64px_64px,16px_16px,16px_16px] bg-center" />
      <div className="relative">{children}</div>
    </div>
  );
}

type State = "idle" | "busy" | "done";

export default function Demo() {
  const [state, setState] = useState<State>("idle");
  const deploy = () => {
    if (state !== "idle") return;
    setState("busy");
    setTimeout(() => setState("done"), 1400);
    setTimeout(() => setState("idle"), 3200);
  };

  const label = {
    idle: { icon: null, text: "Deploy" },
    busy: { icon: <LoaderCircle className="animate-spin" />, text: "Deploying" },
    done: { icon: <Check />, text: "Deployed" },
  }[state];

  return (
    <Backdrop>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button tone="gloss" size="lg" hotkey="Enter" onClick={deploy} className="min-w-40">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={state}
              initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
              transition={{ duration: 0.18 }}
              className="flex items-center gap-2"
            >
              {label.icon}
              {label.text}
            </motion.span>
          </AnimatePresence>
        </Button>
        <Button size="lg">
          Read the docs <ArrowRight />
        </Button>
      </div>
    </Backdrop>
  );
}
