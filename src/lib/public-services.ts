import type { ServiceItem } from '@/types';

/** Kolom publik tabel `services` tanpa `starting_price`. */
export const PUBLIC_SERVICE_SELECT =
  'id,slug,title,tagline,description,icon_name,features,badge,image_url,featured,seo_title,seo_description,seo_keywords,seo_canonical_url,seo_image,seo_no_index';

/** Kolom publik untuk query server yang juga membutuhkan `created_at` (sitemap & ordering). */
export const PUBLIC_SERVICE_SERVER_SELECT = `${PUBLIC_SERVICE_SELECT},created_at`;

/** Ringkasan layanan minimal untuk dropdown formulir kontak publik. */
export type ContactServiceOption = Pick<ServiceItem, 'id' | 'slug' | 'title'>;

/** Harga (`starting_price`) tidak boleh tampil ke publik (PRD FR-21/FR-30). */
export function toPublicService<T extends object>(
  service: T,
): Omit<T, 'starting_price'> {
  const { starting_price: _startingPrice, ...rest } = service as T & { starting_price?: unknown };
  void _startingPrice;
  return rest;
}

export function toContactServiceOption(
  service: Pick<ServiceItem, 'id' | 'slug' | 'title'>,
): ContactServiceOption {
  return {
    id: service.id,
    slug: service.slug,
    title: service.title,
  };
}
