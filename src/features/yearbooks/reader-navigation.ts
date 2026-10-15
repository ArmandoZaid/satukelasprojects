export function clampPageIndex(pageIndex: number, pageCount: number): number {
  if (!Number.isFinite(pageIndex) || pageCount <= 0) return 0;
  return Math.min(Math.max(Math.trunc(pageIndex), 0), pageCount - 1);
}

export function getPageLabel(pageIndex: number, pageCount: number): string {
  const safeIndex = clampPageIndex(pageIndex, pageCount);

  if (safeIndex === 0) return 'Cover depan';
  if (safeIndex === pageCount - 1) return 'Cover belakang';
  return `Halaman ${safeIndex}`;
}

export function getAdjacentPageIndex(
  currentPage: number,
  pageCount: number,
  direction: 'previous' | 'next',
  orientation: 'portrait' | 'landscape',
): number {
  const safePage = clampPageIndex(currentPage, pageCount);

  if (orientation === 'portrait') {
    return clampPageIndex(safePage + (direction === 'next' ? 1 : -1), pageCount);
  }

  if (direction === 'next') {
    if (safePage === 0) return clampPageIndex(2, pageCount);
    return clampPageIndex(safePage + (safePage % 2 === 0 ? 1 : 2), pageCount);
  }

  if (safePage <= 1) return 0;
  return clampPageIndex(safePage - (safePage % 2 === 0 ? 1 : 2), pageCount);
}

export function getPrefetchPageIndexes(
  currentPage: number,
  pageCount: number,
  radius = 2,
): number[] {
  if (pageCount <= 0) return [];

  const safePage = clampPageIndex(currentPage, pageCount);
  const safeRadius = Math.max(0, Math.trunc(radius));
  const start = Math.max(0, safePage - safeRadius);
  const end = Math.min(pageCount - 1, safePage + safeRadius);

  return Array.from({ length: end - start + 1 }, (_, offset) => start + offset);
}
