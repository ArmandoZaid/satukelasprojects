import type { Metadata } from 'next';
import { resolveAboutStudioImage } from '@/lib/about-studio-image';
import { buildStaticPageMetadata } from '@/lib/page-seo';
import { resolveSiteUrl } from '@/lib/seo';
import { getServerHomepageContent, getServerPageSeoByKey, getServerSiteSettings } from '@/lib/server-content';
import AboutClient from './AboutClient';

const SITE_URL = resolveSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getServerPageSeoByKey('about');
  return buildStaticPageMetadata('about', seo, SITE_URL);
}

export default async function AboutPage() {
  const [settings, homepage] = await Promise.all([getServerSiteSettings(), getServerHomepageContent()]);
  return <AboutClient settings={settings} studioImage={resolveAboutStudioImage(homepage)} />;
}
