// Tanpa dependensi agar aman diimpor komponen klien (tidak menarik data mock).
/** Ubah slug kategori (`pentas-seni`) menjadi judul (`Pentas Seni`). */
export function categoryLabelFromSlug(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
