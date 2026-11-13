import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { buildSeoMetadata, generateOrganizationJsonLd } from '@/lib/seo';
import { getServerSiteSettings } from '@/lib/server-content';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getServerSiteSettings();
  return {
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: settings.favicon_url || '/brand/satukelas-icon.png',
      apple: '/brand/satukelas-icon.png',
    },
    ...buildSeoMetadata({
      seo: settings,
      fallback: {
        title: settings.site_name,
        description: settings.description,
        image: settings.logo_url || '/brand/satukelas-logo.png',
      },
      siteUrl: SITE_URL,
      pathname: '/',
    }),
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-white text-black">{children}</body>
    </html>
  );
}
