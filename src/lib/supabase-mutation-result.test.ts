import { describe, expect, it } from 'vitest';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

describe('mutationAffectedExpectedRows', () => {
  it('rejects a Supabase mutation with no error but zero affected rows', () => {
    expect(mutationAffectedExpectedRows([], null, ['article-1'])).toBe(false);
  });

  it('accepts only the expected affected row ids', () => {
    expect(mutationAffectedExpectedRows([{ id: 'article-1' }], null, ['article-1'])).toBe(true);
    expect(mutationAffectedExpectedRows([{ id: 'other' }], null, ['article-1'])).toBe(false);
  });

  it('rejects a mutation response containing an error', () => {
    expect(mutationAffectedExpectedRows([{ id: 'article-1' }], new Error('blocked'), ['article-1'])).toBe(false);
  });
});
