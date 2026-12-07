"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * A minimal hero for a bot subscription. A wave of celadon and persimmon curls in from the
 * left on load and keeps rolling to the right along the foot of the page. Over it sits one
 * small, solid panel: the plan, with its bots switching on one after another. Everything is
 * flat colour given depth by shadows and inner shadows: the buttons, the bot faces, the
 * toggles. The wave pauses off screen; with reduced motion it holds still and every bot is on.
 */

const ease = [0.22, 1, 0.36, 1] as const;
const C = { paper: "#F2F1E8", ink: "#2A1208", celadon: "#9CC2AE", sea: "#CFE1D2", persimmon: "#F08A4B", rust: "#C8501E" };

/* ---------------------------------- curl ---------------------------------- */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

/**
 * A sheet that rolls over at its lip like a wave: folds run along it and travel to the
 * right, the lip lifts and falls, and on load the whole sheet sweeps in from the left.
 * Lit by its own slope, through a ramp from the page colour to celadon to persimmon.
 */
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uReveal;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 3; i++){ v += a * vn(p); p = p * 2.02 + vec2(3.1, 1.7); a *= 0.5; } return v; }

const vec3 C0 = vec3(0.949, 0.945, 0.910);
const vec3 C1 = vec3(0.812, 0.882, 0.824);
const vec3 C2 = vec3(0.612, 0.761, 0.682);
const vec3 C3 = vec3(0.941, 0.541, 0.294);
const vec3 C4 = vec3(0.784, 0.314, 0.118);
const vec3 C5 = vec3(0.431, 0.149, 0.043);
vec3 ramp(float t){ t = clamp(t, 0.0, 1.0) * 5.0;
  vec3 c = mix(C0, C1, clamp(t, 0.0, 1.0)); c = mix(c, C2, clamp(t - 1.0, 0.0, 1.0)); c = mix(c, C3, clamp(t - 2.0, 0.0, 1.0));
  c = mix(c, C4, clamp(t - 3.0, 0.0, 1.0)); return mix(c, C5, clamp(t - 4.0, 0.0, 1.0)); }

float smoothy(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }

float field(vec2 q){
  float t = uTime;
  float u = q.x, v = q.y;
  float y = v - 0.86 - 0.08 * sin(u * 2.6 - t * 0.45 + 0.6) - 0.025 * sin(u * 6.0 - t * 0.9);
  float fold = sin(u * 4.2 - y * 9.0 + sin(u * 1.5 - t * 0.3) * 2.0 - t * 0.8);
  float sheet = smoothy(0.16, -0.12, y);
  float lip = exp(-pow((y + 0.02) * 14.0, 2.0)) * 0.5;
  // The sheet arrives from the left: everything past the front is still page.
  float front = uReveal * (uRes.x / uRes.y + 0.6) - 0.3;
  float arrive = smoothy(front + 0.25, front - 0.15, u);
  return clamp((sheet * (0.55 + 0.3 * fold) + lip + fbm(q * 3.0 + vec2(-t * 0.1, 0.0)) * 0.06) * arrive, 0.0, 1.0);
}

void main(){
  vec2 q = vec2(gl_FragCoord.x / uRes.y, 1.0 - gl_FragCoord.y / uRes.y);
  float e = 1.5 / uRes.y;
  float f = field(q);
  vec2 g = vec2(field(q + vec2(e, 0.0)) - f, field(q + vec2(0.0, e)) - f);
  float gl = length(g);
  vec2 L = normalize(vec2(0.2, -1.0));
  float k = 1.0 + 0.6 * clamp(gl / e * 0.02, 0.0, 1.0) * dot(g, L) / (gl + 1e-6);
  vec3 col = ramp(f) * k;
  col = mix(C0, col, smoothy(0.6, 0.74, q.y));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Runs the wave on a canvas: the reveal plays once, the roll never stops (unless reduced motion). */
function useCurl(still: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stillRef = useRef(still);
  useEffect(() => {
    stillRef.current = still;
  }, [still]);
  useEffect(() => {
    const el = ref.current;
    const gl = el?.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!el || !gl) return;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes"), uTime = gl.getUniformLocation(prog, "uTime"), uReveal = gl.getUniformLocation(prog, "uReveal");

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

    let raf = 0, time = 2, reveal = 0, last = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (!visible) return;
      if (stillRef.current) reveal = 1;
      else {
        time += dt;
        reveal = Math.min(1, reveal + dt / 2.4);
      }
      const r = 1 - Math.pow(1 - reveal, 3);
      gl.uniform2f(uRes, el.width, el.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uReveal, r);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    draw(last);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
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

/* ---------------------------------- bots ---------------------------------- */

type Bot = { name: string; role: string; bg: string; fg: string; shape: string };

const BOTS: Bot[] = [
  { name: "Scout", role: "Researches anything, cites every source", bg: C.persimmon, fg: C.ink, shape: "50%" },
  { name: "Quill", role: "Writes and edits in your voice", bg: C.celadon, fg: C.ink, shape: "12px" },
  { name: "Tally", role: "Builds and checks your sheets", bg: C.ink, fg: C.paper, shape: "50% 50% 12px 12px" },
  { name: "Echo", role: "Takes calls and books meetings", bg: "#E9C46A", fg: C.ink, shape: "12px 50% 12px 50%" },
];

/** A bot's face: a solid shape with a soft inner light and shade, and two eyes that blink now and then. */
function BotFace({ bot, size = 36 }: { bot: Bot; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center shadow-[inset_0_2px_1px_rgb(255_255_255/0.35),inset_0_-3px_2px_rgb(0_0_0/0.18),0_2px_4px_rgb(42_18_8/0.2)]"
      style={{ width: size, height: size, background: bot.bg, borderRadius: bot.shape } as CSSProperties}
    >
      <span className="flex gap-[18%]" style={{ width: "44%" }}>
        {[0, 1].map((i) => (
          <span key={i} className="aspect-square flex-1 rounded-full" style={{ background: bot.fg, animation: "bot-blink 5s infinite", animationDelay: `${bot.name.length * 0.45}s` }} />
        ))}
      </span>
    </span>
  );
}

const blink = `@keyframes bot-blink { 0%, 92%, 100% { transform: scaleY(1) } 95% { transform: scaleY(.15) } }`;

/** A solid toggle: a sunken track and a raised knob. */
function Toggle({ on }: { on: boolean }) {
  return (
    <span className={cn("flex h-6 w-10 shrink-0 items-center rounded-full p-[3px] transition-colors duration-300 shadow-[inset_0_1px_3px_rgb(0_0_0/0.25)]", on ? "bg-[#C8501E]" : "bg-[#E4E1D4]")}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={cn("size-[18px] rounded-full bg-white shadow-[inset_0_-1px_1px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.3)]", on && "ml-auto")} />
    </span>
  );
}

/** The plan: one panel, its bots switching on one after another, then going round again. */
function PlanPanel({ on }: { on: boolean }) {
  const t = useLoop(BOTS.length + 3, 900, 3200, on);
  const active = Math.min(t, BOTS.length);
  return (
    <div className="rounded-[28px] bg-[#FBFAF5] p-2 text-left shadow-[inset_0_1px_0_#fff,0_0_0_1px_rgb(42_18_8/0.08),0_30px_60px_-24px_rgb(42_18_8/0.45),0_8px_20px_-12px_rgb(42_18_8/0.25)]">
      <div className="flex items-center justify-between px-4 pt-3 pb-3.5">
        <div>
          <p className="text-[15px] font-semibold">Bramble Plus</p>
          <p className="text-[12.5px] text-[#2A1208]/55">$20 a month · every bot included</p>
        </div>
        <span className="rounded-full bg-[#EDEBE0] px-2.5 py-1 font-mono text-[11px] tabular-nums shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)]">{active}/{BOTS.length} on</span>
      </div>
      <div className="space-y-1 rounded-[22px] bg-white p-1.5 shadow-[0_0_0_1px_rgb(42_18_8/0.06),0_1px_2px_rgb(42_18_8/0.06)]">
        {BOTS.map((b, i) => {
          const isOn = i < active;
          return (
            <div key={b.name} className={cn("flex items-center gap-3.5 rounded-[16px] p-3 transition-colors duration-300", isOn && "bg-[#F6F4EC]")}>
              <span className={cn("transition-[filter,opacity] duration-300", !isOn && "opacity-45 grayscale")}>
                <BotFace bot={b} size={38} />
              </span>
              <div className="min-w-0 text-left">
                <p className="text-[14px] font-semibold">{b.name}</p>
                <p className="truncate text-[12.5px] text-[#2A1208]/55">{b.role}</p>
              </div>
              <span className="ml-auto"><Toggle on={isOn} /></span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------- block --------------------------------- */

const btnSolid =
  "inline-flex h-12 items-center gap-2 rounded-full bg-[#C8501E] px-6 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_-2px_0_rgb(0_0_0/0.2),0_0_0_1px_#A63F14,0_2px_4px_rgb(120_40_10/0.3),0_12px_24px_-10px_rgb(200_80_30/0.6)] transition-[transform,box-shadow] hover:-translate-y-px active:translate-y-px active:shadow-[inset_0_2px_4px_rgb(0_0_0/0.3),0_0_0_1px_#A63F14]";
const btnPaper =
  "inline-flex h-12 items-center rounded-full bg-[#FBFAF5] px-6 text-[15px] font-medium text-[#2A1208] shadow-[inset_0_1px_0_#fff,inset_0_-2px_0_rgb(42_18_8/0.06),0_0_0_1px_rgb(42_18_8/0.12),0_2px_4px_rgb(42_18_8/0.08)] transition-[transform,box-shadow] hover:-translate-y-px active:translate-y-px active:shadow-[inset_0_2px_4px_rgb(42_18_8/0.15),0_0_0_1px_rgb(42_18_8/0.12)]";

export function HeroCurl({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const canvas = useCurl(!!reduce);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelOn = useInView(panelRef, { amount: 0.3 });
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 12, filter: "blur(6px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { duration: 0.8, delay, ease } });

  return (
    <section data-slot="hero-curl" className={cn("relative isolate overflow-hidden bg-[#F2F1E8] px-6 pt-24 pb-28 text-center text-[#2A1208] sm:px-10 sm:pt-32 sm:pb-36", className)}>
      <style>{blink}</style>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 size-full" />
      <div className="mx-auto max-w-3xl">
        <motion.h1 {...rise(0)} className="font-display text-5xl leading-[1] font-semibold tracking-[-0.045em] text-balance sm:text-7xl">
          Every bot you need, in one plan
        </motion.h1>
        <motion.p {...rise(0.08)} className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-[#2A1208]/65">
          Research, writing, sheets and calls. Switch a bot on and it works inside the apps you already use. No extra seats, no extra bills.
        </motion.p>
        <motion.div {...rise(0.16)} className="mt-9 flex flex-wrap justify-center gap-3">
          <a href="#" className={btnSolid}>
            Get Bramble Plus <ArrowRight className="size-4" />
          </a>
          <a href="#" className={btnPaper}>
            Meet the bots
          </a>
        </motion.div>
      </div>
      <motion.div ref={panelRef} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease }} className="relative mx-auto mt-16 max-w-[440px]">
        <PlanPanel on={panelOn} />
      </motion.div>
    </section>
  );
}

export default function Demo() {
  return <HeroCurl />;
}
