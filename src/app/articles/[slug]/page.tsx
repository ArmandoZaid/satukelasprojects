import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { buildSeoMetadata } from '@/lib/seo';
import { getServerArticleBySlug } from '@/lib/server-content';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getServerArticleBySlug(slug);
  if (!article) return { title: 'Artikel tidak ditemukan', robots: { index: false, follow: false } };
  return buildSeoMetadata({ seo: article, fallback: { title: article.title, description: article.excerpt, image: article.cover_image }, siteUrl: SITE_URL, pathname: `/articles/${article.slug}`, type: 'article' });
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getServerArticleBySlug(slug);
  if (!article) notFound();
  const paragraphs = article.content.split(/\n\s*\n/).filter(Boolean);
  return <div className="flex min-h-screen flex-col bg-white text-black"><Navbar /><main className="flex-1 pb-20 pt-28"><article className="mx-auto max-w-4xl px-4 sm:px-6"><Link href="/articles" className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4">Kembali ke artikel</Link><header className="mt-6 border-2 border-black bg-[#F6BF75] p-6 sm:p-10"><p className="text-sm font-bold">Artikel Satukelas Projects</p><h1 className="mt-3 text-4xl font-black leading-tight sm:text-6xl">{article.title}</h1><p className="mt-5 text-lg font-medium leading-relaxed">{article.excerpt}</p></header>{article.cover_image && <Image src={article.cover_image} alt={`Cover ${article.title}`} width={1200} height={675} priority className="aspect-[16/9] w-full border-x-2 border-b-2 border-black object-cover" />}<div className="prose mt-10 max-w-none space-y-6 text-base font-medium leading-8 text-neutral-800">{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div></article></main><Footer /></div>;
}
