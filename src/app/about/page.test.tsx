import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';

const mocks = vi.hoisted(() => ({ settings: vi.fn(), homepage: vi.fn() }));
vi.mock('@/lib/server-content', () => ({
  getServerSiteSettings: mocks.settings,
  getServerHomepageContent: mocks.homepage,
}));
vi.mock('./AboutClient', () => ({ default: () => null }));

import AboutPage from './page';

describe('/about page server data', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.settings.mockResolvedValue({ whatsapp_number: '62811' });
  });

  it('passes the CMS studio image read on the server to AboutClient', async () => {
    mocks.homepage.mockResolvedValue({ about_image_url: '/uploads/a.jpg', about_image_alt: 'Kru CMS' });
    const element = (await AboutPage()) as ReactElement<{ studioImage: unknown; settings: unknown }>;
    expect(element.props.studioImage).toEqual({ src: '/uploads/a.jpg', alt: 'Kru CMS' });
    expect(element.props.settings).toEqual({ whatsapp_number: '62811' });
  });

  it('falls back to the bundled photo when the CMS value is empty or invalid', async () => {
    mocks.homepage.mockResolvedValue({ about_image_url: 'javascript:alert(1)', about_image_alt: 'x' });
    const element = (await AboutPage()) as ReactElement<{ studioImage: unknown }>;
    expect(element.props.studioImage).toEqual({
      src: '/images/about-studio.jpg',
      alt: 'Dua kru Satukelas Projects mengarahkan siswa saat sesi pemotretan di sekolah',
    });
  });

  it('fails closed when the homepage content cannot be read (PublicContentError)', async () => {
    const { PublicContentError } = await vi.importActual<typeof import('@/lib/server-content')>('@/lib/server-content');
    mocks.homepage.mockRejectedValue(new PublicContentError('homepage_content'));
    await expect(AboutPage()).rejects.toBeInstanceOf(PublicContentError);
  });
});
