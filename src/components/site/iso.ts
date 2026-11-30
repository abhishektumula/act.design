/*
 * Isometric drawing helpers for the landing's illustrations.
 *
 * World axes: x runs down to the right, y down to the left, z straight up.
 * Everything is projected with the classic 30° isometric: one unit along x
 * moves (cos30, sin30) on screen, one along y moves (-cos30, sin30), and one
 * along z moves straight up.
 */

export const C = Math.cos(Math.PI / 6);
export const S = 0.5;

export type P3 = [number, number, number?];

/** Rounded, so the server and the browser print the same numbers. */
export const r2 = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number) => Math.round(n * 10) / 10;

/** A world point on screen. */
export const iso = (x: number, y: number, z = 0): [number, number] => [r2((x - y) * C), r2((x + y) * S - z)];

/** Points for a polygon or polyline attribute. */
export const pts = (...ps: P3[]) => ps.map(([x, y, z]) => iso(x, y, z).map(fmt).join(",")).join(" ");

/** A path through world points, open unless closed. */
export const path = (ps: P3[], closed = false) =>
  ps.map(([x, y, z], i) => `${i ? "L" : "M"}${iso(x, y, z).map(fmt).join(" ")}`).join(" ") + (closed ? " Z" : "");

/** A square in the ground plane (or lifted to z), as a closed path. */
export const square = (cx: number, cy: number, half: number, z = 0) =>
  path(
    [
      [cx - half, cy - half, z],
      [cx + half, cy - half, z],
      [cx + half, cy + half, z],
      [cx - half, cy + half, z],
    ],
    true,
  );

/**
 * The three visible faces of a box whose near-top corner is (x, y, z) and which
 * spans w along x, d along y and h up.
 */
export function box(x: number, y: number, z: number, w: number, d: number, h: number) {
  const t = z + h;
  return {
    top: pts([x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]),
    /** The face looking down-left (the y + d side). */
    left: pts([x, y + d, t], [x + w, y + d, t], [x + w, y + d, z], [x, y + d, z]),
    /** The face looking down-right (the x + w side). */
    right: pts([x + w, y, t], [x + w, y + d, t], [x + w, y + d, z], [x + w, y, z]),
    /** The two lit edges along the front of the top face. */
    rim: path([
      [x + w, y, t],
      [x + w, y + d, t],
      [x, y + d, t],
    ]),
  };
}

/**
 * An SVG transform that lays anything drawn in plain 2D onto the ground plane at
 * world (x, y, z): 2D x follows world x, 2D y follows world y. Text drawn inside
 * reads along the x axis.
 */
export const ground = (x = 0, y = 0, z = 0) => {
  const [tx, ty] = iso(x, y, z);
  return `matrix(${fmt(C * 1000) / 1000} ${S} ${-fmt(C * 1000) / 1000} ${S} ${fmt(tx)} ${fmt(ty)})`;
};

/** A circle of radius r in the ground plane is an ellipse this wide and tall on screen. */
export const disc = (r: number) => ({ rx: r2(r * Math.SQRT2 * C), ry: r2(r * Math.SQRT2 * S) });
