import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SiteSettingsProvider } from '@/components/layout/SiteSettingsProvider';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, generateOrganizationJsonLd, resolveSiteIcons, resolveSiteUrl } from '@/lib/seo';
import { getServerSiteSettings } from '@/lib/server-content';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const SITE_URL = resolveSiteUrl();

// Halaman publik dirender statis lalu direvalidasi paling lambat tiap 5 menit.
// Admin menyimpan konten -> /api/admin/revalidate memicu revalidasi on-demand.
// Rute yang butuh sesi/cookie (admin, yearbooks, API privat) memasang
// `dynamic = 'force-dynamic'` sendiri.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getServerSiteSettings();
  const defaults = buildSeoMetadata({
    seo: settings,
    fallback: {
      title: settings.site_name,
      description: settings.description,
      image: DEFAULT_OG_IMAGE,
    },
    siteUrl: SITE_URL,
    pathname: '/',
  });
  return {
    ...defaults,
    metadataBase: new URL(SITE_URL),
    icons: resolveSiteIcons(settings.favicon_url),
    alternates: undefined,
    robots: undefined,
    openGraph: { ...defaults.openGraph, url: undefined },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getServerSiteSettings();
  const organizationJsonLd = generateOrganizationJsonLd(settings, SITE_URL);

  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <head>
        <JsonLd data={organizationJsonLd} />
      </head>
      <body className="flex min-h-full flex-col bg-white text-black">
        {/* Navbar/Footer membaca settings yang sama dengan JSON-LD di atas. */}
        <SiteSettingsProvider settings={settings}>{children}</SiteSettingsProvider>
      </body>
    </html>
  );
}
