import { describe, expect, it } from 'vitest';
import { parseConcepts, validConceptInput, parseConceptCategories, validConceptCategoryInput } from './concepts';
import { DEFAULT_CONCEPT_CATEGORIES } from '@/components/home/impact-concept-data';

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

  it('trims the category reference and projects the latest effective category label', () => {
    expect(parseConcepts([{ ...item, category: ' editorial ', categoryLabel: 'Stale' }], [
      { id: 'editorial', label: 'Latest Label' },
    ])[0]).toEqual({ ...item, categoryLabel: 'Latest Label' });
  });

  it('accepts custom dynamic category in concept input', () => {
    const customItem = {
      ...item,
      category: 'streetwear-vibes',
      categoryLabel: 'Streetwear Vibes',
    };
    expect(validConceptInput(customItem)).toBe(true);
    expect(parseConcepts([customItem])[0].category).toBe('streetwear-vibes');
  });

  it.each(['all', 'ALL', 'Streetwear', 'has spaces', '', 'a'.repeat(81)])('rejects invalid category ID %j', (id) => {
    expect(validConceptCategoryInput({ id, label: 'Valid label' })).toBe(false);
  });

  it('enforces category label and description limits', () => {
    expect(validConceptCategoryInput({ id: 'custom', label: 'a'.repeat(80), description: 'a'.repeat(500) })).toBe(true);
    expect(validConceptCategoryInput({ id: 'custom', label: 'a'.repeat(81) })).toBe(false);
    expect(validConceptCategoryInput({ id: 'custom', label: 'Custom', description: 'a'.repeat(501) })).toBe(false);
  });

  it('derives default protection from known IDs instead of stored flags', () => {
    expect(parseConceptCategories([
      { id: 'editorial', label: 'Editorial', is_default: false },
      { id: 'custom', label: 'Custom', is_default: true },
    ])).toEqual([
      { id: 'editorial', label: 'Editorial', is_default: true },
      { id: 'custom', label: 'Custom', is_default: false },
    ]);
  });

  it('validates and parses concept categories correctly', () => {
    const validCategory = {
      id: 'streetwear',
      label: 'Streetwear Vibes',
      description: 'Konsep urban kasual',
      is_default: false,
    };
    expect(validConceptCategoryInput(validCategory)).toBe(true);
    expect(validConceptCategoryInput({ id: 'invalid id with spaces', label: 'Test' })).toBe(false);
    expect(validConceptCategoryInput({ id: 'test', label: '' })).toBe(false);

    const parsed = parseConceptCategories([
      validCategory,
      { ...validCategory, id: 'duplicate' },
      { id: 'duplicate', label: 'Duplicate Entry' },
    ]);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].id).toBe('streetwear');
    expect(parsed[1].id).toBe('duplicate');

    expect(parseConceptCategories(null)).toEqual(DEFAULT_CONCEPT_CATEGORIES);
    expect(parseConceptCategories([])).toEqual(DEFAULT_CONCEPT_CATEGORIES);
  });
});
