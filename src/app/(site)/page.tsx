import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/site/footer";
import { CentredHero } from "@/components/site/centred-hero";
import { FeelCards } from "@/components/site/feel-cards";
import { BlockThumb } from "@/components/site/block-frame";
// Parked with the Principles section below:
// import { Features } from "@/components/site/features";
import { PreviewTile } from "@/components/site/preview-tile";
import { CopyButton } from "@/components/site/kit/copy-button";
import { InstallTerminal, INSTALL } from "@/components/site/install-terminal";
import { Chip, Highlight, SectionTitle } from "@/components/site/fx";
import { btnInk, btnSecondary } from "@/components/site/styles";
import "@/components/site/impact-hero.css";
import { blocks, getBlock, getItem, registry } from "@/registry/meta";
import { DialGallery, PHOTOS } from "@/components/ui/dial-gallery";
import { ExternalLink } from "lucide-react";

const linkArrow = `${btnSecondary} group h-10 rounded-lg px-4 text-sm`;

/** Three blocks, in this order. */
const featuredBlocks = ["feature-illustrations", "bento-focus", "hero-sky"].flatMap((slug) => getBlock(slug) ?? []);

/** Four pieces only, the ones nobody else has: two wide and two narrow, the last row fading out under the way to the rest. */
const layout: [string, string][] = [
  ["dial-gallery", "lg:col-span-2 h-[540px]"],
  ["prune-reveal-animation", "h-[540px]"],
  ["layer-text", "h-[460px]"],
  ["timeline", "lg:col-span-2 h-[460px]"],
];

export default function Home() {
  return (
    <>
      <main>
        <CentredHero />

        {/* Four principles, each acted out by a small isometric drawing on hover */}
        <FeelCards />

        {/* Components */}
        <section className="relative pt-16 sm:pt-24">
          <div className="relative mx-auto max-w-[1400px] px-6 pb-20 sm:pb-28">
            <SectionTitle
              chip={
                <Chip label="Components" count={`${registry.length} live`} />
              }
              title={
                <>
                  Fewer parts, <Highlight>each one finished</Highlight>
                </>
              }
              body="No forty flavours of button. Each piece was rebuilt until it felt right under a thumb, a trackpad and a keyboard. Every tile below is live."
              action={
                <Link href="/components" className={linkArrow}>
                  All {registry.length} components{" "}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
            <div className="relative mt-14">
              <div className="grid gap-5 [mask-image:linear-gradient(to_bottom,#000_calc(100%-20rem),transparent_calc(100%-2rem))] md:grid-cols-2 lg:grid-cols-3">
                {layout.map(([slug, className]) => (
                  <PreviewTile key={slug} slug={slug} className={`tile-raised ${className}`}>
                    {/* The gallery fills its stage edge to edge rather than sitting in it as a second card */}
                    {slug === "dial-gallery" ? (
                      <DialGallery items={PHOTOS} defaultValue={1} className="h-full max-w-none rounded-none bg-transparent shadow-none ring-0 dark:bg-transparent dark:shadow-none dark:ring-0" />
                    ) : undefined}
                  </PreviewTile>
                ))}
              </div>
              <div className="absolute inset-x-0 bottom-10 flex justify-center">
                <Link href="/components" className="btn-glass group">
                  View all {registry.length} components <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/*
          Principles ("Five rules"): parked for now. The component (features.tsx, principles.css)
          stays in the project; uncomment this section and the Features import to bring it back.

        <section className="relative overflow-hidden">
          <div className="relative mx-auto max-w-[1400px] px-6 py-20 sm:py-28">
            <SectionTitle
              chip={<Chip label="Principles" count="5 rules" />}
              title={
                <>
                  Built to feel <Highlight>like objects</Highlight>
                </>
              }
              body="Five rules every component follows. They are why a dial here turns like a dial, and why the rest of the page stays still while it does."
            />
            <Features />
          </div>
        </section>

        */}

        {/* Blocks, each shown whole: what it is, what it is made of, and the way in */}
        <section className="mx-auto max-w-[1400px] px-6 py-20 sm:py-28">
          <SectionTitle
            chip={<Chip label="Blocks" count={`${blocks.length} sections`} />}
            title={
              <>
                Whole sections, <Highlight>assembled</Highlight>
              </>
            }
            body="Heroes, gauges, pricing and more for one made-up uptime product, built from the same parts. Responsive, themed and ready to paste."
            action={
              <Link href="/blocks" className={linkArrow}>
                All {blocks.length} blocks{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            }
          />
          {/* Three of them, image always on the right; the list fades out under a way to the rest */}
          <div className="relative mt-16">
            <div className="space-y-20 [mask-image:linear-gradient(to_bottom,#000_calc(100%-26rem),transparent_calc(100%-4rem))] sm:space-y-24">
              {featuredBlocks.map((b) => (
                <article
                  key={b.slug}
                  className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16"
                >
                  <div>
                    <p className="text-sm text-neutral-500">{b.category}</p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-neutral-50 sm:text-3xl">
                      {b.name}
                    </h3>
                    <p className="mt-4 text-base leading-7 text-pretty text-neutral-600 dark:text-neutral-400">
                      {b.description}
                    </p>
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {b.uses.map((slug) => (
                        <li key={slug}>
                          <Link
                            href={`/components/${slug}`}
                            className="inline-flex rounded-md bg-neutral-100 dark:bg-neutral-900 px-2 py-1 text-[13px] text-neutral-700 dark:text-neutral-300 ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06] transition-colors hover:text-neutral-950 dark:hover:text-neutral-50"
                          >
                            {getItem(slug)?.name ?? slug}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8 flex flex-wrap gap-2">
                      <a
                        href={`/view/blocks/${b.slug}`}
                        target="_blank"
                        className={`${btnSecondary} h-10 rounded-lg px-4 text-sm`}
                      >
                        <ExternalLink className="size-4" /> Live preview
                      </a>
                      <Link
                        href={`/blocks/${b.slug}`}
                        className={`${btnInk} h-10 rounded-lg px-4 text-sm`}
                      >
                        Get the code
                      </Link>
                    </div>
                  </div>
                  <Link
                    href={`/blocks/${b.slug}`}
                    aria-label={`Open ${b.name}`}
                    data-glow
                    className="tile-raised group block rounded-2xl bg-neutral-100/60 dark:bg-neutral-900/60 p-2 ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06] transition-colors hover:ring-neutral-950/15 dark:hover:ring-neutral-50/15"
                  >
                    <BlockThumb
                      slug={b.slug}
                      className="aspect-[16/10] rounded-xl ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06]"
                    />
                  </Link>
                </article>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-16 flex justify-center">
              <Link
                href="/blocks"
                className="btn-glass group"
              >
                Show all {blocks.length} blocks{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Closing: one lit card, the ask on the left and the install running on the right */}
        <section className="mx-auto max-w-[1400px] px-6 pb-28">
          <div data-glow className="relative overflow-hidden rounded-2xl bg-neutral-100/60 dark:bg-neutral-900/60 ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06]">
            <div className="relative grid xl:grid-cols-[1.35fr_1fr]">
              {/* The ask */}
              <div className="flex min-w-0 flex-col px-6 pt-12 pb-0 sm:px-12 sm:pt-20">
                <h2 className="max-w-2xl text-4xl leading-tight font-semibold tracking-[-0.025em] text-balance text-neutral-950 dark:text-neutral-50 sm:text-5xl">
                  Make something people <Highlight>want to touch</Highlight>
                </h2>
                <p className="mt-5 max-w-md text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400">
                  Copy a component, keep the feel, make it yours. No package to
                  fight, no version to pin.
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Link
                    href="/components"
                    className="btn-orb group"
                  >
                    Open the library{" "}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="/setup"
                    className="btn-glass"
                  >
                    Read the setup guide
                  </Link>
                </div>
                {/* A fader scale running along the foot */}
                <div
                  aria-hidden
                  className="mt-16 flex h-10 items-end justify-between sm:mt-20"
                >
                  {Array.from({ length: 49 }, (_, i) => (
                    <span
                      key={i}
                      className={`w-px ${i % 8 === 0 ? "h-full" : i % 4 === 0 ? "h-5" : "h-3"} ${i <= 30 ? "bg-blue-600 dark:bg-blue-500" : "bg-neutral-950/15 dark:bg-neutral-50/15"}`}
                    />
                  ))}
                </div>
              </div>

              {/* Getting started, for real: the command to copy, and a terminal running it */}
              <div className="flex min-w-0 flex-col border-t border-neutral-950/[0.06] dark:border-neutral-50/[0.06] xl:border-t-0 xl:border-l">
                <div className="flex h-11 items-center justify-between gap-3 border-b border-neutral-950/[0.06] dark:border-neutral-50/[0.06] px-6">
                  <span className="text-[13px] text-neutral-500">
                    Install the shared packages
                  </span>
                  <CopyButton value={INSTALL} size="sm" />
                </div>
                <InstallTerminal />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
