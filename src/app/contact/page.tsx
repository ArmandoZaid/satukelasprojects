import type { Metadata } from 'next';
import { buildStaticPageMetadata } from '@/lib/page-seo';
import { toContactServiceOption } from '@/lib/public-services';
import { resolveSiteUrl } from '@/lib/seo';
import { getServerPageSeoByKey, getServerServices, getServerSiteSettings } from '@/lib/server-content';
import ContactClient from './ContactClient';

const SITE_URL = resolveSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getServerPageSeoByKey('contact');
  return buildStaticPageMetadata('contact', seo, SITE_URL);
}

export default async function ContactPage() {
  const [services, settings] = await Promise.all([
    getServerServices(),
    getServerSiteSettings(),
  ]);

  return (
    <ContactClient
      services={services.map(toContactServiceOption)}
      settings={settings}
    />
  );
}
