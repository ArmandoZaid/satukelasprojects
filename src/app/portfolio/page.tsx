import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';
import PortfolioClient from './PortfolioClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Portofolio Buku Tahunan & Dokumentasi Sekolah Surabaya | Satukelas',
    seo_description:
      'Arsip karya buku tahunan sekolah berteknologi Augmented Reality, video profile sinematik, aftermovie pensi, dan dokumentasi wisuda sekolah di Surabaya dan Jawa Timur.',
    seo_keywords:
      'portofolio buku tahunan, contoh bts sekolah, yearbook surabaya, video profil sekolah jawa timur, after movie sekolah',
  },
  fallback: {
    title: 'Portofolio Proyek Kreatif Sekolah | Satukelas Projects',
    description:
      'Arsip karya buku tahunan, video profile, dan dokumentasi sekolah dari Satukelas Projects.',
    image: '/brand/satukelas-logo.png',
  },
  siteUrl: SITE_URL,
  pathname: '/portfolio',
});

export default function PortfolioPage() {
  return <PortfolioClient />;
}
