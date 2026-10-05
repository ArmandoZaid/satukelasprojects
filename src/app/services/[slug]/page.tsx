import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';
import { getServerServiceBySlug } from '@/lib/server-content';
import ServiceDetailClient from './ServiceDetailClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServerServiceBySlug(slug);
  if (!service) return { title: 'Layanan tidak ditemukan', robots: { index: false, follow: false } };
  return buildSeoMetadata({
    seo: service,
    fallback: { title: service.title, description: service.description, image: service.image_url },
    siteUrl: SITE_URL,
    pathname: `/services/${service.slug}`,
  });
}

export default function ServiceDetailPage() {
  return <ServiceDetailClient />;
}
