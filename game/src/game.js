// game.js — the Sunrise Bakery's rules: state, puzzles, dialogue, clock.
// One job: decide what happens when Mira walks somewhere, talks to
// someone, or uses an item — and keep score, the dawn clock and the
// win/lose conditions. It owns no drawing; scene.js and hud.js do that.
//
// The dawn loop, in story order:
//   talk to Tomas (read the note) -> brass key -> pantry -> honey jar
//   -> sunseeds from the window box -> flour from the sacks
//   -> honey + seeds + flour into the bowl -> dough
//   -> dough into the oven -> Sunrise Loaf -> serve the Mayor -> win.
// The bell tolls at 07:00: serve before it, or the market opens hungry.

import { GAME, ITEMS, DIALOGUE, LOG_LINES, SCENES } from './world.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { formatClock, renderInventory, renderLog, renderTopBar } from './hud.js';

export const FLOOR_Y = 512; // Mira's feet rest on this line in the bakery.

/** Fresh game state. */
export function freshState() {
  return {
    scene: 'bakery',
    clockMin: GAME.clockStartMin,
    clockAccum: 0, // real seconds accumulated toward the next game-minute
    score: 0,
    flags: {
      noteRead: false, talkedTomas: false, hasKey: false, pantryOpen: false,
      hasHoney: false, hasSeeds: false, hasFlour: false,
      bowlHoney: false, bowlSeeds: false, bowlFlour: false,
      hasDough: false, baking: false, bakeDone: false, hasLoaf: false,
      mayorHere: false, won: false, lost: false, catHint: false,
      rollTaken: false, bellRung: false,
    },
    inventory: ['recipe', 'spoon'],
    selected: null,
    dialogue: null, // current dialogue node id
    log: [LOG_LINES.start],
    mira: { x: 640, y: FLOOR_Y, targetX: null, walking: false, facing: 1, bob: 0, stepParity: 0 },
    ovenTimer: 0, // seconds left on the bake once dough is in
    bakeTotal: 20,
    steps: 0, // hotspot actions taken (shown in the win screen)
  };
}

/** The game: state + the rules that change it. Built once by main.js. */
export class BakeryGame {
  constructor(refs) {
    this.refs = refs; // { bakery, pantry, hud, tooltip, app }
    this.state = freshState();
    this.pendingAction = null; // hotspot to use once Mira arrives
    this.dialogueNode = null;
    this.onWin = null;
    this.onLose = null;
  }

  // ---- helpers ------------------------------------------------------------

  get flags() { return this.state.flags; }
  get scene() { return this.state.scene; }

  addScore(n) { this.state.score += n; }

  log(text) {
    this.state.log.push(`${formatClock(this.state.clockMin)} — ${text}`);
    renderLog(this.refs.hud.live, this.state.log);
  }

  banner(msg) { this.refs.hud.live.showBanner(msg); }

  hasItem(id) { return this.state.inventory.includes(id); }

  giveItem(id) {
    if (this.hasItem(id)) return false;
    this.state.inventory.push(id);
    this.renderInventory();
    return true;
  }

  takeItem(id) {
    const i = this.state.inventory.indexOf(id);
    if (i < 0) return false;
    this.state.inventory.splice(i, 1);
    if (this.state.selected === id) this.state.selected = null;
    this.renderInventory();
    return true;
  }

  renderInventory() {
    const items = this.state.inventory.map((id) => ITEMS[id]);
    renderInventory(this.refs.hud.live, items, this.state.selected, (id) => this.selectItem(id));
  }

  selectItem(id) {
    this.state.selected = this.state.selected === id ? null : id;
    this.renderInventory();
    sfx.talk();
  }

  renderTopBar() {
    const ordersLeft = this.state.flags.won ? 0 : 1;
    renderTopBar(this.refs.hud.live, this.state.clockMin, GAME.clockBellMin, ordersLeft, this.state.score);
  }

  // ---- walking --------------------------------------------------------------

  /** Send Mira walking to x; when she arrives, run `then` (or a hotspot id). */
  walkTo(x, then = null) {
    const m = this.state.mira;
    m.targetX = Math.max(60, Math.min(1220, x));
    m.walking = true;
    m.facing = m.targetX >= m.x ? 1 : -1;
    this.pendingAction = then;
  }

  /** Per-frame walk update (called by main.js's ticker with deltaMS). */
  updateWalk(deltaMS) {
    const m = this.state.mira;
    if (!m.walking || m.targetX === null) return;
    const speed = 0.22; // px per ms
    const dx = m.targetX - m.x;
    const step = speed * deltaMS;
    if (Math.abs(dx) <= step) {
      m.x = m.targetX;
      m.walking = false;
      m.targetX = null;
      m.bob = 0;
      const act = this.pendingAction;
      this.pendingAction = null;
      if (act) this.useHotspot(act);
    } else {
      m.x += Math.sign(dx) * step;
      m.bob += deltaMS * 0.02;
      const parity = Math.floor(m.bob) % 2;
      if (parity !== m.stepParity) { m.stepParity = parity; sfx.step(); }
    }
    this.refs.bakery.mira.position.x = m.x;
    this.refs.bakery.mira.scale.x = m.facing * 1.15;
    this.refs.bakery.mira.position.y = FLOOR_Y + Math.abs(Math.sin(m.bob)) * -3;
  }

  // ---- clock ------------------------------------------------------------------

  /** Advance the dawn clock; the bell ends the game if the loaf is unserved. */
  updateClock(deltaMS) {
    if (this.state.flags.won || this.state.flags.lost) return;
    this.state.clockAccum += deltaMS / 1000;
    while (this.state.clockAccum >= GAME.realSecondsPerGameMin) {
      this.state.clockAccum -= GAME.realSecondsPerGameMin;
      this.state.clockMin += 1;
      this.renderTopBar();
      if (this.state.clockMin >= GAME.clockBellMin) this.loseGame();
    }
  }

  /** Oven bake countdown. */
  updateOven(deltaMS) {
    if (!this.state.flags.baking || this.state.flags.bakeDone) return;
    this.state.ovenTimer -= deltaMS / 1000;
    if (this.state.ovenTimer <= 0) {
      this.state.flags.bakeDone = true;
      this.state.flags.baking = false;
      sfx.ding();
      this.banner('DING! The Sunrise Loaf is ready — take it from the oven!');
      this.log('The oven bell rings. The loaf is done.');
    }
  }

  // ---- dialogue ---------------------------------------------------------------

  /** Open a dialogue node by id. */
  openDialogue(nodeId) {
    const node = DIALOGUE[nodeId];
    if (!node) return;
    this.dialogueNode = nodeId;
    this.state.dialogue = nodeId;
    const live = this.refs.hud.live;
    live.dialogue.visible = true;
    live.dialogueSpeaker.text = node.speaker;
    live.dialogueText.text = node.text;
    // Choices (or the continue hint).
    live.choiceRow.removeChildren();
    live.contHint.visible = !node.choices;
    if (node.choices) {
      let cx = 0;
      for (const choice of node.choices) {
        if (choice.when && !choice.when(this.state)) continue;
        const btn = this.makeChoiceButton(choice.label, cx);
        btn.on('pointertap', () => this.pickChoice(choice));
        live.choiceRow.addChild(btn);
        cx += btn.userData.width + 12;
      }
    }
    sfx.talk();
  }

  makeChoiceButton(label, x) {
    const { Container, Graphics, Rectangle, Text } = this.refs.pixi;
    const c = new Container();
    const t = new Text({ text: label, style: { fontFamily: 'Georgia, serif', fontSize: 15, fill: 0xfff6e0 } });
    const w = t.width + 24;
    const h = 30;
    const bg = new Graphics();
    bg.roundRect(0, 0, w, h, 15).fill(0x7a4a26);
    bg.roundRect(0, 0, w, h, 15).stroke({ width: 2, color: 0xffd76a });
    t.position.set(12, 5);
    c.addChild(bg, t);
    c.position.set(x, 0);
    c.eventMode = 'static';
    // A Container with no hitArea is not hit-testable in Pixi v8 when its
    // children are not interactive — the tap would fall through to the
    // stage and close the dialogue instead of picking this choice.
    c.hitArea = new Rectangle(0, 0, w, h);
    c.cursor = 'pointer';
    c.userData = { width: w };
    return c;
  }

  pickChoice(choice) {
    if (choice.do === 'giveKey') this.giveKey();
    this.openDialogue(choice.next);
  }

  closeDialogue() {
    this.dialogueNode = null;
    this.state.dialogue = null;
    this.refs.hud.live.dialogue.visible = false;
  }

  /** Tomas hands over the pantry key (once). */
  giveKey() {
    if (this.flags.hasKey) return;
    this.flags.hasKey = true;
    this.flags.noteRead = true;
    this.giveItem('key');
    this.addScore(GAME.winScore.key);
    this.banner('Tomas gave you the brass key!');
    this.log(LOG_LINES.key);
    this.renderTopBar();
    sfx.unlock();
  }

  // ---- hotspots ---------------------------------------------------------------

  /** Click a hotspot: walk there first, then act (criterion 3). */
  clickHotspot(id) {
    if (this.state.flags.won || this.state.flags.lost) return;
    if (this.dialogueNode) { this.closeDialogue(); return; }
    const sceneDef = SCENES[this.state.scene];
    const hs = sceneDef.hotspots.find((h) => h.id === id);
    if (!hs) return;
    // The pantry is a small room: act at once, no walk. The bakery walks.
    if (this.state.scene === 'pantry') { this.useHotspot(id); return; }
    // The cat and the counter are reached from the floor in front of them.
    this.walkTo(hs.x, id);
  }

  /** Run a hotspot's action (called on arrival, or directly in staging). */
  useHotspot(id) {
    this.state.steps += 1;
    const f = this.flags;
    const sel = this.state.selected;

    switch (id) {
      case 'tomas': {
        if (f.mayorHere) {
          if (f.hasLoaf) { this.serveMayor(); return; }
          this.openDialogue('mayorWaiting');
          return;
        }
        if (f.hasLoaf) { this.openDialogue('tomasDone'); return; }
        if (f.hasKey) { this.openDialogue('tomasAfterKey'); return; }
        if (f.talkedTomas) { this.openDialogue('tomasNote'); return; }
        f.talkedTomas = true;
        this.openDialogue('tomasFirst');
        return;
      }
      case 'cat': {
        this.openDialogue(f.hasHoney ? 'catHoney' : 'catFirst');
        f.catHint = true;
        return;
      }
      case 'board': {
        f.noteRead = true;
        this.openDialogue('board');
        this.log(LOG_LINES.noteRead);
        return;
      }
      case 'pantry': {
        if (!f.hasKey) {
          this.banner('Locked. The key hangs in Tomas’s pocket.');
          sfx.nope();
          return;
        }
        if (!f.pantryOpen) {
          f.pantryOpen = true;
          this.refs.bakery.lock.visible = false;
          sfx.unlock();
          this.banner('The pantry swings open — summer smells out.');
          this.log(LOG_LINES.pantry);
        }
        this.switchScene('pantry');
        return;
      }
      case 'window': {
        if (f.hasSeeds) { this.banner('The window box is picked clean.'); return; }
        f.hasSeeds = true;
        this.giveItem('seeds');
        this.addScore(GAME.winScore.seeds);
        this.banner('Sunseeds! A pocketful, still warm from the sun.');
        this.log(LOG_LINES.seeds);
        this.renderTopBar();
        sfx.pickup();
        return;
      }
      case 'sacks': {
        if (f.hasFlour) { this.banner('Plenty of flour already. The sacks can wait.'); return; }
        f.hasFlour = true;
        this.giveItem('flour');
        this.addScore(GAME.winScore.flour);
        this.banner('Flour! Soft as snowfall.');
        this.log(LOG_LINES.flour);
        this.renderTopBar();
        sfx.pickup();
        return;
      }
      case 'counter': {
        if (f.rollTaken) { this.banner('The counter is bare now — just flour dust and crumbs.'); return; }
        f.rollTaken = true;
        this.giveItem('roll');
        this.banner('A morning roll! Still faintly warm. Tomas loves these.');
        sfx.pickup();
        return;
      }
      case 'bowl': {
        // Using an item on the bowl: honey, seeds, flour — in any order.
        if (sel === 'honey' && !f.bowlHoney) {
          f.bowlHoney = true; this.takeItem('honey');
          this.banner('Honey ribbons into the bowl, amber and slow.');
          sfx.dough();
        } else if (sel === 'seeds' && !f.bowlSeeds) {
          f.bowlSeeds = true; this.takeItem('seeds');
          this.banner('Sunseeds scatter over the honey like tiny suns.');
          sfx.dough();
        } else if (sel === 'flour' && !f.bowlFlour) {
          f.bowlFlour = true; this.takeItem('flour');
          this.banner('Flour snows into the bowl.');
          sfx.dough();
        } else if (sel && !['honey', 'seeds', 'flour'].includes(sel)) {
          this.banner(`The ${ITEMS[sel].label} does not belong in the bowl.`);
          sfx.nope();
          return;
        } else if (!f.bowlHoney || !f.bowlSeeds || !f.bowlFlour) {
          const missing = [
            !f.bowlHoney && 'honey',
            !f.bowlSeeds && 'sunseeds',
            !f.bowlFlour && 'flour',
          ].filter(Boolean).join(', ');
          this.banner(`The bowl still needs: ${missing}. (Click an item, then the bowl.)`);
          return;
        }
        if (f.bowlHoney && f.bowlSeeds && f.bowlFlour && !f.hasDough) {
          f.hasDough = true;
          this.giveItem('dough');
          this.addScore(GAME.winScore.dough);
          this.refs.bakery.dough.visible = true;
          this.banner('The dough comes together — golden, warm, smelling of morning!');
          this.log(LOG_LINES.dough);
          this.renderTopBar();
        }
        return;
      }
      case 'oven': {
        if (f.bakeDone) {
          f.bakeDone = false;
          f.hasLoaf = true;
          this.giveItem('loaf');
          this.addScore(GAME.winScore.loaf);
          this.refs.bakery.dough.visible = false;
          this.banner('The Sunrise Loaf! Crackling crust, honey heart.');
          this.log(LOG_LINES.loaf);
          this.renderTopBar();
          this.mayorArrives();
          sfx.pickup();
          return;
        }
        if (f.baking) {
          const left = Math.ceil(this.state.ovenTimer);
          this.banner(`Baking… ${left}s until the bell dings.`);
          return;
        }
        if (sel === 'dough' || f.hasDough) {
          if (!f.hasDough) { this.banner('You need dough first — mix honey, sunseeds and flour in the bowl.'); sfx.nope(); return; }
          f.baking = true;
          this.state.ovenTimer = this.state.bakeTotal;
          this.takeItem('dough');
          this.refs.bakery.dough.visible = false;
          this.banner('Into the oven! Twenty seconds of golden heat.');
          this.log(LOG_LINES.oven);
          sfx.oven();
          return;
        }
        this.banner('The oven breathes heat. Something belongs inside it — dough, perhaps.');
        return;
      }
      case 'bell': {
        if (f.bellRung) { this.banner('The bell waits for seven. Patience, Mira.'); return; }
        f.bellRung = true;
        this.banner('You ring the bell once, for luck. It answers with a low, warm note.');
        sfx.bell();
        return;
      }
      case 'honey': {
        if (f.hasHoney) return;
        f.hasHoney = true;
        this.giveItem('honey');
        this.addScore(GAME.winScore.honey);
        this.banner('Honey jar secured! Amber, warm, smelling of clover.');
        this.log(LOG_LINES.honey);
        this.renderTopBar();
        sfx.pickup();
        return;
      }
      case 'jam': {
        this.banner('Plum, quince, blackberry. Last summer, in jars — not for today’s loaf.');
        return;
      }
      case 'herbs': {
        this.banner('Rosemary, thyme, lavender. The pantry smells of summer.');
        return;
      }
      case 'bin': {
        if (f.hasFlour) { this.banner('You already carry flour. The bin stays full.'); return; }
        f.hasFlour = true;
        this.giveItem('flour');
        this.addScore(GAME.winScore.flour);
        this.banner('A spare sack of flour from the bin.');
        this.log(LOG_LINES.flour);
        this.renderTopBar();
        sfx.pickup();
        return;
      }
      case 'back': {
        this.switchScene('bakery');
        return;
      }
      default: {
        this.banner('Nothing happens. Yet.');
      }
    }
  }

  /** The Mayor arrives once the loaf exists. */
  mayorArrives() {
    if (this.flags.mayorHere) return;
    this.flags.mayorHere = true;
    this.refs.bakery.mayor.visible = true;
    this.refs.bakery.tomas.visible = false;
    this.banner('The Mayor has arrived at the door — and she smells the loaf!');
    this.log(LOG_LINES.mayor);
  }

  /** Serve the loaf: click the Mayor while holding it. */
  serveMayor() {
    if (!this.flags.hasLoaf) return;
    this.takeItem('loaf');
    this.addScore(GAME.winScore.serve);
    // Time bonus: 10 points per minute left on the clock.
    const minsLeft = Math.max(0, GAME.clockBellMin - this.state.clockMin);
    this.addScore(minsLeft * 10);
    this.openDialogue('mayorArrives');
    this.winGame();
  }

  /** Switch between the bakery and the pantry. */
  switchScene(name) {
    this.state.scene = name;
    this.refs.bakery.root.visible = name === 'bakery';
    this.refs.pantry.root.visible = name === 'pantry';
    if (name === 'bakery') {
      this.state.mira.x = 640;
      this.refs.bakery.mira.position.x = 640;
    }
  }

  // ---- win / lose -------------------------------------------------------------

  winGame() {
    const f = this.flags;
    f.won = true;
    this.log(LOG_LINES.win);
    this.renderTopBar();
    sfx.fanfare();
    const live = this.refs.hud.live;
    live.overlay.visible = true;
    live.ovTitle.text = 'THE DAWN IS KEPT';
    live.ovText.text = 'The Sunrise Loaf is served, the market opens fed, and the whole town smells honey and morning. Mira — you kept the dawn.';
    live.ovScore.text = `★ Score ${this.state.score}  ·  ${this.state.steps} steps  ·  finished at ${formatClock(this.state.clockMin)}`;
    live.ovHint.text = 'Press R to bake another dawn.';
  }

  loseGame() {
    const f = this.flags;
    if (f.won) return;
    f.lost = true;
    this.log(LOG_LINES.bell);
    sfx.bell();
    const live = this.refs.hud.live;
    live.overlay.visible = true;
    live.ovTitle.text = 'THE BELL TOLLS SEVEN';
    live.ovText.text = 'The market opens — without the loaf. The shelves stand empty, and the town goes hungry. But dawn comes again tomorrow.';
    live.ovScore.text = `★ Score ${this.state.score}  ·  ${this.state.steps} steps`;
    live.ovHint.text = 'Press R to try again before the bell.';
  }

  /** Restart the whole dawn (R key / overlay). */
  restart() {
    const keepRefs = this.refs;
    this.state = freshState();
    this.refs = keepRefs;
    this.pendingAction = null;
    this.dialogueNode = null;
    const { bakery, pantry, hud } = this.refs;
    bakery.root.visible = true;
    pantry.root.visible = false;
    bakery.mira.position.set(640, FLOOR_Y);
    bakery.tomas.visible = true;
    bakery.mayor.visible = false;
    bakery.dough.visible = false;
    bakery.lock.visible = true;
    bakery.ovenGlow.alpha = 0.85;
    hud.live.overlay.visible = false;
    hud.live.dialogue.visible = false;
    this.renderInventory();
    this.renderTopBar();
    renderLog(hud.live, this.state.log);
  }

  // ---- per-frame ------------------------------------------------------------

  /** One ticker step: walk, clock, oven, ambient animation. */
  update(deltaMS, stageTime) {
    this.updateWalk(deltaMS);
    this.updateClock(deltaMS);
    this.updateOven(deltaMS);
    // Oven glow flicker + mote drift (stageTime is fixed in ?shot= staging).
    const t = stageTime / 1000;
    const glow = this.refs.bakery.ovenGlow;
    glow.alpha = this.flags.baking ? 0.95 : 0.72 + Math.sin(t * 3.1) * 0.15;
    for (const m of this.refs.bakery.motes) {
      const u = m.userData;
      m.position.x = u.baseX + Math.sin(t * u.speed + u.phase) * 9;
      m.position.y = u.baseY + Math.cos(t * u.speed * 0.7 + u.phase) * 6;
    }
    // Hotspot rings breathe.
    for (const scene of [this.refs.bakery, this.refs.pantry]) {
      for (const ring of scene.rings.values()) {
        const u = ring.userData;
        ring.alpha = u.baseAlpha * (0.72 + 0.28 * Math.sin(t * 2.2 + u.phase));
        const s = 1 + 0.05 * Math.sin(t * 2.2 + u.phase);
        ring.scale.set(s);
      }
    }
    // Banner auto-hide.
    const live = this.refs.hud.live;
    if (live.banner.visible && live.banner.userData.until && performance.now() > live.banner.userData.until) {
      live.hideBanner();
    }
  }

  /** Keyboard: M mute, R restart, Esc close dialogue. */
  onKey(key) {
    if (key === 'm' || key === 'M') {
      const muted = toggleMute();
      this.refs.hud.live.muteChip.text = muted ? '♪ M: sound off' : '♪ M: sound on';
      return;
    }
    if (key === 'r' || key === 'R') { this.restart(); return; }
    if (key === 'Escape' && this.dialogueNode) { this.closeDialogue(); }
  }

  /** Expose a small read-only snapshot for QA (window.__bakery). */
  snapshot() {
    return {
      scene: this.state.scene,
      clockMin: this.state.clockMin,
      clockText: formatClock(this.state.clockMin),
      score: this.state.score,
      steps: this.state.steps,
      flags: { ...this.state.flags },
      inventory: [...this.state.inventory],
      selected: this.state.selected,
      dialogue: this.state.dialogue,
      miraX: Math.round(this.state.mira.x),
      walking: this.state.mira.walking,
      log: [...this.state.log],
    };
  }
}
