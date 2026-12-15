import type { Metadata } from 'next';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, resolveSiteUrl } from '@/lib/seo';
import { getServerHomepageContent, getServerSiteSettings } from '@/lib/server-content';
import { resolveAboutStudioImage } from '@/lib/about-studio-image';
import AboutClient from './AboutClient';

const SITE_URL = resolveSiteUrl();

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Tentang Satukelas Projects | Vendor Buku Tahunan Surabaya',
    seo_description:
      'Profil Satukelas Projects, studio kreatif Surabaya yang memproduksi buku tahunan sekolah interaktif dengan AR, video profil, dan dokumentasi sekolah.',
    seo_keywords:
      'tentang satukelas projects, vendor buku tahunan surabaya, tim bts sekolah surabaya, studio kreatif surabaya',
  },
  fallback: {
    title: 'Tentang Kami | Satukelas Projects',
    description:
      'Kenali tim kreatif Satukelas Projects dan pendekatan kami dalam mengabadikan kenangan sekolah.',
    image: DEFAULT_OG_IMAGE,
  },
  siteUrl: SITE_URL,
  pathname: '/about',
});

export default async function AboutPage() {
  const [settings, homepage] = await Promise.all([getServerSiteSettings(), getServerHomepageContent()]);
  return <AboutClient settings={settings} studioImage={resolveAboutStudioImage(homepage)} />;
}
