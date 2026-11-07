export type TileSet = 'classic' | 'travel' | 'foods' | 'animals';
export type FlagCode = 'CA' | 'UK' | 'MX' | 'FR' | 'JP' | 'US' | 'AU' | 'KR' | 'IT' | 'BR';

export interface Settings {
  size: 3 | 4 | 5 | 6;
  tileSet: TileSet;
  patterns: boolean;
  reduceMotion: boolean;
  /** Speak each move aloud (Web Speech). Screen readers get a live region regardless. */
  speak: boolean;
  seenOnboarding: boolean;
}

export const defaultSettings = (): Settings => ({
  size: 4,
  tileSet: 'classic',
  patterns: false,
  reduceMotion: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  speak: false,
  seenOnboarding: false,
});

/** Travel tile set: one famous city per tile level, with its country's flag. */
export const CITIES: Record<number, { name: string; flag: FlagCode }> = {
  2: { name: 'Toronto', flag: 'CA' },
  4: { name: 'London', flag: 'UK' },
  8: { name: 'Mexico City', flag: 'MX' },
  16: { name: 'Paris', flag: 'FR' },
  32: { name: 'Tokyo', flag: 'JP' },
  64: { name: 'New York', flag: 'US' },
  128: { name: 'Sydney', flag: 'AU' },
  256: { name: 'Seoul', flag: 'KR' },
  512: { name: 'Rome', flag: 'IT' },
  1024: { name: 'Rio de Janeiro', flag: 'BR' },
  2048: { name: 'Milan', flag: 'IT' },
};

/** Foods tile set: a snack that gets fancier at every level, ending on the birthday cake. */
export const FOODS: Record<number, { emoji: string; name: string }> = {
  2: { emoji: '🍎', name: 'Apple' },
  4: { emoji: '🍌', name: 'Banana' },
  8: { emoji: '🍪', name: 'Cookie' },
  16: { emoji: '🌮', name: 'Taco' },
  32: { emoji: '🍟', name: 'Fries' },
  64: { emoji: '🍔', name: 'Burger' },
  128: { emoji: '🍕', name: 'Pizza' },
  256: { emoji: '🍣', name: 'Sushi' },
  512: { emoji: '🍩', name: 'Donut' },
  1024: { emoji: '🍦', name: 'Ice cream' },
  2048: { emoji: '🎂', name: 'Cake' },
};

/** Animals tile set: from a mouse to a unicorn. */
export const ANIMALS: Record<number, { emoji: string; name: string }> = {
  2: { emoji: '🐭', name: 'Mouse' },
  4: { emoji: '🐰', name: 'Rabbit' },
  8: { emoji: '🐱', name: 'Cat' },
  16: { emoji: '🐶', name: 'Dog' },
  32: { emoji: '🦊', name: 'Fox' },
  64: { emoji: '🐼', name: 'Panda' },
  128: { emoji: '🐯', name: 'Tiger' },
  256: { emoji: '🦁', name: 'Lion' },
  512: { emoji: '🐘', name: 'Elephant' },
  1024: { emoji: '🐳', name: 'Whale' },
  2048: { emoji: '🦄', name: 'Unicorn' },
};
