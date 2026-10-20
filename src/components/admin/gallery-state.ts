/**
 * Pure state functions for managing portfolio gallery images.
 */

export function addGalleryImage(images: string[], newUrl: string): string[] {
  const trimmed = newUrl.trim();
  if (!trimmed) return images;
  return [...images, trimmed];
}

export function removeGalleryImage(images: string[], index: number): string[] {
  if (index < 0 || index >= images.length) return images;
  return images.filter((_, i) => i !== index);
}

export function moveGalleryImage(images: string[], fromIndex: number, toIndex: number): string[] {
  if (fromIndex < 0 || fromIndex >= images.length) return images;
  if (toIndex < 0 || toIndex >= images.length) return images;
  if (fromIndex === toIndex) return images;

  const next = [...images];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}
