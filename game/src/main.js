// main.js — boot the Sunrise Bakery.
// One job: build the PixiJS app, assemble the scenes + HUD + game, wire
// input, and run the ticker. In ?shot= mode it stages one deterministic
// screenshot state and freezes the ambient clock so the render is stable.

import { Application, Container, Graphics, Rectangle, Text } from 'pixi.js';
import { makeRng } from './rng.js';
import { GAME } from './world.js';
import { buildBakeryScene, buildPantryScene, makeTooltip } from './scene.js';
import { buildHud, renderLog } from './hud.js';
import { BakeryGame } from './game.js';
import { wireInput } from './input.js';
import { stageShot } from './stage.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const frozen = shotName !== null;

const app = new Application();
await app.init({
  width: 1280,
  height: 720,
  resolution: 1,
  antialias: true,
  background: 0x2b1d16,
});

document.getElementById('wrap').appendChild(app.canvas);

const rng = makeRng(GAME.seed);
const bakery = buildBakeryScene(rng);
const pantry = buildPantryScene(rng);
const hud = buildHud();
const tooltip = makeTooltip();

bakery.root.visible = true;
pantry.root.visible = false;

app.stage.addChild(bakery.root, pantry.root, hud.root, tooltip);

const refs = {
  app,
  bakery,
  pantry,
  hud,
  tooltip,
  pixi: { Container, Graphics, Rectangle, Text },
};

const game = new BakeryGame(refs);
game.renderInventory();
game.renderTopBar();
renderLog(hud.live, game.state.log);

wireInput(app, game, refs);

if (shotName) stageShot(game, refs, shotName);

const bootTime = performance.now();
app.ticker.add((ticker) => {
  if (frozen) {
    // Deterministic frame: no clock, no walk, ambient animation frozen.
    game.update(0, 1200);
  } else {
    game.update(ticker.deltaMS, performance.now() - bootTime);
  }
});

// QA hook: a live snapshot of the game, plus the game itself for driving.
window.__bakery = {
  version: 'sunrise-bakery/1',
  shot: shotName,
  frozen,
  snapshot: () => game.snapshot(),
  game,
};
window.__shotReady = true;
