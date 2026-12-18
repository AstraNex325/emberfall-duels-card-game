// Title, campaign map, codex, victory and defeat screens.
import { ABILITIES, CARDS, FACTIONS, cardsOfFaction } from './cards.js';
import { OPPONENTS, PLAYER_DECKS } from './decks.js';
import { cardFace, esc } from './render.js';
import { instantiate } from './engine.js';

function miniCard(cardId) {
  const card = instantiate(cardId);
  return cardFace(card, { size: 'mini' });
}
export function progressPips(progress) {
  return OPPONENTS.map((o, i) => {
    const stars = progress.stars[o.id] || 0;
    const cls = stars ? 'pip done' : i === progress.unlocked ? 'pip next' : 'pip locked';
    return `<span class="${cls}" title="${esc(o.name)}">${stars ? '★'.repeat(stars) : i + 1}</span>`;
  }).join('');
}
export function renderTitle(progress, selectedDeck, dailyLabel) {
  const ladder = OPPONENTS.map((o, i) => {
    const stars = progress.stars[o.id] || 0;
    const locked = i > progress.unlocked;
    const f = FACTIONS[o.faction];
    return `<button class="rival-chip${locked ? ' locked' : ''}${i === progress.unlocked ? ' next' : ''}" data-action="campaign" data-index="${i}" ${locked ? 'disabled' : ''} style="--fc:${f.color};--fd:${f.deep}" title="${esc(o.title)} · ♥ ${o.life} · difficulty ${o.difficulty}/8">
      <span class="rival-face">${locked ? '🔒' : o.portrait}</span>
      <span class="rival-name">${i + 1}. ${esc(o.name)}</span>
      <span class="rival-meta">${f.glyph} ${f.name} · ♥ ${o.life} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
    </button>`;
  }).join('');
  const decks = PLAYER_DECKS.map((d) => {
    const f = FACTIONS[d.faction];
    return `<button class="deck-chip${d.id === selectedDeck ? ' chosen' : ''}" data-action="deck" data-deck="${d.id}" style="--fc:${f.color};--fd:${f.deep}">
      <b>${f.glyph} ${esc(d.name)}</b><span>${esc(d.style)}</span><small>${esc(d.blurb)}</small>
    </button>`;
  }).join('');
  const codexStrip = ['inferno-drake','frost-serpent','moss-giant','storm-sovereign','phoenix-warden','abyss-singer','worldroot-avatar','tempest-djinn','flame-juggler','mist-oracle'].map(miniCard).join('');
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  return `<div class="title-screen">
    <header class="title-head">
      <div class="title-badge">✦ A LANE-DUELLING CARD GAME ✦</div>
      <h1>EMBERFALL <span>DUELS</span></h1>
      <p class="tagline">Summon Ember, Tide, Thorn and Storm. Break the rival banner before yours burns.</p>
      <div class="title-stats">
        <span>🃏 ${CARDS.length} cards · 4 factions</span><span>♞ 8 campaign rivals</span>
        <span>★ ${totalStars}/24 stars</span><span>✦ Collection ${progress.unlockedCards.length}/${CARDS.length}</span>
        <span>🏆 Wins ${progress.wins}</span>
      </div>
    </header>
    <section class="mode-grid">
      <div class="mode-card campaign-card">
        <h2>♞ Campaign Ladder</h2>
        <p>Climb eight named rivals. Earn stars, unlock their signature cards.</p>
        <div class="ladder">${ladder}</div>
      </div>
      <div class="mode-side">
        <button class="mode-card mode-btn" data-action="daily"><h2>☀ Daily Duel</h2><p>${esc(dailyLabel)}</p><span class="mode-cta">Play today's seeded rival ➤</span></button>
        <button class="mode-card mode-btn" data-action="endless"><h2>∞ Endless Zen</h2><p>Escalating waves, rising score. Best: ${progress.bestEndless} pts · Wave ${progress.bestWave}</p><span class="mode-cta">Begin the climb ➤</span></button>
        <button class="mode-card mode-btn" data-action="hotseat"><h2>⚔ Two-Player Hotseat</h2><p>Pass-and-play on one keyboard. Ember Aggro vs Tide Control.</p><span class="mode-cta">Duel a friend ➤</span></button>
        <button class="mode-card mode-btn" data-action="codex"><h2>▦ Card Codex</h2><p>All ${CARDS.length} cards by faction, with every ability keyword.</p><span class="mode-cta">Browse the codex ➤</span></button>
      </div>
    </section>
    <section class="title-bottom">
      <div class="deck-select"><h3>Choose your deck</h3><div class="deck-row">${decks}</div></div>
      <div class="howto">
        <h3>How to play</h3>
        <p><b>1</b> Spend ◆ mana to play cards. <b>2</b> Ready creatures (green glow) attack a rival creature or hero — <b>♜ Guard</b> must be attacked first. <b>3</b> Reduce the rival ♥ life to 0. Keys: <b>1–7</b> select, <b>Enter</b> end turn, <b>H</b> help, <b>Esc</b> leave.</p>
        <p class="keywords">${Object.values(ABILITIES).filter((a) => a.label).map((a) => `<span>${a.icon} ${a.label}</span>`).join('')}</p>
      </div>
    </section>
    <section class="codex-strip" title="Signature cards">${codexStrip}</section>
  </div>`;
}
export function renderCodex(progress) {
  const sections = Object.entries(FACTIONS).map(([key, f]) => `
    <h3 class="codex-faction" style="--fc:${f.color}">${f.glyph} ${f.name} · ${f.suit} suit</h3>
    <div class="codex-grid">${cardsOfFaction(key).map((c) => {
      const owned = progress.unlockedCards.includes(c.id);
      return `<div class="codex-cell${owned ? '' : ' unowned'}">${miniCard(c.id)}<small>${owned ? 'In collection' : 'Locked — beat its rival'}</small></div>`;
    }).join('')}</div>`).join('');
  return `<div class="codex-screen">
    <header class="topbar"><span class="brand">▦ CARD CODEX</span><span class="mode-chip">${CARDS.length} cards · 4 factions · 10 abilities</span><span class="spacer"></span>
    <button class="mini-btn" data-action="home">✕ Back to title</button></header>
    <div class="codex-scroll">${sections}</div>
  </div>`;
}
export function renderHelp() {
  const rows = Object.values(ABILITIES).filter((a) => a.label)
    .map((a) => `<div class="help-row"><b>${a.icon} ${a.label}</b><span>${esc(a.text.replace(/^[^:]+: /, ''))}</span></div>`).join('');
  return `<div class="overlay"><div class="panel help-panel">
    <h2>How to duel</h2>
    <p>Each turn your mana grows by 1 (max 10) and refills. Play cards from your hand, then attack with ready creatures. A creature normally waits a turn — <b>➤ Charge</b> attacks at once. <b>♜ Guard</b> creatures must be attacked before the hero. First hero at 0 ♥ loses; an empty deck deals growing fatigue damage.</p>
    ${rows}
    <p class="help-keys">Mouse: click card → click target. Keys: 1–7 select hand card · Enter/Space end turn · Esc cancel/leave · H help.</p>
    <button class="big-btn" data-action="close-help">Back to the duel</button>
  </div></div>`;
}
export function renderEndOverlay(state, info) {
  const won = info.forceWon !== undefined ? info.forceWon : state.winner === 'player';
  const stars = info.stars || 0;
  const ladder = OPPONENTS.map((o, i) => {
    const s = info.progress.stars[o.id] || 0;
    const cls = s ? 'pip done' : i === info.progress.unlocked ? 'pip next' : 'pip locked';
    return `<span class="${cls}" title="${esc(o.name)}">${s ? '★'.repeat(s) : i + 1}</span>`;
  }).join('');
  const next = info.nextOpponent;
  return `<div class="overlay end-overlay"><div class="panel end-panel ${won ? 'won' : 'lost'}">
    <div class="end-kicker">${esc(info.modeLabel)}</div>
    <h2 class="end-title">${info.endTitle ? esc(info.endTitle) : won ? '★ VICTORY ★' : 'DEFEAT'}</h2>
    ${won ? `<div class="end-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : `<p class="taunt">“${esc(info.taunt || 'The banner falls… this time.')}” — ${esc(state.rival.name)}</p>`}
    <div class="end-stats">
      <span><b>${state.turn}</b><small>turns</small></span>
      <span><b>${state.stats.damage}</b><small>damage dealt</small></span>
      <span><b>${state.stats.cardsPlayed}</b><small>cards played</small></span>
      <span><b>${state.stats.creaturesSlain}</b><small>creatures slain</small></span>
      <span><b>♥ ${Math.max(0, state.player.life)} – ${Math.max(0, state.rival.life)}</b><small>final life</small></span>
      ${info.score !== undefined ? `<span><b>${info.score}</b><small>endless score</small></span>` : ''}
    </div>
    ${won && info.rewardCard ? `<div class="reward-row"><div><h3>Unlocked card</h3><p>Added to your collection (${info.progress.unlockedCards.length}/${CARDS.length}).</p></div>${miniCard(info.rewardCard)}</div>` : ''}
    ${!won ? `<div class="tip-box"><b>Duelist's tip:</b> ${esc(info.tip || 'Trade into Guard creatures early, keep a Charge card for the finishing blow, and never let a Combo card sit alone in hand.')}</div>` : ''}
    <div class="end-ladder"><span>Campaign</span>${ladder}${next ? `<span class="next-rival">Next: ${next.portrait} ${esc(next.name)} ♥ ${next.life}</span>` : ''}</div>
    <div class="end-buttons">
      ${won && next ? `<button class="big-btn primary" data-action="next-rival">Face ${esc(next.name)} ➤</button>` : ''}
      <button class="big-btn ${won && next ? '' : 'primary'}" data-action="rematch">${won ? 'Rematch' : '↻ Retry duel'}</button>
      <button class="big-btn" data-action="change-deck">Change deck</button>
      <button class="big-btn" data-action="home">Title screen</button>
    </div>
  </div></div>`;
}
export function renderPassScreen(name) {
  return `<div class="overlay"><div class="panel pass-panel">
    <h2>⚔ Pass the keyboard</h2>
    <p>Hand the device to <b>${esc(name)}</b>. No peeking at the other hand!</p>
    <button class="big-btn primary" data-action="pass-ready">I am ${esc(name)} — show my hand</button>
  </div></div>`;
}
