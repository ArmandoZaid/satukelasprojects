import { describe, expect, it } from 'vitest';
import { parseConcepts, validConceptInput } from './concepts';
const item = {
  id: 'dummy-concept', title: 'Dummy Editorial', category: 'editorial', categoryLabel: 'Editorial Studio',
  tagline: 'Contoh tagline', description: 'Ilustrasi, bukan karya nyata.',
  photos: [{ url: '/images/dummy/concept-editorial.svg', caption: 'Dummy moodboard' }],
  colorPalette: [{ hex: '#FD5392', name: 'Pink' }], wardrobeGuide: 'Blazer', location: 'Studio', badgeText: 'Dummy',
};
describe('concept catalog validation', () => {
  it('accepts a complete concept and projects only allowed fields', () => {
    expect(validConceptInput(item)).toBe(true);
    expect(parseConcepts([{ ...item, secret: 'never expose' }])).toEqual([item]);
    expect(parseConcepts(null)).toEqual([]);
  });
});
