// scene.js — the Sunrise Bakery's painted scenes, built with PixiJS.
// One job: draw the bakery and the pantry as layered, textured scenes
// (wall, floor, oven, window, shelves, props) and own the hotspot rings,
// the dust motes, the oven glow and the walking characters' containers.
//
// Scene coordinates are absolute stage coordinates (1280x720):
// top bar 0-40, scene 40-600, inventory 636-700, content strip 700-720.

import { Container, FillGradient, Graphics, Text } from 'pixi.js';
import { PALETTE, glowSprite, hotspotRing, paintFloor, paintParchment, paintRays, paintVignette, paintWall, radialTexture, vGradient } from './paint.js';
import { buildCat, buildMayor, buildMira, buildTomas } from './characters.js';
import { SCENES } from './world.js';

export const SCENE_TOP = 40;
export const FLOOR_Y = 520;

/** Draw the brick oven: arched body, glowing mouth, chimney, peel.
 *  The body is solid brick rects clipped to the arch by an ellipse test
 *  (no mask, no pattern fill — plain fills only, so it always renders). */
function drawOven(g, rng) {
  // Chimney.
  g.rect(150, 96, 90, 70).fill(0x8f4128);
  g.rect(142, 88, 106, 12).fill(0x6b3018);
  // Body: brick courses inside the arch (ellipse top + straight sides).
  const mortar = new Graphics();
  mortar.moveTo(48, 520).lineTo(48, 260).quadraticCurveTo(48, 160, 198, 160).quadraticCurveTo(348, 160, 348, 260).lineTo(348, 520).closePath()
    .fill(PALETTE.mortar);
  g.addChild(mortar);
  const bricks = new Graphics();
  const tints = [PALETTE.brick, PALETTE.brickDark, 0xc06a42, 0x9c4a2e];
  const bh = 22;
  const bw = 62;
  let row = 0;
  for (let by = 160; by < 520; by += bh, row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let bx = 48 - bw + off; bx < 348; bx += bw) {
      // Brick centre inside the arch? Below y 260 always; above, an ellipse.
      const cx = bx + bw / 2;
      const cy = by + bh / 2;
      const ex = (cx - 198) / 150;
      const ey = (cy - 260) / 100;
      if (cy < 260 && ex * ex + ey * ey > 1) continue;
      bricks.rect(bx + 2, by + 2, bw - 4, bh - 4).fill({ color: rng.pick(tints), alpha: 0.95 });
      bricks.rect(bx + 2, by + 2, bw - 4, 4).fill({ color: 0xffffff, alpha: 0.08 });
    }
  }
  g.addChild(bricks);
  // Arch outline.
  g.moveTo(48, 520).lineTo(48, 260).quadraticCurveTo(48, 160, 198, 160).quadraticCurveTo(348, 160, 348, 260).lineTo(348, 520).closePath()
    .stroke({ width: 3, color: 0x6b3018 });
  // Mouth: dark inside.
  const mouth = new Graphics();
  mouth.moveTo(122, 470).lineTo(122, 386).quadraticCurveTo(195, 316, 268, 386).lineTo(268, 470).closePath()
    .fill(0x1d0f08);
  g.addChild(mouth);
  // Fire: a smaller orange arch inside the mouth, alpha flickers per frame.
  // A yellow inner flame keeps the fire bright even at the flicker's low.
  const glow = new Graphics();
  glow.moveTo(132, 470).lineTo(132, 392).quadraticCurveTo(195, 330, 258, 392).lineTo(258, 470).closePath()
    .fill(0xff7a2a);
  glow.moveTo(152, 470).lineTo(152, 404).quadraticCurveTo(195, 356, 238, 404).lineTo(238, 470).closePath()
    .fill(0xffb03a);
  glow.moveTo(172, 470).lineTo(172, 418).quadraticCurveTo(195, 380, 218, 418).lineTo(218, 470).closePath()
    .fill(0xffd76a);
  glow.circle(160, 452, 5).fill(0xffd76a);
  glow.circle(200, 458, 6).fill(0xffc46b);
  glow.circle(232, 450, 4).fill(0xffd76a);
  g.addChild(glow);
  // Hearth stones at the base.
  g.roundRect(40, 470, 316, 50, 8).fill(0x6b4a2e);
  g.roundRect(40, 470, 316, 50, 8).stroke({ width: 2, color: 0x4a2c14 });
  for (let i = 0; i < 5; i++) {
    g.rect(52 + i * 62, 478, 50, 4).fill({ color: 0x8a5f36, alpha: 0.6 });
  }
  // Wooden peel leaning on the side.
  g.roundRect(330, 380, 10, 130, 5).fill(0x9c6a3c);
  g.ellipse(335, 372, 22, 12).fill(0x9c6a3c);
  return { glow, mouth };
}

/** Draw the window: sky, sun, rays, frame, sunflower box. */
function drawWindow(g, rng) {
  // Sky inside the frame.
  const sky = new Graphics();
  sky.rect(770, 118, 140, 170).fill(vGradient(PALETTE.skyTop, PALETTE.skyBottom));
  g.addChild(sky);
  // Sun + rays.
  const rays = paintRays(840, 180, 9, 120, 0xffd76a, 0.5, rng);
  g.addChild(rays);
  const sun = new Graphics();
  sun.circle(840, 180, 26).fill({ color: 0xffe9a8, alpha: 0.95 });
  sun.circle(840, 180, 34).fill({ color: 0xffd76a, alpha: 0.35 });
  g.addChild(sun);
  // Hills + a distant mill.
  const hills = new Graphics();
  hills.moveTo(770, 288).quadraticCurveTo(810, 250, 850, 288).quadraticCurveTo(880, 258, 910, 288).closePath()
    .fill({ color: 0x7d9b6a, alpha: 0.9 });
  hills.rect(896, 236, 6, 30).fill(0x8a6a3a);
  hills.moveTo(884, 238).lineTo(899, 226).lineTo(914, 238).closePath().fill(0x8f4128);
  g.addChild(hills);
  // Frame + crossbars.
  const frame = new Graphics();
  frame.rect(762, 110, 156, 186).stroke({ width: 10, color: 0x7a4a26 });
  frame.rect(840, 110, 6, 186).fill(0x7a4a26);
  frame.rect(762, 200, 156, 6).fill(0x7a4a26);
  frame.rect(762, 110, 156, 186).stroke({ width: 2, color: 0x4a2c14 });
  g.addChild(frame);
  // Window box with sunflowers.
  const box = new Graphics();
  box.roundRect(752, 296, 176, 26, 6).fill(0x7a4a26);
  box.roundRect(752, 296, 176, 26, 6).stroke({ width: 2, color: 0x4a2c14 });
  for (let i = 0; i < 4; i++) {
    const sx = 776 + i * 40;
    box.rect(sx - 2, 262, 4, 36).fill(0x5c7a4e);
    box.ellipse(sx - 8, 276, 7, 4).fill(0x5c7a4e);
    box.ellipse(sx + 8, 282, 7, 4).fill(0x5c7a4e);
    // Sunflower head: golden petals, brown heart.
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      box.ellipse(sx + Math.cos(a) * 9, 256 + Math.sin(a) * 9, 5, 3).fill(0xf2b134);
    }
    box.circle(sx, 256, 6).fill(0x6b3a1e);
  }
  g.addChild(box);
  return g;
}

/** Draw the work table with the mixing bowl, a rolling pin and the roll. */
function drawTable(g) {
  // Table: thick light-wood top with a darker front edge, sturdy legs.
  g.rect(460, 448, 360, 24).fill(0xb0824e);
  g.rect(460, 448, 360, 24).stroke({ width: 2, color: 0x5a3319 });
  g.rect(460, 472, 360, 5).fill({ color: 0x7a4a26, alpha: 0.85 });
  g.rect(478, 477, 18, 43).fill(0x7a4a26);
  g.rect(784, 477, 18, 43).fill(0x7a4a26);
  // Flour dusting on the table.
  g.ellipse(600, 456, 60, 6).fill({ color: 0xfff6e0, alpha: 0.5 });
  // Rolling pin.
  g.roundRect(700, 446, 70, 12, 6).fill(0x9c6a3c);
  g.circle(696, 452, 4).fill(0x7a4a26);
  g.circle(774, 452, 4).fill(0x7a4a26);
  // Morning roll on the counter end.
  const roll = new Graphics();
  roll.ellipse(0, 0, 20, 12).fill(0xd9a05a);
  roll.ellipse(0, -3, 20, 9).fill(0xe8b96e);
  roll.moveTo(-10, -6).quadraticCurveTo(0, -10, 10, -6).stroke({ width: 2, color: 0x8f5a28 });
  roll.position.set(790, 446);
  g.addChild(roll);
  return g;
}

/** Draw the mixing bowl (empty, or holding dough — swapped by game.js). */
function drawBowl() {
  const bowl = new Container();
  const g = new Graphics();
  // Bowl: cream ceramic with a sage band.
  g.moveTo(-34, -14).quadraticCurveTo(-34, 16, 0, 16).quadraticCurveTo(34, 16, 34, -14).closePath()
    .fill(0xfff6e0);
  g.moveTo(-34, -14).quadraticCurveTo(-34, 16, 0, 16).quadraticCurveTo(34, 16, 34, -14).closePath()
    .stroke({ width: 2, color: 0x8a6a3a });
  g.moveTo(-33, -6).quadraticCurveTo(0, 2, 33, -6).stroke({ width: 4, color: 0x7d9b6a });
  // Spoon sticking out.
  g.roundRect(18, -34, 7, 26, 3).fill(0x9c6a3c);
  g.ellipse(21, -36, 7, 9).fill(0x9c6a3c);
  bowl.addChild(g);
  // Dough blob (hidden until mixed).
  const dough = new Graphics();
  dough.ellipse(0, -8, 26, 10).fill(0xe8b96e);
  dough.ellipse(0, -11, 26, 8).fill(0xf2cd8a);
  dough.circle(-8, -14, 3).fill(0xd9a05a);
  dough.circle(6, -15, 2.5).fill(0xd9a05a);
  dough.visible = false;
  bowl.addChild(dough);
  bowl.position.set(600, 448);
  return { bowl, dough };
}

/** Draw the pantry door (locked padlock is a separate node). */
function drawPantryDoor(g) {
  g.roundRect(368, 216, 84, 304, 6).fill(0x7a4a26);
  g.roundRect(368, 216, 84, 304, 6).stroke({ width: 3, color: 0x4a2c14 });
  g.rect(376, 224, 68, 130).fill({ color: 0x8a5a30, alpha: 0.6 });
  g.rect(376, 362, 68, 150).fill({ color: 0x8a5a30, alpha: 0.6 });
  g.rect(368, 352, 84, 6).fill(0x4a2c14);
  // Brass knob.
  const knob = new Graphics();
  knob.circle(436, 368, 7).fill(PALETTE.gold);
  knob.circle(436, 368, 7).stroke({ width: 1.5, color: 0x8a6a1a });
  g.addChild(knob);
  // Padlock (hidden once unlocked).
  const lock = new Graphics();
  lock.roundRect(-11, -4, 22, 18, 4).fill(0xd9b23a);
  lock.roundRect(-11, -4, 22, 18, 4).stroke({ width: 1.5, color: 0x8a6a1a });
  lock.arc(0, -4, 8, Math.PI, 0).stroke({ width: 3, color: 0x8a8a8a });
  lock.circle(0, 4, 2.5).fill(0x3a2417);
  lock.position.set(410, 330);
  g.addChild(lock);
  return lock;
}

/** Draw the main door + dawn bell above it. */
function drawMainDoor(g) {
  // Door.
  g.roundRect(1060, 150, 170, 370, 8).fill(0x6b4a2e);
  g.roundRect(1060, 150, 170, 370, 8).stroke({ width: 3, color: 0x4a2c14 });
  g.rect(1072, 162, 146, 170).fill({ color: 0x7d5a38, alpha: 0.7 });
  g.rect(1072, 344, 146, 164).fill({ color: 0x7d5a38, alpha: 0.7 });
  g.circle(1212, 350, 8).fill(PALETTE.gold);
  // Round window in the door, dawn light through it.
  const win = new Graphics();
  win.circle(1145, 250, 34).fill(vGradient(0xffe9a8, 0xffc46b));
  win.circle(1145, 250, 34).stroke({ width: 4, color: 0x4a2c14 });
  win.moveTo(1111, 250).lineTo(1179, 250).stroke({ width: 3, color: 0x4a2c14 });
  win.moveTo(1145, 216).lineTo(1145, 284).stroke({ width: 3, color: 0x4a2c14 });
  g.addChild(win);
  // Dawn bell above the door.
  const bell = new Graphics();
  bell.moveTo(1118, 96).lineTo(1182, 96).lineTo(1174, 66).lineTo(1126, 66).closePath().fill(PALETTE.gold);
  bell.circle(1150, 100, 4).fill(0x8a6a1a);
  bell.rect(1146, 58, 8, 10).fill(0x8a6a1a);
  g.addChild(bell);
  return g;
}

/** Flour sacks piled by the door. */
function drawSacks(g) {
  const sacks = [
    { x: 1030, y: 492, w: 62, h: 40, tilt: -0.06 },
    { x: 1092, y: 488, w: 58, h: 44, tilt: 0.05 },
    { x: 1062, y: 452, w: 56, h: 36, tilt: 0 },
  ];
  for (const s of sacks) {
    const sack = new Graphics();
    sack.roundRect(-s.w / 2, -s.h / 2, s.w, s.h, 12).fill(0xf3e3bd);
    sack.roundRect(-s.w / 2, -s.h / 2, s.w, s.h, 12).stroke({ width: 2, color: 0x8a6a3a });
    sack.moveTo(-s.w / 2 + 8, -s.h / 2 + 4).lineTo(s.w / 2 - 8, -s.h / 2 + 4).stroke({ width: 2, color: 0x8a6a3a, alpha: 0.6 });
    sack.position.set(s.x, s.y);
    sack.rotation = s.tilt;
    g.addChild(sack);
  }
  return g;
}

/** The recipe board on the wall. */
function drawBoard(g) {
  const board = new Graphics();
  board.roundRect(500, 64, 200, 112, 8).fill(0x3a4a3a);
  board.roundRect(500, 64, 200, 112, 8).stroke({ width: 6, color: 0x7a4a26 });
  g.addChild(board);
  const t = new Text({
    text: 'TODAY’S ORDERS\n1. Sunrise Loaf\n   before the bell\n2. Honey · Seeds · Flour\n   Mix · Bake · Serve',
    style: { fontFamily: 'Georgia, serif', fontSize: 13, fill: 0xfff6e0, align: 'left', lineHeight: 18 },
  });
  t.position.set(514, 76);
  g.addChild(t);
  return g;
}

/** Build the bakery scene. Returns the container and the live nodes game.js drives. */
export function buildBakeryScene(rng) {
  const root = new Container();
  // Backdrop first, as root siblings: wall, floor, morning light wash.
  // (A Graphics renders its own shapes UNDER its children, so the wall
  // must not be a child of the props layer — it would cover the props.)
  root.addChild(paintWall(1280, 480, rng));
  root.addChild(paintFloor(0, FLOOR_Y, 1280, 80, rng));
  root.addChild(glowSprite(radialTexture(900, '255,215,106', 0.26, 0), 840, 210, 900));

  // One props layer holds the oven, doors, table, window and sacks.
  const g = new Graphics();
  root.addChild(g);

  const oven = drawOven(g, rng);
  const lock = drawPantryDoor(g);
  drawTable(g);
  drawWindow(g, rng);
  drawMainDoor(g);
  drawSacks(g);
  drawBoard(g);
  const { bowl, dough } = drawBowl();
  root.addChild(bowl);

  // Characters.
  const mira = buildMira();
  mira.position.set(640, 512);
  const tomas = buildTomas();
  tomas.position.set(1150, 512);
  const cat = buildCat();
  cat.position.set(330, 512);
  const mayor = buildMayor();
  mayor.position.set(1150, 512);
  mayor.visible = false;
  root.addChild(mira, tomas, cat, mayor);

  // Dust motes drifting in the light (seeded positions, animated by ticker).
  const motes = [];
  for (let i = 0; i < 22; i++) {
    const m = new Graphics();
    m.circle(0, 0, rng.range(1, 2.6)).fill({ color: 0xffe9a8, alpha: rng.range(0.25, 0.6) });
    m.position.set(rng.range(60, 1220), rng.range(90, 480));
    m.userData = { baseX: m.position.x, baseY: m.position.y, phase: rng.next() * Math.PI * 2, speed: rng.range(0.2, 0.7) };
    motes.push(m);
    root.addChild(m);
  }

  // Hotspot rings + invisible hit zones.
  const rings = new Map();
  const hits = new Map();
  for (const hs of SCENES.bakery.hotspots) {
    const ring = hotspotRing(hs.x, hs.y, hs.r * 0.5);
    ring.alpha = 0.85;
    ring.userData = { baseAlpha: 0.85, phase: rng.next() * Math.PI * 2 };
    root.addChild(ring);
    rings.set(hs.id, ring);
    const hit = new Graphics();
    hit.circle(0, 0, hs.r).fill({ color: 0xffffff, alpha: 0 });
    hit.position.set(hs.x, hs.y);
    hit.eventMode = 'static';
    hit.cursor = 'pointer';
    root.addChild(hit);
    hits.set(hs.id, hit);
  }

  // Vignette last, over the scene but under the HUD.
  root.addChild(paintVignette(1280, 720));
  return { root, mira, tomas, cat, mayor, ovenGlow: oven.glow, ovenMouth: oven.mouth, bowl, dough, lock, rings, hits, motes };
}

/** Build the pantry scene (small back room). */
export function buildPantryScene(rng) {
  const root = new Container();
  // Backdrop as root siblings (see buildBakeryScene for why).
  root.addChild(paintWall(1280, 480, rng));
  root.addChild(paintFloor(0, FLOOR_Y, 1280, 80, rng));

  // Shelves with jars.
  const shelves = new Graphics();
  for (const sy of [200, 300, 400]) {
    shelves.rect(220, sy, 840, 14).fill(0x7a4a26);
    shelves.rect(220, sy, 840, 14).stroke({ width: 2, color: 0x4a2c14 });
  }
  // Jars on the shelves (seeded tints).
  const jarColors = [0xc06a42, 0x7d9b6a, 0xe08a1e, 0x8a5a8a, 0xb45a38, 0xd9a05a];
  for (let shelf = 0; shelf < 3; shelf++) {
    for (let i = 0; i < 7; i++) {
      const jx = 250 + i * 118 + rng.range(-8, 8);
      const jy = 200 + shelf * 100;
      const jw = rng.range(34, 48);
      const jh = rng.range(46, 66);
      const jc = rng.pick(jarColors);
      shelves.roundRect(jx, jy - jh, jw, jh, 8).fill(jc);
      shelves.roundRect(jx, jy - jh, jw, jh, 8).stroke({ width: 2, color: 0x4a2c14, alpha: 0.7 });
      shelves.rect(jx + 4, jy - jh - 8, jw - 8, 10).fill(0x8a6a3a);
      shelves.rect(jx + 8, jy - jh + 12, jw - 16, 14).fill({ color: 0xfff6e0, alpha: 0.85 });
    }
  }
  root.addChild(shelves);

  // The honey jar: bigger, glowing, centre of the middle shelf.
  const honey = new Graphics();
  honey.roundRect(-30, -44, 60, 62, 12).fill(0xe08a1e);
  honey.roundRect(-30, -44, 60, 62, 12).stroke({ width: 3, color: 0x8f4a08 });
  honey.ellipse(0, -30, 24, 8).fill(0xffc46b);
  honey.rect(-24, -52, 48, 12).fill(0x8a6a3a);
  honey.rect(-18, -22, 36, 16).fill({ color: 0xfff6e0, alpha: 0.9 });
  honey.position.set(640, 252);
  const honeyGlow = glowSprite(radialTexture(300, '255,196,107', 0.5, 0), 640, 232, 300);
  root.addChild(honeyGlow, honey);

  // Hanging herbs.
  const herbs = new Graphics();
  for (const hx of [860, 890, 920]) {
    herbs.moveTo(hx, 130).lineTo(hx, 168).stroke({ width: 2, color: 0x8a6a3a });
    herbs.ellipse(hx, 182, 10, 22).fill(0x5c7a4e);
    herbs.ellipse(hx, 182, 10, 22).stroke({ width: 1.5, color: 0x3a4a2a });
  }
  root.addChild(herbs);

  // Flour bin.
  const bin = new Graphics();
  bin.roundRect(260, 440, 90, 80, 8).fill(0x9c6a3c);
  bin.roundRect(260, 440, 90, 80, 8).stroke({ width: 2, color: 0x4a2c14 });
  bin.ellipse(305, 442, 40, 10).fill(0xfff6e0);
  root.addChild(bin);

  // Back door (arrow).
  const back = new Graphics();
  back.roundRect(1080, 380, 120, 140, 8).fill(0x6b4a2e);
  back.roundRect(1080, 380, 120, 140, 8).stroke({ width: 3, color: 0x4a2c14 });
  back.moveTo(1120, 450).lineTo(1160, 430).lineTo(1160, 442).lineTo(1180, 442).lineTo(1180, 458).lineTo(1160, 458).lineTo(1160, 470).lineTo(1120, 450).closePath()
    .fill(0xffd76a);
  root.addChild(back);

  // Title chip.
  const title = new Text({
    text: 'THE PANTRY',
    style: { fontFamily: 'Georgia, serif', fontSize: 26, fontStyle: 'italic', fill: 0x3a2417 },
  });
  title.anchor.set(0.5, 0);
  title.position.set(640, 52);
  const chip = new Graphics();
  chip.roundRect(0, 0, title.width + 36, 40, 20).fill({ color: 0xfff6e0, alpha: 0.92 });
  chip.roundRect(0, 0, title.width + 36, 40, 20).stroke({ width: 2, color: 0x8a6a3a });
  chip.position.set(640 - (title.width + 36) / 2, 48);
  root.addChild(chip, title);

  // Hotspot rings + hit zones.
  const rings = new Map();
  const hits = new Map();
  for (const hs of SCENES.pantry.hotspots) {
    const ring = hotspotRing(hs.x, hs.y, hs.r * 0.5);
    ring.alpha = 0.85;
    ring.userData = { baseAlpha: 0.85, phase: rng.next() * Math.PI * 2 };
    root.addChild(ring);
    rings.set(hs.id, ring);
    const hit = new Graphics();
    hit.circle(0, 0, hs.r).fill({ color: 0xffffff, alpha: 0 });
    hit.position.set(hs.x, hs.y);
    hit.eventMode = 'static';
    hit.cursor = 'pointer';
    root.addChild(hit);
    hits.set(hs.id, hit);
  }

  root.addChild(paintVignette(1280, 720));
  return { root, honey, honeyGlow, rings, hits };
}

/** A parchment label chip that follows the hovered hotspot. */
export function makeTooltip() {
  const c = new Container();
  const bg = new Graphics();
  const t = new Text({ text: '', style: { fontFamily: 'Georgia, serif', fontSize: 16, fontStyle: 'italic', fill: 0x3a2417 } });
  t.anchor.set(0.5, 0.5);
  c.addChild(bg, t);
  c.visible = false;
  c.userData = { bg, t };
  return c;
}

/** Resize the tooltip chip to fit its text. */
export function setTooltip(c, text, x, y) {
  const { bg, t } = c.userData;
  t.text = text;
  const w = t.width + 22;
  const h = 28;
  bg.clear();
  bg.roundRect(-w / 2, -h / 2, w, h, 14).fill({ color: 0xfff6e0, alpha: 0.95 });
  bg.roundRect(-w / 2, -h / 2, w, h, 14).stroke({ width: 1.5, color: 0x8a6a3a });
  c.position.set(Math.max(w / 2 + 6, Math.min(1280 - w / 2 - 6, x)), y);
  c.visible = true;
}
