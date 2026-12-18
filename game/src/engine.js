// Battle engine: state, turn flow, combat and ability resolution. Pure state mutation,
// no DOM here, so the AI and the UI share exactly the same rules.
import { CARD_BY_ID } from './cards.js';
import { makeRng, shuffleWith } from './rng.js';

let uidCounter = 1;
export function instantiate(cardId) {
  const base = CARD_BY_ID[cardId];
  return {
    uid: uidCounter++, cardId, name: base.name, faction: base.faction, cost: base.cost,
    atk: base.atk, hp: base.hp, maxHp: base.hp, ability: base.ability, glyph: base.glyph,
    rarity: base.rarity, text: base.text, suit: base.suit, flavor: base.flavor,
    shielded: base.ability === 'shield', frozen: false, ready: false, justPlayed: false,
  };
}
function makeSide(name, portrait, faction, life, deckIds, rng) {
  return {
    name, portrait, faction, life, maxLife: life, mana: 0, maxMana: 0,
    deck: shuffleWith(rng, deckIds), hand: [], board: [], fatigue: 0,
    cardsPlayed: 0, damageDealt: 0, playedThisTurn: 0,
  };
}
export function createBattle({ mode, playerName, playerDeck, rivalName, rivalPortrait, rivalFaction, rivalLife, rivalDeck, theme, seed, difficulty = 3, wave = 1 }) {
  const rng = makeRng(seed);
  const state = {
    mode, theme: theme || rivalFaction, difficulty, wave, turn: 1, active: 'player',
    over: false, winner: null, log: [], fx: [], rng,
    player: makeSide(playerName || 'You', '✦', 'ember', 24, playerDeck, rng),
    rival: makeSide(rivalName, rivalPortrait || '♞', rivalFaction, rivalLife || 24, rivalDeck, rng),
    stats: { turns: 1, damage: 0, cardsPlayed: 0, creaturesSlain: 0 },
  };
  drawCards(state, 'player', 4); drawCards(state, 'rival', 4);
  startTurn(state, 'player', true);
  pushLog(state, `${rivalName} accepts your challenge. Your move, duelist.`);
  return state;
}
export function otherSide(side) { return side === 'player' ? 'rival' : 'player'; }
export function pushLog(state, text) { state.log.push(text); if (state.log.length > 6) state.log.shift(); }
export function addFx(state, kind, side, uid, text) { state.fx.push({ kind, side, uid: uid || 0, text }); }

export function drawCards(state, sideKey, count) {
  const side = state[sideKey];
  for (let i = 0; i < count; i++) {
    if (side.hand.length >= 8) { pushLog(state, `${side.name}'s hand is full.`); return; }
    if (side.deck.length === 0) {
      side.fatigue += 1; side.life -= side.fatigue;
      pushLog(state, `${side.name} is out of cards and takes ${side.fatigue} fatigue.`);
      addFx(state, 'damage', sideKey, 0, `-${side.fatigue}`);
      checkGameOver(state); return;
    }
    side.hand.push(instantiate(side.deck.pop()));
  }
}
export function startTurn(state, sideKey, first = false) {
  const side = state[sideKey];
  state.active = sideKey;
  side.maxMana = Math.min(10, side.maxMana + 1);
  side.mana = side.maxMana;
  side.playedThisTurn = 0;
  for (const c of side.board) { c.ready = !c.frozen; c.justPlayed = false; if (c.frozen) c.frozen = false; }
  if (!first) drawCards(state, sideKey, 1);
  if (sideKey === 'player') state.stats.turns = state.turn;
}
export function endTurn(state) {
  if (state.over) return;
  const next = otherSide(state.active);
  if (next === 'player') state.turn += 1;
  startTurn(state, next);
  pushLog(state, next === 'player' ? `Turn ${state.turn} — your move.` : `${state.rival.name} is plotting…`);
}
export function canPlay(state, sideKey, handIndex) {
  const side = state[sideKey]; const card = side.hand[handIndex];
  return !!card && !state.over && state.active === sideKey && card.cost <= side.mana && side.board.length < 6;
}
export function playCard(state, sideKey, handIndex) {
  if (!canPlay(state, sideKey, handIndex)) return null;
  const side = state[sideKey]; const foeKey = otherSide(sideKey); const foe = state[foeKey];
  const [card] = side.hand.splice(handIndex, 1);
  side.mana -= card.cost; side.cardsPlayed += 1;
  if (sideKey === 'player') state.stats.cardsPlayed += 1;
  const comboActive = card.ability === 'combo' && side.playedThisTurn > 0;
  side.playedThisTurn += 1;
  if (comboActive) { card.atk += 2; card.hp += 2; card.maxHp += 2; addFx(state, 'combo', sideKey, card.uid, 'COMBO +2/+2'); }
  card.ready = card.ability === 'charge';
  card.justPlayed = true;
  side.board.push(card);
  pushLog(state, `${side.name} ${side.name === 'You' ? 'play' : 'plays'} ${card.name} (${card.cost}◆ ${card.atk}/${card.hp}).`);
  resolveOnPlay(state, sideKey, card);
  checkGameOver(state);
  return card;
}
function resolveOnPlay(state, sideKey, card) {
  const side = state[sideKey]; const foeKey = otherSide(sideKey); const foe = state[foeKey];
  switch (card.ability) {
    case 'burn': damageHero(state, foeKey, 2, sideKey); addFx(state, 'burn', foeKey, 0, '♨ -2'); break;
    case 'draw': drawCards(state, sideKey, 1); addFx(state, 'draw', sideKey, card.uid, '+1 card'); break;
    case 'heal': side.life = Math.min(side.maxLife + 6, side.life + 3); addFx(state, 'heal', sideKey, 0, '+3 ♥'); break;
    case 'freeze': {
      const target = foe.board.filter((c) => c.ready).sort((a, b) => b.atk - a.atk)[0] || foe.board[0];
      if (target) { target.frozen = true; target.ready = false; addFx(state, 'freeze', foeKey, target.uid, '❄ Frozen'); pushLog(state, `${target.name} is frozen solid.`); }
      break;
    }
    case 'splash':
      for (const c of foe.board.slice()) damageCreature(state, foeKey, c, 1, sideKey);
      addFx(state, 'splash', foeKey, 0, '✺ Splash 1'); break;
    case 'shield': addFx(state, 'shield', sideKey, card.uid, '◈ Shield'); break;
    default: break;
  }
}
export function guardBlockers(state, defenderKey) {
  return state[defenderKey].board.filter((c) => c.ability === 'guard');
}
export function legalTargets(state, attackerKey) {
  const foeKey = otherSide(attackerKey);
  const guards = guardBlockers(state, foeKey);
  return guards.length ? guards.map((c) => c.uid) : state[foeKey].board.map((c) => c.uid).concat(['hero']);
}
export function attack(state, attackerKey, attackerUid, targetUid) {
  if (state.over || state.active !== attackerKey) return false;
  const side = state[attackerKey]; const foeKey = otherSide(attackerKey); const foe = state[foeKey];
  const attacker = side.board.find((c) => c.uid === attackerUid);
  if (!attacker || !attacker.ready || attacker.atk <= 0) return false;
  if (!legalTargets(state, attackerKey).includes(targetUid)) return false;
  attacker.ready = false;
  if (targetUid === 'hero') {
    damageHero(state, foeKey, attacker.atk, attackerKey);
    addFx(state, 'damage', foeKey, 0, `-${attacker.atk}`);
    pushLog(state, `${attacker.name} strikes ${foe.name} for ${attacker.atk}.`);
    if (attacker.ability === 'lifesteal') healHero(state, attackerKey, attacker.atk);
  } else {
    const defender = foe.board.find((c) => c.uid === targetUid);
    if (!defender) return false;
    pushLog(state, `${attacker.name} (${attacker.atk}/${attacker.hp}) attacks ${defender.name} (${defender.atk}/${defender.hp}).`);
    const dealt = damageCreature(state, foeKey, defender, attacker.atk, attackerKey);
    damageCreature(state, attackerKey, attacker, defender.atk, foeKey);
    if (attacker.ability === 'lifesteal' && dealt > 0) healHero(state, attackerKey, dealt);
  }
  checkGameOver(state);
  return true;
}
export function damageHero(state, sideKey, amount, sourceKey) {
  const side = state[sideKey];
  side.life -= amount;
  if (sourceKey) {
    state[sourceKey].damageDealt += amount;
    if (sourceKey === 'player') state.stats.damage += amount;
  }
}
export function healHero(state, sideKey, amount) {
  const side = state[sideKey];
  side.life = Math.min(side.maxLife + 6, side.life + amount);
  addFx(state, 'heal', sideKey, 0, `+${amount} ♥`);
}
export function damageCreature(state, sideKey, creature, amount, sourceKey) {
  if (amount <= 0) return 0;
  if (creature.shielded) {
    creature.shielded = false;
    addFx(state, 'shield', sideKey, creature.uid, '◈ Blocked');
    pushLog(state, `${creature.name}'s shield absorbs the hit.`);
    return 0;
  }
  creature.hp -= amount;
  addFx(state, 'damage', sideKey, creature.uid, `-${amount}`);
  if (sourceKey && sourceKey === 'player') state.stats.damage += amount;
  if (creature.hp <= 0) {
    const side = state[sideKey];
    side.board = side.board.filter((c) => c.uid !== creature.uid);
    if (sourceKey === 'player') state.stats.creaturesSlain += 1;
    pushLog(state, `${creature.name} falls.`);
    addFx(state, 'death', sideKey, creature.uid, '✕');
  }
  return amount;
}
export function checkGameOver(state) {
  if (state.over) return state.over;
  if (state.rival.life <= 0 && state.player.life > 0) { state.over = true; state.winner = 'player'; }
  else if (state.player.life <= 0) { state.over = true; state.winner = 'rival'; }
  if (state.over) pushLog(state, state.winner === 'player' ? 'Victory! The rival banner falls.' : 'Defeat. Your banner smolders.');
  return state.over;
}
export function starRating(state) {
  if (state.winner !== 'player') return 0;
  let stars = 1;
  if (state.player.life >= 12) stars += 1;
  if (state.turn <= 9) stars += 1;
  return stars;
}
export function endlessScore(state) {
  return state.stats.damage * 10 + state.stats.creaturesSlain * 25 + (state.wave - 1) * 300 + Math.max(0, state.player.life) * 5;
}
