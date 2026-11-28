import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Footer } from "@/components/site/footer";
import { LandingHero } from "@/components/site/landing/hero";
import { BlocksDrawing, Specimen } from "@/components/site/landing/specimens";
import { BlockThumb } from "@/components/site/block-frame";
import { PreviewTile } from "@/components/site/preview-tile";
import { CopyButton } from "@/components/site/kit/copy-button";
import { INSTALL } from "@/components/site/install-terminal";
import { btnPrimary, btnSecondary } from "@/components/site/styles";
import { blocks, categories, registry } from "@/registry/meta";
import "@/components/site/landing/landing.css";

const eyebrow = "text-[13px] font-medium text-blue-600 dark:text-blue-500";
const h2 = "mt-3 text-4xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-neutral-950 dark:text-neutral-50 sm:text-5xl";
const lede = "mt-4 max-w-xl text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400";
const more = `${btnSecondary} group h-10 rounded-full px-4 text-sm`;
const card = "rounded-2xl bg-white dark:bg-neutral-950 ring-1 ring-neutral-950/[0.08] dark:ring-neutral-50/[0.08]";

/** The drawing each category is shown with. */
const categoryArt: Record<string, string> = {
  Controls: "dial",
  Actions: "hold-to-confirm",
  Text: "layer-text",
  Motion: "card-stack",
  AI: "orb",
};

const categoryLine: Record<string, string> = {
  Controls: "Knobs, sliders and fields with weight and travel.",
  Actions: "Buttons and gestures that ask for intent.",
  Text: "Type that is set, selected and read in front of you.",
  Motion: "Decks, canvases and timelines that move on their own.",
  AI: "Orbs, composers and images that arrive by fire.",
};

/** The bento of live components: three columns, no holes. */
const featured: [string, string][] = [
  ["compare-slider", "lg:col-span-2 h-[480px]"],
  ["prune-reveal-animation", "lg:row-span-2 h-[560px] lg:h-auto"],
  ["dial", "h-[440px]"],
  ["card-stack", "h-[440px]"],
];

const steps = [
  {
    n: "01",
    title: "Pick a component",
    body: "Open any page, play with the live preview and tune its props until it feels right.",
  },
  {
    n: "02",
    title: "Install what it needs",
    body: "Each one runs on Motion and a few small helpers you probably already have.",
    code: INSTALL,
  },
  {
    n: "03",
    title: "Paste it and make it yours",
    body: "Drop the source into components/ui. It is your code now, so change anything.",
    code: 'import { Dial } from "@/components/ui/dial"',
  },
];

const faqs = [
  ["What do I need to use it?", "React, Tailwind CSS v4 and Motion. Every component is a single TypeScript file you copy into your project, so there is no package to install or keep updated."],
  ["Does it work with Next.js?", "Yes. The components are client components that work in the App Router, the Pages Router, Vite or any React 19 setup."],
  ["Are the components accessible?", "Every control has proper roles and labels and works from the keyboard: arrow keys step, Shift moves faster, Home and End jump. All the motion respects reduced-motion settings."],
  ["Can I change how they look?", "Yes. Colours, sizes and timing are props or Tailwind classes, and since the source is yours you can rewrite any part of it."],
  ["Do they support dark mode?", "Yes. Every component and block is designed for both light and dark themes."],
];

export default function Home() {
  return (
    <div className="ld">
      <main>
        <LandingHero />

        {/* Categories: one drawn card per kind of component */}
        <section className="mx-auto max-w-[1400px] px-6 py-24 sm:py-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className={eyebrow}>The library</p>
              <h2 className={h2}>Everything you need to make it move</h2>
              <p className={lede}>Five families of components, plus whole blocks built from them. Each one is drawn here doing the thing it does best.</p>
            </div>
            <Link href="/components" className={more}>
              All {registry.length} components <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const items = registry.filter((r) => r.category === cat);
              return (
                <Link key={cat} href={`/components#${cat.toLowerCase()}`} className={`${card} group overflow-hidden transition-shadow hover:ring-neutral-950/20 dark:hover:ring-neutral-50/20`}>
                  <Specimen slug={categoryArt[cat]} className="h-52" />
                  <div className="border-t border-neutral-950/[0.06] dark:border-neutral-50/[0.06] p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50">{cat}</h3>
                      <span className="text-sm text-neutral-500">{items.length}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{categoryLine[cat]}</p>
                    <p className="mt-4 truncate text-[13px] text-neutral-500">{items.map((i) => i.name).join(" · ")}</p>
                  </div>
                </Link>
              );
            })}
            <Link href="/blocks" className={`${card} group overflow-hidden transition-shadow hover:ring-neutral-950/20 dark:hover:ring-neutral-50/20`}>
              <div className="ld-spec h-52">
                <BlocksDrawing />
              </div>
              <div className="border-t border-neutral-950/[0.06] dark:border-neutral-50/[0.06] p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50">Blocks</h3>
                  <span className="text-sm text-neutral-500">{blocks.length}</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-neutral-600 dark:text-neutral-400">Heroes, bentos, pricing and more, assembled from the parts.</p>
                <p className="mt-4 truncate text-[13px] text-neutral-500">{blocks.map((b) => b.name).join(" · ")}</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Featured: the real thing, live */}
        <section className="border-y border-neutral-950/[0.06] dark:border-neutral-50/[0.06] bg-neutral-50/70 dark:bg-neutral-950/70">
          <div className="mx-auto max-w-[1400px] px-6 py-24 sm:py-32">
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrow}>Live</p>
              <h2 className={h2}>Don&apos;t take our word for it. Touch them.</h2>
              <p className={`${lede} mx-auto`}>These aren&apos;t videos. Drag the divider, turn the dial, fling the cards.</p>
            </div>
            <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featured.map(([slug, className]) => (
                <PreviewTile key={slug} slug={slug} className={className} />
              ))}
            </div>
          </div>
        </section>

        {/* Blocks */}
        <section className="mx-auto max-w-[1400px] px-6 py-24 sm:py-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className={eyebrow}>Blocks</p>
              <h2 className={h2}>Whole sections, ready to ship</h2>
              <p className={lede}>Heroes, bentos, pricing and status pages built from the same parts. Responsive, themed and ready to paste.</p>
            </div>
            <Link href="/blocks" className={more}>
              All {blocks.length} blocks <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blocks.slice(0, 6).map((b) => (
              <Link key={b.slug} href={`/blocks/${b.slug}`} className="group">
                <div className="rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/70 p-1.5 ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06] transition-shadow group-hover:ring-neutral-950/20 dark:group-hover:ring-neutral-50/20">
                  <BlockThumb slug={b.slug} className="aspect-[16/10] rounded-xl ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06]" />
                </div>
                <div className="mt-4 flex items-center justify-between px-1">
                  <span className="font-medium text-neutral-950 dark:text-neutral-50">{b.name}</span>
                  <span className="text-sm text-neutral-500">{b.category}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Getting started */}
        <section className="mx-auto max-w-[1400px] px-6 pb-24 sm:pb-32">
          <div className="max-w-2xl">
            <p className={eyebrow}>Get started</p>
            <h2 className={h2}>From browsing to shipped in a minute</h2>
          </div>
          <ol className="mt-14 grid gap-4 lg:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className={`${card} flex flex-col p-6`}>
                <span className="font-mono text-sm text-blue-600 dark:text-blue-500">{s.n}</span>
                <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-neutral-600 dark:text-neutral-400">{s.body}</p>
                {s.code && (
                  <div className="mt-auto pt-6"><div className="flex items-center gap-2 rounded-lg bg-neutral-100 dark:bg-neutral-900 py-1.5 pr-1.5 pl-3 ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06]">
                    <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-neutral-700 dark:text-neutral-300">{s.code}</code>
                    <CopyButton value={s.code} size="sm" />
                  </div>
                  </div>
                )}
                {!s.code && (
                  <Link href="/components" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-neutral-50">
                    Open the library <ArrowRight className="size-4" />
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className="border-t border-neutral-950/[0.06] dark:border-neutral-50/[0.06]">
          <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-24 sm:py-32 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className={eyebrow}>FAQ</p>
              <h2 className={h2}>Questions, answered</h2>
              <p className={lede}>
                Anything else is covered in the{" "}
                <Link href="/setup" className="text-neutral-950 dark:text-neutral-50 underline decoration-neutral-300 dark:decoration-neutral-700 underline-offset-4">
                  setup guide
                </Link>
                .
              </p>
            </div>
            <div className="divide-y divide-neutral-950/[0.08] dark:divide-neutral-50/[0.08] border-y border-neutral-950/[0.08] dark:border-neutral-50/[0.08]">
              {faqs.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-medium text-neutral-950 dark:text-neutral-50 [&::-webkit-details-marker]:hidden">
                    {q}
                    <Plus className="size-4 shrink-0 text-neutral-500 transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="mt-3 max-w-2xl text-[15px] leading-7 text-neutral-600 dark:text-neutral-400">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="px-6 pb-24">
          <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-3xl bg-neutral-950 dark:bg-neutral-900 px-6 py-24 text-center ring-1 ring-neutral-50/10 sm:py-32">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.12)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_60%_70%_at_50%_100%,#000,transparent)]"
            />
            <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[700px] -translate-x-1/2 rounded-full bg-blue-500/30 blur-[100px]" />
            <h2 className="relative mx-auto max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-white sm:text-6xl">
              Make something people want to touch
            </h2>
            <p className="relative mx-auto mt-5 max-w-lg text-lg leading-8 text-neutral-400">Copy a component, keep the feel, make it yours.</p>
            <div className="relative mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/components" className={`${btnPrimary} group h-11 rounded-full px-6 text-[15px]`}>
                Browse components <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/setup"
                className="inline-flex h-11 items-center rounded-full px-6 text-[15px] font-medium text-white ring-1 ring-white/15 transition-colors hover:bg-white/10"
              >
                Read the setup guide
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
