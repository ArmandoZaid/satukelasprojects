import type { Metadata } from 'next';

// Admin selalu butuh sesi/cookie; jangan pernah di-cache.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin CMS | Satukelas Projects',
  description: 'Pengelolaan konten Satukelas Projects',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
