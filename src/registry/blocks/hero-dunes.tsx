"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUp, Check, ChevronRight, FileText, Plus, Search, Sparkles, SquarePen } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * An AI agent hero over a field of dunes in black and white that never stops moving: the
 * ridges roll toward you like slow waves, then fade into the page at the foot. The agent's
 * desktop app stands in the sand mid-run, its lower edge dissolving into the page too:
 * you asked for something, it thought, worked through its steps one tool at a time, wrote
 * up what it found and now waits for your go-ahead. The run plays on a loop while it's on
 * screen; with reduced motion the sand holds still and the run shows its last step.
 */

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------- dunes --------------------------------- */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

/**
 * Sand as a scalar field: rows of ridges bent by slow noise, travelling toward the
 * viewer. The value runs through a ramp from white to near black and is lit by its own
 * slope so every crest catches the light. It fades into the page at the top and foot.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * vn(p); p = p * 2.02 + vec2(3.1, 1.7); a *= 0.5; } return v; }

const vec3 C0 = vec3(1.0);
const vec3 C1 = vec3(0.93);
const vec3 C2 = vec3(0.74);
const vec3 C3 = vec3(0.45);
const vec3 C4 = vec3(0.17);
const vec3 C5 = vec3(0.035);
vec3 ramp(float t){ t = clamp(t, 0.0, 1.0) * 5.0;
  vec3 c = mix(C0, C1, clamp(t, 0.0, 1.0)); c = mix(c, C2, clamp(t - 1.0, 0.0, 1.0)); c = mix(c, C3, clamp(t - 2.0, 0.0, 1.0));
  c = mix(c, C4, clamp(t - 3.0, 0.0, 1.0)); return mix(c, C5, clamp(t - 4.0, 0.0, 1.0)); }

float field(vec2 q){
  float t = uTime;
  float u = q.x, v = q.y;
  float h = v + 0.08 * sin(u * 5.0 + fbm(vec2(u * 2.0, v * 2.0) + t * 0.05) * 3.0 + t * 0.25) + 0.04 * sin(u * 13.0 + v * 6.0 - t * 0.4);
  float ridge = abs(sin(h * 18.0 - t * 0.9 + fbm(vec2(u * 1.5, v * 3.0)) * 2.2));
  return clamp((v - 0.38) * 1.5 * (0.75 + 0.25 * ridge), 0.0, 1.0);
}

void main(){
  vec2 q = vec2(gl_FragCoord.x / uRes.y, 1.0 - gl_FragCoord.y / uRes.y);
  float e = 1.5 / uRes.y;
  float f = field(q);
  vec2 g = vec2(field(q + vec2(e, 0.0)) - f, field(q + vec2(0.0, e)) - f);
  float gl = length(g);
  vec2 L = normalize(vec2(-1.0, -0.3));
  float k = 1.0 + 0.7 * clamp(gl / e * 0.02, 0.0, 1.0) * dot(g, L) / (gl + 1e-6);
  vec3 col = ramp(f) * k;
  float m = smoothstep(0.4, 0.62, q.y + 0.04 * sin(q.x * 4.0)) * (1.0 - smoothstep(0.8, 0.99, q.y));
  col = mix(C0, col, m);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Runs a fragment shader on a canvas, pausing off screen and holding still with reduced motion. */
function useShader(frag: string, still: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stillRef = useRef(still);
  useEffect(() => {
    stillRef.current = still;
  }, [still]);
  useEffect(() => {
    const el = ref.current;
    const gl = el?.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!el || !gl) return; // the CSS gradient behind the canvas stands in
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes"), uTime = gl.getUniformLocation(prog, "uTime");

    const resize = () => {
      const r = el.getBoundingClientRect();
      const k = Math.min(window.devicePixelRatio, 2) * 0.6;
      el.width = Math.max(1, Math.round(r.width * k));
      el.height = Math.max(1, Math.round(r.height * k));
      gl.viewport(0, 0, el.width, el.height);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    let raf = 0, time = 4, last = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (!visible) return;
      if (!stillRef.current) time += dt;
      gl.uniform2f(uRes, el.width, el.height);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    draw(last);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [frag]);
  return ref;
}

/** Steps 0..n-1 on a timer while `on`, holding the last step for `hold` ms. */
function useLoop(n: number, every: number, hold: number, on: boolean) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce || !on) return;
    const t = setTimeout(() => setI((s) => (s + 1) % n), i === n - 1 ? hold : every);
    return () => clearTimeout(t);
  }, [i, n, every, hold, on, reduce]);
  return reduce ? n - 1 : i;
}

/* ------------------------------ agent window ------------------------------ */

const STEPS = [
  { label: "Pulled 61 accounts renewing this quarter", tool: "CRM", time: "4s" },
  { label: "Read 214 support tickets from the last 90 days", tool: "Helpdesk", time: "38s" },
  { label: "Scored every account for churn risk", tool: "Sheets", time: "12s" },
  { label: "Drafted 12 check-ins, one per owner", tool: "Mail", time: "21s" },
];

const AGENTS = ["Churn check-ins", "Board notes", "Invoice chasers", "Hiring loop"];

const surface = "bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.05)]";

/** The agent's desktop app mid-run: a request, its thinking, the steps it took, its write-up and a go-ahead. */
function AgentWindow({ on }: { on: boolean }) {
  // 0 asked · 1 thinking · 2..5 steps · 6 write-up · 7 waiting · 8 sent
  const t = useLoop(9, 1150, 3400, on);
  const steps = Math.max(0, Math.min(STEPS.length, t - 1));
  return (
    <div className="overflow-hidden rounded-[18px] bg-[#FAFAFA] text-[#0A0A0A] shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_0_rgb(255_255_255)_inset,0_50px_100px_-40px_rgb(0_0_0/0.45),0_20px_40px_-24px_rgb(0_0_0/0.25)]">
      <div className="flex h-11 items-center gap-2 border-b border-black/[0.06] bg-white px-4">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-3 rounded-full bg-[#E4E4E4] shadow-[inset_0_-1px_1px_rgb(0_0_0/0.12)]" />
        ))}
        <span className="ml-4 flex items-center gap-1.5 text-[12.5px] text-black/45">
          Agents <ChevronRight className="size-3" /> <span className="text-black/80">Churn check-ins</span>
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[12px] text-black/50">
          <span className={cn("size-1.5 rounded-full", t === 8 ? "bg-black" : "animate-pulse bg-black/60")} />
          {t === 8 ? "Finished" : "Working"}
        </span>
      </div>

      <div className="grid h-[520px] grid-cols-1 md:grid-cols-[220px_1fr]">
        <aside className="hidden flex-col gap-1 border-r border-black/[0.06] bg-white/60 p-3 md:flex">
          <div className="mb-2 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-black/50 shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">
            <Search className="size-3.5" /> Search
          </div>
          <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-black/70"><SquarePen className="size-3.5" /> New run</div>
          <p className="mt-3 px-2.5 pb-1 text-[11px] text-black/40">Agents</p>
          {AGENTS.map((a, i) => (
            <div key={a} className={cn("flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px]", i === 0 ? `${surface} font-medium` : "text-black/60")}>
              <span className={cn("grid size-5 place-items-center rounded-md text-[10px] font-semibold", i === 0 ? "bg-black text-white" : "bg-black/[0.06] text-black/50")}>{a[0]}</span>
              {a}
            </div>
          ))}
        </aside>

        <div className="relative flex flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-hidden px-6 pt-6 sm:px-10">
            <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-[#EFEFEF] px-4 py-2.5 text-[14px] leading-snug shadow-[inset_0_1px_0_rgb(255_255_255),inset_0_-1px_0_rgb(0_0_0/0.04)]">
              Find the accounts most likely to churn this quarter and draft a check-in for each owner.
            </div>

            <AnimatePresence>
              {t >= 1 && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1.5 text-[13px] text-black/45">
                  <Sparkles className="size-3.5" /> {t === 1 ? "Thinking…" : "Thought for 6s"}
                </motion.p>
              )}
            </AnimatePresence>

            {t >= 2 && (
              <div className={cn("rounded-xl p-1.5", surface)}>
                {STEPS.slice(0, steps).map((s, i) => {
                  const live = i === steps - 1 && t < 6;
                  return (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px]">
                      <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-full", live ? "shadow-[inset_0_0_0_1.5px_rgb(0_0_0/0.25)]" : "bg-black text-white")}>
                        {live ? <span className="size-1.5 animate-ping rounded-full bg-black" /> : <Check className="size-2.5" strokeWidth={3.5} />}
                      </span>
                      <span className={cn(live && "text-black/60")}>{s.label}</span>
                      <span className="ml-auto hidden rounded-md bg-black/[0.04] px-1.5 py-0.5 text-[11px] text-black/50 sm:inline">{s.tool}</span>
                      <span className="w-7 text-right font-mono text-[11px] text-black/35">{live ? "" : s.time}</span>
                    </motion.div>
                  );
                })}
              </div>
            )}

            <AnimatePresence>
              {t >= 6 && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 text-[14px] leading-relaxed">
                  <p>
                    Four accounts carry most of the risk. All of them have waited <b className="font-semibold">over two days</b> for ticket replies since August.
                  </p>
                  <div className={cn("flex items-center gap-3 rounded-xl p-3", surface)}>
                    <span className="grid size-9 place-items-center rounded-lg bg-[#F2F2F2] shadow-[inset_0_-1px_0_rgb(0_0_0/0.08)]"><FileText className="size-4 text-black/60" /></span>
                    <div>
                      <p className="text-[13px] font-medium">churn-check-ins.md</p>
                      <p className="text-[12px] text-black/45">12 drafts · Northwind, Halden, Brightline, Oakmere and 8 more</p>
                    </div>
                    <AnimatePresence mode="wait">
                      {t === 8 ? (
                        <motion.span key="sent" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="ml-auto flex items-center gap-1 text-[12.5px] font-medium"><Check className="size-3.5" /> Sent</motion.span>
                      ) : t === 7 ? (
                        <motion.span key="ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ml-auto flex gap-1.5">
                          <span className="rounded-lg px-2.5 py-1.5 text-[12px] font-medium shadow-[0_0_0_1px_rgb(0_0_0/0.1),inset_0_-1px_0_rgb(0_0_0/0.05)]">Review</span>
                          <span className="rounded-lg bg-[linear-gradient(#2a2a2a,#0a0a0a)] px-2.5 py-1.5 text-[12px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.3)]">Send all</span>
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="px-6 pb-6 sm:px-10">
            <div className={cn("rounded-2xl p-3", surface)}>
              <p className="px-1 text-[14px] text-black/35">Ask a follow-up…</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-full shadow-[0_0_0_1px_rgb(0_0_0/0.1)]"><Plus className="size-3.5 text-black/60" /></span>
                <span className="ml-auto text-[12px] text-black/45">Auto</span>
                <span className="grid size-7 place-items-center rounded-full bg-[linear-gradient(#333,#0a0a0a)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.3)]"><ArrowUp className="size-3.5" /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- block --------------------------------- */

/** Buttons with a little depth: a top highlight and a bottom shade inside, a soft shadow under. */
const btnDark =
  "inline-flex h-12 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#2E2E2E,#0A0A0A)] px-6 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-2px_0_rgb(0_0_0/0.5),0_0_0_1px_#000,0_2px_4px_rgb(0_0_0/0.25),0_12px_24px_-10px_rgb(0_0_0/0.5)] transition-[transform,box-shadow] hover:-translate-y-px active:translate-y-px active:shadow-[inset_0_2px_4px_rgb(0_0_0/0.6),0_0_0_1px_#000]";
const btnLight =
  "inline-flex h-12 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#FFFFFF,#F1F1F1)] px-6 text-[15px] font-medium text-[#0A0A0A] shadow-[inset_0_1px_0_#fff,inset_0_-2px_0_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.1),0_2px_4px_rgb(0_0_0/0.06),0_12px_24px_-12px_rgb(0_0_0/0.3)] transition-[transform,box-shadow] hover:-translate-y-px active:translate-y-px active:shadow-[inset_0_2px_4px_rgb(0_0_0/0.12),0_0_0_1px_rgb(0_0_0/0.12)]";

export function HeroDunes({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const canvas = useShader(FRAG, !!reduce);
  const winRef = useRef<HTMLDivElement>(null);
  const winOn = useInView(winRef, { amount: 0.3 });

  return (
    <section data-slot="hero-dunes" className={cn("relative isolate overflow-hidden bg-white px-6 pt-24 text-[#0A0A0A] sm:px-10 sm:pt-32", className)}>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 size-full" />
      <div className="mx-auto max-w-3xl text-center">
        <motion.h1 initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, ease }} className="font-display text-5xl leading-[1] font-semibold tracking-[-0.045em] text-balance sm:text-7xl">
          Hand it off. It gets done.
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.08, ease }} className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-black/60">
          Describe the outcome. The agent plans the steps, works across your tools and only stops to ask when it matters.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.16, ease }} className="mt-9 flex flex-wrap justify-center gap-3">
          <a href="#" className={btnDark}>
            Start a run <ArrowRight className="size-4" />
          </a>
          <a href="#" className={btnLight}>
            Watch a sample run
          </a>
        </motion.div>
      </div>
      <motion.div
        ref={winRef}
        initial={{ opacity: 0, y: 48 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.3, ease }}
        className="relative mx-auto mt-16 max-w-5xl [mask-image:linear-gradient(to_bottom,#000_62%,transparent_96%)] sm:mt-20"
      >
        <AgentWindow on={winOn} />
      </motion.div>
    </section>
  );
}

export default function Demo() {
  return <HeroDunes />;
}
