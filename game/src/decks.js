// Prebuilt player decks and the eight-rival campaign ladder.
export const PLAYER_DECKS = [
  {
    id: 'ember-aggro', name: 'Ember Aggro', faction: 'ember', style: 'Fast Charge + Burn',
    blurb: 'Strike first, finish with flame. Low curve, big tempo.',
    cards: ['ember-sprite','ember-sprite','kindle-imp','cinder-hound','cinder-hound','ash-squire','flame-juggler','spark-duelist','coal-golem','magma-brute','phoenix-warden','inferno-drake','storm-sprite','gale-archer','cloud-rider','thorn-sprout','acorn-scout','briar-wolf'],
  },
  {
    id: 'tide-control', name: 'Tide Control', faction: 'tide', style: 'Freeze + Draw + Heal',
    blurb: 'Stall the board, refill your hand, win late and healthy.',
    cards: ['tide-acolyte','tide-acolyte','bubble-mage','pearl-knight','mist-oracle','mist-oracle','reef-lancer','glacier-warden','frost-serpent','abyss-singer','leviathan-calf','current-fox','thorn-sprout','oak-sentinel','elder-druid','static-imp','aurora-warden','ash-squire'],
  },
  {
    id: 'thorn-ramp', name: 'Thorn Ramp', faction: 'thorn', style: 'Guard walls + giant finishers',
    blurb: 'Hide behind Guards, then drop Moss Giant and Worldroot.',
    cards: ['thorn-sprout','acorn-scout','briar-wolf','briar-wolf','spore-shaman','venom-bloom','vine-dancer','oak-sentinel','oak-sentinel','elder-druid','moss-giant','worldroot-avatar','coal-golem','glacier-warden','tide-acolyte','aurora-warden','thunder-monk','kindle-imp'],
  },
];
// difficulty 1..8 drives AI trading, face pressure and starting life.
export const OPPONENTS = [
  { id: 'pip', name: 'Pip the Kindle', title: 'Apprentice of Sparks', faction: 'ember', portrait: '♨', life: 20, difficulty: 1, theme: 'ember', taunt: 'Careful — I practice on curtains!', deck: ['ember-sprite','kindle-imp','cinder-hound','ash-squire','flame-juggler','coal-golem','spark-duelist','magma-brute','ember-sprite','cinder-hound','thorn-sprout','briar-wolf','acorn-scout','storm-sprite','gale-archer','cloud-rider'], reward: 'flame-juggler' },
  { id: 'maren', name: 'Maren of the Reeds', title: 'Tidecaller', faction: 'tide', portrait: '≋', life: 22, difficulty: 2, theme: 'tide', taunt: 'The tide always collects its debts.', deck: ['tide-acolyte','bubble-mage','pearl-knight','mist-oracle','reef-lancer','glacier-warden','frost-serpent','current-fox','tide-acolyte','bubble-mage','thorn-sprout','spore-shaman','oak-sentinel','static-imp','aurora-warden','abyss-singer'], reward: 'mist-oracle' },
  { id: 'bramble', name: 'Old Bramble', title: 'Keeper of the Hedge', faction: 'thorn', portrait: '❧', life: 24, difficulty: 3, theme: 'thorn', taunt: 'Every path through my hedge costs blood.', deck: ['thorn-sprout','acorn-scout','briar-wolf','spore-shaman','venom-bloom','vine-dancer','oak-sentinel','elder-druid','moss-giant','briar-wolf','oak-sentinel','coal-golem','glacier-warden','tide-acolyte','aurora-warden','worldroot-avatar'], reward: 'oak-sentinel' },
  { id: 'vesper', name: 'Vesper Gale', title: 'Storm Duelist', faction: 'storm', portrait: 'ϟ', life: 24, difficulty: 4, theme: 'storm', taunt: 'Blink and the duel is over.', deck: ['storm-sprite','static-imp','gale-archer','cloud-rider','zephyr-duelist','thunder-monk','sky-serpent','tempest-djinn','storm-sprite','cloud-rider','ember-sprite','flame-juggler','spark-duelist','aurora-warden','mist-oracle','storm-sovereign'], reward: 'cloud-rider' },
  { id: 'sable', name: 'Sable Cinder', title: 'Ashen Warlord', faction: 'ember', portrait: '♞', life: 27, difficulty: 5, theme: 'ember', taunt: 'Your deck will make fine kindling.', deck: ['ember-sprite','cinder-hound','ash-squire','flame-juggler','spark-duelist','coal-golem','magma-brute','phoenix-warden','inferno-drake','cinder-hound','magma-brute','phoenix-warden','storm-sprite','cloud-rider','sky-serpent','tempest-djinn'], reward: 'phoenix-warden' },
  { id: 'nym', name: 'Nym the Deep', title: 'Voice of the Abyss', faction: 'tide', portrait: '♛', life: 28, difficulty: 6, theme: 'tide', taunt: 'Sink quietly. The deep is listening.', deck: ['tide-acolyte','bubble-mage','pearl-knight','mist-oracle','reef-lancer','glacier-warden','frost-serpent','abyss-singer','leviathan-calf','mist-oracle','frost-serpent','glacier-warden','elder-druid','moss-giant','aurora-warden','storm-sovereign'], reward: 'frost-serpent' },
  { id: 'rowan', name: 'Rowan Worldroot', title: 'Avatar of the First Tree', faction: 'thorn', portrait: '♜', life: 30, difficulty: 7, theme: 'thorn', taunt: 'I have outlived a thousand duels. Yours is next.', deck: ['thorn-sprout','briar-wolf','spore-shaman','venom-bloom','vine-dancer','oak-sentinel','elder-druid','moss-giant','worldroot-avatar','oak-sentinel','moss-giant','elder-druid','glacier-warden','abyss-singer','aurora-warden','leviathan-calf'], reward: 'moss-giant' },
  { id: 'aurelia', name: 'Aurelia Stormcrown', title: 'Sovereign of Emberfall', faction: 'storm', portrait: '♛', life: 32, difficulty: 8, theme: 'storm', taunt: 'Kneel, or be weather.', deck: ['storm-sprite','static-imp','gale-archer','cloud-rider','zephyr-duelist','thunder-monk','sky-serpent','tempest-djinn','aurora-warden','storm-sovereign','inferno-drake','leviathan-calf','worldroot-avatar','phoenix-warden','frost-serpent','moss-giant'], reward: 'storm-sovereign' },
];
export function deckById(id) { return PLAYER_DECKS.find((d) => d.id === id) || PLAYER_DECKS[0]; }
export function opponentByIndex(index) { return OPPONENTS[Math.max(0, Math.min(OPPONENTS.length - 1, index))]; }
