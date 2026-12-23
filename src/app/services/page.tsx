import type { Metadata } from 'next';
import { buildStaticPageMetadata } from '@/lib/page-seo';
import { resolveSiteUrl } from '@/lib/seo';
import { getServerPageSeoByKey, getServerServices, getServerSiteSettings } from '@/lib/server-content';
import ServicesClient from './ServicesClient';

const SITE_URL = resolveSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getServerPageSeoByKey('services');
  return buildStaticPageMetadata('services', seo, SITE_URL);
}

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServerServices(), getServerSiteSettings()]);
  return <ServicesClient services={services} settings={settings} />;
}
