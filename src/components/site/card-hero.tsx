"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { registry } from "@/registry/meta";
import { Chip } from "./fx";
import { HeroBoard } from "./hero-board";
import "./impact-hero.css";

/*
 * The landing hero: a headline, the two keys, and under them one big card where
 * four real components are wired into an orb and drive it live.
 */

const latest = registry.filter((r) => r.isNew).at(-1);
const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease },
});

export function CardHero() {
  return (
    <section className="relative pt-16">
      {/* A soft light behind the headline */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] bg-[radial-gradient(50%_60%_at_50%_0%,rgb(59_130_246/0.12),transparent_70%)]" />

      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col items-center px-6 pt-16 text-center sm:pt-24">
        {latest && (
          <motion.div {...rise(0)}>
            <Chip
              href={`/components/${latest.slug}`}
              label="New"
              count={
                <span className="inline-flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200">
                  {latest.name} <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              }
            />
          </motion.div>
        )}
        <motion.h1
          {...rise(0.08)}
          className="mt-8 max-w-4xl text-[clamp(2.75rem,6.5vw,5.5rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-neutral-950 dark:text-neutral-50"
        >
          Components that <span className="text-blue-600 dark:text-blue-500">feel real.</span>
        </motion.h1>
        <motion.p {...rise(0.16)} className="mt-6 max-w-xl text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400">
          Hand-built React components and blocks with weight, springs and detents. Copy the source, keep the feel.
        </motion.p>
        <motion.div {...rise(0.24)} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/components" className="btn-orb group">
            Browse components <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link href="/blocks" className="btn-glass">
            See the blocks
          </Link>
        </motion.div>
      </div>

      {/* The board: everything on it is live, go on and turn the dial */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.35, ease }}
        className="mx-auto mt-16 max-w-[1400px] px-4 sm:mt-20 sm:px-6"
      >
        <HeroBoard />
        <p className="mt-4 text-center text-[13px] text-neutral-500">Everything on the board is live. Turn the dial, slide the fader, pick a colour, hold the key.</p>
      </motion.div>
    </section>
  );
}
