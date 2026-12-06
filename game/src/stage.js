// stage.js — deterministic screenshot staging for the Sunrise Bakery.
// One job: put the real game into an exact, repeatable state for each of
// the four screenshots, using the game's own methods and flags — so every
// screenshot is a genuine render of the game's code, never a composite.
//
// ?shot=cover  — the bakery, Tomas talking, recipe + spoon in the pockets.
// ?shot=pantry — the pantry, honey jar glowing on the middle shelf.
// ?shot=oven   — dough baking, oven glowing, the bell about to ding.
// ?shot=win    — the Sunrise Loaf served, the Mayor at the door, score.
//
// main.js freezes the ambient clock (stageTime 1200 ms) in shot mode, so
// ring pulses and dust motes land on the same pixels every run.

import { LOG_LINES } from './world.js';
import { renderLog } from './hud.js';

function setClock(game, hour, min) {
  game.state.clockMin = hour * 60 + min;
  game.renderTopBar();
}

function setLog(game, lines) {
  game.state.log = lines.slice();
  renderLog(game.refs.hud.live, game.state.log);
}

export function stageShot(game, refs, name) {
  const f = game.flags;
  if (name === 'cover') {
    setClock(game, 6, 31);
    f.talkedTomas = true;
    // Mira stands by Tomas, talking — clear of the oven mouth.
    game.state.mira.x = 950;
    game.state.mira.facing = 1;
    refs.bakery.mira.position.set(950, 512);
    refs.bakery.mira.scale.x = 1.15;
    setLog(game, [LOG_LINES.start]);
    game.openDialogue('tomasFirst');
  } else if (name === 'pantry') {
    setClock(game, 6, 40);
    f.noteRead = true;
    f.hasKey = true;
    f.pantryOpen = true;
    game.state.inventory = ['recipe', 'spoon', 'key'];
    game.state.score = 100;
    game.renderInventory();
    game.renderTopBar();
    refs.bakery.lock.visible = false;
    setLog(game, [LOG_LINES.start, LOG_LINES.key, LOG_LINES.pantry]);
    game.switchScene('pantry');
  } else if (name === 'oven') {
    setClock(game, 6, 47);
    f.noteRead = true;
    f.hasKey = true;
    f.pantryOpen = true;
    f.hasHoney = true;
    f.hasSeeds = true;
    f.hasFlour = true;
    f.bowlHoney = true;
    f.bowlSeeds = true;
    f.bowlFlour = true;
    f.baking = true;
    game.state.ovenTimer = 12;
    game.state.inventory = ['recipe', 'spoon', 'key'];
    game.state.score = 700;
    game.renderInventory();
    game.renderTopBar();
    refs.bakery.lock.visible = false;
    refs.bakery.dough.visible = false;
    setLog(game, [LOG_LINES.start, LOG_LINES.key, LOG_LINES.honey, LOG_LINES.seeds, LOG_LINES.flour, LOG_LINES.dough, LOG_LINES.oven]);
  } else if (name === 'win') {
    setClock(game, 6, 52);
    f.noteRead = true;
    f.hasKey = true;
    f.pantryOpen = true;
    f.hasHoney = true;
    f.hasSeeds = true;
    f.hasFlour = true;
    f.bowlHoney = true;
    f.bowlSeeds = true;
    f.bowlFlour = true;
    f.hasDough = true;
    f.hasLoaf = true;
    f.mayorHere = true;
    game.state.inventory = ['recipe', 'spoon', 'key'];
    game.state.score = 1650;
    game.state.steps = 14;
    game.renderInventory();
    refs.bakery.lock.visible = false;
    refs.bakery.mayor.visible = true;
    refs.bakery.tomas.visible = false;
    setLog(game, [LOG_LINES.start, LOG_LINES.key, LOG_LINES.honey, LOG_LINES.dough, LOG_LINES.oven, LOG_LINES.loaf, LOG_LINES.mayor]);
    game.winGame();
  }
}
