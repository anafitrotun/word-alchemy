// Word Alchemy — the word list: 24 compound words, each with its two
// fragments and the clue (the "recipe") the player must brew.
// The twist: fragments are shared. SUN can meet FLOWER or SET, FLY can
// join BUTTER, FIRE or DRAGON, MOON can meet LIGHT, BEAM or HONEY — so the
// clue, not the fragment alone, decides which pair is right.

export const COMPOUNDS = [
  { word: 'SUNFLOWER', parts: ['SUN', 'FLOWER'], clue: 'A tall flower that turns to face the sun.' },
  { word: 'SUNSET', parts: ['SUN', 'SET'], clue: 'The sun dipping below the horizon at day’s end.' },
  { word: 'RAINBOW', parts: ['RAIN', 'BOW'], clue: 'Colours arched across the sky after rain.' },
  { word: 'RAINDROP', parts: ['RAIN', 'DROP'], clue: 'A single bead of water falling from a cloud.' },
  { word: 'BUTTERFLY', parts: ['BUTTER', 'FLY'], clue: 'A winged insect that was once a caterpillar.' },
  { word: 'MOONLIGHT', parts: ['MOON', 'LIGHT'], clue: 'The pale glow the moon lends the night.' },
  { word: 'MOONBEAM', parts: ['MOON', 'BEAM'], clue: 'A single shaft of the moon’s light.' },
  { word: 'STARFISH', parts: ['STAR', 'FISH'], clue: 'A five-armed creature of the sea, not a fish at all.' },
  { word: 'FIREFLY', parts: ['FIRE', 'FLY'], clue: 'A beetle that carries its own lantern.' },
  { word: 'FIREWORK', parts: ['FIRE', 'WORK'], clue: 'A burst of sparks that paints the night sky.' },
  { word: 'SEASHELL', parts: ['SEA', 'SHELL'], clue: 'A hard little house washed up on the beach.' },
  { word: 'SEAHORSE', parts: ['SEA', 'HORSE'], clue: 'A tiny fish that swims upright like a horse.' },
  { word: 'SNOWFLAKE', parts: ['SNOW', 'FLAKE'], clue: 'A six-sided crystal that falls from winter clouds.' },
  { word: 'SNOWMAN', parts: ['SNOW', 'MAN'], clue: 'A figure of packed snow with a carrot nose.' },
  { word: 'WATERFALL', parts: ['WATER', 'FALL'], clue: 'A river tumbling over a cliff’s edge.' },
  { word: 'WATERMELON', parts: ['WATER', 'MELON'], clue: 'A big green fruit, red and sweet inside.' },
  { word: 'GOLDFISH', parts: ['GOLD', 'FISH'], clue: 'A golden swimmer in a bowl.' },
  { word: 'BOOKWORM', parts: ['BOOK', 'WORM'], clue: 'One who devours books, page after page.' },
  { word: 'BOOKMARK', parts: ['BOOK', 'MARK'], clue: 'A slip that keeps your place in a book.' },
  { word: 'KEYBOARD', parts: ['KEY', 'BOARD'], clue: 'Rows of keys you type your words upon.' },
  { word: 'KEYHOLE', parts: ['KEY', 'HOLE'], clue: 'The tiny opening a key turns in.' },
  { word: 'DRAGONFLY', parts: ['DRAGON', 'FLY'], clue: 'A darting insect with four glassy wings.' },
  { word: 'LADYBUG', parts: ['LADY', 'BUG'], clue: 'A red beetle dotted with black spots.' },
  { word: 'HONEYMOON', parts: ['HONEY', 'MOON'], clue: 'The sweet first trip of a married pair.' },
];

// Every distinct fragment on the table, in the order the compounds introduce them.
export const FRAGMENTS = [...new Set(COMPOUNDS.flatMap((c) => c.parts))];

// Find the compound made of two fragments, whatever order they were picked in.
// Returns the compound object, or undefined when the pair brews nothing.
export function findCompound(a, b) {
  if (a === b) return undefined;
  return COMPOUNDS.find(
    (c) =>
      (c.parts[0] === a && c.parts[1] === b) ||
      (c.parts[0] === b && c.parts[1] === a),
  );
}

// A small seeded random generator (mulberry32) so a ?seed= URL lays the
// table out the same way every time — the screenshot setup uses it.
export function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// A shuffled copy of an array, drawn from the given random function.
export function shuffled(list, rand) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
