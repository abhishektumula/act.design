import Link from "next/link";
import { LivePreview } from "./live-preview";
import type { ReactNode } from "react";
import { getItem } from "@/registry/meta";
import { cn } from "@/lib/utils";

/**
 * A live specimen of a registry component: the stage on top, its name and what it does below.
 * Pass children to put the component on the stage yourself, edge to edge, instead of its padded demo.
 */
export function PreviewTile({ slug, className = "h-[420px]", children }: { slug: string; className?: string; children?: ReactNode }) {
  const item = getItem(slug);
  if (!item) return null;

  return (
    <article data-glow className={cn("group flex flex-col rounded-2xl bg-neutral-100/60 dark:bg-neutral-900/60 p-2 ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06] transition-colors hover:ring-neutral-950/[0.12] dark:hover:ring-neutral-50/[0.12]", className)}>
      <div className={cn("relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-white dark:bg-black ring-1 ring-neutral-950/[0.06] dark:ring-neutral-50/[0.06]", !children && "px-6 py-6")}>
        {children ?? <LivePreview slug={slug} />}
      </div>
      <Link href={`/components/${slug}`} className="block px-3 pt-4 pb-2">
        <span className="flex items-center gap-2.5">
          <span className="text-lg font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50">{item.name}</span>
          {item.isNew ? (
            <span className="rounded-md bg-blue-600/10 dark:bg-blue-500/10 px-1.5 py-0.5 text-xs font-medium text-blue-600 dark:text-blue-500 ring-1 ring-blue-600/25 dark:ring-blue-500/25">New</span>
          ) : (
            <span className="rounded-md px-1.5 py-0.5 text-xs text-neutral-600 dark:text-neutral-400 ring-1 ring-neutral-950/10 dark:ring-neutral-50/10">{item.category}</span>
          )}
        </span>
        <span className="mt-1.5 line-clamp-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400 transition-colors group-hover:text-neutral-700 dark:group-hover:text-neutral-300">{item.description}</span>
      </Link>
    </article>
  );
}
