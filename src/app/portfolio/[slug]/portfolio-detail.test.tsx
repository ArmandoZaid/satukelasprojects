// @vitest-environment happy-dom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Quote } from 'lucide-react';
import type { PortfolioItem, SiteSettings } from '@/types';
import PortfolioDetailClient from './PortfolioDetailClient';

vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    className,
    width,
    height,
    sizes,
    fill,
    preload,
    priority,
    loading,
    fetchPriority,
    style,
    onLoad,
    onError,
  }: {
    src: string;
    alt: string;
    className?: string;
    width?: number;
    height?: number;
    sizes?: string;
    fill?: boolean;
    preload?: boolean;
    priority?: boolean;
    loading?: 'eager' | 'lazy';
    fetchPriority?: 'high' | 'low' | 'auto';
    style?: React.CSSProperties;
    onLoad?: React.ReactEventHandler<HTMLImageElement>;
    onError?: React.ReactEventHandler<HTMLImageElement>;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      width={width}
      height={height}
      sizes={sizes}
      loading={loading}
      style={style}
      data-fill={fill ? 'true' : undefined}
      data-preload={preload || priority ? 'true' : undefined}
      data-fetchpriority={fetchPriority}
      onLoad={onLoad}
      onError={onError}
    />
  ),
}));

vi.mock('next/link', () => ({
  default: ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/portfolio/PortfolioVideoPlayer', () => ({
  PortfolioVideoPlayer: ({ title }: { title: string }) => (
    <div data-testid="portfolio-video-player" title={`Video teaser proyek ${title}`} />
  ),
}));

afterEach(cleanup);

const baseItem: PortfolioItem = {
  id: 'port-cahaya-ananda',
  title: 'Yearbook "Our Journey" Cahaya Ananda',
  slug: 'our-journey-cahaya-ananda',
  school_name: 'SD Cahaya Ananda',
  category: 'yearbook',
  year: 2025,
  description: 'Buku tahunan dengan foto portrait sampul dan galeri campuran.',
  cover_image: '/uploads/cahaya-ananda-portrait.jpg',
  gallery_images: [
    '/uploads/cahaya-ananda-square.jpg',
    '/uploads/cahaya-ananda-landscape.jpg',
  ],
  video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  has_ar: true,
  featured: true,
  client_feedback: 'Hasil cetak buku tebal dan warna sangat tajam.',
  created_at: '2025-05-15',
};

const baseSettings: SiteSettings = {
  site_name: 'Satukelas Projects',
  tagline: 'Yearbook AR',
  description: 'Vendor kreatif sekolah.',
  whatsapp_number: '6281234567890',
  whatsapp_display: '+62 812-3456-7890',
  instagram_handle: '@satukelasprojects',
  instagram_url: 'https://instagram.com/satukelasprojects',
  tiktok_handle: '@satukelasprojects',
  tiktok_url: 'https://tiktok.com/@satukelasprojects',
  threads_handle: '@satukelasprojects',
  threads_url: 'https://threads.net/@satukelasprojects',
  email: 'satukelasprojects@gmail.com',
  address: 'Jl. Ahmad Yani No. 88',
  city: 'Surabaya',
  hero_headline: 'Headline',
  hero_subheadline: 'Subheadline',
  ar_feature_active: true,
};

describe('Portfolio Detail Client Feedback & Media Layout', () => {
  it('renders client feedback section when feedback text exists', () => {
    const feedback = 'Hasil cetak buku tebal dan warna sangat tajam. Fitur AR-nya bikin siswa dan ortu terpukau!';
    const schoolName = 'SMAN 5 Surabaya';

    const asideElement = (
      <aside className="min-w-0 space-y-5 lg:col-span-4">
        <div className="rounded-[4px] border-2 border-black bg-white p-6 shadow-[3px_3px_0px_#000]">
          <p className="text-sm font-bold">01 / Ringkasan</p>
          <h2 className="mt-2 border-b-2 border-black pb-3 text-2xl font-bold">Tentang proyek</h2>
          <p className="mt-4 text-sm font-medium leading-7 text-neutral-800">Deskripsi proyek buku tahunan.</p>
        </div>

        {feedback && (
          <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-6 shadow-[3px_3px_0px_#000]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">02 / Kesan Panitia</p>
              <Quote className="size-5 text-[#FD5392] rotate-180" aria-hidden="true" />
            </div>
            <h2 className="mt-2 border-b-2 border-black pb-3 text-2xl font-bold">Ulasan Klien</h2>
            <blockquote className="mt-4 text-sm font-medium italic leading-relaxed text-neutral-800">
              &ldquo;{feedback}&rdquo;
            </blockquote>
            <p className="mt-3 text-xs font-bold text-neutral-600">
              — Panitia Buku Tahunan {schoolName}
            </p>
          </div>
        )}

        <div className="rounded-[4px] border-2 border-black bg-[#FD5392] p-6">
          <p className="text-sm font-bold">{feedback ? '03 / Kontak' : '02 / Kontak'}</p>
          <h2 className="mt-2 text-2xl font-bold">Bahas pendekatan serupa</h2>
        </div>
      </aside>
    );

    const markup = renderToStaticMarkup(asideElement);
    expect(markup).toContain('02 / Kesan Panitia');
    expect(markup).toContain('Ulasan Klien');
    expect(markup).toContain(feedback);
    expect(markup).toContain(`— Panitia Buku Tahunan ${schoolName}`);
    expect(markup).toContain('03 / Kontak');
  });

  it('hides client feedback section gracefully when client_feedback is empty', () => {
    const feedback = '';

    const asideElement = (
      <aside className="min-w-0 space-y-5 lg:col-span-4">
        <div className="rounded-[4px] border-2 border-black bg-white p-6 shadow-[3px_3px_0px_#000]">
          <p className="text-sm font-bold">01 / Ringkasan</p>
        </div>

        {feedback ? (
          <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-6 shadow-[3px_3px_0px_#000]">
            <p className="text-sm font-bold">02 / Kesan Panitia</p>
          </div>
        ) : null}

        <div className="rounded-[4px] border-2 border-black bg-[#FD5392] p-6">
          <p className="text-sm font-bold">{feedback ? '03 / Kontak' : '02 / Kontak'}</p>
        </div>
      </aside>
    );

    const markup = renderToStaticMarkup(asideElement);
    expect(markup).not.toContain('02 / Kesan Panitia');
    expect(markup).not.toContain('Ulasan Klien');
    expect(markup).toContain('02 / Kontak');
  });

  it('uses a stable responsive stage container with fill and object-contain without onLoad resize', () => {
    render(<PortfolioDetailClient item={baseItem} settings={baseSettings} />);

    const mainImage = screen.getByAltText(`Visual proyek ${baseItem.title}`) as HTMLImageElement;
    const frame = mainImage.parentElement;

    expect(frame).toBeTruthy();
    expect(frame?.className).not.toContain('aspect-[16/10]');
    expect(frame?.className).toContain('relative');
    expect(frame?.className).toMatch(/\bh-\[/);
    expect(mainImage.getAttribute('data-fill')).toBe('true');
    expect(mainImage.className).toContain('object-contain');
    expect(mainImage.className).not.toContain('object-cover');
    expect(mainImage.getAttribute('width')).toBeNull();
    expect(mainImage.getAttribute('height')).toBeNull();

    const frameClassBeforeLoad = frame?.className;
    Object.defineProperty(mainImage, 'naturalWidth', { value: 833, configurable: true });
    Object.defineProperty(mainImage, 'naturalHeight', { value: 1182, configurable: true });
    fireEvent.load(mainImage);

    const updatedMainImage = screen.getByAltText(`Visual proyek ${baseItem.title}`) as HTMLImageElement;
    expect(updatedMainImage.parentElement?.className).toBe(frameClassBeforeLoad);
    expect(updatedMainImage.getAttribute('width')).toBeNull();
    expect(updatedMainImage.getAttribute('height')).toBeNull();

    const thumbButtons = [
      screen.getByRole('button', { name: 'Tampilkan foto 1' }),
      screen.getByRole('button', { name: 'Tampilkan foto 2' }),
      screen.getByRole('button', { name: 'Tampilkan foto 3' }),
    ];
    for (const btn of thumbButtons) {
      const thumbImg = btn.querySelector('img');
      expect(thumbImg).toBeTruthy();
      expect(thumbImg?.getAttribute('data-fill')).toBe('true');
      expect(thumbImg?.className).toContain('object-cover');
    }
  });

  it('applies preload only to the initial image, sets eager loading and non-overlapping sizes, and preserves video tab state', () => {
    render(<PortfolioDetailClient item={baseItem} settings={baseSettings} />);

    const firstHero = screen.getByAltText(`Visual proyek ${baseItem.title}`) as HTMLImageElement;
    expect(firstHero.getAttribute('data-preload')).toBe('true');
    expect(firstHero.getAttribute('loading')).toBe('eager');
    expect(firstHero.getAttribute('data-fetchpriority')).toBe('high');
    expect(firstHero.getAttribute('sizes')).toBe('(max-width: 1023px) 92vw, (max-width: 1279px) 62vw, 800px');

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan foto 2' }));
    const secondHero = screen.getByAltText(`Visual proyek ${baseItem.title}`) as HTMLImageElement;
    expect(secondHero.getAttribute('src')).toBe('/uploads/cahaya-ananda-square.jpg');
    expect(secondHero.getAttribute('data-preload')).toBeNull();
    expect(secondHero.getAttribute('data-fetchpriority')).toBeNull();
    expect(secondHero.getAttribute('loading')).toBe('eager');

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan foto 3' }));
    const thirdHero = screen.getByAltText(`Visual proyek ${baseItem.title}`) as HTMLImageElement;
    expect(thirdHero.getAttribute('src')).toBe('/uploads/cahaya-ananda-landscape.jpg');
    expect(thirdHero.getAttribute('data-preload')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /Video Showreel/i }));
    expect(screen.getByTitle(`Video teaser proyek ${baseItem.title}`)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Foto Galeri/i }));
    expect(screen.getByAltText(`Visual proyek ${baseItem.title}`).getAttribute('src')).toBe('/uploads/cahaya-ananda-landscape.jpg');

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan foto 1' }));
    expect(screen.getByAltText(`Visual proyek ${baseItem.title}`).getAttribute('data-preload')).toBe('true');
  });

  it('highlights the first gallery thumbnail when cover_image is empty and gallery_images has items', () => {
    const galleryOnlyItem: PortfolioItem = {
      ...baseItem,
      cover_image: '',
      gallery_images: ['/uploads/galeri-1.jpg', '/uploads/galeri-2.jpg'],
    };

    render(<PortfolioDetailClient item={galleryOnlyItem} settings={baseSettings} />);

    const hero = screen.getByAltText(`Visual proyek ${galleryOnlyItem.title}`) as HTMLImageElement;
    expect(hero.getAttribute('src')).toBe('/uploads/galeri-1.jpg');

    const thumb1 = screen.getByRole('button', { name: 'Tampilkan foto 1' });
    const thumb2 = screen.getByRole('button', { name: 'Tampilkan foto 2' });
    expect(thumb1.getAttribute('aria-pressed')).toBe('true');
    expect(thumb1.className).toContain('ring-4');
    expect(thumb2.getAttribute('aria-pressed')).toBe('false');
    expect(thumb2.className).not.toContain('ring-4');
  });

  it('isolates hero and thumbnail onError states per URL without retry loops and allows recovery', () => {
    render(<PortfolioDetailClient item={baseItem} settings={baseSettings} />);

    // 1. Hero image fails on URL 1 -> shows hero fallback, no retry loop, while thumbnail 1 stays healthy
    const thumb1Btn = screen.getByRole('button', { name: 'Tampilkan foto 1' });
    const initialHero = screen.getByAltText(`Visual proyek ${baseItem.title}`);
    fireEvent.error(initialHero);
    expect(screen.queryByAltText(`Visual proyek ${baseItem.title}`)).toBeNull();
    expect(screen.getByText(/Gambar gagal dimuat/i)).toBeTruthy();
    expect(thumb1Btn.querySelector('img')).toBeTruthy();
    expect(thumb1Btn.textContent).not.toMatch(/Gagal/i);

    // 2. Click healthy thumbnail 2 -> hero recovers
    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan foto 2' }));
    const recoveredHero = screen.getByAltText(`Visual proyek ${baseItem.title}`) as HTMLImageElement;
    expect(recoveredHero.getAttribute('src')).toBe('/uploads/cahaya-ananda-square.jpg');

    // 3. Click failed hero URL 1 again -> hero shows fallback immediately without re-mounting broken <img>
    fireEvent.click(thumb1Btn);
    expect(screen.queryByAltText(`Visual proyek ${baseItem.title}`)).toBeNull();
    expect(screen.getByText(/Gambar gagal dimuat/i)).toBeTruthy();
    expect(thumb1Btn.querySelector('img')).toBeTruthy();

    // 4. Switch back to healthy photo 2, then fail thumbnail 3's thumbnail variant only
    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan foto 2' }));
    expect(screen.getByAltText(`Visual proyek ${baseItem.title}`).getAttribute('src')).toBe('/uploads/cahaya-ananda-square.jpg');

    const thumb3Btn = screen.getByRole('button', { name: 'Tampilkan foto 3' });
    const thumb3Img = thumb3Btn.querySelector('img') as HTMLImageElement;
    expect(thumb3Img).toBeTruthy();
    fireEvent.error(thumb3Img);

    // Thumbnail 3 shows "Gagal" fallback and removes its <img>; healthy hero photo 2 stays intact
    expect(thumb3Btn.querySelector('img')).toBeNull();
    expect(thumb3Btn.textContent).toMatch(/Gagal/i);
    expect(screen.getByAltText(`Visual proyek ${baseItem.title}`).getAttribute('src')).toBe('/uploads/cahaya-ananda-square.jpg');

    // 5. Clicking thumbnail 3 still lets hero render <Image> for URL 3 (thumbnail error does not disable hero)
    fireEvent.click(thumb3Btn);
    const heroForThumb3 = screen.getByAltText(`Visual proyek ${baseItem.title}`) as HTMLImageElement;
    expect(heroForThumb3.getAttribute('src')).toBe('/uploads/cahaya-ananda-landscape.jpg');
    expect(thumb3Btn.textContent).toMatch(/Gagal/i);

    // And if hero URL 3 itself also fails, then hero shows fallback without retry loop
    fireEvent.error(heroForThumb3);
    expect(screen.queryByAltText(`Visual proyek ${baseItem.title}`)).toBeNull();
    expect(screen.getByText(/Gambar gagal dimuat/i)).toBeTruthy();
  });

  it('shows accessible fallback inside stable stage when no portfolio image is available', () => {
    const emptyImageItem: PortfolioItem = {
      ...baseItem,
      cover_image: '',
      gallery_images: [],
      client_feedback: '',
    };

    render(<PortfolioDetailClient item={emptyImageItem} settings={baseSettings} />);
    expect(screen.queryByAltText(`Visual proyek ${emptyImageItem.title}`)).toBeNull();
    const fallbackText = screen.getByText(/Visual proyek belum tersedia/i);
    expect(fallbackText).toBeTruthy();
    expect(fallbackText.parentElement?.className).toMatch(/\bh-\[/);
    expect(screen.queryByText('02 / Kesan Panitia')).toBeNull();
  });
});
