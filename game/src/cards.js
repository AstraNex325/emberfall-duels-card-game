// Emberfall Duels card pool: 40 original cards in four factions.
// Fields: cost (mana), atk, hp, rarity, ability keyword, rules text, art glyph.
export const FACTIONS = {
  ember: { name: 'Ember', suit: 'Flame', color: '#ff7a3c', deep: '#7a2410', glyph: '♨' },
  tide:  { name: 'Tide',  suit: 'Wave',  color: '#39c2d7', deep: '#0d4a63', glyph: '≋' },
  thorn: { name: 'Thorn', suit: 'Leaf',  color: '#7ed957', deep: '#27551c', glyph: '❧' },
  storm: { name: 'Storm', suit: 'Bolt',  color: '#c792ff', deep: '#43256e', glyph: 'ϟ' },
};
export const ABILITIES = {
  shield:    { icon: '◈', label: 'Shield',    text: 'Shield: ignores the first hit.' },
  burn:      { icon: '♨', label: 'Burn',      text: 'Burn: deals 2 to the rival hero.' },
  freeze:    { icon: '❄', label: 'Freeze',    text: 'Freeze: a rival creature skips its attack.' },
  draw:      { icon: '✦', label: 'Draw',      text: 'Draw: draw a card.' },
  heal:      { icon: '✚', label: 'Heal',      text: 'Heal: restore 3 life to your hero.' },
  charge:    { icon: '➤', label: 'Charge',    text: 'Charge: can attack at once.' },
  splash:    { icon: '✺', label: 'Splash',    text: 'Splash: 1 damage to every rival creature.' },
  lifesteal: { icon: '♥', label: 'Lifesteal', text: 'Lifesteal: healing equal to damage dealt.' },
  guard:     { icon: '♜', label: 'Guard',     text: 'Guard: rivals must attack this first.' },
  combo:     { icon: '⚡', label: 'Combo',     text: 'Combo: +2/+2 if played after another card.' },
  none:      { icon: '•', label: '',          text: '' },
};
// [id, name, faction, cost, atk, hp, rarity, ability, glyph, flavor]
const RAW = [
  ['ember-sprite','Ember Sprite','ember',1,2,1,'common','charge','♨','Quick as a struck match.'],
  ['cinder-hound','Cinder Hound','ember',2,3,2,'common','burn','♞','It fetches sparks, not sticks.'],
  ['ash-squire','Ash Squire','ember',2,2,3,'common','shield','♟','His shield is a kiln door.'],
  ['flame-juggler','Flame Juggler','ember',3,4,2,'rare','combo','✺','Never drops the third torch.'],
  ['magma-brute','Magma Brute','ember',4,5,4,'rare','splash','♜','Every step cracks the floor.'],
  ['phoenix-warden','Phoenix Warden','ember',5,5,5,'epic','burn','♛','She guards the last warm nest.'],
  ['coal-golem','Coal Golem','ember',3,2,6,'common','guard','♜','Slow, warm, immovable.'],
  ['spark-duelist','Spark Duelist','ember',3,3,3,'rare','lifesteal','⚔','Duels at dawn, glows by dusk.'],
  ['inferno-drake','Inferno Drake','ember',7,8,7,'legendary','splash','♞','The sky remembers its name.'],
  ['kindle-imp','Kindle Imp','ember',1,1,2,'common','draw','✦','Trades secrets for kindling.'],
  ['tide-acolyte','Tide Acolyte','tide',1,1,3,'common','heal','≋','Prays with both feet in the surf.'],
  ['reef-lancer','Reef Lancer','tide',2,3,2,'common','charge','➤','Rides the seventh wave in.'],
  ['mist-oracle','Mist Oracle','tide',3,2,4,'rare','draw','✦','Reads tomorrow in foam.'],
  ['glacier-warden','Glacier Warden','tide',4,3,7,'rare','guard','❄','A wall that learned patience.'],
  ['frost-serpent','Frost Serpent','tide',5,6,5,'epic','freeze','≋','Its coils hush the harbor.'],
  ['pearl-knight','Pearl Knight','tide',3,3,4,'common','shield','◈','Armor polished by the tide.'],
  ['abyss-singer','Abyss Singer','tide',6,6,8,'epic','heal','♪','Her song mends hulls and hearts.'],
  ['current-fox','Current Fox','tide',2,2,2,'common','combo','♞','Swims upstream for fun.'],
  ['leviathan-calf','Leviathan Calf','tide',8,9,10,'legendary','splash','♛','Still afraid of the deep end.'],
  ['bubble-mage','Bubble Mage','tide',2,2,3,'rare','freeze','○','Pops plans, not bubbles.'],
  ['thorn-sprout','Thorn Sprout','thorn',1,1,2,'common','heal','❧','Small root, big promises.'],
  ['briar-wolf','Briar Wolf','thorn',2,3,3,'common','none','♞','The thicket hunts with it.'],
  ['oak-sentinel','Oak Sentinel','thorn',4,2,8,'rare','guard','♜','Has stood since the first duel.'],
  ['venom-bloom','Venom Bloom','thorn',3,4,3,'rare','burn','✿','Beautiful. Do not sniff.'],
  ['moss-giant','Moss Giant','thorn',6,7,9,'epic','heal','♜','A hill that decided to walk.'],
  ['vine-dancer','Vine Dancer','thorn',3,3,3,'rare','combo','❧','Every step plants a snare.'],
  ['elder-druid','Elder Druid','thorn',5,4,6,'epic','draw','✦','Asks the forest, relays answers.'],
  ['spore-shaman','Spore Shaman','thorn',2,2,4,'common','splash','✿','His sneezes are weather events.'],
  ['worldroot-avatar','Worldroot Avatar','thorn',8,8,12,'legendary','guard','♛','The first tree, awake again.'],
  ['acorn-scout','Acorn Scout','thorn',1,2,1,'common','charge','➤','Reports back before breakfast.'],
  ['storm-sprite','Storm Sprite','storm',1,2,1,'common','combo','ϟ','Giggling thunder, pocket size.'],
  ['gale-archer','Gale Archer','storm',2,3,2,'common','none','➤','Arrows arrive before the sound.'],
  ['cloud-rider','Cloud Rider','storm',3,4,3,'rare','charge','☁','Commutes by thunderstorm.'],
  ['thunder-monk','Thunder Monk','storm',4,4,5,'rare','shield','ϟ','Meditates inside the strike.'],
  ['tempest-djinn','Tempest Djinn','storm',6,7,6,'epic','splash','☁','Three wishes, all windy.'],
  ['sky-serpent','Sky Serpent','storm',5,6,4,'epic','lifesteal','≋','Drinks lightning, exhales rain.'],
  ['static-imp','Static Imp','storm',2,2,2,'common','draw','ϟ','Lives in your wool sweater.'],
  ['aurora-warden','Aurora Warden','storm',5,5,7,'rare','guard','✦','Paints the night watch colors.'],
  ['storm-sovereign','Storm Sovereign','storm',9,10,10,'legendary','freeze','♛','Every duel ends in weather.'],
  ['zephyr-duelist','Zephyr Duelist','storm',3,3,4,'rare','combo','⚔','Fences with the horizon.'],
];
export const CARDS = RAW.map(([id, name, faction, cost, atk, hp, rarity, ability, glyph, flavor]) => ({
  id, name, faction, cost, atk, hp, rarity, ability, glyph, flavor,
  suit: FACTIONS[faction].suit,
  text: ABILITIES[ability].text || flavor,
}));
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const RARITY_GEM = { common: '#b8c4d4', rare: '#4da3ff', epic: '#c792ff', legendary: '#ffb02e' };
export function cardsOfFaction(faction) { return CARDS.filter((c) => c.faction === faction); }
