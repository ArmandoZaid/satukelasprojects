import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { buildSeoMetadata, DEFAULT_OG_IMAGE, resolveSiteUrl } from '@/lib/seo';
import { getServerArticles } from '@/lib/server-content';
import { hasPublishedArticles } from '@/lib/sitemap-entries';

const SITE_URL = resolveSiteUrl();

const baseMetadata: Metadata = buildSeoMetadata({
  seo: {
    seo_title: 'Artikel & Panduan Buku Tahunan Sekolah | Satukelas Projects',
    seo_description:
      'Inspirasi konsep foto, tips kepanitiaan buku tahunan, panduan video profil sekolah, dan tren dokumentasi sekolah dari tim Satukelas Projects.',
    seo_keywords:
      'tips buku tahunan sekolah, panduan bts sekolah, tema foto buku tahunan, ide yearbook angkatan, vendor buku tahunan surabaya',
  },
  fallback: {
    title: 'Artikel & Panduan Proyek Sekolah | Satukelas Projects',
    description: 'Catatan produksi dan panduan proyek kreatif sekolah dari Satukelas Projects.',
    image: DEFAULT_OG_IMAGE,
  },
  siteUrl: SITE_URL,
  pathname: '/articles',
});

// Halaman daftar kosong tidak diindeks (tautannya tetap boleh diikuti) dan
// otomatis kembali indexable begitu ada artikel terbit.
export async function generateMetadata(): Promise<Metadata> {
  const articles = await getServerArticles();
  return hasPublishedArticles(articles) ? baseMetadata : { ...baseMetadata, robots: { index: false, follow: true } };
}

export default async function ArticlesPage() {
  const articles = await getServerArticles();
  return <div className="flex min-h-screen flex-col bg-white text-black"><Navbar /><main className="flex-1 px-4 pb-20 pt-28 sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl"><header className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]"><div className="p-6 sm:p-10"><p className="text-sm font-bold text-[#8766AC]">Catatan produksi</p><h1 className="mt-3 text-4xl font-black leading-tight sm:text-6xl">Artikel dan panduan proyek sekolah.</h1></div><div className="border-t-2 border-black bg-[#F6BF75] p-6 font-bold leading-relaxed lg:border-l-2 lg:border-t-0">Materi yang telah diterbitkan tim Satukelas Projects tampil di sini.</div></header>{articles.length === 0 ? <section role="status" className="mt-8 border-2 border-black bg-[#F8F6EF] p-8"><h2 className="text-2xl font-black">Belum ada artikel terbit</h2><p className="mt-2 font-medium">Tim sedang menyiapkan materi. Lihat layanan atau portofolio yang sudah tersedia.</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/services" className="inline-flex min-h-11 items-center border-2 border-black bg-[#FD5392] px-5 font-bold">Lihat layanan</Link><Link href="/portfolio" className="inline-flex min-h-11 items-center border-2 border-black bg-white px-5 font-bold">Lihat portofolio</Link></div></section> : <section className="mt-8 grid gap-6 md:grid-cols-2">{articles.map((article) => <article key={article.id} className="border-2 border-black bg-white">{article.cover_image && <Image src={article.cover_image} alt="" width={900} height={520} className="aspect-[16/9] w-full border-b-2 border-black object-cover" />}<div className="p-5 sm:p-6"><p className="text-xs font-bold">{article.published_at ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date(article.published_at)) : 'Artikel'}</p><h2 className="mt-2 text-2xl font-black">{article.title}</h2><p className="mt-3 font-medium leading-relaxed text-neutral-700">{article.excerpt}</p><Link href={`/articles/${article.slug}`} className="mt-5 inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4">Baca artikel</Link></div></article>)}</section>}</div></main><Footer /></div>;
}
