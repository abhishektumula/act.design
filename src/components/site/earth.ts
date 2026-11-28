/*
 * A planet seen from orbit, painted procedurally onto a canvas: fractal noise on
 * the sphere for land and sea, a second field for cloud, lit by a sun from the
 * upper left with a glint on the water, and thickening blue atmosphere toward
 * the limb. Painted once at a fixed size in small row chunks between frames, so
 * it never holds up the page; the browser scales it to fit.
 *
 * Written for speed: plain numbers, no allocation inside the pixel loop.
 */

type Geometry = { W: number; H: number; CX: number; CY: number; R: number; TOP: number };

// Seeded tables so the planet is the same on every load.
const P = new Uint8Array(512);
const V = new Float32Array(256);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 1337;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  for (let i = 0; i < 256; i++) V[i] = ((p[i] * 7919) % 256) / 127.5 - 1;
}

/** 3D value noise in [-1, 1]. */
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  let u = x - xi;
  let v = y - yi;
  let w = z - zi;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  const X = xi & 255;
  const Y = yi & 255;
  const Z = zi & 255;
  const a = P[X] + Y;
  const b = P[X + 1] + Y;
  const aa = P[a] + Z;
  const ab = P[a + 1] + Z;
  const ba = P[b] + Z;
  const bb = P[b + 1] + Z;
  const x1 = V[P[aa]] + (V[P[ba]] - V[P[aa]]) * u;
  const x2 = V[P[ab]] + (V[P[bb]] - V[P[ab]]) * u;
  const x3 = V[P[aa + 1]] + (V[P[ba + 1]] - V[P[aa + 1]]) * u;
  const x4 = V[P[ab + 1]] + (V[P[bb + 1]] - V[P[ab + 1]]) * u;
  const y1 = x1 + (x2 - x1) * v;
  const y2 = x3 + (x4 - x3) * v;
  return y1 + (y2 - y1) * w;
}

function fbm(x: number, y: number, z: number, octaves: number) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise(x, y, z);
    norm += amp;
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
    amp *= 0.5;
  }
  return sum / norm;
}

function smooth(a: number, b: number, t: number) {
  let k = (t - a) / (b - a);
  k = k < 0 ? 0 : k > 1 ? 1 : k;
  return k * k * (3 - 2 * k);
}

// The sun, upper left and toward the viewer, and the half-vector for the glint.
const SX = -0.6, SY = -0.55, SZ = 0.58;
const SN = Math.hypot(SX, SY, SZ);
const sx = SX / SN, sy = SY / SN, sz = SZ / SN;
const HN = Math.hypot(sx, sy, sz + 1);
const hx = sx / HN, hy = sy / HN, hz = (sz + 1) / HN;

/** Canvas width the planet is painted at, whatever the width on screen. */
export const EARTH_WIDTH = 1400;

let job = 0;

export function paintEarth(canvas: HTMLCanvasElement, g: Geometry, onDone?: () => void) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const run = ++job;
  const cw = canvas.width;
  const ch = canvas.height;
  const img = ctx.createImageData(cw, ch);
  const data = img.data;
  const unit = g.W / cw; // viewBox units per canvas pixel
  const first = Math.max(0, Math.floor((g.TOP - 4) / unit));
  const BUDGET = 8; // ms of painting per frame

  const row = (py: number) => {
    const ny = ((py + 0.5) * unit - g.CY) / g.R;
    for (let px = 0; px < cw; px++) {
      const nx = ((px + 0.5) * unit - g.CX) / g.R;
      const d2 = nx * nx + ny * ny;
      if (d2 >= 1) continue;
      const nz = Math.sqrt(1 - d2);

      // Sea, deep to shallow
      const e = fbm(nx * 2.6 + 4.1, ny * 2.6 + 1.7, nz * 2.6 + 9.3, 6);
      const depth = smooth(-0.35, 0.05, e);
      const dd = depth * depth;
      let r = 6 + 18 * dd;
      let gr = 22 + 64 * dd;
      let b = 58 + 92 * dd;

      // Land, green to dry, sand at the coast
      const coast = smooth(0.02, 0.07, e);
      if (coast > 0) {
        const dry = smooth(-0.1, 0.35, fbm(nx * 5 + 11, ny * 5, nz * 5 + 3, 2));
        let lr = 46 + 82 * dry;
        let lg = 84 + 28 * dry;
        let lb = 44 + 30 * dry;
        const sand = smooth(0.07, 0.03, e) * 0.6;
        lr += (176 - lr) * sand;
        lg += (158 - lg) * sand;
        lb += (112 - lb) * sand;
        r += (lr - r) * coast;
        gr += (lg - gr) * coast;
        b += (lb - b) * coast;
      }

      // Cloud, streaked east to west
      const cloud = smooth(0.08, 0.5, fbm(nx * 2.2 + 30, ny * 6.5 + 2, nz * 2.2 + 17, 5)) * 0.85;
      r += (236 - r) * cloud;
      gr += (242 - gr) * cloud;
      b += (250 - b) * cloud;

      // Light
      const diff = Math.max(0, nx * sx + ny * sy + nz * sz);
      const light = 0.04 + 0.85 * diff * diff;
      r *= light;
      gr *= light;
      b *= light;
      const ndh = Math.max(0, nx * hx + ny * hy + nz * hz);
      const spec = ndh ** 60 * (1 - coast) * (1 - cloud) * 140;

      // Atmosphere, thicker toward the limb
      const limb = (1 - nz) ** 2.2;
      const air = Math.min(0.85, limb * (0.35 + 0.9 * diff));
      r += (120 - r) * air;
      gr += (180 - gr) * air;
      b += (255 - b) * air;

      const i = (py * cw + px) * 4;
      const edge = ((1 - Math.sqrt(d2)) * g.R) / unit;
      data[i] = r + spec;
      data[i + 1] = gr + spec;
      data[i + 2] = b + spec;
      data[i + 3] = edge >= 1 ? 255 : 255 * edge;
    }
  };

  let py = first;
  const step = () => {
    if (run !== job) return; // a newer paint took over
    const t0 = performance.now();
    while (py < ch && performance.now() - t0 < BUDGET) row(py++);
    if (py < ch) requestAnimationFrame(step);
    else {
      ctx.putImageData(img, 0, 0);
      onDone?.();
    }
  };
  requestAnimationFrame(step);
}
