// input.js — pointer and keyboard input for the Sunrise Bakery.
// One job: turn canvas pointer events into game actions — hover a hotspot
// and a tooltip names it (criterion 3: a cursor that says what answers
// back), click a hotspot and Mira walks there and uses it, click the
// floor and she walks there. Keyboard: M mute, R restart, Esc close.
//
// Event routing: hotspot hit-zones and the dialogue box are interactive
// children of the stage, so a tap's target tells us where it landed —
// the stage handler only acts on taps that hit the stage itself (floor)
// or a hotspot zone, never on taps the dialogue box already handled.

import { setTooltip } from './scene.js';
import { SCENES } from './world.js';
import { audioContext } from './audio.js';

/** Wire all input for one game instance. */
export function wireInput(app, game, refs) {
  const stage = app.stage;

  /** The hotspot definition under a stage point, or null. */
  function hotspotAt(x, y) {
    for (const hs of SCENES[game.scene].hotspots) {
      const dx = x - hs.x;
      const dy = y - hs.y;
      if (dx * dx + dy * dy <= hs.r * hs.r) return hs;
    }
    return null;
  }

  // Hover: tooltip + cursor that says what answers back.
  stage.eventMode = 'static';
  stage.hitArea = app.screen;
  stage.on('pointermove', (e) => {
    const p = e.global;
    const hs = hotspotAt(p.x, p.y);
    if (hs && !game.dialogueNode) {
      setTooltip(refs.tooltip, `${hs.verb} · ${hs.label}`, p.x, p.y - 30);
      app.canvas.style.cursor = 'pointer';
    } else {
      refs.tooltip.visible = false;
      app.canvas.style.cursor = 'default';
    }
  });

  // Click: dialogue first, then hotspot (walk + use), then floor (walk).
  stage.on('pointertap', (e) => {
    const p = e.global;
    const dlg = refs.hud.live.dialogue;
    // A tap inside the dialogue box (choice buttons included): let it be.
    // Checked by POINT, not by event target — picking a choice rebuilds
    // the choice buttons mid-dispatch, which severs the target's parent
    // chain, so isUnder(target, dlg) would wrongly say "outside" and the
    // handler below would close the very dialogue the choice just opened.
    if (dlg.visible) {
      const b = dlg.getBounds();
      if (p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y && p.y <= b.y + b.height) return;
    }
    if (game.dialogueNode) {
      // Tap outside the box while talking: close the conversation.
      game.closeDialogue();
      return;
    }
    const hs = hotspotAt(p.x, p.y);
    if (hs) {
      game.clickHotspot(hs.id);
      return;
    }
    // Empty floor inside the scene: just walk there.
    if (p.y > 40 && p.y < 600) game.walkTo(p.x, null);
  });

  // The dialogue box has no tap handler of its own: the stage handler
  // above closes the conversation on any tap outside a choice button.
  // (A handler here would fire on the SAME tap that picks a choice — the
  // event bubbles button -> choiceRow -> box — and would instantly close
  // a choice-less node like tomasKey right after it opened.)

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') return;
    game.onKey(e.key);
  });

  // First pointer interaction unlocks the audio context.
  app.canvas.addEventListener('pointerdown', () => audioContext(), { once: true });
}
