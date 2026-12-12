"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { blocks, registry } from "@/registry/meta";
import { buttonVariants } from "@/components/ui/button";
import { Chip } from "./fx";

/*
 * The landing hero, kept plain: on the page colour, the newest component and the
 * count, a headline and the line under it set in the display face (Instrument
 * Sans), and the two keys (Button's gloss and glass tones), all centred. Dashed construction lines frame the hero on
 * the site container's edges: one just under the navbar, one where the hero gives way
 * to the next section, and the margins running top to bottom. Each part rises out of
 * a blur in turn.
 *
 * The inspector hero (hero.tsx) is parked, not deleted; page.tsx says how to bring it back.
 */

const latest = registry.filter((r) => r.isNew).at(-1);
const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease },
});

/** A dashed hairline: dashes drawn as a repeating gradient, so they stay crisp and evenly spaced. */
const dashX =
  "bg-[linear-gradient(to_right,var(--guide)_50%,transparent_0)] bg-[length:6px_1px] bg-repeat-x";
const dashY =
  "bg-[linear-gradient(to_bottom,var(--guide)_50%,transparent_0)] bg-[length:1px_6px] bg-repeat-y";

/**
 * Construction lines on the frame: verticals down its edges for the hero's full height,
 * horizontals along its top and foot across the full width, and a small square handle
 * where they cross. They grow out from the middle on load.
 */
function Guides() {
  const grow = (axis: "x" | "y", delay: number) => ({
    initial: axis === "x" ? { scaleX: 0 } : { scaleY: 0 },
    animate: axis === "x" ? { scaleX: 1 } : { scaleY: 1 },
    transition: { duration: 1.2, delay, ease },
  });
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 [--guide:var(--color-neutral-300)] dark:[--guide:var(--color-neutral-800)]"
    >
      <motion.span
        {...grow("y", 0.1)}
        className={`absolute -inset-y-[100vh] left-0 w-px ${dashY}`}
      />
      <motion.span
        {...grow("y", 0.1)}
        className={`absolute -inset-y-[100vh] right-0 w-px ${dashY}`}
      />
      <motion.span
        {...grow("x", 0.2)}
        className={`absolute -inset-x-[100vw] top-0 h-px ${dashX}`}
      />
      <motion.span
        {...grow("x", 0.2)}
        className={`absolute -inset-x-[100vw] bottom-0 h-px ${dashX}`}
      />
      {[
        "top-0 left-0",
        "top-0 left-full",
        "top-full left-0",
        "top-full left-full",
      ].map((at, i) => (
        <motion.span
          key={at}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.9 + i * 0.06, ease }}
          className={`absolute size-[7px] -translate-x-1/2 -translate-y-1/2 border border-neutral-400 bg-white dark:border-neutral-600 dark:bg-black ${at}`}
        />
      ))}
    </div>
  );
}

export function CentredHero() {
  return (
    <section className="relative overflow-hidden pt-[76px] pb-1">
      {/* The frame is the site's own container: its edges are the page's margins */}
      <div className="mx-auto max-w-[1400px] px-6">
        <div className="relative">
          <Guides />
          <div className="relative flex flex-col items-center px-5 py-24 text-center sm:px-10 sm:py-32">
            <motion.div
              {...rise(0)}
              className="flex flex-wrap items-center justify-center gap-2"
            >
              {latest && (
                <Chip
                  href={`/components/${latest.slug}`}
                  label="New"
                  count={
                    <span className="inline-flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200">
                      {latest.name}{" "}
                      <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  }
                />
              )}
              <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-neutral-500 ring-1 ring-neutral-950/[0.06] dark:text-neutral-400 dark:ring-neutral-50/[0.08]">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                {registry.length} components · {blocks.length} blocks
              </span>
            </motion.div>
            <motion.h1
              {...rise(0.08)}
              className="mt-8 max-w-4xl font-display text-[clamp(2.9rem,7vw,6rem)] leading-[1] font-semibold tracking-[-0.035em] text-balance text-neutral-950 dark:text-neutral-50"
            >
              Components that <span className="text-blue-600 dark:text-blue-500">feel real.</span>
            </motion.h1>
            <motion.p
              {...rise(0.16)}
              className="mt-6 max-w-xl font-display text-lg leading-8 text-pretty text-neutral-600 sm:text-xl sm:leading-9 dark:text-neutral-400"
            >
              Hand-built React components and blocks with weight, springs and
              detents. Copy the source, keep the feel.
            </motion.p>
            <motion.div
              {...rise(0.24)}
              className="mt-10 flex flex-wrap items-center justify-center gap-4"
            >
              <Link href="/components" className={buttonVariants({ tone: "gloss", size: "lg", className: "group" })}>
                Browse components{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/blocks" className={buttonVariants({ tone: "glass", size: "lg" })}>
                See the blocks
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
