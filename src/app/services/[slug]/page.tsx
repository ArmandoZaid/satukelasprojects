import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildSeoMetadata, resolveSiteUrl, withBrand } from '@/lib/seo';
import { getServerServiceBySlug, getServerServices, getServerSiteSettings } from '@/lib/server-content';
import { getServiceFaqs } from '@/lib/service-faq';
import { buildAreaServed, buildBreadcrumbJsonLd, buildFaqPageJsonLd, buildServiceJsonLd } from '@/lib/structured-data';
import ServiceDetailClient from './ServiceDetailClient';

const SITE_URL = resolveSiteUrl();

type PageProps = { params: Promise<{ slug: string }> };

// Prerender slug yang dikenal saat build; slug baru dirender saat diminta lalu
// di-cache dan direvalidasi seperti halaman lain (ISR).
export async function generateStaticParams() {
  const services = await getServerServices();
  return services.filter((service) => service.slug).map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServerServiceBySlug(slug);
  if (!service) return { title: 'Layanan tidak ditemukan', robots: { index: false, follow: false } };
  return buildSeoMetadata({
    seo: service,
    fallback: { title: withBrand(service.title), description: service.description, image: service.image_url },
    siteUrl: SITE_URL,
    pathname: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([getServerServiceBySlug(slug), getServerSiteSettings()]);
  if (!service) notFound();

  return (
    <>
      <JsonLd
        data={[
          buildServiceJsonLd(service, SITE_URL, buildAreaServed(settings.city)),
          buildBreadcrumbJsonLd(
            [
              { name: 'Beranda', path: '/' },
              { name: 'Layanan', path: '/services' },
              { name: service.title, path: `/services/${service.slug}` },
            ],
            SITE_URL,
          ),
          buildFaqPageJsonLd(getServiceFaqs(service.slug), `${SITE_URL}/services/${service.slug}`),
        ]}
      />
      <ServiceDetailClient service={service} settings={settings} />
    </>
  );
}
