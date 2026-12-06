// characters.js — the Sunrise Bakery's people, drawn as vector figures.
// One job: build each character as a PixiJS Container with a clear
// silhouette that reads at a glance (criterion 4): Mira the apprentice,
// Tomas the miller, Napoleon the cat, and Mayor Alda.
//
// Figures are drawn facing left or right with a `facing` flag, and Mira
// has a simple two-frame walk (bob + leg swing) driven by game.js.

import { Container, Graphics, Text } from 'pixi.js';
import { PALETTE } from './paint.js';

/** Small label chip under a character (name in a parchment pill). */
export function nameChip(name) {
  const c = new Container();
  const t = new Text({ text: name, style: { fontFamily: 'Georgia, serif', fontSize: 15, fontStyle: 'italic', fill: 0x3a2417 } });
  t.anchor.set(0.5, 0.5);
  const padX = 10;
  const w = t.width + padX * 2;
  const h = 22;
  const bg = new Graphics();
  bg.roundRect(-w / 2, -h / 2, w, h, 11).fill({ color: 0xfff6e0, alpha: 0.92 });
  bg.roundRect(-w / 2, -h / 2, w, h, 11).stroke({ width: 1.5, color: 0x8a6a3a });
  c.addChild(bg, t);
  return c;
}

/** Mira, the apprentice baker: tall silhouette, bun hair, cream apron. */
export function buildMira() {
  const c = new Container();
  const body = new Graphics();
  // Shadow ellipse under her feet.
  body.ellipse(0, 2, 26, 7).fill({ color: 0x000000, alpha: 0.22 });
  // Dress: deep teal, flared.
  body.moveTo(-16, -58).lineTo(16, -58).lineTo(24, 0).lineTo(-24, 0).closePath()
    .fill(0x2e6b6b);
  body.moveTo(-16, -58).lineTo(16, -58).lineTo(24, 0).lineTo(-24, 0).closePath()
    .stroke({ width: 2, color: 0x1d4646 });
  // Apron: cream, with a pocket.
  body.moveTo(-11, -52).lineTo(11, -52).lineTo(15, -6).lineTo(-15, -6).closePath()
    .fill(0xfff6e0);
  body.roundRect(-8, -30, 14, 11, 3).fill({ color: 0xf3e3bd, alpha: 0.9 });
  body.roundRect(-8, -30, 14, 11, 3).stroke({ width: 1, color: 0xd9bd85 });
  // Arms.
  body.roundRect(-22, -52, 8, 26, 4).fill(0x2e6b6b);
  body.roundRect(14, -52, 8, 26, 4).fill(0x2e6b6b);
  // Hands.
  body.circle(-18, -24, 4.5).fill(0xf2c89b);
  body.circle(18, -24, 4.5).fill(0xf2c89b);
  // Head + bun.
  body.circle(0, -70, 13).fill(0xf2c89b);
  body.circle(0, -70, 13).stroke({ width: 1.5, color: 0xd9a86c });
  body.circle(-3, -82, 7).fill(0x4a2c14); // hair bun
  body.arc(-13, -72, 13, Math.PI * 0.6, Math.PI * 1.4).fill(0x4a2c14); // hair cap
  // Face: two eyes, a smile.
  body.circle(-5, -71, 1.8).fill(0x2b1d16);
  body.circle(5, -71, 1.8).fill(0x2b1d16);
  body.arc(0, -66, 5, Math.PI * 0.15, Math.PI * 0.85).stroke({ width: 1.5, color: 0x8a4a2a });
  // Legs + shoes.
  body.roundRect(-11, 0, 8, 12, 3).fill(0x3a2417);
  body.roundRect(3, 0, 8, 12, 3).fill(0x3a2417);
  body.ellipse(-7, 13, 7, 3.5).fill(0x2b1d16);
  body.ellipse(7, 13, 7, 3.5).fill(0x2b1d16);
  c.addChild(body);
  const chip = nameChip('Mira');
  chip.position.set(0, 30);
  c.addChild(chip);
  c.scale.set(1.15);
  return c;
}

/** Tomas, the miller: round silhouette, beard, flat cap, flour-dusted apron. */
export function buildTomas() {
  const c = new Container();
  const body = new Graphics();
  body.ellipse(0, 2, 30, 8).fill({ color: 0x000000, alpha: 0.22 });
  // Coat: dusty brown, round belly.
  body.moveTo(-20, -52).lineTo(20, -52).lineTo(28, 0).lineTo(-28, 0).closePath()
    .fill(0x6b4a2e);
  body.moveTo(-20, -52).lineTo(20, -52).lineTo(28, 0).lineTo(-28, 0).closePath()
    .stroke({ width: 2, color: 0x4a2c14 });
  // Apron, flour-dusted.
  body.moveTo(-13, -48).lineTo(13, -48).lineTo(17, -4).lineTo(-17, -4).closePath()
    .fill({ color: 0xf3e3bd, alpha: 0.95 });
  body.circle(-6, -20, 3).fill({ color: 0xffffff, alpha: 0.7 });
  body.circle(7, -28, 2.5).fill({ color: 0xffffff, alpha: 0.7 });
  // Arms.
  body.roundRect(-27, -48, 9, 24, 4).fill(0x6b4a2e);
  body.roundRect(18, -48, 9, 24, 4).fill(0x6b4a2e);
  body.circle(-22, -22, 5).fill(0xf2c89b);
  body.circle(22, -22, 5).fill(0xf2c89b);
  // Head + beard.
  body.circle(0, -66, 14).fill(0xf2c89b);
  body.circle(0, -66, 14).stroke({ width: 1.5, color: 0xd9a86c });
  // Beard: white, round.
  body.ellipse(0, -56, 11, 9).fill(0xf5f0e0);
  body.ellipse(0, -56, 11, 9).stroke({ width: 1, color: 0xd9d0b8 });
  // Moustache + eyes + nose.
  body.circle(-5, -64, 1.8).fill(0x2b1d16);
  body.circle(5, -64, 1.8).fill(0x2b1d16);
  body.circle(0, -62, 2.5).fill(0xe8b07e);
  // Flat cap.
  body.ellipse(0, -76, 15, 5).fill(0x5c7a4e);
  body.rect(-15, -80, 30, 5).fill(0x5c7a4e);
  // Legs + boots.
  body.roundRect(-13, 0, 9, 12, 3).fill(0x3a2417);
  body.roundRect(4, 0, 9, 12, 3).fill(0x3a2417);
  body.ellipse(-8, 13, 8, 4).fill(0x2b1d16);
  body.ellipse(8, 13, 8, 4).fill(0x2b1d16);
  c.addChild(body);
  const chip = nameChip('Tomas');
  chip.position.set(0, 30);
  c.addChild(chip);
  c.scale.set(1.1);
  return c;
}

/** Napoleon, the orange cat: low, long silhouette, curled tail, green eyes. */
export function buildCat() {
  const c = new Container();
  const body = new Graphics();
  body.ellipse(0, 2, 24, 5).fill({ color: 0x000000, alpha: 0.2 });
  // Body: lying loaf shape.
  body.ellipse(0, -10, 22, 12).fill(0xe08a1e);
  body.ellipse(0, -10, 22, 12).stroke({ width: 1.5, color: 0xb45a28 });
  // Stripes.
  for (const sx of [-14, -6, 2, 10]) {
    body.moveTo(sx, -20).lineTo(sx + 3, -2).stroke({ width: 2.5, color: 0xb45a28, alpha: 0.8 });
  }
  // Head.
  body.circle(20, -16, 10).fill(0xe08a1e);
  body.circle(20, -16, 10).stroke({ width: 1.5, color: 0xb45a28 });
  // Ears.
  body.moveTo(13, -23).lineTo(15, -30).lineTo(19, -24).closePath().fill(0xe08a1e);
  body.moveTo(23, -24).lineTo(27, -30).lineTo(29, -23).closePath().fill(0xe08a1e);
  // Eyes (green), nose, whiskers.
  body.circle(17, -17, 1.8).fill(0x3a7a2a);
  body.circle(23, -17, 1.8).fill(0x3a7a2a);
  body.circle(20, -13, 1.6).fill(0x8a4a2a);
  body.moveTo(12, -14).lineTo(4, -16).stroke({ width: 1, color: 0xfff6e0, alpha: 0.8 });
  body.moveTo(12, -12).lineTo(4, -11).stroke({ width: 1, color: 0xfff6e0, alpha: 0.8 });
  // Tail: curled up behind.
  body.arc(-18, -16, 10, Math.PI * 0.9, Math.PI * 2.1).stroke({ width: 5, color: 0xe08a1e, cap: 'round' });
  body.arc(-18, -16, 10, Math.PI * 0.9, Math.PI * 2.1).stroke({ width: 1.5, color: 0xb45a28, alpha: 0.6, cap: 'round' });
  // Paws.
  body.ellipse(-12, 0, 6, 3).fill(0xf2c89b);
  body.ellipse(6, 0, 6, 3).fill(0xf2c89b);
  c.addChild(body);
  const chip = nameChip('Napoleon');
  chip.position.set(0, 18);
  c.addChild(chip);
  return c;
}

/** Mayor Alda: tall, plum coat, wide hat, gold chain — she arrives at the door. */
export function buildMayor() {
  const c = new Container();
  const body = new Graphics();
  body.ellipse(0, 2, 26, 7).fill({ color: 0x000000, alpha: 0.22 });
  // Coat: plum, long.
  body.moveTo(-15, -60).lineTo(15, -60).lineTo(23, 0).lineTo(-23, 0).closePath()
    .fill(0x6b3a5e);
  body.moveTo(-15, -60).lineTo(15, -60).lineTo(23, 0).lineTo(-23, 0).closePath()
    .stroke({ width: 2, color: 0x4a2440 });
  // Gold chain.
  body.arc(0, -52, 9, Math.PI * 0.15, Math.PI * 0.85).stroke({ width: 2.5, color: PALETTE.gold });
  body.circle(0, -42, 3).fill(PALETTE.gold);
  // Arms.
  body.roundRect(-21, -54, 8, 26, 4).fill(0x6b3a5e);
  body.roundRect(13, -54, 8, 26, 4).fill(0x6b3a5e);
  body.circle(-17, -26, 4.5).fill(0xf2c89b);
  body.circle(17, -26, 4.5).fill(0xf2c89b);
  // Head.
  body.circle(0, -72, 13).fill(0xf2c89b);
  body.circle(0, -72, 13).stroke({ width: 1.5, color: 0xd9a86c });
  body.circle(-5, -73, 1.8).fill(0x2b1d16);
  body.circle(5, -73, 1.8).fill(0x2b1d16);
  body.arc(0, -68, 5, Math.PI * 0.15, Math.PI * 0.85).stroke({ width: 1.5, color: 0x8a4a2a });
  // Wide hat with a feather.
  body.ellipse(0, -82, 22, 6).fill(0x4a2440);
  body.ellipse(0, -86, 11, 7).fill(0x4a2440);
  body.moveTo(12, -88).lineTo(20, -98).stroke({ width: 3, color: PALETTE.gold, cap: 'round' });
  // Legs + shoes.
  body.roundRect(-11, 0, 8, 12, 3).fill(0x3a2417);
  body.roundRect(3, 0, 8, 12, 3).fill(0x3a2417);
  body.ellipse(-7, 13, 7, 3.5).fill(0x2b1d16);
  body.ellipse(7, 13, 7, 3.5).fill(0x2b1d16);
  c.addChild(body);
  const chip = nameChip('Mayor Alda');
  chip.position.set(0, 30);
  c.addChild(chip);
  c.scale.set(1.15);
  return c;
}
