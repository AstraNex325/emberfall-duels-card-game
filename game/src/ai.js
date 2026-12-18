// Rival AI. Difficulty scales trading quality, face pressure and curve discipline.
import { attack, canPlay, legalTargets, playCard } from './engine.js';

function cardValue(card) {
  let v = card.atk * 1.15 + card.hp + card.cost * 0.4;
  if (card.ability === 'guard') v += 1.6;
  if (card.ability === 'charge') v += 1.2;
  if (card.ability === 'shield') v += 1.1;
  if (card.ability === 'splash' || card.ability === 'freeze') v += 1.4;
  if (card.ability === 'draw' || card.ability === 'heal') v += 0.9;
  if (card.ability === 'lifesteal') v += 1.0;
  return v;
}
// Plan one full AI turn as a list of actions so the UI can animate them one by one.
export function planAiTurn(state) {
  const actions = [];
  const sim = { mana: state.rival.mana, board: state.rival.board.length, played: 0 };
  const hand = state.rival.hand.map((c, i) => ({ c, i })).sort((a, b) => cardValue(b.c) - cardValue(a.c));
  for (const { c } of hand) {
    if (c.cost <= sim.mana && sim.board < 6) {
      // Low difficulty sometimes holds its best card back, like a nervous apprentice.
      if (state.difficulty <= 2 && sim.played === 0 && c.cost >= 5 && state.rng() < 0.5) continue;
      actions.push({ type: 'play', uid: c.uid });
      sim.mana -= c.cost; sim.board += 1; sim.played += 1;
    }
  }
  return actions;
}
export function executeAiPlay(state, uid) {
  const index = state.rival.hand.findIndex((c) => c.uid === uid);
  if (index < 0 || !canPlay(state, 'rival', index)) return null;
  return playCard(state, 'rival', index);
}
function chooseAttackTarget(state, attacker) {
  const targets = legalTargets(state, 'rival');
  const lethal = state.player.life <= attacker.atk && targets.includes('hero');
  if (lethal) return 'hero';
  const creatures = state.player.board.filter((c) => targets.includes(c.uid));
  const guards = creatures.filter((c) => c.ability === 'guard');
  if (guards.length) return guards.sort((a, b) => a.hp - b.hp)[0].uid;
  if (state.difficulty <= 2) {
    // Apprentices swing at whatever looks biggest, or go face at random.
    if (creatures.length && state.rng() < 0.6) return creatures.sort((a, b) => b.atk - a.atk)[0].uid;
    return targets.includes('hero') ? 'hero' : creatures[0]?.uid;
  }
  // Skilled rivals take favorable trades: kill without dying, or remove a big threat.
  const cleanKill = creatures.filter((c) => c.hp <= attacker.atk && c.atk < attacker.hp && !c.shielded)
    .sort((a, b) => cardValue(b) - cardValue(a))[0];
  if (cleanKill) return cleanKill.uid;
  const bigThreat = creatures.filter((c) => c.atk >= 5 && c.hp <= attacker.atk).sort((a, b) => b.atk - a.atk)[0];
  if (bigThreat) return bigThreat.uid;
  const faceBias = 0.35 + state.difficulty * 0.07;
  if (targets.includes('hero') && (creatures.length === 0 || state.rng() < faceBias)) return 'hero';
  if (creatures.length) return creatures.sort((a, b) => cardValue(b) - cardValue(a))[0].uid;
  return 'hero';
}
export function executeAiAttacks(state, onStep) {
  const ready = state.rival.board.filter((c) => c.ready && c.atk > 0).map((c) => c.uid);
  let delay = 0;
  for (const uid of ready) {
    delay += 520;
    setTimeout(() => {
      if (state.over) return;
      const attacker = state.rival.board.find((c) => c.uid === uid);
      if (attacker && attacker.ready) {
        const target = chooseAttackTarget(state, attacker);
        if (target !== undefined) attack(state, 'rival', uid, target);
      }
      onStep();
    }, delay);
  }
  return delay;
}
