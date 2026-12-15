// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import AboutClient from './AboutClient';

vi.mock('next/image', () => ({ default: ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={alt} />
) }));
vi.mock('@/components/layout/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/public/PublicPartnersSection', () => ({ PublicPartnersSection: () => null }));

afterEach(cleanup);

describe('AboutClient studio photo', () => {
  it('uses the local Satukelas studio photo instead of Unsplash', () => {
    const { container } = render(<AboutClient settings={null} />);
    const photo = screen.getByAltText('Dua kru Satukelas Projects mengarahkan siswa saat sesi pemotretan di sekolah');
    expect(photo.getAttribute('src')).toBe('/images/about-studio.jpg');
    expect(container.innerHTML).not.toContain('images.unsplash.com');
  });

  it('renders the studio image chosen in the CMS', () => {
    render(<AboutClient settings={null} studioImage={{ src: '/uploads/cms-foto.jpg', alt: 'Kru CMS memotret siswa' }} />);
    expect(screen.getByAltText('Kru CMS memotret siswa').getAttribute('src')).toBe('/uploads/cms-foto.jpg');
    expect(screen.queryByAltText('Dua kru Satukelas Projects mengarahkan siswa saat sesi pemotretan di sekolah')).toBeNull();
  });
});
