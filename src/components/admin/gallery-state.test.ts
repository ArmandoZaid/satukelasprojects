import { describe, it, expect } from 'vitest';
import { addGalleryImage, removeGalleryImage, moveGalleryImage } from './gallery-state';

describe('gallery-state helpers', () => {
  it('adds a valid non-empty image url', () => {
    const initial = ['https://example.com/1.jpg'];
    const updated = addGalleryImage(initial, 'https://example.com/2.jpg');
    expect(updated).toEqual(['https://example.com/1.jpg', 'https://example.com/2.jpg']);
  });

  it('ignores empty or whitespace-only urls when adding', () => {
    const initial = ['https://example.com/1.jpg'];
    expect(addGalleryImage(initial, '')).toEqual(initial);
    expect(addGalleryImage(initial, '   ')).toEqual(initial);
  });

  it('removes an image at the specified index', () => {
    const initial = ['https://example.com/1.jpg', 'https://example.com/2.jpg', 'https://example.com/3.jpg'];
    const updated = removeGalleryImage(initial, 1);
    expect(updated).toEqual(['https://example.com/1.jpg', 'https://example.com/3.jpg']);
  });

  it('handles out of bounds index gracefully when removing', () => {
    const initial = ['https://example.com/1.jpg'];
    expect(removeGalleryImage(initial, -1)).toEqual(initial);
    expect(removeGalleryImage(initial, 5)).toEqual(initial);
  });

  it('moves an image to a new index correctly', () => {
    const initial = ['a', 'b', 'c', 'd'];
    const moved = moveGalleryImage(initial, 0, 2);
    expect(moved).toEqual(['b', 'c', 'a', 'd']);

    const movedBack = moveGalleryImage(initial, 3, 1);
    expect(movedBack).toEqual(['a', 'd', 'b', 'c']);
  });

  it('returns original array when move indices are invalid or identical', () => {
    const initial = ['a', 'b'];
    expect(moveGalleryImage(initial, 0, 0)).toEqual(initial);
    expect(moveGalleryImage(initial, -1, 1)).toEqual(initial);
    expect(moveGalleryImage(initial, 0, 10)).toEqual(initial);
  });
});
