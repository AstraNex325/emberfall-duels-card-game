// Battle table rendering: hero panels, hands, board rows, mana crystals, effects.
import { ABILITIES, FACTIONS, RARITY_GEM } from './cards.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
export function manaCrystals(side) {
  let out = '';
  for (let i = 0; i < 10; i++) {
    const cls = i < side.mana ? 'crystal full' : i < side.maxMana ? 'crystal spent' : 'crystal empty';
    out += `<span class="${cls}"></span>`;
  }
  return `<span class="mana" title="Mana ${side.mana}/${side.maxMana}">${out}<b>${side.mana}/${side.maxMana}</b></span>`;
}
export function cardFace(card, opts = {}) {
  const f = FACTIONS[card.faction];
  const ability = ABILITIES[card.ability];
  const size = opts.size || 'hand';
  const classes = ['card', `sz-${size}`, `fac-${card.faction}`];
  if (opts.playable) classes.push('playable');
  if (opts.selected) classes.push('selected');
  if (opts.ready) classes.push('ready');
  if (card.frozen) classes.push('frozen');
  if (card.justPlayed) classes.push('just-played');
  const hurt = card.hp < card.maxHp ? ' hurt' : '';
  const badges = [
    card.shielded ? '<span class="badge shield-badge" title="Shield">◈</span>' : '',
    card.frozen ? '<span class="badge frozen-badge" title="Frozen">❄</span>' : '',
    card.ability === 'guard' ? '<span class="badge guard-badge" title="Guard">♜</span>' : '',
    opts.fx ? `<span class="fx-pop ${opts.fx.kind}">${esc(opts.fx.text)}</span>` : '',
  ].join('');
  return `<div class="${classes.join(' ')}" data-uid="${card.uid}" ${opts.index !== undefined ? `data-hand-index="${opts.index}"` : ''} style="--fc:${f.color};--fd:${f.deep}" title="${esc(card.name)} — ${esc(card.text)}">
    <div class="card-top"><span class="cost" title="Mana cost">${card.cost}</span><span class="card-name">${esc(card.name)}</span><span class="rarity" style="background:${RARITY_GEM[card.rarity]}" title="${card.rarity}"></span></div>
    <div class="card-art"><span class="art-glyph">${card.glyph}</span><span class="art-suit">${f.glyph} ${f.name} · ${card.suit}</span>${badges}</div>
    <div class="card-text">${ability.label ? `<b>${ability.icon} ${ability.label}.</b> ` : ''}${esc(size === 'hand' ? card.text : shortText(card))}</div>
    <div class="card-stats"><span class="atk" title="Attack">⚔ ${card.atk}</span><span class="hp${hurt}" title="Health">♥ ${card.hp}</span></div>
  </div>`;
}
function shortText(card) {
  const label = ABILITIES[card.ability].label;
  return label ? '' : card.flavor;
}
export function cardBack(count, label) {
  let backs = '';
  for (let i = 0; i < count; i++) backs += `<div class="card-back" style="--tilt:${(i - (count - 1) / 2) * 4}deg"><span>✦</span></div>`;
  return `<div class="opp-hand" title="${esc(label)}: ${count} cards in hand">${backs}<span class="hand-count">${count} in hand</span></div>`;
}
export function heroPanel(side, sideKey, opts = {}) {
  const f = FACTIONS[side.faction] || FACTIONS.ember;
  const targetable = opts.targetable ? ' targetable' : '';
  const active = opts.active ? ' active-hero' : '';
  return `<div class="hero${targetable}${active}" data-hero="${sideKey}" style="--fc:${f.color};--fd:${f.deep}">
    <div class="portrait">${side.portrait}${opts.fx ? `<span class="fx-pop ${opts.fx.kind}">${esc(opts.fx.text)}</span>` : ''}</div>
    <div class="hero-info">
      <div class="hero-name">${esc(side.name)}</div>
      <div class="hero-sub">${esc(opts.subtitle || '')}</div>
      <div class="hero-row"><span class="life" title="Life">♥ ${side.life}</span>${manaCrystals(side)}</div>
      <div class="hero-row small"><span>▦ Deck ${side.deck.length}</span><span>✋ Hand ${side.hand.length}</span><span>⚔ Board ${side.board.length}/6</span></div>
    </div>
  </div>`;
}
function boardRow(state, sideKey, ui) {
  const side = state[sideKey];
  const slots = side.board.map((card) => {
    const fx = state.fx.filter((e) => e.side === sideKey && e.uid === card.uid).pop();
    const isTarget = ui.targets && ui.targets.includes(card.uid);
    return `<div class="board-slot${isTarget ? ' targetable' : ''}" data-target-uid="${card.uid}">${cardFace(card, { size: 'board', ready: sideKey === ui.humanSide && card.ready && state.active === sideKey, selected: ui.selectedUid === card.uid, fx })}</div>`;
  }).join('');
  const empty = side.board.length === 0 ? `<div class="board-empty">${sideKey === 'rival' ? 'Rival board — no creatures yet' : 'Your board — play a card from your hand'}</div>` : '';
  return `<div class="board-row ${sideKey}-board">${slots}${empty}</div>`;
}
export function renderBattle(state, ui) {
  const human = ui.humanSide; // 'player' normally, flips in hotseat
  const foe = human === 'player' ? 'rival' : 'player';
  const me = state[human]; const them = state[foe];
  const myTurn = state.active === human && !state.over;
  const heroFx = (key) => state.fx.filter((e) => e.side === key && e.uid === 0).pop();
  const handCards = me.hand.map((card, i) => cardFace(card, {
    size: 'hand', index: i, playable: myTurn && card.cost <= me.mana && me.board.length < 6,
    selected: ui.selectedHand === i,
  })).join('');
  const pips = ui.progressPips || '';
  const banner = state.over ? (state.winner === human ? 'Victory!' : 'Defeat')
    : myTurn ? `Your turn — play cards, then attack` : `${them.name} is taking a turn…`;
  return `<div class="table theme-${state.theme}${ui.shake ? ' shake' : ''}">
    <header class="topbar">
      <span class="brand">✦ EMBERFALL DUELS</span>
      <span class="mode-chip">${esc(ui.modeLabel)}</span>
      <span class="turn-chip">Turn ${state.turn}</span>
      <span class="pips" title="Campaign progress">${pips}</span>
      <span class="score-chip">${esc(ui.scoreLabel || '')}</span>
      <span class="spacer"></span>
      <button class="mini-btn" data-action="help" title="Help (H)">? Help</button>
      <button class="mini-btn" data-action="sound" title="Toggle sound">${ui.muted ? '♪ Off' : '♪ On'}</button>
      <button class="mini-btn" data-action="quit" title="Leave battle (Esc)">✕ Leave</button>
    </header>
    <section class="opp-zone">
      ${heroPanel(them, foe, { subtitle: ui.rivalSubtitle, targetable: ui.targets && ui.targets.includes('hero'), fx: heroFx(foe), active: state.active === foe })}
      ${cardBack(them.hand.length, them.name)}
      <div class="log-box">${state.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    </section>
    ${boardRow(state, foe, ui)}
    <div class="midline">
      <span class="banner ${myTurn ? 'mine' : ''}">${esc(banner)}</span>
      <span class="hint">${esc(ui.hint || 'Click a glowing card to play it · click a ready creature, then a target · 1–7 select · Enter ends turn')}</span>
      <button class="end-turn" data-action="end-turn" ${myTurn ? '' : 'disabled'}>End Turn ➤</button>
    </div>
    ${boardRow(state, human, ui)}
    <section class="my-zone">
      ${heroPanel(me, human, { subtitle: ui.playerSubtitle, fx: heroFx(human), active: myTurn })}
      <div class="hand">${handCards || '<div class="board-empty">Hand empty — end turn to draw</div>'}</div>
      <div class="deck-pile" title="Your deck"><div class="card-back big"><span>✦</span></div><b>${me.deck.length}</b><small>deck</small></div>
    </section>
  </div>`;
}
