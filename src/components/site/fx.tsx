import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

/**
 * A phrase drawn as a selected layer in a design tool: a hairline box, a hatched fill
 * and a handle on every corner. Used once per heading, on the words that matter.
 */
export function Highlight({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("relative mx-[0.08em] inline-block px-[0.12em] whitespace-nowrap", className)}>
      <span aria-hidden className="hatch absolute inset-0 border border-blue-600/70 dark:border-blue-500/70" />
      {["-top-[3px] -left-[3px]", "-top-[3px] -right-[3px]", "-bottom-[3px] -left-[3px]", "-right-[3px] -bottom-[3px]"].map((at) => (
        <span key={at} aria-hidden className={`absolute size-[6px] border border-blue-600 dark:border-blue-500 bg-white dark:bg-black ${at}`} />
      ))}
      <span className="relative">{children}</span>
    </span>
  );
}

export { Badge };

/** A two-part label: what it is, then how many. A glass capsule with the strip passing through. */
export function Chip({ label, count, href, className }: { label: ReactNode; count?: ReactNode; href?: string; className?: string }) {
  const badge = (
    <Badge label={label} className={href ? undefined : className}>
      {count}
    </Badge>
  );
  return href ? (
    <Link href={href} className={cn("group inline-flex rounded-full", className)}>
      {badge}
    </Link>
  ) : (
    badge
  );
}

/** A left-aligned section header: a chip, a heading and a short lede. */
export function SectionTitle({ chip, title, body, action }: { chip: ReactNode; title: ReactNode; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="max-w-3xl">
        {chip}
        <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-[-0.025em] text-balance text-neutral-950 dark:text-neutral-50 sm:text-4xl">{title}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-pretty text-neutral-600 dark:text-neutral-400">{body}</p>
      </div>
      {action}
    </div>
  );
}

/** "new", drawn as a selected layer: a hairline box with a handle on each corner. */
export function NewMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex h-[18px] items-center border border-blue-600/70 dark:border-blue-500/70 px-1 text-[11px] leading-none font-medium text-blue-600 dark:text-blue-500", className)}>
      {["-top-[2.5px] -left-[2.5px]", "-top-[2.5px] -right-[2.5px]", "-bottom-[2.5px] -left-[2.5px]", "-right-[2.5px] -bottom-[2.5px]"].map((at) => (
        <span key={at} aria-hidden className={`absolute size-[4px] border border-blue-600 dark:border-blue-500 bg-white dark:bg-black ${at}`} />
      ))}
      new
    </span>
  );
}
