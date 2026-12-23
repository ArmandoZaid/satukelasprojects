'use client';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SEO_DESCRIPTION_MAX_LENGTH, SEO_TITLE_MAX_LENGTH } from '@/lib/seo';
import { AdminImageInput } from './AdminImageInput';
import type { SeoFields } from '@/types';

type Props<T extends SeoFields> = {
  value: T;
  onChange: (value: T) => void;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackImage?: string;
  idPrefix?: string;
  canonicalPlaceholder?: string;
  canonicalHelpText?: string;
  allowRelativeCanonical?: boolean;
};

export function SeoFieldsEditor<T extends SeoFields>({
  value,
  onChange,
  fallbackTitle,
  fallbackDescription,
  fallbackImage,
  idPrefix = 'seo',
  canonicalPlaceholder = 'https://yearbooksurabaya.com/halaman',
  canonicalHelpText,
  allowRelativeCanonical = false,
}: Props<T>) {
  const setField = <K extends keyof SeoFields>(field: K, next: SeoFields[K]) => {
    onChange({ ...value, [field]: next });
  };

  const titleLength = value.seo_title?.length || 0;
  const descriptionLength = value.seo_description?.length || 0;
  const titleOverRecommended = titleLength > SEO_TITLE_MAX_LENGTH;
  const descriptionOverRecommended = descriptionLength > SEO_DESCRIPTION_MAX_LENGTH;

  return (
    <fieldset className="space-y-4 border-2 border-black bg-[#F8F6EF] p-4 sm:p-5">
      <legend className="px-2 text-sm font-black">SEO dan tampilan saat dibagikan</legend>
      <p className="text-xs font-medium leading-relaxed text-neutral-700">
        Kosongkan judul, deskripsi, atau gambar untuk memakai data konten utama sebagai fallback.
      </p>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-title`} className="font-bold text-black">Judul SEO</label>
        <Input
          id={`${idPrefix}-title`}
          maxLength={70}
          placeholder={fallbackTitle}
          value={value.seo_title || ''}
          onChange={(event) => setField('seo_title', event.target.value)}
          className="border-2 border-black bg-white text-xs"
        />
        <p
          className={`text-[11px] font-bold ${
            titleOverRecommended ? 'text-amber-700' : 'text-neutral-600'
          }`}
        >
          {titleLength}/70 karakter
          {titleOverRecommended ? ` (rekomendasi ≤ ${SEO_TITLE_MAX_LENGTH} agar tidak terpotong)` : ` · rekomendasi ≤ ${SEO_TITLE_MAX_LENGTH}`}
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-description`} className="font-bold text-black">Deskripsi SEO</label>
        <Textarea
          id={`${idPrefix}-description`}
          maxLength={170}
          rows={3}
          placeholder={fallbackDescription}
          value={value.seo_description || ''}
          onChange={(event) => setField('seo_description', event.target.value)}
          className="border-2 border-black bg-white text-xs"
        />
        <p
          className={`text-[11px] font-bold ${
            descriptionOverRecommended ? 'text-amber-700' : 'text-neutral-600'
          }`}
        >
          {descriptionLength}/170 karakter
          {descriptionOverRecommended
            ? ` (rekomendasi ≤ ${SEO_DESCRIPTION_MAX_LENGTH} agar tidak terpotong)`
            : ` · rekomendasi 120–${SEO_DESCRIPTION_MAX_LENGTH}`}
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-keywords`} className="font-bold text-black">
          Kata kunci, pisahkan dengan koma
        </label>
        <Input
          id={`${idPrefix}-keywords`}
          maxLength={300}
          placeholder="yearbook, dokumentasi sekolah, Surabaya"
          value={value.seo_keywords || ''}
          onChange={(event) => setField('seo_keywords', event.target.value)}
          className="border-2 border-black bg-white text-xs"
        />
      </div>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-canonical`}
            className="font-bold text-black text-xs uppercase tracking-wider"
          >
            Canonical URL opsional
          </label>
          <Input
            id={`${idPrefix}-canonical`}
            type={allowRelativeCanonical ? 'text' : 'url'}
            maxLength={500}
            placeholder={canonicalPlaceholder}
            value={value.seo_canonical_url || ''}
            onChange={(event) => setField('seo_canonical_url', event.target.value)}
            className="border-2 border-black bg-white text-xs"
          />
          {canonicalHelpText ? (
            <p className="text-[11px] font-medium text-neutral-600">{canonicalHelpText}</p>
          ) : null}
        </div>
        <AdminImageInput
          id={`${idPrefix}-image`}
          label="Gambar sosial (Open Graph / Twitter)"
          value={value.seo_image || ''}
          onChange={(url) => setField('seo_image', url)}
          placeholder={fallbackImage || 'https://yearbooksurabaya.com/og/satukelas-default.png'}
          helpText="Maks 3 MB. URL fallback dari konten jika dikosongkan."
          aspectRatio="wide"
        />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 border-2 border-black bg-white px-3 text-xs font-bold">
        <input
          id={`${idPrefix}-noindex`}
          type="checkbox"
          checked={Boolean(value.seo_no_index)}
          onChange={(event) => setField('seo_no_index', event.target.checked)}
          className="size-4 accent-[#F86F64]"
        />
        Cegah halaman muncul di mesin pencari (noindex)
      </label>
    </fieldset>
  );
}
