import type { Metadata } from 'next';
import { ArDemoClient } from '@/components/ar/ArDemoClient';
import { buildStaticPageMetadata } from '@/lib/page-seo';
import { resolveSiteUrl } from '@/lib/seo';
import { getServerPageSeoByKey } from '@/lib/server-content';

const SITE_URL = resolveSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getServerPageSeoByKey('ar-demo');
  return buildStaticPageMetadata('ar-demo', seo, SITE_URL);
}

export default function ArDemoPage() {
  return <ArDemoClient />;
}
