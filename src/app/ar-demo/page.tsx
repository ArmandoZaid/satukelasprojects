import { Metadata } from 'next';
import { ArDemoClient } from '@/components/ar/ArDemoClient';

export const metadata: Metadata = {
  title: 'Demo Augmented Reality (WebAR) Buku Tahunan | Satukelas Projects',
  description:
    'Coba langsung fitur Augmented Reality (AR) Buku Tahunan Sekolah Satukelas Projects. Pindai foto target langsung dari peramban smartphone Anda tanpa aplikasi tambahan.',
  openGraph: {
    title: 'Demo Augmented Reality (WebAR) Buku Tahunan | Satukelas Projects',
    description:
      'Teknologi WebAR foto buku tahunan sekolah interaktif. Pindai langsung dari peramban tanpa instalasi aplikasi.',
    type: 'website',
  },
};

export default function ArDemoPage() {
  return <ArDemoClient />;
}
