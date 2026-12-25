const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
export type SizeKind = 'ring' | 'bangle' | 'bracelet';
// Whole words only, so "Earrings" never counts as a ring
export function sizeKind(p: { category: string; name: string }): SizeKind | null {
  if (/\bbracelets?\b/i.test(`${p.category} ${p.name}`)) return 'bracelet';
  if (/\bbangles?\b/i.test(p.category)) return 'bangle';
  return /\brings?\b/i.test(p.category) ? 'ring' : null;
}
export const sizes: Record<SizeKind, string[]> = { ring: range(6, 24), bangle: ['2.2', '2.4', '2.6', '2.8'], bracelet: ['S', 'M', 'L'] };
export const guides: Record<SizeKind, string> = {
  ring: 'Wrap a strip of paper around your finger and measure it in millimetres. Your Indian ring size is about that number minus 40. Example: 54 mm is size 14.',
  bangle: 'Inner diameter: 2.2 = 54.0 mm, 2.4 = 57.2 mm, 2.6 = 60.3 mm, 2.8 = 63.5 mm. Measure a bangle that fits you well.',
  bracelet: 'Measure around your wrist. S: 14 to 16 cm. M: 16 to 18 cm. L: 18 to 20 cm.',
};
export const cartKey = (id: string, size = '') => (size ? `${id}|${size}` : id);
