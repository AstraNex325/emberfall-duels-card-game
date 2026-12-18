// Emberfall Duels boot, screen flow, mode routing and battle input.
import { CARDS } from './cards.js';
import { OPPONENTS, PLAYER_DECKS, deckById, opponentByIndex } from './decks.js';
import { attack, createBattle, endTurn, instantiate, legalTargets, playCard, starRating, endlessScore, addFx } from './engine.js';
import { executeAiAttacks, executeAiPlay, planAiTurn } from './ai.js';
import { renderBattle } from './render.js';
import { progressPips, renderCodex, renderEndOverlay, renderHelp, renderPassScreen, renderTitle } from './screens.js';
import { hashSeed, makeRng, shuffleWith, todayKey } from './rng.js';
import { isMuted, setMuted, sfx } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const SAVE_KEY = 'emberfall-duels-progress-v1';

function freshProgress() {
  return {
    unlocked: 0, stars: {}, wins: 0, bestEndless: 0, bestWave: 0,
    unlockedCards: CARDS.filter((c) => c.rarity === 'common').map((c) => c.id),
  };
}
function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { ...freshProgress(), ...JSON.parse(raw) };
  } catch { /* private mode: play unsaved */ }
  return freshProgress();
}
let progress = loadProgress();
let selectedDeck = 'ember-aggro';
let screen = 'title';
let battle = null;
let battleInfo = {};
let humanSide = 'player';
let selectedHand = -1;
let selectedUid = null;
let busy = false;
let showHelp = false;
let passTo = null;
let resultRecorded = false;

function saveProgress() {
  if (shotMode) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* unsaved */ }
}
function dailySetup() {
  const key = todayKey();
  const rng = makeRng(`emberfall-daily-${key}`);
  const opponent = OPPONENTS[Math.floor(rng() * OPPONENTS.length)];
  const pool = shuffleWith(rng, CARDS.map((c) => c.id));
  return { key, opponent, deck: pool.slice(0, 18) };
}
function modeLabel() {
  if (battleInfo.mode === 'campaign') return `♞ Campaign ${battleInfo.opponentIndex + 1}/8`;
  if (battleInfo.mode === 'daily') return `☀ Daily Duel ${battleInfo.dailyKey}`;
  if (battleInfo.mode === 'endless') return `∞ Endless Zen · Wave ${battle.wave}`;
  if (battleInfo.mode === 'hotseat') return '⚔ Two-Player Hotseat';
  return 'Duel';
}
function draw() {
  if (screen === 'title') {
    const daily = dailySetup();
    app.innerHTML = renderTitle(progress, selectedDeck,
      `${daily.key}: ${daily.opponent.portrait} ${daily.opponent.name}, ♥ ${daily.opponent.life}, a date-seeded deck. Same rival for every duelist today.`);
  } else if (screen === 'codex') {
    app.innerHTML = renderCodex(progress);
  } else if (screen === 'battle' && battle) {
    const targets = selectedUid ? legalTargets(battle, humanSide) : null;
    app.innerHTML = renderBattle(battle, {
      humanSide, selectedHand, selectedUid, targets, muted: isMuted(),
      modeLabel: modeLabel(),
      rivalSubtitle: battleInfo.rivalSubtitle || '',
      playerSubtitle: battleInfo.playerSubtitle || `${deckById(selectedDeck).name} deck`,
      progressPips: progressPips(progress),
      scoreLabel: battleInfo.mode === 'endless' ? `Score ${endlessScore(battle)}` : '',
      shake: battle.fx.some((e) => e.kind === 'damage' && e.uid === 0),
      hint: selectedUid ? 'Choose a highlighted target — rival hero or creature (♜ Guard first). Esc cancels.'
        : selectedHand >= 0 ? 'Press Enter to play the selected card, or click another card.'
        : undefined,
    });
    if (battle.over) app.innerHTML += renderEndOverlay(battle, endInfo());
    else if (passTo) app.innerHTML += renderPassScreen(passTo);
    else if (showHelp) app.innerHTML += renderHelp();
  }
}
function endInfo() {
  const won = battle.winner === 'player';
  const info = {
    modeLabel: modeLabel(), progress, stars: starRating(battle),
    taunt: battleInfo.taunt, rewardCard: won ? battleInfo.rewardCard : null,
    nextOpponent: null, tip: battleInfo.tip,
  };
  if (battleInfo.mode === 'campaign' && won && battleInfo.opponentIndex < OPPONENTS.length - 1) {
    info.nextOpponent = opponentByIndex(battleInfo.opponentIndex + 1);
  }
  if (battleInfo.mode === 'endless') {
    info.score = endlessScore(battle);
    if (won) info.nextOpponent = { name: `Wave ${battle.wave + 1}`, portrait: '∞', life: 18 + (battle.wave + 1) * 3 };
  }
  if (battleInfo.mode === 'hotseat') {
    info.forceWon = true;
    info.endTitle = battle.winner === 'player' ? 'PLAYER 1 WINS' : 'PLAYER 2 WINS';
    info.rewardCard = null; info.stars = 3;
  }
  return info;
}
function startBattle(info, setup) {
  battleInfo = info;
  battle = createBattle(setup);
  humanSide = 'player'; selectedHand = -1; selectedUid = null;
  busy = false; passTo = null; showHelp = false; resultRecorded = false;
  screen = 'battle';
  sfx.turn();
  draw();
}
function startCampaign(index) {
  const opponent = opponentByIndex(index);
  startBattle(
    { mode: 'campaign', opponentIndex: index, taunt: opponent.taunt, rewardCard: opponent.reward, rivalSubtitle: `${opponent.title} · difficulty ${opponent.difficulty}/8` },
    { mode: 'campaign', playerDeck: deckById(selectedDeck).cards, rivalName: opponent.name, rivalPortrait: opponent.portrait,
      rivalFaction: opponent.faction, rivalLife: opponent.life, rivalDeck: opponent.deck, theme: opponent.theme,
      difficulty: opponent.difficulty, seed: `campaign-${opponent.id}-${Date.now()}` },
  );
}
function startDaily() {
  const daily = dailySetup();
  startBattle(
    { mode: 'daily', dailyKey: daily.key, taunt: daily.opponent.taunt, rewardCard: daily.opponent.reward, rivalSubtitle: `Daily rival · ${daily.opponent.title}` },
    { mode: 'daily', playerDeck: deckById(selectedDeck).cards, rivalName: daily.opponent.name, rivalPortrait: daily.opponent.portrait,
      rivalFaction: daily.opponent.faction, rivalLife: daily.opponent.life, rivalDeck: daily.deck, theme: daily.opponent.theme,
      difficulty: Math.max(3, daily.opponent.difficulty), seed: `daily-${daily.key}` },
  );
}
function startEndless(wave = 1, keepStats = null) {
  const rng = makeRng(`endless-${wave}-${Date.now()}`);
  const base = OPPONENTS[Math.min(OPPONENTS.length - 1, wave - 1)];
  const pool = shuffleWith(rng, CARDS.map((c) => c.id));
  startBattle(
    { mode: 'endless', taunt: 'The waves do not tire. Do you?', rivalSubtitle: `Wave ${wave} · ${base.title}` },
    { mode: 'endless', wave, playerDeck: deckById(selectedDeck).cards, rivalName: `${base.name} · Wave ${wave}`,
      rivalPortrait: base.portrait, rivalFaction: base.faction, rivalLife: 18 + wave * 3,
      rivalDeck: pool.slice(0, 18), theme: base.theme, difficulty: Math.min(8, 2 + wave), seed: `endless-${wave}-${Date.now()}` },
  );
  if (keepStats) { battle.stats = keepStats; battle.player.life = Math.min(24, battle.player.life + 6); draw(); }
}
function startHotseat() {
  startBattle(
    { mode: 'hotseat', playerSubtitle: 'Player 1 · Ember Aggro', rivalSubtitle: 'Player 2 · Tide Control' },
    { mode: 'hotseat', playerName: 'Player 1', playerDeck: PLAYER_DECKS[0].cards, rivalName: 'Player 2',
      rivalPortrait: '≋', rivalFaction: 'tide', rivalLife: 24, rivalDeck: PLAYER_DECKS[1].cards,
      theme: 'storm', difficulty: 0, seed: `hotseat-${Date.now()}` },
  );
  battle.player.name = 'Player 1';
}
function recordResult() {
  if (resultRecorded || !battle.over) return;
  resultRecorded = true;
  const won = battle.winner === 'player';
  if (won && battleInfo.mode !== 'hotseat') {
    progress.wins += 1;
    if (battleInfo.rewardCard && !progress.unlockedCards.includes(battleInfo.rewardCard)) {
      progress.unlockedCards.push(battleInfo.rewardCard);
    }
  }
  if (battleInfo.mode === 'campaign' && won) {
    const opponent = opponentByIndex(battleInfo.opponentIndex);
    progress.stars[opponent.id] = Math.max(progress.stars[opponent.id] || 0, starRating(battle));
    progress.unlocked = Math.max(progress.unlocked, Math.min(OPPONENTS.length - 1, battleInfo.opponentIndex + 1));
  }
  if (battleInfo.mode === 'endless') {
    progress.bestEndless = Math.max(progress.bestEndless, endlessScore(battle));
    progress.bestWave = Math.max(progress.bestWave, battle.wave);
  }
  saveProgress();
  if (won) sfx.win(); else sfx.lose();
}
function afterAction() {
  if (battle.over) recordResult();
  draw();
  if (!shotMode && battle.fx.length) {
    const fxRef = battle.fx;
    setTimeout(() => { if (battle && battle.fx === fxRef) { battle.fx = []; if (screen === 'battle' && !busy) draw(); } }, 1500);
  }
}
function humanPlay(handIndex) {
  if (busy || !battle || battle.over || battle.active !== humanSide) return;
  const card = battle[humanSide].hand[handIndex];
  if (!card) return;
  const played = playCard(battle, humanSide, handIndex);
  if (!played) { sfx.error(); return; }
  selectedHand = -1;
  if (played.ability === 'burn' || played.ability === 'splash') sfx.burn();
  else if (played.ability === 'freeze') sfx.freeze();
  else if (played.ability === 'heal') sfx.heal();
  else if (played.ability === 'shield') sfx.shield();
  else sfx.play();
  afterAction();
}
function humanAttack(targetUid) {
  if (!selectedUid) return;
  const attacker = battle[humanSide].board.find((c) => c.uid === selectedUid);
  const ok = attack(battle, humanSide, selectedUid, targetUid);
  selectedUid = null;
  if (ok) { sfx.attack(); if (targetUid === 'hero' && attacker && attacker.atk >= 6) sfx.hurt(); }
  else sfx.error();
  afterAction();
}
function humanEndTurn() {
  if (busy || !battle || battle.over || battle.active !== humanSide) return;
  selectedHand = -1; selectedUid = null;
  endTurn(battle);
  sfx.turn();
  if (battleInfo.mode === 'hotseat') {
    passTo = battle.active === 'player' ? 'Player 1' : 'Player 2';
    draw();
    return;
  }
  busy = true;
  draw();
  setTimeout(runAiTurn, 650);
}
function runAiTurn() {
  if (!battle || battle.over) { busy = false; afterAction(); return; }
  const plays = planAiTurn(battle);
  let step = 0;
  const playNext = () => {
    if (!battle || battle.over) { busy = false; afterAction(); return; }
    if (step < plays.length) {
      const card = executeAiPlay(battle, plays[step].uid);
      step += 1;
      if (card) sfx.play();
      draw();
      setTimeout(playNext, 480);
      return;
    }
    const attackDelay = executeAiAttacks(battle, () => { sfx.attack(); draw(); });
    setTimeout(() => {
      busy = false;
      if (battle && !battle.over) { endTurn(battle); sfx.draw(); }
      afterAction();
    }, attackDelay + 550);
  };
  playNext();
}
function rematch() {
  if (battleInfo.mode === 'campaign') startCampaign(battleInfo.opponentIndex);
  else if (battleInfo.mode === 'daily') startDaily();
  else if (battleInfo.mode === 'endless') startEndless(1);
  else if (battleInfo.mode === 'hotseat') startHotseat();
}
app.addEventListener('click', (event) => {
  const actionEl = event.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === 'campaign') startCampaign(Number(actionEl.dataset.index));
    else if (action === 'daily') startDaily();
    else if (action === 'endless') startEndless(1);
    else if (action === 'hotseat') startHotseat();
    else if (action === 'codex') { screen = 'codex'; draw(); }
    else if (action === 'home' || action === 'change-deck') { screen = 'title'; battle = null; draw(); }
    else if (action === 'deck') { selectedDeck = actionEl.dataset.deck; sfx.select(); draw(); }
    else if (action === 'end-turn') humanEndTurn();
    else if (action === 'help') { showHelp = true; draw(); }
    else if (action === 'close-help') { showHelp = false; draw(); }
    else if (action === 'sound') { setMuted(!isMuted()); draw(); }
    else if (action === 'quit') { screen = 'title'; battle = null; busy = false; draw(); }
    else if (action === 'rematch') rematch();
    else if (action === 'next-rival') {
      if (battleInfo.mode === 'endless') startEndless(battle.wave + 1, { ...battle.stats });
      else startCampaign(Math.min(OPPONENTS.length - 1, battleInfo.opponentIndex + 1));
    } else if (action === 'pass-ready') {
      humanSide = battle.active; passTo = null; sfx.draw(); draw();
    }
    return;
  }
  if (screen !== 'battle' || !battle || busy || passTo) return;
  const handEl = event.target.closest('[data-hand-index]');
  if (handEl) { humanPlay(Number(handEl.dataset.handIndex)); return; }
  const slotEl = event.target.closest('[data-target-uid]');
  const heroEl = event.target.closest('[data-hero]');
  if (selectedUid) {
    if (slotEl) { humanAttack(Number(slotEl.dataset.targetUid)); return; }
    if (heroEl && heroEl.dataset.hero !== humanSide) { humanAttack('hero'); return; }
  }
  if (slotEl) {
    const uid = Number(slotEl.dataset.targetUid);
    const mine = battle[humanSide].board.find((c) => c.uid === uid);
    if (mine && mine.ready && battle.active === humanSide) { selectedUid = uid; sfx.select(); draw(); }
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') { showHelp = !showHelp && screen === 'battle'; draw(); return; }
  if (event.key === 'Escape') {
    if (showHelp) { showHelp = false; draw(); }
    else if (selectedUid || selectedHand >= 0) { selectedUid = null; selectedHand = -1; draw(); }
    else if (screen === 'battle') { screen = 'title'; battle = null; busy = false; draw(); }
    else if (screen === 'codex') { screen = 'title'; draw(); }
    return;
  }
  if (screen !== 'battle' || !battle || busy || passTo || battle.over) return;
  if (/^[1-7]$/.test(event.key)) {
    const index = Number(event.key) - 1;
    if (battle[humanSide].hand[index]) { selectedHand = index; sfx.select(); draw(); }
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (selectedHand >= 0) humanPlay(selectedHand);
    else humanEndTurn();
  }
});

// ---------- deterministic screenshot states (?shot=1..4) ----------
function setSide(state, key, spec) {
  const side = state[key];
  side.hand = (spec.hand || []).map(instantiate);
  side.board = (spec.board || []).map((entry) => {
    const card = instantiate(entry.id);
    if (entry.hp !== undefined) card.hp = entry.hp;
    if (entry.atk !== undefined) card.atk = entry.atk;
    card.ready = !!entry.ready;
    card.frozen = !!entry.frozen;
    if (entry.shielded !== undefined) card.shielded = entry.shielded;
    return card;
  });
  side.life = spec.life; side.maxLife = Math.max(side.maxLife, spec.life);
  side.mana = spec.mana; side.maxMana = spec.maxMana;
  side.deck = Array.from({ length: spec.deck }, (_, i) => CARDS[i % CARDS.length].id);
  return side;
}
function shotBattle(opponentIndex, deckId) {
  const opponent = opponentByIndex(opponentIndex);
  selectedDeck = deckId;
  battleInfo = { mode: 'campaign', opponentIndex, taunt: opponent.taunt, rewardCard: opponent.reward,
    rivalSubtitle: `${opponent.title} · difficulty ${opponent.difficulty}/8` };
  battle = createBattle({ mode: 'campaign', playerDeck: deckById(deckId).cards, rivalName: opponent.name,
    rivalPortrait: opponent.portrait, rivalFaction: opponent.faction, rivalLife: opponent.life,
    rivalDeck: opponent.deck, theme: opponent.theme, difficulty: opponent.difficulty, seed: 'emberfall-shot' });
  screen = 'battle'; humanSide = 'player';
  return opponent;
}
function setupShot(n) {
  progress = { unlocked: 4, stars: { pip: 3, maren: 2, bramble: 2, vesper: 1 }, wins: 9, bestEndless: 1840, bestWave: 5,
    unlockedCards: CARDS.slice(0, 31).map((c) => c.id) };
  if (n === 2) { selectedDeck = 'tide-control'; screen = 'title'; draw(); return; }
  if (n === 1) {
    shotBattle(4, 'ember-aggro');
    battle.turn = 6;
    setSide(battle, 'rival', { life: 13, mana: 2, maxMana: 6, deck: 9,
      hand: ['magma-brute', 'cinder-hound', 'phoenix-warden', 'storm-sprite', 'kindle-imp'],
      board: [{ id: 'coal-golem', hp: 4, shielded: false }, { id: 'spark-duelist', hp: 2 }, { id: 'cloud-rider', hp: 3 }, { id: 'ash-squire', hp: 3, shielded: true }, { id: 'magma-brute', hp: 3 }] });
    setSide(battle, 'player', { life: 17, mana: 6, maxMana: 7, deck: 8,
      hand: ['flame-juggler', 'phoenix-warden', 'ember-sprite', 'mist-oracle', 'inferno-drake', 'kindle-imp'],
      board: [{ id: 'cinder-hound', hp: 2, ready: true }, { id: 'pearl-knight', hp: 4, ready: true, shielded: true }, { id: 'briar-wolf', hp: 1, ready: true }, { id: 'thunder-monk', hp: 5, ready: false, frozen: true }, { id: 'vine-dancer', hp: 3, ready: true }] });
    battle.log = ['Sable Cinder plays Magma Brute (4◆ 5/4) — ✺ Splash!', 'Your Cinder Hound burns Sable for 2. ♨', 'Turn 6 — your move. Combo is live: play two cards!'];
    selectedUid = battle.player.board[0].uid;
    addFx(battle, 'burn', 'rival', 0, '♨ -2');
    addFx(battle, 'shield', 'player', battle.player.board[1].uid, '◈ Shield');
    addFx(battle, 'damage', 'rival', battle.rival.board[1].uid, '-2');
    draw(); return;
  }
  if (n === 3) {
    shotBattle(1, 'tide-control');
    battleInfo.rewardCard = 'frost-serpent';
    battle.turn = 8; battle.over = true; battle.winner = 'player';
    battle.stats = { turns: 8, damage: 24, cardsPlayed: 11, creaturesSlain: 6 };
    setSide(battle, 'rival', { life: 0, mana: 0, maxMana: 7, deck: 5, hand: ['bubble-mage', 'mist-oracle'],
      board: [{ id: 'glacier-warden', hp: 3, shielded: false }] });
    setSide(battle, 'player', { life: 16, mana: 3, maxMana: 8, deck: 6,
      hand: ['frost-serpent', 'tide-acolyte', 'abyss-singer'],
      board: [{ id: 'reef-lancer', hp: 2 }, { id: 'pearl-knight', hp: 4, shielded: true }, { id: 'mist-oracle', hp: 4 }] });
    battle.log = ['Reef Lancer strikes Maren for 3.', 'Victory! The rival banner falls.'];
    progress.stars.maren = 3; progress.unlocked = Math.max(progress.unlocked, 2);
    if (!progress.unlockedCards.includes('frost-serpent')) progress.unlockedCards.push('frost-serpent');
    draw(); return;
  }
  if (n === 4) {
    shotBattle(7, 'thorn-ramp');
    battle.turn = 11; battle.over = true; battle.winner = 'rival';
    battle.stats = { turns: 11, damage: 19, cardsPlayed: 13, creaturesSlain: 5 };
    battleInfo.tip = 'Against Aurelia, save Freeze for Storm Sovereign and never spend your last Guard before turn 8 — her Splash punishes a wide, fragile board.';
    setSide(battle, 'rival', { life: 9, mana: 4, maxMana: 10, deck: 4, hand: ['tempest-djinn', 'sky-serpent', 'storm-sprite'],
      board: [{ id: 'storm-sovereign', hp: 8 }, { id: 'aurora-warden', hp: 5 }, { id: 'thunder-monk', hp: 3, shielded: true }] });
    setSide(battle, 'player', { life: 0, mana: 0, maxMana: 10, deck: 3, hand: ['worldroot-avatar', 'thorn-sprout'],
      board: [{ id: 'oak-sentinel', hp: 2, shielded: false }] });
    battle.log = ['Storm Sovereign freezes your Oak Sentinel. ❄', 'Defeat. Your banner smolders.'];
    draw(); return;
  }
  draw();
}
if (shotMode) setupShot(Number(shotMode));
else draw();
window.__emberfall = { get battle() { return battle; }, get screen() { return screen; }, startCampaign, humanPlay, humanEndTurn };
