export interface TestimonialStatItem {
  rating: number;
}

export interface TestimonialStats {
  average: string;
  count: number;
}

export function calculateTestimonialStats(
  items: TestimonialStatItem[] | undefined | null
): TestimonialStats {
  if (!items || items.length === 0) {
    return { average: '5.0', count: 0 };
  }

  const validItems = items.filter(
    (item) => typeof item?.rating === 'number' && !isNaN(item.rating)
  );

  if (validItems.length === 0) {
    return { average: '5.0', count: 0 };
  }

  const sum = validItems.reduce((acc, curr) => acc + curr.rating, 0);
  const avg = (sum / validItems.length).toFixed(1);

  return {
    average: avg,
    count: validItems.length,
  };
}
