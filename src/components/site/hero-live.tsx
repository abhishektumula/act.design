"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Typeset } from "@/components/ui/typeset";
import { NumberTicker } from "@/components/ui/number-ticker";
import { blocks, categories, registry } from "@/registry/meta";
import { Chip } from "./fx";
import { btnPrimary, btnSecondary } from "./styles";
import { HomeDrift } from "./home-drift";

const ease = [0.22, 1, 0.36, 1] as const;
/** Rises in once the headline has been set. */
const after = (on: boolean, delay = 0) => ({
  initial: { opacity: 0, y: 14, filter: "blur(8px)" },
  animate: on ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined,
  transition: { duration: 0.8, delay, ease },
});

const latest = registry.filter((r) => r.isNew).at(-1);

/** The library's size, counted up by Number Ticker once it is on screen. */
function Counts({ on }: { on: boolean }) {
  const ref = useRef<HTMLDListElement>(null);
  const seen = useInView(ref, { once: true });
  const go = on && seen;
  const stats: [string, number][] = [
    ["Components", registry.length],
    ["Blocks", blocks.length],
    ["Categories", categories.length],
  ];
  return (
    <dl ref={ref} className="flex items-center justify-center divide-x divide-neutral-950/10 dark:divide-neutral-50/10">
      {stats.map(([label, n]) => (
        <div key={label} className="flex flex-col items-center px-8 sm:px-10">
          <dd className="order-1">
            <NumberTicker value={go ? n : 0} className="text-3xl font-semibold tracking-[-0.03em] text-neutral-950 dark:text-neutral-50" />
          </dd>
          <dt className="order-2 mt-1 text-[13px] text-neutral-500">{label}</dt>
        </div>
      ))}
    </dl>
  );
}

/**
 * The landing hero, made of the library itself: Typeset sets the headline in front
 * of you, Number Ticker counts what is here, and Drift Canvas carries every live
 * component past underneath.
 */
export function HeroLive() {
  // The rest of the hero waits for the headline; a fallback timer keeps it from waiting forever.
  const [set, setSet] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSet(true), 6500);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="relative overflow-hidden pt-16">
      <div className="relative mx-auto flex max-w-[1400px] flex-col items-center px-6 pt-14 text-center sm:pt-20">
        {latest && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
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

        <div className="mt-10 flex min-h-[2.1em] justify-center text-[clamp(2.75rem,7vw,6rem)]">
          <Typeset
            as="h1"
            text={"React components\nyou can feel."}
            highlight="feel."
            highlightClassName="text-blue-600 dark:text-blue-500"
            delay={0.5}
            speed={42}
            onDone={() => setSet(true)}
            className="text-left leading-[1.02] font-semibold tracking-[-0.045em] text-neutral-950 dark:text-neutral-50"
          />
        </div>

        <motion.p {...after(set)} className="mt-10 max-w-xl text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400">
          Dials with detents, faders with travel, images that burn into view. Copy the source, keep the feel.
        </motion.p>

        <motion.div {...after(set, 0.08)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/components" className={`${btnPrimary} group h-11 rounded-lg px-5 text-[15px]`}>
            Browse components <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link href="/blocks" className={`${btnSecondary} h-11 rounded-lg px-5 text-[15px]`}>
            See the blocks
          </Link>
        </motion.div>

        <motion.div {...after(set, 0.16)} className="mt-14">
          <Counts on={set} />
        </motion.div>

        <motion.p {...after(set, 0.24)} className="mt-10 text-[13px] text-neutral-500">
          The headline is{" "}
          <Link href="/components/typeset" className="text-neutral-800 dark:text-neutral-200 underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4 hover:text-neutral-950 dark:hover:text-neutral-50">
            Typeset
          </Link>
          , the numbers are{" "}
          <Link href="/components/number-ticker" className="text-neutral-800 dark:text-neutral-200 underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4 hover:text-neutral-950 dark:hover:text-neutral-50">
            Number Ticker
          </Link>{" "}
          and the canvas below is{" "}
          <Link href="/components/drift-canvas" className="text-neutral-800 dark:text-neutral-200 underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4 hover:text-neutral-950 dark:hover:text-neutral-50">
            Drift Canvas
          </Link>
          . Everything on this page is the real thing.
        </motion.p>
      </div>

      {/* Every live component drifting past, fading at the edges. Grab it to move it. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={set ? { opacity: 1 } : undefined}
        transition={{ duration: 1.2, delay: 0.3, ease }}
        className="[mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_80%,transparent),linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] [mask-composite:intersect]"
      >
        <HomeDrift />
      </motion.div>
    </section>
  );
}
