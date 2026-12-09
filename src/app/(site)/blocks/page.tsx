import type { Metadata } from "next";
import { Highlight } from "@/components/site/fx";
import { BlockShelves } from "@/components/site/block-shelves";
import { PageHeader } from "@/components/site/frame";
import { Footer } from "@/components/site/footer";
import { blocks } from "@/registry/meta";

export const metadata: Metadata = { title: "Blocks · act.design" };

export default function BlocksIndex() {
  return (
    <>
      <main className="mx-auto w-full max-w-[1400px] px-6 pt-32 pb-24">
        <PageHeader
          title={
            <>
              Whole sections, <Highlight>assembled</Highlight>
            </>
          }
          body={`${blocks.length} ready-made page sections, grouped by where they go: heroes, feature grids, pricing, testimonials and more. Preview each one at any screen size, then copy the code into your project.`}
        />

        <BlockShelves />
      </main>
      <Footer />
    </>
  );
}
