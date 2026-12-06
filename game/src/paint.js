// paint.js — painterly drawing helpers for the Sunrise Bakery.
// One job: turn flat PixiJS shapes into warm, textured, hand-painted
// looking art. Every helper draws with layered translucent shapes, seeded
// grain and soft gradients, so the bakery reads as painted, not vector-flat.
//
// Palette (the bakery's art voice): cream plaster, terracotta brick,
// honey amber, sage green, walnut wood, dawn gold.

import { Container, FillGradient, Graphics, Sprite, Texture } from 'pixi.js';

export const PALETTE = {
  plasterTop: 0xf7e6c8,
  plasterBottom: 0xe8c99a,
  plasterShadow: 0xd9b47e,
  brick: 0xb45a38,
  brickDark: 0x8f4128,
  mortar: 0xe3c9a4,
  wood: 0x7a4a26,
  woodDark: 0x5a3319,
  woodLight: 0x9c6a3c,
  gold: 0xf2b134,
  honey: 0xe08a1e,
  sage: 0x7d9b6a,
  sageDark: 0x5c7a4e,
  cream: 0xfff6e0,
  ink: 0x3a2417,
  parchment: 0xf3e3bd,
  parchmentDark: 0xd9bd85,
  night: 0x2b1d16,
  ovenGlow: 0xff7a2a,
  skyTop: 0xffe9a8,
  skyBottom: 0xffc46b,
};

/** A vertical linear gradient fill for a rectangle. */
export function vGradient(top, bottom, y0 = 0, y1 = 1) {
  return new FillGradient({
    start: { x: 0, y: y0 },
    end: { x: 0, y: y1 },
    colorStops: [
      { offset: 0, color: top },
      { offset: 1, color: bottom },
    ],
  });
}

/** A soft radial glow as a canvas texture (2D canvas rgba stops are exact).
 *  `rgb` is "r,g,b"; the texture fades from `alphaInner` at the centre to
 *  `alphaOuter` at the edge. Use it as a Sprite — unlike a FillGradient
 *  with per-stop alpha, which this renderer ignores, it always blends. */
export function radialTexture(size, rgb, alphaInner, alphaOuter) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${rgb},${alphaInner})`);
  grad.addColorStop(0.55, `rgba(${rgb},${(alphaInner + alphaOuter) / 2})`);
  grad.addColorStop(1, `rgba(${rgb},${alphaOuter})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

/** A glow Sprite centred at (x, y), sized `size`, from a radial texture. */
export function glowSprite(texture, x, y, size) {
  const s = new Sprite(texture);
  s.anchor.set(0.5);
  s.position.set(x, y);
  s.width = size;
  s.height = size;
  return s;
}

/** Paint a wall: plaster gradient + seeded grain specks + soft shading. */
export function paintWall(w, h, rng) {
  const g = new Graphics();
  g.rect(0, 0, w, h).fill(vGradient(PALETTE.plasterTop, PALETTE.plasterBottom));
  // Warm patches: large soft blobs of slightly darker plaster.
  for (let i = 0; i < 14; i++) {
    const x = rng.range(0, w);
    const y = rng.range(0, h);
    const r = rng.range(60, 190);
    g.circle(x, y, r).fill({ color: 0xd9a86c, alpha: 0.05 + rng.next() * 0.05 });
  }
  // Grain: hundreds of tiny specks, seeded so every run matches.
  for (let i = 0; i < 700; i++) {
    const x = rng.range(0, w);
    const y = rng.range(0, h);
    const a = 0.03 + rng.next() * 0.06;
    g.circle(x, y, rng.range(0.6, 1.8)).fill({ color: rng.chance(0.5) ? 0x8a5a2a : 0xfff2cf, alpha: a });
  }
  // Bottom shading where the wall meets the floor.
  g.rect(0, h - 46, w, 46).fill({ color: 0x7a4a26, alpha: 0.12 });
  return g;
}

/** Paint a wooden plank floor with perspective seams and grain. */
export function paintFloor(x, y, w, h, rng) {
  const g = new Graphics();
  g.rect(x, y, w, h).fill(vGradient(0xa97a4a, 0x7a5230));
  const planks = 9;
  const ph = h / planks;
  for (let p = 0; p < planks; p++) {
    const py = y + p * ph;
    g.rect(x, py, w, ph).fill({ color: p % 2 ? 0x8a5f36 : 0x9c6f42, alpha: 0.55 });
    g.rect(x, py, w, 2).fill({ color: 0x4a2c14, alpha: 0.5 });
    // Grain streaks along each plank.
    for (let i = 0; i < 16; i++) {
      const gx = x + rng.range(0, w);
      const gy = py + rng.range(2, ph - 2);
      g.rect(gx, gy, rng.range(30, 120), 1.2).fill({ color: 0x5a3319, alpha: 0.12 + rng.next() * 0.12 });
    }
    // Plank end seams, staggered.
    const seamX = x + ((p * 317) % w);
    g.rect(seamX, py, 2, ph).fill({ color: 0x4a2c14, alpha: 0.45 });
  }
  return g;
}

/** Sun rays: translucent gold wedges fanning from a point. */
export function paintRays(cx, cy, count, len, color, alpha, rng) {
  const g = new Graphics();
  const spread = Math.PI * 1.15;
  const start = -Math.PI / 2 - spread / 2;
  for (let i = 0; i < count; i++) {
    const a = start + (spread * i) / (count - 1) + rng.range(-0.03, 0.03);
    const wdt = rng.range(0.05, 0.11);
    const r = len * rng.range(0.8, 1);
    g.moveTo(cx, cy)
      .lineTo(cx + Math.cos(a - wdt) * r, cy + Math.sin(a - wdt) * r)
      .lineTo(cx + Math.cos(a + wdt) * r, cy + Math.sin(a + wdt) * r)
      .closePath()
      .fill({ color, alpha: alpha * rng.range(0.6, 1) });
  }
  return g;
}

/** A soft vignette over the whole frame, darkening the corners.
 *  Drawn on a 2D canvas (rgba stops), so it blends exactly. */
export function paintVignette(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.42, w / 2, h * 0.48, Math.min(w, h) * 0.78);
  grad.addColorStop(0, 'rgba(43,26,8,0)');
  grad.addColorStop(1, 'rgba(43,26,8,0.30)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const s = new Sprite(Texture.from(canvas));
  s.position.set(0, 0);
  return s;
}

/** A parchment panel (dialogue box, log, labels) with a stitched edge. */
export function paintParchment(w, h, rng) {
  const g = new Graphics();
  g.roundRect(0, 0, w, h, 10).fill(PALETTE.parchment);
  g.roundRect(0, 0, w, h, 10).stroke({ width: 2, color: PALETTE.parchmentDark });
  g.roundRect(4, 4, w - 8, h - 8, 7).stroke({ width: 1, color: 0x8a6a3a, alpha: 0.5 });
  for (let i = 0; i < 26; i++) {
    g.circle(rng.range(6, w - 6), rng.range(6, h - 6), rng.range(0.6, 1.6))
      .fill({ color: 0x8a6a3a, alpha: 0.05 + rng.next() * 0.05 });
  }
  return g;
}

/** Wrap a container of static art so it renders once and stays cheap. */
export function bakeStatic(container) {
  container.cacheAsTexture(true);
  return container;
}

/** A small helper: make a Graphics hit-area chip (rounded rect) for a hotspot. */
export function hotspotRing(x, y, r, color = 0xffd76a) {
  const g = new Graphics();
  g.circle(0, 0, r).fill({ color, alpha: 0.3 });
  g.circle(0, 0, r).stroke({ width: 3, color, alpha: 0.95 });
  g.circle(0, 0, r * 0.55).stroke({ width: 1.5, color: 0xffffff, alpha: 0.85 });
  g.position.set(x, y);
  return g;
}
