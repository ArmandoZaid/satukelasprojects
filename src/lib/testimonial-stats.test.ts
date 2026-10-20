import { describe, it, expect } from 'vitest';
import { calculateTestimonialStats } from './testimonial-stats';

describe('calculateTestimonialStats', () => {
  it('returns default 5.0 and count 0 when given empty or null array', () => {
    expect(calculateTestimonialStats([])).toEqual({ average: '5.0', count: 0 });
    expect(calculateTestimonialStats(null)).toEqual({ average: '5.0', count: 0 });
    expect(calculateTestimonialStats(undefined)).toEqual({ average: '5.0', count: 0 });
  });

  it('calculates average and count correctly for various ratings', () => {
    const items = [
      { rating: 5 },
      { rating: 5 },
      { rating: 4 },
      { rating: 5 },
    ];
    const stats = calculateTestimonialStats(items);
    // (5 + 5 + 4 + 5) / 4 = 19 / 4 = 4.75 -> '4.8'
    expect(stats.count).toBe(4);
    expect(stats.average).toBe('4.8');
  });

  it('filters out invalid or NaN ratings safely', () => {
    const items = [
      { rating: 5 },
      { rating: NaN },
      { rating: 'bad' as unknown as number },
      { rating: 4 },
    ];
    const stats = calculateTestimonialStats(items);
    expect(stats.count).toBe(2);
    expect(stats.average).toBe('4.5');
  });
});
