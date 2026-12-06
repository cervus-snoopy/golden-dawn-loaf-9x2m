// hud.js — the Sunrise Bakery's interface chrome.
// One job: everything that is not the scene itself — the top bar (clock,
// orders, score), the objective log, the event banner, the dialogue box,
// the inventory strip and the content strip. All of it is drawn with
// PixiJS Text + Graphics so the whole game stays inside one canvas.
//
// The winner pattern from earlier game editions: a cover that reads at a
// glance — dense numbers in the HUD, an event banner, a log, and a strip
// that counts the whole game. This file is where that density lives.

import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { PALETTE, paintParchment } from './paint.js';
import { GAME, ITEMS } from './world.js';
import { makeRng } from './rng.js';

const hudRng = makeRng(987654321);

function serif(size, fill, extra = {}) {
  return { fontFamily: 'Georgia, serif', fontSize: size, fill, ...extra };
}

/** Format a game clock minute as "06:47". */
export function formatClock(min) {
  const h = Math.floor(min / 60);
  const m = Math.floor(min % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Draw one inventory item icon (a tiny painted picture) into a Graphics. */
export function drawItemIcon(kind, size = 40) {
  const g = new Graphics();
  const s = size / 40;
  g.scale.set(s);
  if (kind === 'card') {
    g.roundRect(-14, -18, 28, 36, 3).fill(0xfff6e0);
    g.roundRect(-14, -18, 28, 36, 3).stroke({ width: 2, color: 0x8a6a3a });
    g.moveTo(-9, -8).lineTo(9, -8).stroke({ width: 2, color: 0x8a6a3a });
    g.moveTo(-9, -1).lineTo(9, -1).stroke({ width: 2, color: 0x8a6a3a });
    g.moveTo(-9, 6).lineTo(2, 6).stroke({ width: 2, color: 0x8a6a3a });
    g.circle(8, 9, 3).fill(0xe08a1e);
  } else if (kind === 'spoon') {
    g.roundRect(-3, -6, 6, 26, 3).fill(0x9c6a3c);
    g.ellipse(0, -12, 8, 11).fill(0x9c6a3c);
    g.ellipse(0, -12, 8, 11).stroke({ width: 1.5, color: 0x7a4a26 });
  } else if (kind === 'key') {
    g.circle(-8, -8, 8).fill(PALETTE.gold);
    g.circle(-8, -8, 4).fill(0x8a6a1a);
    g.roundRect(-1, -10, 18, 5, 2).fill(PALETTE.gold);
    g.rect(10, -5, 4, 8).fill(PALETTE.gold);
    g.rect(15, -5, 4, 6).fill(PALETTE.gold);
  } else if (kind === 'jar') {
    g.roundRect(-13, -12, 26, 28, 6).fill(0xe08a1e);
    g.roundRect(-13, -12, 26, 28, 6).stroke({ width: 2, color: 0x8f4a08 });
    g.rect(-10, -18, 20, 7).fill(0x8a6a3a);
    g.rect(-9, -4, 18, 9).fill({ color: 0xfff6e0, alpha: 0.9 });
  } else if (kind === 'seeds') {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      g.ellipse(Math.cos(a) * 9, Math.sin(a) * 9 - 2, 4, 6).fill(0x3a2417);
    }
    g.circle(0, -2, 5).fill(0x6b3a1e);
  } else if (kind === 'sack') {
    g.roundRect(-14, -12, 28, 30, 8).fill(0xf3e3bd);
    g.roundRect(-14, -12, 28, 30, 8).stroke({ width: 2, color: 0x8a6a3a });
    g.moveTo(-14, -12).lineTo(14, -12).stroke({ width: 3, color: 0x8a6a3a });
    g.ellipse(0, 2, 10, 6).fill(0xfff6e0);
  } else if (kind === 'dough') {
    g.ellipse(0, 2, 18, 11).fill(0xe8b96e);
    g.ellipse(0, -1, 18, 9).fill(0xf2cd8a);
    g.circle(-7, -6, 3).fill(0xd9a05a);
    g.circle(7, -7, 2.5).fill(0xd9a05a);
  } else if (kind === 'loaf') {
    g.ellipse(0, 0, 19, 11).fill(0xd9a05a);
    g.ellipse(0, -3, 19, 9).fill(0xe8b96e);
    g.moveTo(-11, -6).quadraticCurveTo(0, -10, 11, -6).stroke({ width: 2.5, color: 0x8f5a28 });
    g.moveTo(-11, -1).quadraticCurveTo(0, -5, 11, -1).stroke({ width: 2, color: 0x8f5a28, alpha: 0.7 });
  } else if (kind === 'roll') {
    g.ellipse(0, 0, 16, 10).fill(0xd9a05a);
    g.ellipse(0, -3, 16, 8).fill(0xe8b96e);
  }
  return g;
}

/** Build the whole HUD. Returns the container plus live nodes + updaters. */
export function buildHud() {
  const root = new Container();
  const live = {};

  // ---- Top bar ------------------------------------------------------------
  const bar = new Graphics();
  bar.rect(0, 0, 1280, 40).fill(0x2b1d16);
  bar.rect(0, 40, 1280, 2).fill(PALETTE.gold);
  root.addChild(bar);

  const title = new Text({
    text: '☀  SUNRISE BAKERY',
    style: serif(20, 0xffd76a, { fontStyle: 'bold' }),
  });
  title.position.set(14, 9);
  root.addChild(title);

  const clockText = new Text({ text: '', style: serif(20, 0xfff6e0, { fontStyle: 'bold' }) });
  clockText.anchor.set(0.5, 0);
  clockText.position.set(640, 9);
  root.addChild(clockText);
  live.clockText = clockText;

  const ordersText = new Text({ text: '', style: serif(16, 0xfff6e0) });
  ordersText.anchor.set(1, 0);
  ordersText.position.set(1000, 11);
  root.addChild(ordersText);
  live.ordersText = ordersText;

  const scoreText = new Text({ text: '', style: serif(18, 0xffd76a, { fontStyle: 'bold' }) });
  scoreText.anchor.set(1, 0);
  scoreText.position.set(1266, 9);
  root.addChild(scoreText);
  live.scoreText = scoreText;

  // ---- Objective log (left, parchment, timestamped) ------------------------
  const logBg = paintParchment(268, 160, hudRng);
  logBg.position.set(8, 48);
  logBg.alpha = 0.94;
  root.addChild(logBg);
  const logTitle = new Text({ text: '— THE MORNING SO FAR —', style: serif(12, 0x8a6a3a, { fontStyle: 'bold' }) });
  logTitle.position.set(20, 54);
  root.addChild(logTitle);
  const logLines = [];
  for (let i = 0; i < 3; i++) {
    const t = new Text({ text: '', style: serif(13, 0x3a2417, { lineHeight: 17, wordWrap: true, wordWrapWidth: 244 }) });
    t.position.set(20, 74);
    root.addChild(t);
    logLines.push(t);
  }
  live.logLines = logLines;

  // ---- Event banner (centre-top, appears on discoveries) ------------------
  const banner = new Container();
  const bannerBg = new Graphics();
  const bannerText = new Text({ text: '', style: serif(18, 0x2b1d16, { fontStyle: 'bold' }) });
  bannerText.anchor.set(0.5, 0.5);
  banner.addChild(bannerBg, bannerText);
  banner.position.set(640, 62);
  banner.visible = false;
  // userData is undefined on a fresh Container in this Pixi build — the
  // banner's auto-hide reads it every frame, so initialise it here.
  banner.userData = { until: 0 };
  root.addChild(banner);
  live.banner = banner;
  live.bannerText = bannerText;
  live.bannerBg = bannerBg;

  /** Show the banner with a message; it hides itself after a few seconds. */
  live.showBanner = (msg) => {
    bannerText.text = msg;
    const w = bannerText.width + 44;
    const h = 38;
    bannerBg.clear();
    bannerBg.roundRect(-w / 2, -h / 2, w, h, 19).fill({ color: 0xffd76a, alpha: 0.97 });
    bannerBg.roundRect(-w / 2, -h / 2, w, h, 19).stroke({ width: 2, color: 0x8a6a1a });
    banner.visible = true;
    banner.userData.until = performance.now() + 3600;
  };
  live.hideBanner = () => { banner.visible = false; };

  // ---- Dialogue box (bottom of the scene, parchment) -----------------------
  const dlg = new Container();
  const dlgBg = paintParchment(880, 108, hudRng);
  dlg.addChild(dlgBg);
  const dlgSpeaker = new Text({ text: '', style: serif(15, 0x8a4a2a, { fontStyle: 'bold' }) });
  dlgSpeaker.position.set(18, 10);
  dlg.addChild(dlgSpeaker);
  const dlgText = new Text({ text: '', style: serif(18, 0x3a2417, { wordWrap: true, wordWrapWidth: 840, lineHeight: 24 }) });
  dlgText.position.set(18, 32);
  dlg.addChild(dlgText);
  dlg.position.set(200, 500);
  dlg.visible = false;
  root.addChild(dlg);
  live.dialogue = dlg;
  live.dialogueSpeaker = dlgSpeaker;
  live.dialogueText = dlgText;

  // Choice buttons live inside the dialogue box (created on demand).
  const choiceRow = new Container();
  choiceRow.position.set(18, 72);
  dlg.addChild(choiceRow);
  live.choiceRow = choiceRow;

  // Continue hint ("click to continue") for dialogue without choices.
  const contHint = new Text({ text: 'click to continue ▸', style: serif(13, 0x8a6a3a, { fontStyle: 'italic' }) });
  contHint.anchor.set(1, 0);
  contHint.position.set(862, 84);
  dlg.addChild(contHint);
  live.contHint = contHint;

  // ---- Inventory strip (bottom) -------------------------------------------
  const invBg = new Graphics();
  invBg.rect(0, 636, 1280, 64).fill(0x2b1d16);
  invBg.rect(0, 636, 1280, 2).fill(PALETTE.gold);
  root.addChild(invBg);
  const invLabel = new Text({ text: 'POCKETS', style: serif(13, 0xffd76a, { fontStyle: 'bold' }) });
  invLabel.position.set(14, 656);
  root.addChild(invLabel);

  const slots = new Container();
  slots.position.set(110, 642);
  root.addChild(slots);
  live.slots = slots;

  // Selected-item hint on the right of the strip.
  const invHint = new Text({ text: '', style: serif(14, 0xfff6e0, { fontStyle: 'italic' }) });
  invHint.anchor.set(1, 0.5);
  invHint.position.set(1266, 668);
  root.addChild(invHint);
  live.invHint = invHint;

  // ---- Content strip (very bottom) ----------------------------------------
  const strip = new Text({
    text: GAME.contentStrip,
    style: serif(13, 0xffd76a, { fontStyle: 'italic' }),
  });
  strip.anchor.set(0.5, 0.5);
  strip.position.set(640, 710);
  root.addChild(strip);

  // ---- Win / lose overlay ---------------------------------------------------
  const overlay = new Container();
  const dim = new Graphics();
  dim.rect(0, 0, 1280, 720).fill({ color: 0x1d0f08, alpha: 0.55 });
  overlay.addChild(dim);
  const panel = paintParchment(640, 300, hudRng);
  panel.position.set(320, 190);
  overlay.addChild(panel);
  const ovTitle = new Text({ text: '', style: serif(34, 0x8a4a2a, { fontStyle: 'bold', align: 'center' }) });
  ovTitle.anchor.set(0.5, 0);
  ovTitle.position.set(640, 214);
  overlay.addChild(ovTitle);
  const ovText = new Text({ text: '', style: serif(18, 0x3a2417, { align: 'center', wordWrap: true, wordWrapWidth: 560, lineHeight: 25 }) });
  ovText.anchor.set(0.5, 0);
  ovText.position.set(640, 268);
  overlay.addChild(ovText);
  const ovScore = new Text({ text: '', style: serif(20, 0x8a4a2a, { fontStyle: 'bold', align: 'center' }) });
  ovScore.anchor.set(0.5, 0);
  ovScore.position.set(640, 392);
  overlay.addChild(ovScore);
  const ovHint = new Text({ text: '', style: serif(14, 0x8a6a3a, { fontStyle: 'italic', align: 'center' }) });
  ovHint.anchor.set(0.5, 0);
  ovHint.position.set(640, 436);
  overlay.addChild(ovHint);
  overlay.visible = false;
  root.addChild(overlay);
  live.overlay = overlay;
  live.ovTitle = ovTitle;
  live.ovText = ovText;
  live.ovScore = ovScore;
  live.ovHint = ovHint;

  // ---- Mute + help chips (top-right corner of the scene) -------------------
  const muteChip = new Text({ text: '♪ M: sound on', style: serif(13, 0xfff6e0) });
  muteChip.anchor.set(1, 0);
  muteChip.position.set(1272, 48);
  root.addChild(muteChip);
  live.muteChip = muteChip;

  return { root, live };
}

/** Rebuild the inventory strip from the game's item list. */
export function renderInventory(live, items, selectedId, onSelect) {
  const slots = live.slots;
  slots.removeChildren();
  const slotW = 76;
  items.forEach((item, i) => {
    const slot = new Container();
    const bg = new Graphics();
    const selected = item.id === selectedId;
    bg.roundRect(0, 0, 68, 52, 8).fill(selected ? 0x8a6a3a : 0x4a2c14);
    bg.roundRect(0, 0, 68, 52, 8).stroke({ width: selected ? 3 : 1.5, color: selected ? 0xffd76a : 0x8a6a3a });
    slot.addChild(bg);
    const icon = drawItemIcon(item.kind, 36);
    icon.position.set(34, 22);
    slot.addChild(icon);
    const label = new Text({ text: item.label, style: serif(10, 0xfff6e0, { align: 'center' }) });
    label.anchor.set(0.5, 0);
    label.position.set(34, 40);
    slot.addChild(label);
    slot.position.set(i * slotW, 0);
    slot.eventMode = 'static';
    // Same Pixi v8 rule as the choice buttons: a Container needs a
    // hitArea, or taps fall through to the stage.
    slot.hitArea = new Rectangle(0, 0, 68, 52);
    slot.cursor = 'pointer';
    slot.on('pointertap', () => onSelect(item.id));
    slots.addChild(slot);
  });
  const sel = items.find((it) => it.id === selectedId);
  live.invHint.text = sel ? `${sel.label} — ${sel.blurb}` : 'Click an item to hold it, then click where it belongs.';
}

/** Write the objective log (last 3 entries, newest last).
 *  Entries wrap to at most two lines and are stacked by measured height:
 *  fixed 24 px slots overlapped as soon as an entry wrapped. */
export function renderLog(live, entries) {
  const last = entries.slice(-3);
  let y = 74;
  live.logLines.forEach((t, i) => {
    let text = last[i] ? `• ${last[i]}` : '';
    if (text.length > 74) text = `${text.slice(0, 73)}…`;
    t.text = text;
    t.position.y = y;
    y += t.height + 7;
  });
}

/** Update the top bar numbers. */
export function renderTopBar(live, clockMin, bellMin, ordersLeft, score) {
  const minsLeft = Math.max(0, Math.ceil(bellMin - clockMin));
  live.clockText.text = `${formatClock(clockMin)}  ·  bell in ${minsLeft} min`;
  live.ordersText.text = `Orders: ${ordersLeft} left`;
  live.scoreText.text = `★ ${score}`;
}
