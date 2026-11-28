"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { blocks, getItem, registry } from "@/registry/meta";
import { btnPrimary, btnSecondary } from "../styles";
import { Specimen, specimens } from "./specimens";

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease },
});

const WORDS = ["alive", "tactile", "physical", "finished"];

/** The last word of the headline, trading places every couple of seconds. Every word is laid out at once so the line never jumps. */
function RotatingWord() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2400);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <span className="ld-word text-blue-600 dark:text-blue-500">
      <span className="sr-only">{WORDS[0]}.</span>
      {WORDS.map((w, n) => (
        <motion.span
          key={w}
          aria-hidden
          initial={false}
          animate={n === i ? { opacity: 1, y: "0em", filter: "blur(0px)" } : { opacity: 0, y: n === (i + WORDS.length - 1) % WORDS.length ? "-0.35em" : "0.35em", filter: "blur(10px)" }}
          transition={{ duration: 0.6, ease }}
          className="text-left"
        >
          {w}.
        </motion.span>
      ))}
    </span>
  );
}

/** One tile on the wall: the drawing, then its name. */
function Tile({ slug }: { slug: string }) {
  const item = getItem(slug);
  return (
    <div className="pb-5">
      <Link
        href={`/components/${slug}`}
        tabIndex={-1}
        className="block overflow-hidden rounded-2xl bg-white dark:bg-neutral-950 ring-1 ring-neutral-950/[0.08] dark:ring-neutral-50/[0.08] shadow-[0_20px_40px_-24px_rgb(0_0_0/0.35)] transition-[box-shadow] hover:ring-blue-600/40 dark:hover:ring-blue-500/40"
      >
        <Specimen slug={slug} className="h-44" />
        <span className="flex items-center justify-between border-t border-neutral-950/[0.06] dark:border-neutral-50/[0.06] px-4 py-3">
          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{item?.name}</span>
          <span className="text-xs text-neutral-500">{item?.category}</span>
        </span>
      </Link>
    </div>
  );
}

const slugs = Object.keys(specimens);
const COLS = 5;
const columns = Array.from({ length: COLS }, (_, c) => slugs.filter((_, i) => i % COLS === c));

/** Every drawn component on a tilted plane, columns gliding past in opposite directions. */
function Wall() {
  return (
    <div aria-hidden className="ld-wall relative h-[560px] overflow-hidden sm:h-[680px]">
      <div className="ld-wall-plane absolute top-1/2 left-1/2 grid h-[1500px] w-[1500px] -translate-x-1/2 -translate-y-1/2 grid-cols-5 gap-5 overflow-hidden">
        {columns.map((col, c) => (
          <div key={c} className="ld-col" data-dir={c % 2 ? "down" : "up"} style={{ animationDuration: `${44 + c * 6}s` }}>
            {[...col, ...col, ...col, ...col].map((slug, i) => (
              <Tile key={`${slug}-${i}`} slug={slug} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const latest = registry.filter((r) => r.isNew).at(-1);

export function LandingHero() {
  return (
    <section className="relative overflow-hidden">
      {/* Ground: a dot grid fading out from the top, with a soft blue light behind the headline */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--color-neutral-300)_1px,transparent_1px)] dark:bg-[radial-gradient(var(--color-neutral-800)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,#000_30%,transparent_80%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-blue-500/15 blur-[120px] dark:bg-blue-500/20"
      />

      <div className="relative mx-auto flex max-w-[1400px] flex-col items-center px-6 pt-20 text-center sm:pt-28">
        {latest && (
          <motion.div {...rise(0)}>
            <Link
              href={`/components/${latest.slug}`}
              className="group inline-flex items-center gap-2 rounded-full bg-white/70 dark:bg-neutral-950/70 py-1 pr-3 pl-1 text-[13px] text-neutral-700 dark:text-neutral-300 ring-1 ring-neutral-950/[0.08] dark:ring-neutral-50/[0.1] backdrop-blur transition-colors hover:ring-neutral-950/20 dark:hover:ring-neutral-50/20"
            >
              <span className="rounded-full bg-blue-600 dark:bg-blue-500 px-2 py-0.5 text-xs font-medium text-white">New</span>
              {latest.name} is out
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        )}

        <motion.h1
          {...rise(0.08)}
          className="mt-8 max-w-5xl text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.045em] text-neutral-950 dark:text-neutral-50 sm:text-7xl lg:text-[5.5rem]"
        >
          React components
          <br />
          that feel <RotatingWord />
        </motion.h1>

        <motion.p {...rise(0.18)} className="mt-7 max-w-2xl text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400">
          Dials with detents, sliders with travel, images that burn into view. {registry.length} animated components and {blocks.length} blocks built
          with Tailwind CSS and Motion. Copy the source and make it yours.
        </motion.p>

        <motion.div {...rise(0.26)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/components" className={`${btnPrimary} group h-11 rounded-full px-6 text-[15px]`}>
            Browse components <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link href="/blocks" className={`${btnSecondary} h-11 rounded-full px-6 text-[15px]`}>
            Explore blocks
          </Link>
        </motion.div>

        <motion.ul
          {...rise(0.34)}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-neutral-500"
        >
          {["React 19", "Tailwind CSS v4", "Motion", "TypeScript", "Dark mode", "Keyboard ready"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="size-1 rounded-full bg-neutral-400 dark:bg-neutral-600" />
              {t}
            </li>
          ))}
        </motion.ul>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.35, ease }}
        className="relative mt-6"
      >
        <Wall />
      </motion.div>
    </section>
  );
}
