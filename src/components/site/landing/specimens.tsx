import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Each component drawn as a small looping illustration: one signature motion,
 * no state, no JavaScript. Styles live in landing.css under `.sp-*`.
 */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

function Dial() {
  return (
    <div className="sp-dial">
      <span className="sp-dial-scale" />
      <span className="sp-dial-lit" />
      <span className="sp-dial-knob" />
    </div>
  );
}

function Fader() {
  return (
    <div className="sp-fader">
      {Array.from({ length: 23 }, (_, i) => (
        <i key={i} style={v({ "--i": i })} />
      ))}
    </div>
  );
}

function Stepper() {
  return (
    <div className="sp-stepper">
      <b>−</b>
      <span className="sp-roll">
        <span>
          {[3, 4, 5, 6, 7].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </span>
      </span>
      <b>+</b>
    </div>
  );
}

function Segmented() {
  return (
    <div className="sp-seg">
      <span>Day</span>
      <span>Week</span>
      <span>Month</span>
    </div>
  );
}

function Ticker() {
  // Each column holds the old digit then the new one; the roll lands on the new.
  const from = "12,480";
  const to = "12,961";
  return (
    <div className="sp-ticker">
      {from.split("").map((d, i) =>
        d === "," ? (
          <span key={i}>,</span>
        ) : (
          <span key={i} className="sp-col">
            <span style={v({ "--i": i })}>
              <span>{d}</span>
              <span>{to[i]}</span>
            </span>
          </span>
        ),
      )}
    </div>
  );
}

function Layer() {
  return (
    <div className="sp-layer">
      {"Act".split("").map((c, i) => (
        <span key={i} style={v({ "--i": i })}>
          {c}
        </span>
      ))}
      <span className="sp-layer-box">
        <i />
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}

function Prune() {
  return <div className="sp-prune" />;
}

function Stack() {
  const tones = ["#2563eb", "#f97316", "#10b981"];
  return (
    <div className="sp-stack">
      {tones.map((c, i) => (
        <i key={c} style={v({ "--i": i, "--c": c })} />
      ))}
    </div>
  );
}

function Orb() {
  return <div className="sp-orb" />;
}

function Timeline() {
  return (
    <div className="sp-timeline">
      <svg viewBox="0 0 160 56" fill="none">
        <defs>
          <linearGradient id="sp-rainbow" x1="0" x2="1">
            <stop offset="0" stopColor="#3b82f6" />
            <stop offset="0.35" stopColor="#a855f7" />
            <stop offset="0.65" stopColor="#f97316" />
            <stop offset="1" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <path d="M0 44 H160" stroke="url(#sp-rainbow)" strokeWidth="2" strokeLinecap="round" />
        {[16, 48, 80, 112, 144].map((x) => (
          <circle key={x} cx={x} cy="44" r="2.5" fill="url(#sp-rainbow)" />
        ))}
      </svg>
      <span className="sp-peak" />
    </div>
  );
}

function Folder() {
  return (
    <div className="sp-folder">
      <span className="sp-folder-back" />
      <i />
      <i />
      <i />
      <span className="sp-folder-front" />
    </div>
  );
}

function Code() {
  return (
    <div className="sp-code">
      {"4829".split("").map((d, i) => (
        <span key={i} style={v({ "--i": i })}>
          {d}
        </span>
      ))}
    </div>
  );
}

function Prompt() {
  return (
    <div className="sp-prompt">
      <div className="sp-prompt-line" />
      <div className="sp-prompt-foot">
        <i />
        <b />
      </div>
    </div>
  );
}

function Command() {
  return (
    <div className="sp-cmd">
      <div className="sp-cmd-search" />
      <span className="sp-cmd-hi" />
      {[60, 44, 70].map((w) => (
        <div key={w} className="sp-cmd-row">
          <i style={{ width: 10 }} />
          <i style={{ width: `${w}%` }} />
        </div>
      ))}
    </div>
  );
}

function Hold() {
  return (
    <div className="sp-hold">
      <span>Hold to delete</span>
    </div>
  );
}

function Compare() {
  return <div className="sp-compare" />;
}

function Trash() {
  return (
    <div className="sp-trash">
      <span className="sp-trash-can" />
      <span className="sp-trash-ball" />
    </div>
  );
}

function Burst() {
  return (
    <div className="sp-burst">
      {[0, 1].flatMap((ring) =>
        Array.from({ length: 10 }, (_, i) => <i key={`${ring}-${i}`} style={v({ "--a": `${i * 36 + ring * 18}deg`, "--ring": ring })} />),
      )}
    </div>
  );
}

function Focus() {
  return (
    <div className="sp-focus">
      {["Read", "by", "pointing"].map((w, i) => (
        <span key={w} style={v({ "--i": i })}>
          {w}
        </span>
      ))}
    </div>
  );
}

/** Not a component: the drawing for the blocks, a page assembling from parts. */
export function BlocksDrawing() {
  return (
    <div className="sp-blocks">
      {Array.from({ length: 6 }, (_, i) => (
        <i key={i} style={v({ "--i": i })} />
      ))}
    </div>
  );
}

/** Slug to drawing. Slugs without one fall back to nothing. */
export const specimens: Record<string, () => ReactNode> = {
  dial: Dial,
  fader: Fader,
  stepper: Stepper,
  "segmented-control": Segmented,
  "number-ticker": Ticker,
  "layer-text": Layer,
  "prune-reveal-animation": Prune,
  "card-stack": Stack,
  orb: Orb,
  timeline: Timeline,
  "folder-card": Folder,
  "code-input": Code,
  "prompt-input": Prompt,
  "command-palette": Command,
  "hold-to-confirm": Hold,
  "compare-slider": Compare,
  "trash-bin": Trash,
  burst: Burst,
  "text-focus": Focus,
};

/** One specimen on its dotted ground. */
export function Specimen({ slug, className }: { slug: string; className?: string }) {
  const Draw = specimens[slug];
  return <div className={cn("ld-spec", className)}>{Draw ? <Draw /> : null}</div>;
}
